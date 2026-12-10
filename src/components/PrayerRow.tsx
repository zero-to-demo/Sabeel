/**
 * One prayer (Figma "Prayer row", 25:91). The whole 72 dp row is the tap target.
 * Locked → Open → Prayed (+20% light); after its time, Missed → Qaza. Tap again to undo.
 */
import { Pressable, StyleSheet, View } from 'react-native';
import { PRAYER_LABELS } from '../services/prayerService';
import type { PrayerName, PrayerSlot } from '../types/prayer';
import { formatTime } from '../utils/format';
import { prayerTile, radius, shadow, useTheme } from '../theme';
import { Check, CheckState, Chip, IconTile, Txt } from './ui';
import type { IconName } from './iconSet';

export const PRAYER_ICONS: Record<PrayerName, IconName> = {
  fajr: 'sunrise',
  zuhr: 'sun',
  asr: 'sunDim',
  maghrib: 'sunset',
  isha: 'moonStar',
};

interface Props {
  slot: PrayerSlot;
  onPress: (slot: PrayerSlot) => void;
  /** Demo rows read "Now · open in demo". */
  demo?: boolean;
  /** Past days (street): rows don't say "tap when done". */
  past?: boolean;
}

export function PrayerRow({ slot, onPress, demo, past }: Props) {
  const { colors } = useTheme();
  const name = PRAYER_LABELS[slot.prayer].en;
  const time = formatTime(slot.start);
  const state = slot.state;
  const locked = state === 'locked';

  const check: CheckState =
    state === 'prayed' ? 'checked' : state === 'qaza' ? 'qaza' : state === 'missed' ? 'missed' : locked ? 'locked' : 'unchecked';

  let line = time;
  let lineColor = colors.textMuted;
  if (locked) line = past ? time : `Opens ${time}`;
  else if (state === 'open') line = demo ? 'Now · open in demo' : past ? time : `${time} · tap when done`;
  else if (state === 'qaza') line = 'Marked later';
  else if (state === 'missed') {
    line = 'Passed · tap to save as qaza';
    lineColor = colors.qaza;
  }

  const tile = locked ? colors.surfaceMuted : prayerTile(colors)[slot.prayer];
  const iconColor = locked ? colors.locked : slot.prayer === 'isha' ? colors.textAccent : colors.textPrimary;
  const highlight = state === 'open' && slot.isNow;

  const a11y =
    state === 'prayed'
      ? `${name}, lit. Tap to undo.`
      : state === 'qaza'
        ? `${name}, saved as qaza. Tap to undo.`
        : state === 'missed'
          ? `${name}, passed. Tap to save as qaza.`
          : locked
            ? `${name}, opens at ${time}`
            : `${name}, ${time}. Tap when done.`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: locked, checked: state === 'prayed' || state === 'qaza' }}
      disabled={locked}
      onPress={() => onPress(slot)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.surface },
        shadow.row,
        highlight && { borderWidth: 2, borderColor: colors.primary, paddingLeft: 10, paddingRight: 12, paddingVertical: 10 },
        pressed && { opacity: 0.85 },
      ]}
    >
      <IconTile name={PRAYER_ICONS[slot.prayer]} bg={tile} color={iconColor} />
      <View style={styles.text}>
        <View style={styles.nameRow}>
          <Txt v="h2" color={locked ? colors.textMuted : colors.textPrimary}>
            {name}
          </Txt>
          {state === 'prayed' && <Chip label="+20% light" tone="lit" />}
          {state === 'qaza' && <Chip label="Qaza" tone="qaza" />}
          {state === 'open' && slot.isNow && <Chip label="Now" tone="now" />}
        </View>
        <Txt v="small" color={lineColor} numberOfLines={1}>
          {line}
        </Txt>
      </View>
      <Check state={check} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 12, paddingRight: 14, paddingVertical: 12, borderRadius: radius.row, minHeight: 72 },
  text: { flex: 1, gap: 2, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
