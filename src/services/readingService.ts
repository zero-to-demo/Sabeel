/**
 * Quran reading progress and reader settings, stored on the phone only (cleared by Reset all data).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuranScope } from './quranService';

const KEY = 'sabeel:v1:quran:reading';

export interface ReadingPlace {
  scope: QuranScope;
  /** Reader page (ruku index within the scope), 0-based. */
  page: number;
  /** Ayah key the reader marked or was on, e.g. "2:255". */
  key?: string;
  /** Mushaf page number for "Page 42 of 604". */
  mushafPage?: number;
  /** Pages in the scope, for the progress bar. */
  pages?: number;
}

export interface ReaderSettings {
  /** Arabic size step 0–4. */
  size: number;
  translation: boolean;
  lang: 'en' | 'ur';
  keepAwake: boolean;
}

export interface Reading {
  last: ReadingPlace | null;
  parasDone: number[];
  settings: ReaderSettings;
}

export const DEFAULT_READING: Reading = {
  last: null,
  parasDone: [],
  settings: { size: 2, translation: true, lang: 'en', keepAwake: false },
};

export async function getReading(): Promise<Reading> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_READING;
    const r = JSON.parse(raw) as Partial<Reading>;
    return {
      last: r.last ?? null,
      parasDone: Array.isArray(r.parasDone) ? r.parasDone.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30) : [],
      settings: { ...DEFAULT_READING.settings, ...(r.settings ?? {}) },
    };
  } catch {
    return DEFAULT_READING;
  }
}

let queue: Promise<unknown> = Promise.resolve();

/** Change the stored reading state; changes run one at a time. */
export function updateReading(change: (r: Reading) => Reading): Promise<Reading> {
  const run = queue.then(async () => {
    const next = change(await getReading());
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    return next;
  });
  queue = run.catch(() => undefined);
  return run;
}

export const ARABIC_SIZES = [22, 25, 28, 32, 36];
