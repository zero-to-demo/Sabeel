/**
 * The dhikr tap counter. Saves after every tap, so progress survives closing the app.
 *
 *   const { count, increment, complete } = useDhikr(33);
 *   // `target` comes from the day's dhikr content (content team).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { DayKey } from '../types/prayer';
import { getDay } from '../services/storageService';
import { DEFAULT_DHIKR_TARGET, incrementDhikr, setDhikrCount } from '../services/trackingService';
import { useSabeel } from './SabeelProvider';

export function useDhikr(target = DEFAULT_DHIKR_TARGET, dayKey?: DayKey) {
  const app = useSabeel();
  const { markChanged } = app;
  const key = dayKey ?? app.today;
  const [count, setCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const wasComplete = useRef(false);

  useEffect(() => {
    let alive = true;
    getDay(key, app.scope).then((d) => {
      if (!alive) return;
      setCount(d.dhikrCount);
      wasComplete.current = d.dhikrCount >= target;
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [key, app.scope, target]);

  const save = useCallback(
    async (p: Promise<{ dhikrCount: number }>) => {
      const d = await p;
      setCount(d.dhikrCount);
      const complete = d.dhikrCount >= target;
      // Only the street/lamp care about reaching the target (gold light).
      if (complete !== wasComplete.current) {
        wasComplete.current = complete;
        markChanged();
      }
    },
    [target, markChanged],
  );

  const increment = useCallback(() => {
    setCount((c) => c + 1); // instant feedback; the saved value follows
    return save(incrementDhikr(key, 1, app.scope));
  }, [key, app.scope, save]);

  const reset = useCallback(() => save(setDhikrCount(key, 0, app.scope)), [key, app.scope, save]);

  return { count, target, loaded, complete: count >= target, increment, reset };
}
