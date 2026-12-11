/**
 * Saved ayahs and hadith (the reader's bookmark). Stored on the phone only.
 * Ids are "ayah:<day>" / "hadith:<day>", the content day 1–30.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getSaved, toggleSaved } from '../services/storageService';

export type SavedKind = 'ayah' | 'hadith';
export const savedId = (kind: SavedKind, day: number) => `${kind}:${day}`;

export function parseSavedId(id: string): { kind: SavedKind; day: number } | null {
  const [kind, d] = id.split(':');
  const day = Number(d);
  if ((kind !== 'ayah' && kind !== 'hadith') || !Number.isInteger(day) || day < 1 || day > 30) return null;
  return { kind, day };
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
