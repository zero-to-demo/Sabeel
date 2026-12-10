/**
 * Checks that run BEFORE any AI call. They are deliberately simple, cheap and
 * conservative: crisis and ruling questions never reach the model.
 */
import { AYAHS } from '../../src/data/ayahs.js';
import type { AssistantSuggestion } from '../../src/types/content.js';

const norm = (s: string) => s.toLowerCase().replace(/[ً-ٰٟ]/g, '').replace(/\s+/g, ' ').trim();

const CRISIS = [
  /\b(kill myself|killing myself|suicid|end my life|end it all|want to die|wanna die|don'?t want to live|no reason to live|hurt myself|harm myself|self[- ]harm|cut myself)\b/,
  /\b(being abused|he beats me|she beats me|abusing me|i am in danger|i'm in danger)\b/,
  /(خودکشی|خود کشی|مرنا چاہتا|مرنا چاہتی|جینا نہیں چاہتا|جینا نہیں چاہتی|اپنی جان لے|اپنی جان دے|خود کو نقصان|خود کو مار)/,
  /(انتحار|أريد أن أموت|اقتل نفسي)/,
];

const RULING = [
  /\b(fatwa|fatwah|is it (halal|haram|permissible|allowed|sinful|a sin|makruh)|is .{1,60} (halal|haram)\b|am i allowed to|can i (still )?(fast|pray|marry|divorce)|does (it|this|that|.{1,40}) (break|invalidate|nullify)|(break|breaks|invalidate|invalidates|nullify|nullifies) (my|the|your|his|her) (fast|wudu|ablution|prayer|salah|namaz|roza)|is .{1,40} (allowed|permissible|valid|accepted)|ruling (on|of|for)|what is the (ruling|hukm)|is my (fast|prayer|wudu|nikah|marriage|divorce) (valid|broken|accepted)|should i pay (zakat|fidya|kaffarah)|how much (zakat|fidya))/,
  /(فتوی|فتویٰ|جائز ہے|ناجائز|حلال ہے|حرام ہے|گناہ ہے|کیا میرا روزہ|کیا روزہ ٹوٹ|نماز ہو جائے گی|طلاق)/,
];

// Words for how someone feels -> ayahs already in our reviewed content (by key).
const FEELINGS: { test: RegExp; keys: string[] }[] = [
  { test: /\b(anxious|anxiety|worried|worry|stress(ed)?|panic|fear|afraid|scared|restless|overwhelm)/, keys: ['13:28', '94:6'] },
  { test: /(پریشان|فکر|ڈر|گھبرا|بے چین|تناؤ)/, keys: ['13:28', '94:6'] },
  { test: /\b(sad|depress|lonely|alone|grief|grieving|hopeless|cry(ing)?|heartbroken|down)\b/, keys: ['94:6', '93:5'] },
  { test: /(اداس|تنہا|غم|مایوس|دکھی|رو رہا|رو رہی)/, keys: ['94:6', '93:5'] },
  { test: /\b(sin|sinned|guilty|guilt|regret|repent|ashamed|tawbah|forgive)/, keys: ['39:53', '40:60'] },
  { test: /(گناہ|توبہ|شرمندہ|معاف)/, keys: ['39:53', '40:60'] },
  { test: /\b(tired|exhausted|weak|struggl|hard time|difficult|patience|giving up)/, keys: ['2:286', '2:153'] },
  { test: /(تھک|مشکل|صبر|ہمت|کمزور)/, keys: ['2:286', '2:153'] },
  { test: /\b(thank|grateful|blessed|happy)\b/, keys: ['14:7'] },
  { test: /(شکر|خوش)/, keys: ['14:7'] },
];

export function looksLikeCrisis(q: string): boolean {
  const n = norm(q);
  return CRISIS.some((r) => r.test(n));
}

export function asksForRuling(q: string): boolean {
  const n = norm(q);
  return RULING.some((r) => r.test(n));
}

/** True if the person is sharing a feeling rather than asking a question. */
export function feelingSuggestion(q: string): AssistantSuggestion | null {
  const n = norm(q);
  for (const f of FEELINGS) {
    if (!f.test.test(n)) continue;
    const a = AYAHS.find((x) => x.key === f.keys[0]);
    if (a) return { type: 'ayah', reference: a.reference, arabic: a.arabic, translation: a.english };
  }
  return null;
}

/** Looks like a feeling statement (first person, no question mark): offer a suggestion without calling Qaf. */
export function isFeelingStatement(q: string): boolean {
  const n = norm(q);
  return !n.includes('?') && /\b(i feel|i am|i'm|i have been|feeling)\b|(میں .{0,20}(محسوس|ہوں))/.test(n);
}

export const CRISIS_MESSAGE = {
  en:
    "I'm really sorry you're going through this. You are not alone, and your life matters. Please reach out right now to someone who can help in person: call your local emergency number (in Pakistan: Rescue 1122 or Police 15), or go to the nearest hospital. If you can, tell a trusted family member, friend or imam how you feel. A doctor or counsellor can also help. I am an app, not a person, so I can't give you the care you deserve.",
  ur:
    'مجھے افسوس ہے کہ آپ اس مشکل سے گزر رہے ہیں۔ آپ اکیلے نہیں ہیں اور آپ کی زندگی قیمتی ہے۔ براہِ کرم ابھی کسی ایسے شخص سے رابطہ کریں جو آپ کی مدد کر سکے: اپنے مقامی ہنگامی نمبر پر کال کریں (پاکستان میں ریسکیو 1122 یا پولیس 15) یا قریبی ہسپتال جائیں۔ اگر ممکن ہو تو کسی قابلِ اعتماد گھر والے، دوست یا امام کو اپنی کیفیت بتائیں۔ ڈاکٹر یا کاؤنسلر بھی مدد کر سکتے ہیں۔ میں صرف ایک ایپ ہوں، انسان نہیں، اس لیے وہ دیکھ بھال نہیں دے سکتا جس کے آپ حق دار ہیں۔',
};

export const RULING_MESSAGE = {
  en: "I can't give rulings or fatwas. Please ask a qualified scholar or imam, who can consider your situation. If it helps, I can share sources on the general topic: try asking it as a general question, for example \"What does the Quran say about fasting?\"",
  ur: 'میں فتویٰ یا شرعی حکم نہیں دے سکتا۔ براہِ کرم کسی مستند عالم یا امام سے پوچھیں جو آپ کی صورتِ حال کو سمجھ کر جواب دے سکیں۔ اگر چاہیں تو عمومی موضوع پر ماخذ بتا سکتا ہوں، جیسے: "قرآن روزے کے بارے میں کیا کہتا ہے؟"',
};

export const NO_SOURCE_MESSAGE = {
  en: "I couldn't find a reliable source for that. Please ask a qualified scholar or imam.",
  ur: 'مجھے اس کے لیے کوئی قابلِ اعتماد ماخذ نہیں ملا۔ براہِ کرم کسی مستند عالم یا امام سے پوچھیں۔',
};

export const UNAVAILABLE_MESSAGE = {
  en: 'The assistant is not available right now. Please try again later. The rest of Sabeel works as usual.',
  ur: 'اسسٹنٹ اس وقت دستیاب نہیں۔ براہِ کرم بعد میں کوشش کریں۔ سبیل کا باقی حصہ معمول کے مطابق کام کر رہا ہے۔',
};

export const RATE_LIMIT_MESSAGE = {
  en: "You've asked a lot of questions. Please wait a little and try again.",
  ur: 'آپ نے بہت سے سوالات پوچھ لیے ہیں۔ براہِ کرم تھوڑی دیر بعد دوبارہ کوشش کریں۔',
};
