/**
 * Quran text for the reader. Verses come from the public alquran.cloud API (Tanzil Uthmani text,
 * Saheeh International English, Fateh Muhammad Jalandhry Urdu: the same translations as the
 * Ayah of the day). Nothing about the user is sent. The last few paras/surahs opened are kept on
 * the phone, so they read offline afterwards.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PARAS, SURAHS } from '../data/quranIndex';

const API = 'https://api.alquran.cloud/v1';
const EDITIONS = ['quran-uthmani', 'en.sahih', 'ur.jalandhry'] as const;
const CACHE = 'sabeel:v1:quran:text:';
const CACHE_INDEX = 'sabeel:v1:quran:text-index';
const KEEP = 6; // paras/surahs kept offline (about 200 KB each)
const TIMEOUT_MS = 20_000;

export type QuranScope = { kind: 'para' | 'surah'; n: number };

export interface Verse {
  surah: number;
  ayah: number;
  /** "2:255" */
  key: string;
  arabic: string;
  english: string;
  urdu: string;
  /** Global ruku number (1–556), used to split the reader into pages. */
  ruku: number;
  /** Mushaf page (1–604). */
  page: number;
  juz: number;
}

export const scopeId = (s: QuranScope) => `${s.kind}:${s.n}`;

export function scopeTitle(s: QuranScope): { title: string; name: string } {
  if (s.kind === 'para') return { title: `Para ${s.n}`, name: PARAS[s.n - 1][0] };
  return { title: `Surah ${s.n}`, name: SURAHS[s.n - 1][0] };
}

const BISMILLAH = 'بِسْمِ';

/** The API puts the Bismillah inside ayah 1 of every surah except 1 and 9; the reader shows it as a heading instead. */
function stripBismillah(surah: number, ayah: number, text: string): string {
  if (ayah !== 1 || surah === 1 || surah === 9 || !text.startsWith(BISMILLAH)) return text;
  return text.split(' ').slice(4).join(' ').trim();
}

export const hasBismillahHeading = (v: Verse) => v.ayah === 1 && v.surah !== 1 && v.surah !== 9;

interface ApiAyah {
  numberInSurah: number;
  text: string;
  ruku: number;
  page: number;
  juz: number;
  surah?: { number: number };
}

async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { code: number; data: T };
    if (body.code !== 200) throw new Error('bad response');
    return body.data;
  } finally {
    clearTimeout(timer);
  }
}

async function download(scope: QuranScope): Promise<Verse[]> {
  let editions: { ayahs: ApiAyah[] }[];
  if (scope.kind === 'surah') {
    editions = await getJson<{ ayahs: ApiAyah[] }[]>(`${API}/surah/${scope.n}/editions/${EDITIONS.join(',')}`);
  } else {
    editions = await Promise.all(EDITIONS.map((e) => getJson<{ ayahs: ApiAyah[] }>(`${API}/juz/${scope.n}/${e}`)));
  }
  const [ar, en, ur] = editions;
  return ar.ayahs.map((a, i) => {
    const surah = a.surah?.number ?? scope.n;
    return {
      surah,
      ayah: a.numberInSurah,
      key: `${surah}:${a.numberInSurah}`,
      arabic: stripBismillah(surah, a.numberInSurah, a.text),
      english: en.ayahs[i]?.text ?? '',
      urdu: ur.ayahs[i]?.text ?? '',
      ruku: a.ruku,
      page: a.page,
      juz: a.juz,
    };
  });
}

async function remember(id: string, verses: Verse[]) {
  try {
    const raw = await AsyncStorage.getItem(CACHE_INDEX);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [id, ...list.filter((x) => x !== id)];
    const drop = next.slice(KEEP);
    await AsyncStorage.setItem(CACHE + id, JSON.stringify(verses));
    await AsyncStorage.setItem(CACHE_INDEX, JSON.stringify(next.slice(0, KEEP)));
    if (drop.length) await AsyncStorage.multiRemove(drop.map((x) => CACHE + x));
  } catch {
    // A full phone just means it is fetched again next time.
  }
}

/** Verses for a para or surah: from the phone if saved, otherwise downloaded and saved. */
export async function getVerses(scope: QuranScope): Promise<Verse[]> {
  const id = scopeId(scope);
  try {
    const raw = await AsyncStorage.getItem(CACHE + id);
    if (raw) {
      const verses = JSON.parse(raw) as Verse[];
      if (Array.isArray(verses) && verses.length) return verses;
    }
  } catch {
    // fall through to download
  }
  const verses = await download(scope);
  await remember(id, verses);
  return verses;
}

/** Split verses into reader pages, one per ruku. A ruku that began in the previous para is
 * joined to the first page, so the count matches the para's ruku count in the list. */
export function groupByRuku(verses: Verse[], expected?: number): Verse[][] {
  const pages: Verse[][] = [];
  for (const v of verses) {
    const last = pages[pages.length - 1];
    if (last && last[0].ruku === v.ruku) last.push(v);
    else pages.push([v]);
  }
  while (expected && pages.length > expected && pages.length > 1) pages.splice(0, 2, [...pages[0], ...pages[1]]);
  return pages;
}

/** "Al-Baqara 2:253 – 3:92" for a list of verses. */
export function rangeLabel(verses: Verse[]): string {
  if (!verses.length) return '';
  const a = verses[0];
  const b = verses[verses.length - 1];
  return `${SURAHS[a.surah - 1][0]} ${a.key} – ${b.key}`;
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const arabicNumber = (n: number) => String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);

/** Named verses shown as a tag on the card (only well-known names). */
export const VERSE_NAMES: Record<string, string> = { '2:255': 'Ayat al-Kursi' };
