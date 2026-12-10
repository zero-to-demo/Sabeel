/**
 * What happens when a prayer row is tapped, shared by Today and Day detail:
 * open → lit (+20%) with an Undo toast; missed → "Save as qaza?" sheet; lit/qaza → undo.
 */
import * as Haptics from 'expo-haptics';
import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import type { ToastData } from '../components/Toast';
import { PRAYER_LABELS } from '../services/prayerService';
import type { PrayerName, PrayerSlot } from '../types/prayer';
import type { PrayerTracking } from './usePrayerTracking';

const tap = (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS !== 'web') Haptics.impactAsync(style).catch(() => {});
};

export function usePrayerActions(t: PrayerTracking) {
  const [qaza, setQaza] = useState<PrayerName | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const show = (message: string, onUndo?: () => void) => setToast({ id: Date.now(), message, onUndo });

  const flip = useCallback(
    async (prayer: PrayerName) => {
      const name = PRAYER_LABELS[prayer].en;
      const res = await t.toggle(prayer);
      if (!res.ok) {
        show(res.reason === 'future_day' ? 'This day hasn’t come yet' : `${name} hasn’t started yet`);
        return;
      }
      if (res.marked) {
        tap(Haptics.ImpactFeedbackStyle.Medium);
        const rec = res.day.prayers[prayer];
        show(rec?.status === 'qaza' ? `${name} saved as qaza · +20% light` : `${name} lit · +20% light`, () => t.toggle(prayer));
      } else {
        tap(Haptics.ImpactFeedbackStyle.Light);
        show(`${name} unmarked`, () => t.toggle(prayer));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t.toggle],
  );

  const onRowPress = useCallback(
    (slot: PrayerSlot) => {
      if (slot.state === 'missed') setQaza(slot.prayer);
      else flip(slot.prayer);
    },
    [flip],
  );

  return {
    onRowPress,
    qaza,
    confirmQaza: () => {
      if (qaza) flip(qaza);
      setQaza(null);
    },
    cancelQaza: () => setQaza(null),
    toast,
    clearToast: useCallback(() => setToast(null), []),
  };
}
