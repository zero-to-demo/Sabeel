/**
 * POST /api/assistant   { question: string, language: "en" | "ur" }
 *
 * Order of checks (cheap and safe first):
 *   1. validate  2. rate limit  3. crisis  4. ruling  5. feeling -> suggestion (no AI)
 *   6. cache     7. Qaf search  8. AI drafts from passages only  9. verify, or "no reliable source"
 * Any failure ends in a friendly JSON response, never a stack trace.
 */
import { Router } from 'express';
import type { AssistantLanguage, AssistantResponse } from '../../src/types/content.js';
import { checkRateLimit } from '../middleware/rateLimit.js';
import { AiError, aiConfigured, draftAnswer, numbersAreGrounded, toArabicQuery } from '../services/aiService.js';
import { QafError, qafConfigured, searchQaf } from '../services/qafService.js';
import {
  asksForRuling, CRISIS_MESSAGE, feelingSuggestion, isFeelingStatement, looksLikeCrisis,
  NO_SOURCE_MESSAGE, RATE_LIMIT_MESSAGE, RULING_MESSAGE, UNAVAILABLE_MESSAGE,
} from '../services/safety.js';

export const assistantRouter = Router();

const MAX_QUESTION = 500;
const CACHE_MAX = 300;
const cache = new Map<string, AssistantResponse>();
const cacheKey = (q: string, l: string) => `${l}:${q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()}`;

const msg = (m: { en: string; ur: string }, l: AssistantLanguage) => m[l];

const FEELING_NOTE = {
  en: 'This is a suggestion from Sabeel, not an answer from a source or a ruling. An ayah you may find comforting:',
  ur: 'یہ سبیل کی طرف سے ایک تجویز ہے، کسی ماخذ کا جواب یا شرعی حکم نہیں۔ ایک آیت جس سے آپ کو سکون مل سکتا ہے:',
};

export function respond(question: string, language: AssistantLanguage): Promise<AssistantResponse> {
  return handle(question, language);
}

async function handle(question: string, language: AssistantLanguage): Promise<AssistantResponse> {
  // Safety first: these never reach the AI.
  if (looksLikeCrisis(question)) return { kind: 'crisis', message: msg(CRISIS_MESSAGE, language), sources: [] };
  if (asksForRuling(question)) return { kind: 'ruling_referral', message: msg(RULING_MESSAGE, language), sources: [] };

  const suggestion = feelingSuggestion(question);
  if (suggestion && isFeelingStatement(question)) {
    return { kind: 'suggestion', message: msg(FEELING_NOTE, language), sources: [], suggestion };
  }

  const key = cacheKey(question, language);
  const hit = cache.get(key);
  if (hit) return hit;

  if (!qafConfigured() || !aiConfigured()) return { kind: 'unavailable', message: msg(UNAVAILABLE_MESSAGE, language), sources: [] };

  try {
    const arabicQuery = await toArabicQuery(question);
    if (!arabicQuery) return { kind: 'no_source', message: msg(NO_SOURCE_MESSAGE, language), sources: [] };
    const passages = await searchQaf(arabicQuery);
    if (passages.length === 0) return { kind: 'no_source', message: msg(NO_SOURCE_MESSAGE, language), sources: [] };

    const draft = await draftAnswer(question, passages, language);
    const used = passages.filter((p) => draft.usedSourceIds.includes(p.id));
    // Evidence check: the model must say it is sufficient AND cite real passages.
    if (!draft.sufficient || !draft.answer || used.length === 0 || !numbersAreGrounded(draft.answer, used)) {
      return { kind: 'no_source', message: msg(NO_SOURCE_MESSAGE, language), sources: [] };
    }
    const result: AssistantResponse = {
      kind: 'answer',
      message: draft.answer,
      sources: used.map((p) => ({ id: p.id, title: p.title, author: p.author, excerpt: p.text.slice(0, 600), url: p.url })),
      // A suggestion that is not a source-based answer is labelled and kept separate.
      ...(suggestion ? { suggestion } : {}),
    };
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
    cache.set(key, result);
    return result;
  } catch (e) {
    if (e instanceof QafError || e instanceof AiError) console.warn('[assistant]', e.message);
    else console.error('[assistant] unexpected error', e);
    // If the AI is down but the user shared a feeling, still offer the bundled, labelled ayah.
    if (suggestion) return { kind: 'suggestion', message: msg(FEELING_NOTE, language), sources: [], suggestion };
    return { kind: 'unavailable', message: msg(UNAVAILABLE_MESSAGE, language), sources: [] };
  }
}

assistantRouter.post('/', async (req, res) => {
  const body = (req.body ?? {}) as { question?: unknown; language?: unknown };
  const language: AssistantLanguage = body.language === 'ur' ? 'ur' : 'en';
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > MAX_QUESTION) {
    res.status(400).json({ error: 'invalid_question', message: `Send a question of 1-${MAX_QUESTION} characters.` });
    return;
  }

  // Crisis messages must never be blocked by a quota: answer them before rate limiting.
  if (looksLikeCrisis(question)) {
    res.json(await handle(question, language));
    return;
  }

  const limit = checkRateLimit(req);
  if (!limit.ok) {
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    const r: AssistantResponse = {
      kind: 'rate_limited', message: msg(RATE_LIMIT_MESSAGE, language), sources: [], retryAfterSeconds: limit.retryAfterSeconds,
    };
    res.status(429).json(r);
    return;
  }
  res.json(await handle(question, language));
});
