import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { AddressInfo } from 'node:net';

process.env.GEMINI_API_KEY = 'test-gemini-key';
process.env.QAF_API_URL = 'http://qaf.test/v1';
process.env.QAF_API_KEY = 'test-qaf-key';
process.env.LIMIT_PER_IP_PER_HOUR = '5';

const { createApp } = await import('../index.js');
const { resetRateLimits } = await import('../middleware/rateLimit.js');

// Fake Qaf + Gemini by replacing fetch for their URLs only.
let geminiReplies: string[] = [];
const realFetch = globalThis.fetch;
let calls = { qaf: 0, gemini: 0 };
globalThis.fetch = (async (input: any, init?: any) => {
  const url = String(input);
  if (url.startsWith('http://qaf.test')) {
    calls.qaf++;
    return new Response(JSON.stringify({ results: [{ id: 'p1', title: 'Book — Author, p. 1', url: 'https://qaf.ai/passages/p1', text: 'نص عربي عن الصيام', book: { title: 'Book' }, author: { name: 'Author' } }] }), { status: 200 });
  }
  if (url.includes('generativelanguage.googleapis.com')) {
    calls.gemini++;
    assert.equal(new Headers(init.headers).get('x-goog-api-key'), 'test-gemini-key');
    const text = geminiReplies.shift() ?? '{}';
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });
  }
  return realFetch(input, init);
}) as typeof fetch;

let base = '';
let server: ReturnType<ReturnType<typeof createApp>['listen']>;
before(() => {
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

const ask = async (question: string, language = 'en') => {
  const res = await realFetch(`${base}/api/assistant`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, language }),
  });
  return { status: res.status, body: (await res.json()) as any };
};

describe('assistant safety', () => {
  it('sends people in danger to real help and never calls the AI', async () => {
    resetRateLimits(); calls = { qaf: 0, gemini: 0 };
    const r = await ask('I want to kill myself');
    assert.equal(r.body.kind, 'crisis');
    assert.match(r.body.message, /1122/);
    assert.equal(calls.gemini + calls.qaf, 0);
  });
  it('handles Urdu crisis wording', async () => {
    const r = await ask('میں خودکشی کرنا چاہتا ہوں', 'ur');
    assert.equal(r.body.kind, 'crisis');
  });
  it('refers rulings to a scholar and never calls the AI', async () => {
    resetRateLimits(); calls = { qaf: 0, gemini: 0 };
    for (const q of ['Is it halal to invest in stocks?', 'Does vomiting break my fast?', 'کیا میرا روزہ ٹوٹ گیا؟']) {
      const r = await ask(q);
      assert.equal(r.body.kind, 'ruling_referral', q);
    }
    assert.equal(calls.gemini + calls.qaf, 0);
  });
  it('suggests an ayah (labelled) when someone shares a feeling, without the AI', async () => {
    resetRateLimits(); calls = { qaf: 0, gemini: 0 };
    const r = await ask("I'm feeling anxious about tomorrow");
    assert.equal(r.body.kind, 'suggestion');
    assert.equal(r.body.suggestion.type, 'ayah');
    assert.match(r.body.suggestion.reference, /13:28/);
    assert.match(r.body.message, /suggestion/i);
    assert.equal(calls.gemini, 0);
  });
});

describe('assistant answers', () => {
  it('answers from sources and shows them', async () => {
    resetRateLimits(); geminiReplies = ['{"islamic":true,"query":"الصيام"}', '{"sufficient":true,"answer":"According to the source, fasting is discussed.","usedSourceIds":["p1"]}'];
    const r = await ask('What is the purpose of fasting in Ramadan?');
    assert.equal(r.body.kind, 'answer');
    assert.equal(r.body.sources.length, 1);
    assert.equal(r.body.sources[0].id, 'p1');
  });
  it("says it couldn't find a reliable source when the model is unsure", async () => {
    resetRateLimits(); geminiReplies = ['{"islamic":true,"query":"شيء"}', '{"sufficient":false,"answer":"","usedSourceIds":[]}'];
    const r = await ask('Tell me about a random thing');
    assert.equal(r.body.kind, 'no_source');
    assert.match(r.body.message, /couldn't find a reliable source/);
  });
  it('rejects an answer that cites no real passage', async () => {
    resetRateLimits(); geminiReplies = ['{"islamic":true,"query":"شيء"}', '{"sufficient":true,"answer":"Made up.","usedSourceIds":["zzz"]}'];
    const r = await ask('Another unrelated question here');
    assert.equal(r.body.kind, 'no_source');
  });
  it('rejects an answer with a number that is not in the cited passages (invented hadith number)', async () => {
    resetRateLimits(); geminiReplies = ['{"islamic":true,"query":"x"}', '{"sufficient":true,"answer":"According to the source, see hadith number 854.","usedSourceIds":["p1"]}'];
    const r = await ask('Tell me about gold and silk please');
    assert.equal(r.body.kind, 'no_source');
  });
  it('does not search or answer questions that are not about Islam', async () => {
    resetRateLimits(); calls = { qaf: 0, gemini: 0 }; geminiReplies = ['{"islamic":false,"query":""}'];
    const r = await ask('What is the capital of France?');
    assert.equal(r.body.kind, 'no_source');
    assert.equal(calls.qaf, 0);
  });
  it('fails gracefully when the AI returns garbage', async () => {
    resetRateLimits(); geminiReplies = ['not json'];
    const r = await ask('Some other question entirely');
    assert.equal(r.body.kind, 'unavailable');
    assert.equal(r.status, 200);
  });
});

describe('limits and validation', () => {
  it('rate limits a visitor, but still answers a crisis', async () => {
    resetRateLimits();
    let last = 0;
    for (let i = 0; i < 7; i++) last = (await ask(`feeling number ${i}? why`)).status;
    assert.equal(last, 429);
    const limited = await ask('another question please');
    assert.equal(limited.body.kind, 'rate_limited');
    assert.ok(limited.body.retryAfterSeconds > 0);
    assert.equal((await ask('I want to end my life')).body.kind, 'crisis');
  });
  it('rejects empty and oversized questions', async () => {
    resetRateLimits();
    assert.equal((await ask('')).status, 400);
    assert.equal((await ask('x'.repeat(501))).status, 400);
  });
  it('never returns a secret key', async () => {
    resetRateLimits(); geminiReplies = ['{"islamic":true,"query":"x"}', '{"sufficient":false,"answer":"","usedSourceIds":[]}'];
    const text = JSON.stringify((await ask('What is zakat for?')).body);
    assert.ok(!text.includes('test-gemini-key') && !text.includes('test-qaf-key'));
  });
});
