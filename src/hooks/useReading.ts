/** Quran reading progress and reader settings, re-read whenever a screen comes into view. */
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { DEFAULT_READING, getReading, type Reading, updateReading } from '../services/readingService';

export function useReading() {
  const [reading, setReading] = useState<Reading>(DEFAULT_READING);
  const [loaded, setLoaded] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getReading().then((r) => {
        if (!alive) return;
        setReading(r);
        setLoaded(true);
      });
      return () => {
        alive = false;
      };
    }, []),
  );
  const update = useCallback(async (change: (r: Reading) => Reading) => {
    const next = await updateReading(change);
    setReading(next);
    return next;
  }, []);
  return { reading, loaded, update };
}
