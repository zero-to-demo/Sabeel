/**
 * Street (Figma 30:1070; Eid 30:2790; New month 30:4514; Past months 32:6055).
 * One lamp per day of the Islamic month, five to a wire. Tap a lamp to open that day.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HeroBlob from '../assets/art/heroBlob.svg';
import Skyline from '../assets/art/skyline.svg';
import SkylineLight from '../assets/art/skylineLight.svg';
import BlobLight1 from '../assets/art/streetBlobLight1.svg';
import BlobLight2 from '../assets/art/streetBlobLight2.svg';
import BlobLight3 from '../assets/art/streetBlobLight3.svg';
import Wire from '../assets/art/wire.svg';
import WireLight from '../assets/art/wireLight.svg';
import { LampArt } from '../components/lamp/Lamp';
import { ShareSheet } from '../components/ShareSheet';
import { Sheet } from '../components/Sheet';
import { Button, Icon, Txt } from '../components/ui';
import { useSabeel } from '../hooks/SabeelProvider';
import { useStreet } from '../hooks/useStreet';
import { FUTURE_LAMP_OPACITY, STREET_LAMP_SCALE } from '../services/lampService';
import type { DailyProgress, StreetSummary } from '../types/prayer';
import { layout, radius, shadow, useTheme } from '../theme';

const STRAND_H = 118;
const LAMP_SIZE = 160 * STREET_LAMP_SCALE; // 60.8 × 76
/** Wire sag: lamps hang lower toward the middle (Figma strand layout). */
const SAG = [12.47, 19.62, 22, 19.62, 12.47];
const STARS = [
  [30, 120],
  [150, 96],
  [330, 150],
  [250, 60],
  [90, 40],
];

/** The street is a night sky in dark mode and a soft dawn in light mode (Figma 30:1070 / 117:10409). */
function useSky() {
  const { colors, dark } = useTheme();
  return dark
    ? { dark, bg: colors.night, raised: colors.nightRaised, text: colors.textOnNight, muted: colors.textOnNightMuted, accent: colors.gold }
    : { dark, bg: colors.canvas, raised: colors.surface, text: colors.textPrimary, muted: colors.textMuted, accent: colors.textAccent };
}

export function StreetScreen() {
  const { colors } = useTheme();
  const sky = useSky();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const app = useSabeel();
  const street = useStreet();
  const [picker, setPicker] = useState(false);
  const [sharing, setSharing] = useState(false);
  const m = street.month;

  const strands: DailyProgress[][] = [];
  if (m) for (let i = 0; i < m.days.length; i += 5) strands.push(m.days.slice(i, i + 5));

  const eid = !!m && street.isCurrentMonth && m.isEid;
  const fresh = !!m && street.isCurrentMonth && m.isNewMonth;

  let subtitle = '';
  if (m) {
    if (!street.isCurrentMonth) subtitle = `${m.monthName} ${m.hijriYear}. ${m.litDays} of ${m.length} days lit.`;
    else if (fresh) subtitle = `Day 1 of ${m.length}. Noor is waiting for Fajr.`;
    else subtitle = `Day ${m.daysSoFar} of ${m.length}. Tap any lamp to see that day.`;
  }

  return (
    <View style={{ flex: 1, backgroundColor: sky.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 32, paddingBottom: layout.tabBarHeight + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.frame}>
          {/* Sky */}
          {sky.dark ? (
            <>
              <HeroBlob width={340} height={340} style={{ position: 'absolute', left: -130, top: -110 - insets.top }} />
              <HeroBlob width={290} height={290} style={{ position: 'absolute', left: 185, top: 270 }} />
              {STARS.map(([x, y], i) => (
                <View key={i} style={[styles.star, { left: x, top: y - 32, backgroundColor: colors.gold }]} />
              ))}
            </>
          ) : (
            <>
              {/* Figma blobs at (-90,-70) 260, (220,300) 220, (-60,620) 200, each drawn with its blur bleed. */}
              <View style={{ position: 'absolute', left: -160, top: -172 - insets.top }}>
                <BlobLight1 />
              </View>
              <View style={{ position: 'absolute', left: 150, top: 198 }}>
                <BlobLight2 />
              </View>
              <View style={{ position: 'absolute', left: -130, top: 518 }}>
                <BlobLight3 />
              </View>
            </>
          )}

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.topRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={m ? `${m.monthName} ${m.hijriYear}. Show your streets` : 'Your streets'}
                onPress={() => setPicker(true)}
                style={[styles.monthPill, { backgroundColor: sky.dark ? colors.nightRaised : colors.lilac }]}
              >
                <Txt v="overline" color={sky.accent}>
                  {m ? `${m.monthName.toUpperCase()} ${m.hijriYear}` : ' '}
                </Txt>
                <Icon name="chevronDown" size={16} color={sky.accent} />
              </Pressable>
              {m && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Share your street"
                  hitSlop={8}
                  onPress={() => setSharing(true)}
                  style={[styles.shareBtn, sky.dark ? { backgroundColor: colors.nightRaised } : [{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }, shadow.row]]}
                >
                  <Icon name="share" size={20} color={sky.text} />
                </Pressable>
              )}
            </View>
            <View style={styles.title}>
              <Txt v="display" color={sky.text}>
                {eid ? 'Eid' : fresh ? 'A fresh' : 'Your'}
              </Txt>
              <Txt v="serifLarge" color={sky.accent}>
                {eid ? 'Mubarak' : 'street'}
              </Txt>
            </View>
            {!!subtitle && !eid && (
              <Txt v="body" color={sky.muted}>
                {subtitle}
              </Txt>
            )}
            {eid && (
              <View style={[styles.eidBanner, { backgroundColor: colors.gold }]}>
                <Icon name="sparkle" size={20} color={colors.textOnGold} />
                <Txt v="body" color={colors.textOnGold} style={{ flex: 1 }}>
                  May Allah accept it from you. Shawwal starts a fresh street, and this one stays here.
                </Txt>
              </View>
            )}
            {eid && app.demo && (
              <Button
                label="Replay demo"
                icon="refresh"
                variant="secondary"
                onNight={sky.dark}
                onPress={() => app.enterDemo().then(() => router.navigate('/'))}
              />
            )}
            {m && (
              <View style={styles.stats}>
                <Stat value={`${m.daysSoFar}/${m.length}`} label="days" />
                <Stat value={`${m.fullDays}`} label="radiant" />
                <Stat value={`${m.goldDays}`} label="gold stars" />
              </View>
            )}
            {!street.isCurrentMonth && (
              <Pressable accessibilityRole="button" onPress={street.goCurrent} style={[styles.back, { backgroundColor: sky.dark ? colors.nightRaised : colors.lilac }]}>
                <Icon name="chevronLeft" size={16} color={sky.dark ? colors.textOnNight : colors.textAccent} />
                <Txt v="caption" color={sky.dark ? colors.textOnNight : colors.textAccent}>
                  Back to this month
                </Txt>
              </Pressable>
            )}
          </View>

          {/* Lamps */}
          <View style={{ marginTop: 20 }}>
            {strands.map((days, s) => (
              <View key={s} style={{ height: STRAND_H }}>
                {sky.dark ? (
                  <Wire width={368} height={44} style={{ position: 'absolute', left: -4, top: 0 }} />
                ) : (
                  <WireLight width={368} height={44} style={{ position: 'absolute', left: -4, top: 0 }} />
                )}
                {days.map((d, i) => (
                  <StreetLamp
                    key={d.dayKey}
                    day={d}
                    number={s * 5 + i + 1}
                    x={7.6 + i * 71}
                    y={SAG[i]}
                    isToday={street.isCurrentMonth && m?.todayIndex === s * 5 + i + 1}
                    showFace={app.settings.showLampFaces}
                    onPress={() => router.push({ pathname: '/day/[dayKey]', params: { dayKey: d.dayKey } })}
                  />
                ))}
              </View>
            ))}
          </View>

          {sky.dark ? <Skyline width={360} height={200} /> : <SkylineLight width={360} height={200} />}
        </View>
      </ScrollView>

      {m && <ShareSheet visible={sharing} onClose={() => setSharing(false)} month={m} showFace={app.settings.showLampFaces} />}

      <PastStreets
        visible={picker}
        history={street.history}
        onClose={() => setPicker(false)}
        onPick={(s) => {
          street.openMonth(s.hijriYear, s.hijriMonth);
          setPicker(false);
        }}
      />
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { colors } = useTheme();
  const sky = useSky();
  return (
    <View style={[styles.stat, { backgroundColor: sky.raised }, !sky.dark && [{ borderWidth: 1, borderColor: colors.border }, shadow.row]]}>
      <Txt v="h2" color={sky.text}>
        {value}
      </Txt>
      <Txt v="caption" color={sky.muted}>
        {label}
      </Txt>
    </View>
  );
}

function StreetLamp({ day, number, x, y, isToday, showFace, onPress }: { day: DailyProgress; number: number; x: number; y: number; isToday: boolean; showFace: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const sky = useSky();
  const future = day.isFuture;
  const label = future
    ? `Day ${number}, not yet`
    : `Day ${number}${isToday ? ', today' : ''}: ${day.completedCount} of 5 prayers${day.dhikrComplete ? ', dhikr complete' : ''}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={future}
      onPress={onPress}
      hitSlop={4}
      style={{ position: 'absolute', left: x, top: y, width: LAMP_SIZE, alignItems: 'center' }}
    >
      <View style={{ opacity: future ? FUTURE_LAMP_OPACITY : 1 }}>
        <LampArt brightness={day.brightness} gold={day.dhikrComplete} showFace={showFace} size={LAMP_SIZE} />
      </View>
      <View style={styles.labelSlot}>
        <View style={[styles.dayLabel, isToday && { backgroundColor: colors.gold }, !isToday && future && { opacity: 0.6 }]}>
          <Txt v="caption" numberOfLines={1} color={isToday ? colors.textOnGold : future ? sky.muted : sky.text}>
            {isToday ? `${number} · today` : number}
          </Txt>
        </View>
      </View>
    </Pressable>
  );
}

function PastStreets({ visible, history, onClose, onPick }: { visible: boolean; history: StreetSummary[]; onClose: () => void; onPick: (s: StreetSummary) => void }) {
  const { colors, dark } = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ gap: 4 }}>
        <View style={styles.pastHead}>
          <View style={[styles.title, { flex: 1 }]}>
            <Txt v="h1">Your</Txt>
            <Txt v="serif" color={colors.textAccent}>
              streets
            </Txt>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={[styles.close, { backgroundColor: colors.surfaceMuted }]}>
            <Icon name="x" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>
        <Txt v="small" color={colors.textMuted}>
          Every month keeps its own street. Tap one to look back.
        </Txt>
      </View>
      <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: 10 }}>
        {history.map((s) => (
          <Pressable
            key={`${s.hijriYear}-${s.hijriMonth}`}
            accessibilityRole="button"
            accessibilityLabel={`${s.monthName} ${s.hijriYear}, ${s.daysSoFar} days, ${s.radiantDays} radiant`}
            onPress={() => onPick(s)}
            style={[
              styles.pastCard,
              dark ? { backgroundColor: colors.night } : { backgroundColor: s.isCurrent ? colors.lilac : colors.surfaceMuted, borderWidth: 1.5, borderColor: s.isCurrent ? colors.primary : 'transparent' },
            ]}
          >
            <View style={styles.pastHead}>
              <Txt v="h3" color={dark ? colors.textOnNight : colors.textPrimary} style={{ flex: 1 }}>
                {s.monthName} {s.hijriYear}
              </Txt>
              {s.isCurrent &&
                (dark ? (
                  <View style={[styles.dayLabel, { backgroundColor: colors.gold }]}>
                    <Txt v="caption" color={colors.textOnGold}>
                      Now
                    </Txt>
                  </View>
                ) : (
                  <Txt v="caption" color={colors.textAccent}>
                    Now
                  </Txt>
                ))}
            </View>
            <View style={styles.miniRow}>
              {s.brightness.slice(0, 15).map((b, i) => (
                <LampArt key={i} brightness={b} size={16} showFace={false} />
              ))}
            </View>
            <Txt v="caption" color={dark ? colors.textOnNightMuted : colors.textMuted}>
              {s.daysSoFar}/{s.length} days · {s.radiantDays} radiant · {s.goldDays} gold stars
            </Txt>
          </Pressable>
        ))}
        {history.length === 0 && (
          <Txt v="body" color={colors.textMuted}>
            Your streets appear here as you light lamps.
          </Txt>
        )}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  frame: { width: 360, alignSelf: 'center' },
  star: { position: 'absolute', width: 2.5, height: 2.5, borderRadius: 2, opacity: 0.8 },
  header: { paddingHorizontal: 16, gap: 8, alignItems: 'flex-start' },
  topRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shareBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  monthPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 12, paddingRight: 8, paddingVertical: 6, borderRadius: radius.pill, minHeight: 28 },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  stats: { flexDirection: 'row', gap: 8, paddingTop: 4, alignSelf: 'stretch' },
  stat: { flex: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  eidBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14, alignSelf: 'stretch' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill },
  labelSlot: { width: 110, alignItems: 'center' },
  dayLabel: { marginTop: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill },
  pastCard: { borderRadius: 24, padding: 16, gap: 10 },
  pastHead: { flexDirection: 'row', alignItems: 'center' },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  miniRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
});
