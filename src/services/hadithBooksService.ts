/**
 * Hadith books for the Hadith screens. Text comes from the open hadith-api
 * (github.com/fawazahmed0/hadith-api, served by jsDelivr): Arabic and English for every hadith,
 * with the grades scholars gave where the data has them. Nothing about the user is sent.
 * Recently opened books are kept on the phone.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HADITH_COLLECTIONS, type HadithCollection } from '../data/hadithIndex';

const API = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const CACHE = 'sabeel:v1:hadith:book:';
const CACHE_INDEX = 'sabeel:v1:hadith:book-index';
const KEEP = 8;
const TIMEOUT_MS = 20_000;

export interface HadithGrade {
  grade: string;
  by: string;
}

export interface HadithItem {
  number: number;
  arabic: string;
  english: string;
  /** "Ibn 'Umar", parsed from "Narrated Ibn 'Umar:" when the text starts that way. */
  narrator: string | null;
  grades: HadithGrade[];
}

export const collectionById = (id: string): HadithCollection | undefined => HADITH_COLLECTIONS.find((c) => c.id === id);

export function bookInfo(c: HadithCollection, book: number) {
  return c.books.find((b) => b[0] === book);
}

/** The grade shown on a hadith. Bukhari and Muslim are the two Sahih collections; for the Sunan
 * the grade comes from the data (Al-Albani first when present), never guessed. */
export function gradeLabel(c: HadithCollection, h: HadithItem): { label: string; by: string | null } | null {
  if (c.kind === 'sahih') return { label: 'Sahih', by: null };
  const g = h.grades.find((x) => /albani/i.test(x.by)) ?? h.grades[0];
  return g ? { label: g.grade, by: g.by } : null;
}

function splitNarrator(text: string): { narrator: string | null; body: string } {
  const m = text.match(/^\s*Narrated\s+([^:]{2,80}):\s*/);
  if (!m) return { narrator: null, body: text.trim() };
  return { narrator: m[1].trim(), body: text.slice(m[0].length).trim() };
}

interface ApiHadith {
  hadithnumber: number;
  text: string;
  grades?: { name: string; grade: string }[];
}

async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function download(collection: string, book: number): Promise<HadithItem[]> {
  const [en, ar] = await Promise.all([
    getJson<{ hadiths: ApiHadith[] }>(`${API}/eng-${collection}/sections/${book}.json`),
    getJson<{ hadiths: ApiHadith[] }>(`${API}/ara-${collection}/sections/${book}.json`),
  ]);
  const arabic = new Map(ar.hadiths.map((h) => [h.hadithnumber, h.text]));
  return en.hadiths
    .filter((h) => h.text && h.text.trim())
    .map((h) => {
      const { narrator, body } = splitNarrator(h.text);
      return {
        number: h.hadithnumber,
        arabic: (arabic.get(h.hadithnumber) ?? '').trim(),
        english: body,
        narrator,
        grades: (h.grades ?? []).filter((g) => g.grade).map((g) => ({ grade: g.grade.trim(), by: g.name })),
      };
    });
}

async function remember(id: string, items: HadithItem[]) {
  try {
    const raw = await AsyncStorage.getItem(CACHE_INDEX);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [id, ...list.filter((x) => x !== id)];
    await AsyncStorage.setItem(CACHE + id, JSON.stringify(items));
    await AsyncStorage.setItem(CACHE_INDEX, JSON.stringify(next.slice(0, KEEP)));
    const drop = next.slice(KEEP);
    if (drop.length) await AsyncStorage.multiRemove(drop.map((x) => CACHE + x));
  } catch {
    // fetched again next time
  }
}

export async function getBook(collection: string, book: number): Promise<HadithItem[]> {
  const id = `${collection}:${book}`;
  try {
    const raw = await AsyncStorage.getItem(CACHE + id);
    if (raw) {
      const items = JSON.parse(raw) as HadithItem[];
      if (Array.isArray(items) && items.length) return items;
    }
  } catch {
    // download instead
  }
  const items = await download(collection, book);
  await remember(id, items);
  return items;
}

/** Topic chips on the Hadith screen open the Bukhari book on that topic. */
export const TOPICS: { label: string; book: number }[] = [
  { label: 'Prayer', book: 8 },
  { label: 'Fasting', book: 30 },
  { label: 'Charity', book: 24 },
  { label: 'Knowledge', book: 3 },
  { label: 'Character', book: 78 },
  { label: 'Family', book: 67 },
  { label: 'Dua', book: 80 },
];
