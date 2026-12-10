/** "Save Asr as qaza?" (Figma 32:5903). Same 20% light; nothing ever resets. */
import { View } from 'react-native';
import { PRAYER_LABELS } from '../services/prayerService';
import type { NoorMood, PrayerName } from '../types/prayer';
import { useTheme } from '../theme';
import { Sheet } from './Sheet';
import { Button, IconTile, Txt } from './ui';
import { PRAYER_ICONS } from './PrayerRow';

export function QazaSheet({ prayer, dayNumber, change, onConfirm, onCancel }: { prayer: PrayerName | null; dayNumber: number; change: { from: NoorMood; to: NoorMood }; onConfirm: () => void; onCancel: () => void }) {
  const { colors } = useTheme();
  const name = prayer ? PRAYER_LABELS[prayer].en : '';
  return (
    <Sheet visible={!!prayer} onClose={onCancel}>
      {prayer && <IconTile name={PRAYER_ICONS[prayer]} bg={colors.peach} color={colors.qaza} size={56} />}
      <View style={{ gap: 6 }}>
        <Txt v="h1">Save {name} as qaza?</Txt>
        <Txt v="body" color={colors.textMuted}>
          It adds the same 20% light to Day {dayNumber}.{change.from !== change.to ? ` Noor goes from ${change.from} to ${change.to}.` : ''}
        </Txt>
      </View>
      <Button label="Save as qaza" variant="glow" onPress={onConfirm} />
      <Button label="Not now" variant="ghost" onPress={onCancel} />
    </Sheet>
  );
}
