/**
 * Qaf (https://docs.qaf.ai): finds passages in 8,000+ classical Arabic books. It returns passages, not answers.
 * POST {base}/search  { query, limit, filters?, locale }   Authorization: Bearer <key>
 * Arabic queries match best. Limits: 60 requests/minute, 2,500 searches/week (we stop at LIMIT_QAF_PER_WEEK).
 */
import { config } from '../config.js';

export interface QafPassage {
  id: string;
  title: string;
  author?: string;
  text: string; // Arabic
  url?: string;
}

const WEEK = 7 * 24 * 3_600_000;
let searches: number[] = [];

export class QafError extends Error {}

export function qafConfigured(): boolean {
  return Boolean(config.qafKey);
}

// Reliable source types only: commentary on the Quran, hadith collections and their commentary,
// creed, and spirituality. Fatwa and fiqh-ruling genres are left out on purpose (the assistant gives no rulings).
const GENRES = ['quran-commentary', 'hadith-collections', 'hadith-commentary', 'creed', 'spirituality-etiquette-and-remembrances'];

function buildRequest(arabicQuery: string, limit: number) {
  return {
    url: `${config.qafUrl.replace(/\/+$/, '')}/search`,
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.qafKey}` },
      body: JSON.stringify({ query: arabicQuery, limit, locale: 'en', filters: { genres: GENRES } }),
    } as RequestInit,
  };
}

/** Qaf search response: { results: [{ id, title, url, text, book: { title }, author: { name } }] } */
export function parseResults(json: unknown): QafPassage[] {
  const arr = (json as { results?: unknown[] } | null)?.results;
  if (!Array.isArray(arr)) return [];
  const out: QafPassage[] = [];
  for (const raw of arr) {
    const r = raw as { id?: unknown; title?: unknown; url?: unknown; text?: unknown; book?: { title?: unknown }; author?: { name?: unknown } };
    const text = typeof r.text === 'string' ? r.text.trim() : '';
    if (!r.id || !text) continue;
    out.push({
      id: String(r.id),
      title: String(r.title ?? r.book?.title ?? 'Classical Arabic source'),
      author: r.author?.name ? String(r.author.name) : undefined,
      text,
      url: typeof r.url === 'string' ? r.url : undefined,
    });
  }
  return out;
}

export async function searchQaf(arabicQuery: string, limit = 4): Promise<QafPassage[]> {
  if (!qafConfigured()) throw new QafError('Qaf is not configured');
  const now = Date.now();
  searches = searches.filter((t) => now - t < WEEK);
  if (searches.length >= config.limits.qafPerWeek) throw new QafError('Qaf weekly limit reached');
  searches.push(now);

  const { url, init } = buildRequest(arabicQuery, limit);
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  } catch (e) {
    throw new QafError(`Qaf request failed: ${(e as Error).message}`);
  }
  if (!res.ok) {
    let code = '';
    try {
      code = ((await res.json()) as { code?: string }).code ?? '';
    } catch {
      /* body is not JSON */
    }
    throw new QafError(`Qaf returned ${res.status} ${code}`.trim());
  }
  return parseResults(await res.json()).slice(0, limit);
}
