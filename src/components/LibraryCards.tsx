/**
 * Quran and Hadith cards on Today (Figma 169:46450), between the lamp and the fasting card.
 * The Quran card shows where you stopped and how many paras are read.
 */
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Ornament from '../assets/art/library/ornament.svg';
import Ornament2 from '../assets/art/library/ornament2.svg';
import { PARAS } from '../data/quranIndex';
import { useReading } from '../hooks/useReading';
import { scopeTitle } from '../services/quranService';
import { fonts, useTheme } from '../theme';
import type { IconName } from './iconSet';
import { Icon, Txt } from './ui';

export function LibraryCards() {
  const router = useRouter();
  const { colors } = useTheme();
  const { reading } = useReading();
  const last = reading.last;
  const quranSub = last ? `${scopeTitle(last.scope).title} · ${scopeTitle(last.scope).name}` : `Para 1 · ${PARAS[0][0]}`;
  const quranProgress = last?.pages ? (last.page + 1) / last.pages : 0;
  return (
    <View style={styles.row}>
      <LibraryCard bg={colors.lilac} icon="book" arabic="القرآن" title="Quran" sub={quranSub} progress={quranProgress} label={`Quran. ${last ? `Continue ${quranSub}` : 'Start reading'}`} onPress={() => router.push('/quran')} />
      <LibraryCard bg={colors.peach} icon="scholar" arabic="الحديث" title="Hadith" sub="Six collections" label="Hadith. Six collections, with sources" onPress={() => router.push('/hadith')} />
    </View>
  );
}

function LibraryCard({ bg, icon, arabic, title, sub, progress, label, onPress }: { bg: string; icon: IconName; arabic: string; title: string; sub: string; progress?: number; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.card, { backgroundColor: bg }]}>
      <Ornament width={120} height={120} style={{ position: 'absolute', left: 70, top: -34 }} />
      <Ornament2 width={80} height={80} style={{ position: 'absolute', left: 90, top: -14 }} />
      <View style={styles.top}>
        <View style={[styles.badge, { backgroundColor: colors.surface }]}>
          <Icon name={icon} size={18} color={colors.textAccent} />
        </View>
        <Txt style={[styles.arabic, { color: colors.textAccent }]}>{arabic}</Txt>
      </View>
      <View style={{ flex: 1 }} />
      <Txt style={[styles.title, { color: colors.textPrimary }]}>{title}</Txt>
      <Txt style={[styles.sub, { color: colors.textMuted }]} numberOfLines={1}>
        {sub}
      </Txt>
      <View style={[styles.track, { backgroundColor: progress === undefined ? 'transparent' : colors.surface }]}>
        {progress !== undefined && <View style={{ height: 5, borderRadius: 3, backgroundColor: colors.primary, width: `${Math.round(Math.min(1, progress) * 100)}%` }} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, height: 150, borderRadius: 24, padding: 14, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  arabic: { fontFamily: fonts.arabicBold, fontSize: 26, lineHeight: 36, writingDirection: 'rtl' },
  title: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 22 },
  sub: { fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 16 },
  track: { height: 5, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
});
