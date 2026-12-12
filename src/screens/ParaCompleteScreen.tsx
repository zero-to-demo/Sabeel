/** Para complete (Figma 182:47728): a calm pause after the last ruku of a para. */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ContinueGlow1 from '../assets/art/library/continueGlow1.svg';
import ContinueGlow2 from '../assets/art/library/continueGlow2.svg';
import MedalCore from '../assets/art/library/medalCore.svg';
import MedalOuter from '../assets/art/library/medalOuter.svg';
import { Txt } from '../components/ui';
import { PARAS } from '../data/quranIndex';
import { useReading } from '../hooks/useReading';
import { fonts, useTheme } from '../theme';

export function ParaCompleteScreen() {
  const { para } = useLocalSearchParams<{ para?: string }>();
  const n = Math.min(30, Math.max(1, Number(para) || 1));
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { reading } = useReading();
  const done = reading.parasDone.length;
  const pct = Math.round((done / 30) * 100);

  return (
    <View style={[styles.root, { backgroundColor: colors.night, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }]}>
      <ContinueGlow1 width={360} height={360} style={{ position: 'absolute', left: 120, top: -120 }} />
      <ContinueGlow2 width={380} height={380} style={{ position: 'absolute', left: -120, top: 420 }} />
      <View style={styles.medal}>
        <MedalOuter width={160} height={160} style={StyleSheet.absoluteFill} />
        <MedalCore width={188} height={188} style={{ position: 'absolute', left: -14, top: -14 }} />
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <Txt style={{ fontFamily: fonts.heading, fontSize: 64, color: colors.textOnGold }}>{n}</Txt>
        </View>
      </View>
      <Txt style={[styles.title, { color: colors.textOnNight }]}>Para {n} complete</Txt>
      <Txt v="serif" color={colors.gold} style={{ textAlign: 'center' }}>
        {PARAS[n - 1][0]}
      </Txt>
      <Txt v="small" color={colors.textOnNightMuted} style={{ textAlign: 'center', maxWidth: 260 }}>
        Take a breath. Carry on when you are ready.
      </Txt>
      <View style={styles.progressCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt v="caption" style={{ fontSize: 13 }} color={colors.textOnNight}>
            {done} of 30 paras read
          </Txt>
          <Txt v="caption" style={{ fontSize: 13 }} color={colors.gold}>
            {pct}%
          </Txt>
        </View>
        <View style={styles.track}>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.gold, width: `${pct}%` }} />
        </View>
      </View>
      <View style={{ flex: 1 }} />
      {n < 30 ? (
        <Pressable accessibilityRole="button" onPress={() => router.replace({ pathname: '/quran/read', params: { para: String(n + 1) } })} style={[styles.cta, { backgroundColor: colors.gold }]}>
          <Txt style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.textOnGold }}>
            Start Para {n + 1} · {PARAS[n][0]}
          </Txt>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => router.replace('/quran')} style={styles.back}>
        <Txt v="button" color={colors.textOnNight}>
          Back to all paras
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', paddingHorizontal: 24, gap: 12, overflow: 'hidden' },
  medal: { width: 160, height: 160, marginBottom: 20 },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, textAlign: 'center' },
  progressCard: { alignSelf: 'stretch', marginTop: 20, borderRadius: 22, padding: 17, gap: 10, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden' },
  cta: { alignSelf: 'stretch', height: 49, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  back: { height: 44, alignItems: 'center', justifyContent: 'center' },
});
