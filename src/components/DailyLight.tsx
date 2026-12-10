/**
 * "Daily light" cards (Figma 74:10171 / 74:10190 / 74:10204), filled from the content
 * team's data. On Today the Arabic is clamped to 3 lines and the translation to 5;
 * "Read" opens the full text.
 */
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { isScholarVerified } from '../services/hadithService';
import type { Ayah, Dhikr, Hadith } from '../types/content';
import { radius, useTheme } from '../theme';
import type { IconName } from './iconSet';
import { Chip, Icon, IconTile, Txt } from './ui';

interface ShellProps {
  bg: string;
  icon: IconName;
  iconColor: string;
  title: string;
  titleColor: string;
  badge?: ReactNode;
  children: ReactNode;
  reference: string;
  action: string;
  onPress: () => void;
}

function Shell({ bg, icon, iconColor, title, titleColor, badge, children, reference, action, onPress }: ShellProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${action}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: bg }, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.header}>
        <IconTile name={icon} bg={colors.surface} color={iconColor} size={32} iconSize={18} round={10} />
        <Txt v="overline" color={titleColor} style={{ flex: 1 }}>
          {title}
        </Txt>
        {badge}
      </View>
      {children}
      <View style={styles.footer}>
        <Txt v="caption" color={colors.textMuted} style={{ flex: 1 }}>
          {reference}
        </Txt>
        <View style={[styles.open, { backgroundColor: colors.surface }]}>
          <Txt v="button">{action}</Txt>
          <Icon name="arrowRight" size={16} />
        </View>
      </View>
    </Pressable>
  );
}

function Arabic({ text, lines }: { text: string; lines?: number }) {
  return (
    <Txt v="arabic" numberOfLines={lines} style={styles.arabic}>
      {text}
    </Txt>
  );
}

function ReviewBadge({ item }: { item: { review: { status: string } } }) {
  return isScholarVerified(item) ? null : <Chip label="Pending review" tone="muted" />;
}

export function DhikrCard({ dhikr, count, onPress }: { dhikr: Dhikr; count: number; onPress: () => void }) {
  const { colors } = useTheme();
  const pct = Math.min(1, count / dhikr.target);
  return (
    <Shell
      bg={colors.goldSoft}
      icon="sparkle"
      iconColor={colors.textOnGold}
      title="DHIKR OF THE DAY"
      titleColor={colors.textOnGold}
      badge={<Chip label={`${count} / ${dhikr.target}`} tone="gold" />}
      reference={`${dhikr.source} · ${count} of ${dhikr.target}`}
      action="Count"
      onPress={onPress}
    >
      <Arabic text={dhikr.arabic} lines={3} />
      <Txt v="h3">{dhikr.transliteration}</Txt>
      <Txt v="small" color={colors.textMuted} numberOfLines={5}>
        {dhikr.english}
      </Txt>
      <View style={[styles.track, { backgroundColor: colors.surface }]}>
        <View style={[styles.fill, { backgroundColor: colors.gold, width: `${pct * 100}%` }]} />
      </View>
    </Shell>
  );
}

export function AyahCard({ ayah, onPress }: { ayah: Ayah; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Shell
      bg={colors.lilac}
      icon="book"
      iconColor={colors.textAccent}
      title="AYAH OF THE DAY"
      titleColor={colors.textAccent}
      badge={<ReviewBadge item={ayah} />}
      reference={ayah.reference}
      action="Read"
      onPress={onPress}
    >
      <Arabic text={ayah.arabic} lines={3} />
      <Txt v="body" numberOfLines={5}>
        “{ayah.english}”
      </Txt>
    </Shell>
  );
}

export function HadithCard({ hadith, onPress }: { hadith: Hadith; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Shell
      bg={colors.mint}
      icon="heart"
      iconColor={colors.textAccent}
      title="HADITH OF THE DAY"
      titleColor={colors.textAccent}
      badge={hadith.grade ? <Chip label={hadith.grade} tone="muted" /> : undefined}
      reference={hadith.reference}
      action="Read"
      onPress={onPress}
    >
      <Arabic text={hadith.arabic} lines={3} />
      <Txt v="body" numberOfLines={5}>
        “{hadith.english}”
      </Txt>
      <ReviewBadge item={hadith} />
    </Shell>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, paddingHorizontal: 18, paddingVertical: 16, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  arabic: { textAlign: 'right', writingDirection: 'rtl' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 2 },
  open: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40, paddingLeft: 14, paddingRight: 10, borderRadius: radius.pill },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
