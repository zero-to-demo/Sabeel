/**
 * Which way the phone points, from its compass (expo-location's heading watch).
 * Never prompts by itself: `enable()` asks for location permission when the user taps it.
 * The heading stays on the phone.
 */
import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type HeadingStatus = 'loading' | 'unsupported' | 'needsPermission' | 'live';

export function useHeading() {
  const [status, setStatus] = useState<HeadingStatus>(Platform.OS === 'web' ? 'unsupported' : 'loading');
  const [heading, setHeading] = useState<number | null>(null);
  /** Android 0 (unreliable) – 3 (high). Low means the compass wants calibrating. */
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    let sub: Location.LocationSubscription | null = null;
    (async () => {
      const perm = await Location.getForegroundPermissionsAsync();
      if (!alive) return;
      if (!perm.granted) {
        setStatus('needsPermission');
        return;
      }
      try {
        sub = await Location.watchHeadingAsync((h) => {
          const deg = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
          setHeading(deg);
          setAccuracy(h.accuracy);
        });
        if (!alive) sub.remove();
        else setStatus('live');
      } catch {
        if (alive) setStatus('unsupported');
      }
    })();
    return () => {
      alive = false;
      sub?.remove();
    };
  }, [tries]);

  const enable = useCallback(async () => {
    const res = await Location.requestForegroundPermissionsAsync();
    if (res.granted) setTries((n) => n + 1);
  }, []);

  return { status, heading, accuracy, enable };
}
