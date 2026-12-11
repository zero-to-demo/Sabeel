/**
 * Qibla compass (Figma 134:20130 Qibla, 134:20250 Aligned, 134:20372 Calibrate).
 * The dial turns with the phone so N stays north; the Kaaba sits on the rim at the Qibla
 * bearing and the dashed guide runs to it from Noor. Uses the saved location, works offline.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import Dial from '../assets/art/qibla/dial.svg';
import DialAligned from '../assets/art/qibla/dialAligned.svg';
import DialInner from '../assets/art/qibla/dialInner.svg';
import Figure8 from '../assets/art/qibla/figure8.svg';
import Glow from '../assets/art/qibla/glow.svg';
import HeadingPointer from '../assets/art/qibla/headingPointer.svg';
import KaabaGlow from '../assets/art/qibla/kaabaGlow.svg';
import Ticks from '../assets/art/qibla/ticks.svg';
import { Lamp } from '../components/lamp/Lamp';
import { Screen } from '../components/Screen';
import { Sheet } from '../components/Sheet';
import type { IconName } from '../components/iconSet';
import { Button, Icon, Txt } from '../components/ui';
import { useHeading } from '../hooks/useHeading';
import { useSabeel } from '../hooks/SabeelProvider';
import { locationLabel } from '../services/locationService';
import { distanceToKaabaKm, qiblaBearing, turnHint } from '../services/qiblaService';
import { shadow, useTheme } from '../theme';

/** The compass stage in the card, in Figma's 328 × 340 coordinates. */
const STAGE_W = 328;
const STAGE_H = 340;
const CX = 164;
const CY = 160;
const DIAL = 256;
const R_LETTERS = 90;
const R_KAABA = 128;
const R_GUIDE = 98;
const GOLD = '#FFD15C';

/** Point at `r` from the centre, `deg` clockwise from straight up. */
const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a) };
};

export function QiblaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const app = useSabeel();
  const compass = useHeading();
  const [calibrate, setCalibrate] = useState(false);

  const { latitude, longitude } = app.location;
  const qibla = qiblaBearing(latitude, longitude);
  const km = distanceToKaabaKm(latitude, longitude);
  const live = compass.status === 'live' && compass.heading !== null;
  // Without a compass the dial stays north-up and shows where the Qibla is.
  const heading = live ? (compass.heading as number) : 0;
  const hint = turnHint(qibla, heading);
  const aligned = live && hint.aligned;

  const kaaba = polar(qibla - heading, R_KAABA);
  const guideEnd = polar(qibla - heading, R_GUIDE);
  const letters: { l: string; deg: number }[] = [
    { l: 'N', deg: 0 },
    { l: 'E', deg: 90 },
    { l: 'S', deg: 180 },
    { l: 'W', deg: 270 },
  ];

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={styles.header}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="overline" color={colors.textAccent}>
              QIBLA COMPASS
            </Txt>
            <View style={styles.title}>
              <Txt v="h1">Find the</Txt>
              <Txt v="serif" color={colors.textAccent}>
                Qibla
              </Txt>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Location: ${locationLabel(app.location)}. Change`}
            onPress={() => router.push('/prefs/location')}
            style={[styles.pill, { backgroundColor: colors.surface }, shadow.pill]}
          >
            <Icon name="mapPin" size={16} color={colors.textAccent} />
            <Txt v="caption" numberOfLines={1} style={{ maxWidth: 120 }}>
              {locationLabel(app.location)}
            </Txt>
          </Pressable>
        </View>

        <View
          style={[styles.card, { backgroundColor: colors.night }]}
          accessible
          accessibilityLabel={live ? `${hint.label}. Qibla ${Math.round(qibla)} degrees, you face ${Math.round(heading)} degrees.` : `The Qibla is ${Math.round(qibla)} degrees from north.`}
        >
          <View style={styles.stage}>
            <View style={styles.glow}>
              <Glow />
            </View>
            <View style={[styles.dial, { transform: [{ rotate: `${-heading}deg` }] }]}>
              {aligned ? <DialAligned /> : <Dial />}
              <View style={styles.dialInner}>
                <DialInner />
              </View>
              <View style={styles.ticks}>
                <Ticks />
              </View>
            </View>
            {letters.map(({ l, deg }) => {
              const p = polar(deg - heading, R_LETTERS);
              return (
                <Txt key={l} v="button" color={l === 'N' ? '#FF8F7A' : colors.textOnNight} style={[styles.letter, { left: p.x - 10, top: p.y - 10 }]}>
                  {l}
                </Txt>
              );
            })}
            <Svg width={STAGE_W} height={STAGE_H} style={StyleSheet.absoluteFill}>
              <Line x1={CX} y1={CY} x2={guideEnd.x} y2={guideEnd.y} stroke={GOLD} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="1 6" />
            </Svg>
            {aligned && (
              <View style={[styles.kaabaGlow, { left: kaaba.x - 35, top: kaaba.y - 35 }]}>
                <KaabaGlow />
              </View>
            )}
            <View style={[styles.kaaba, { left: kaaba.x - 15, top: kaaba.y - 15 }]}>
              <View style={styles.kaabaBand} />
              <View style={styles.kaabaDoor} />
            </View>
            <View style={styles.pointer}>
              <HeadingPointer />
            </View>
            <View style={styles.noor}>
              <Lamp brightness={aligned ? 100 : 60} size={64} still />
            </View>
            <View style={styles.hintRow}>
              {compass.status === 'needsPermission' ? (
                <Hint label="Turn on compass" icon="compass" bg={GOLD} color={colors.textOnGold} onPress={compass.enable} />
              ) : !live ? (
                <Hint label={compass.status === 'loading' ? 'Starting compass…' : 'Compass works on your phone'} bg={colors.nightRaised} color={colors.textOnNight} />
              ) : aligned ? (
                <Hint label={hint.label} icon="checkCircle" iconFirst bg={colors.mint} color={colors.textSuccess} />
              ) : (
                <Hint label={hint.label} icon="arrowRight" flip={!hint.right} bg={GOLD} color={colors.textOnGold} />
              )}
            </View>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat value={`${Math.round(qibla)}°`} label="Qibla" />
          <Stat value={live ? `${Math.round(heading)}°` : '—'} label="You face" />
          <Stat value={Math.round(km).toLocaleString('en-US')} label="km to Mecca" />
        </View>

        <View style={[styles.tip, { backgroundColor: aligned ? colors.mint : colors.lilac }]}>
          <Icon name={aligned ? 'checkCircle' : 'info'} size={20} color={aligned ? colors.textSuccess : colors.textAccent} />
          <Txt v="small" style={{ flex: 1 }}>
            {aligned
              ? 'Hold steady. You’re facing the Qibla.'
              : compass.status === 'unsupported'
                ? `Face ${Math.round(qibla)}° from north. Open Sabeel on your phone to use the compass.`
                : 'Hold your phone flat, away from metal. Works offline.'}
          </Txt>
        </View>

        <Pressable accessibilityRole="button" onPress={() => setCalibrate(true)} style={styles.link}>
          <Icon name="refresh" size={18} color={colors.textAccent} />
          <Txt v="button" color={colors.textAccent}>
            Compass looks off? Calibrate
          </Txt>
        </Pressable>
      </Screen>

      <Sheet visible={calibrate} onClose={() => setCalibrate(false)}>
        <View style={styles.sheetBody}>
          <Figure8 />
          <Txt v="h2">Calibrate your compass</Txt>
          <Txt v="small" color={colors.textMuted} style={{ textAlign: 'center' }}>
            Wave your phone in a figure 8 a few times until the compass settles.
          </Txt>
        </View>
        <Button label="Done" onPress={() => setCalibrate(false)} />
      </Sheet>
    </View>
  );
}

function Hint({ label, icon, bg, color, flip, iconFirst, onPress }: { label: string; icon?: IconName; bg: string; color: string; flip?: boolean; iconFirst?: boolean; onPress?: () => void }) {
  const glyph = icon ? (
    <View style={flip ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Icon name={icon} size={18} color={color} />
    </View>
  ) : null;
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined} style={[styles.hint, { backgroundColor: bg }]}>
      {iconFirst && glyph}
      <Txt v="button" color={color}>
        {label}
      </Txt>
      {!iconFirst && glyph}
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.border }, shadow.row]}>
      <Txt v="h2">{value}</Txt>
      <Txt v="caption" color={colors.textMuted}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 10, paddingRight: 12, paddingVertical: 8, borderRadius: 999 },
  card: { height: STAGE_H, borderRadius: 32, overflow: 'hidden', alignItems: 'center' },
  stage: { width: STAGE_W, height: STAGE_H },
  // Figma: 300 glow at (14,10) drawn with a 20% bleed, so its 420 SVG starts at (-46,-50).
  glow: { position: 'absolute', left: -46, top: -50 },
  dial: { position: 'absolute', left: CX - DIAL / 2, top: CY - DIAL / 2, width: DIAL, height: DIAL },
  dialInner: { position: 'absolute', left: 53, top: 53 },
  ticks: { position: 'absolute', left: 5.26, top: 5.26 },
  letter: { position: 'absolute', width: 20, height: 20, textAlign: 'center' },
  kaabaGlow: { position: 'absolute' },
  kaaba: { position: 'absolute', width: 30, height: 30, borderRadius: 9, borderWidth: 2, borderColor: GOLD, backgroundColor: '#0B0A1F', overflow: 'hidden' },
  kaabaBand: { position: 'absolute', left: -2, top: 6, width: 30, height: 6, backgroundColor: GOLD },
  kaabaDoor: { position: 'absolute', left: 15, top: 15, width: 6, height: 10, borderRadius: 2, backgroundColor: 'rgba(255,209,92,0.85)' },
  pointer: { position: 'absolute', left: 155, top: 10 },
  noor: { position: 'absolute', left: 132, top: 120 },
  hintRow: { position: 'absolute', top: 296, left: 0, right: 0, alignItems: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 12 },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4 },
  sheetBody: { alignItems: 'center', gap: 12 },
});
