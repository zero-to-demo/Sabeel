/**
 * Saved items (bookmarks). Stored on the phone only.
 * Ids: "ayah:<day>" / "hadith:<day>" for the Ayah and Hadith of the day (content day 1–30),
 * "quran:<surah>:<ayah>" for a Quran verse, "hbook:<collection>:<book>:<number>" for a hadith.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getSaved, toggleSaved } from '../services/storageService';

export type SavedKind = 'ayah' | 'hadith';
export const savedId = (kind: SavedKind, day: number) => `${kind}:${day}`;
export const quranSavedId = (surah: number, ayah: number) => `quran:${surah}:${ayah}`;
export const hadithSavedId = (collection: string, book: number, n: number) => `hbook:${collection}:${book}:${n}`;

export type SavedItem =
  | { kind: SavedKind; day: number }
  | { kind: 'quran'; surah: number; ayah: number }
  | { kind: 'hbook'; collection: string; book: number; n: number };

const int = (s: string | undefined) => (s && /^\d+$/.test(s) ? Number(s) : NaN);

export function parseSavedId(id: string): SavedItem | null {
  const [kind, a, b, c] = id.split(':');
  if (kind === 'ayah' || kind === 'hadith') {
    const day = int(a);
    return Number.isInteger(day) && day >= 1 && day <= 30 && b === undefined ? { kind, day } : null;
  }
  if (kind === 'quran') {
    const surah = int(a);
    const ayah = int(b);
    return surah >= 1 && surah <= 114 && ayah >= 1 && ayah <= 286 ? { kind, surah, ayah } : null;
  }
  if (kind === 'hbook') {
    const book = int(b);
    const n = int(c);
    return /^[a-z]+$/.test(a ?? '') && book >= 1 && n >= 1 ? { kind, collection: a, book, n } : null;
  }
  return null;
}

export function useSaved() {
  const [saved, setSaved] = useState<string[]>([]);
  // Re-read whenever the screen comes into view, so the list and the bookmark agree.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getSaved().then((list) => alive && setSaved(list));
      return () => {
        alive = false;
      };
    }, []),
  );
  const toggle = useCallback(async (id: string) => {
    const next = await toggleSaved(id);
    setSaved(next);
    return next.includes(id);
  }, []);
  return { saved, toggle };
}
