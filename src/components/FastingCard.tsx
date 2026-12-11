/**
 * Suhoor & Iftar card on Today during Ramadan (Figma "Fasting card", 120:17760).
 * A dashed wire runs from suhoor (Fajr) to iftar (Maghrib); the gold part and the sun
 * follow the clock. The wire, dots and sun are the designer's SVGs; the gold part is the
 * same curve, cut where the sun is.
 */
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import DotIftar from '../assets/art/fasting/dotIftar.svg';
import DotSuhoor from '../assets/art/fasting/dotSuhoor.svg';
import SunNow from '../assets/art/fasting/sunNow.svg';
import Wire from '../assets/art/fasting/wire.svg';
import type { FastingState } from '../services/fastingService';
import { fonts, radius, shadow, useTheme } from '../theme';
import { formatTime } from '../utils/format';
import { Chip, IconTile, SectionHead, Txt } from './ui';

/** The wire in the 300×38 "sky-wire" box: M12 32 C104 0 196 0 288 32 (fitted to the Figma layers). */
const P0 = [12, 32];
const P1 = [104, 0];
const P2 = [196, 0];
const P3 = [288, 32];
const SKY_W = 300;
const SKY_H = 38;

const lerp = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** The start of the wire up to t (de Casteljau), and the point at t. */
function wireUpTo(t: number) {
  const a = lerp(P0, P1, t);
  const b = lerp(P1, P2, t);
  const c = lerp(P2, P3, t);
  const ab = lerp(a, b, t);
  const bc = lerp(b, c, t);
  const end = lerp(ab, bc, t);
  return { d: `M${P0[0]} ${P0[1]}C${a[0]} ${a[1]} ${ab[0]} ${ab[1]} ${end[0]} ${end[1]}`, end };
}

export function FastingCard({ state }: { state: FastingState }) {
  const { colors } = useTheme();
  const t = Math.min(1, Math.max(0, state.progress));
  const { d, end } = wireUpTo(t);

  return (
    <View
      style={{ gap: 10 }}
      accessible
      accessibilityLabel={`Suhoor ends ${formatTime(state.suhoorEnds)}. Iftar starts ${formatTime(state.iftar)}. ${state.countdown}.`}
    >
      <SectionHead title="Suhoor &" serif="Iftar" right={<Chip label={state.countdown} />} />
      <View style={[styles.card, { backgroundColor: colors.surface }, shadow.row]}>
        <View style={styles.sky}>
          <View style={styles.wire}>
            <Wire />
          </View>
          {t > 0 && (
            <Svg width={SKY_W} height={SKY_H} style={StyleSheet.absoluteFill}>
              <Path d={d} stroke="#F4B23A" strokeWidth={3} strokeLinecap="round" fill="none" />
            </Svg>
          )}
          <View style={[styles.dot, { left: 7 }]}>
            <DotSuhoor />
          </View>
          <View style={[styles.dot, { left: 283 }]}>
            <DotIftar />
          </View>
          <View style={[styles.sun, { left: end[0] - 18, top: end[1] - 18 }]}>
            <SunNow />
          </View>
        </View>
        <View style={styles.times}>
          <View style={[styles.side, { justifyContent: 'flex-start' }]}>
            <IconTile name="moonStar" bg={colors.lilac} color={colors.textAccent} size={32} iconSize={18} round={11} />
            <View>
              <Txt v="caption" color={colors.textMuted}>
                Suhoor ends
              </Txt>
              <Txt v="h3" style={styles.time}>
                {formatTime(state.suhoorEnds)}
              </Txt>
            </View>
          </View>
          <View style={[styles.side, { justifyContent: 'flex-end' }]}>
            <View>
              <Txt v="caption" color={colors.textMuted}>
                Iftar starts
              </Txt>
              <Txt v="h3" style={styles.time}>
                {formatTime(state.iftar)}
              </Txt>
            </View>
            <IconTile name="sunset" bg={colors.peach} color={colors.qaza} size={32} iconSize={18} round={11} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.row, paddingTop: 10, paddingBottom: 12, paddingHorizontal: 14, gap: 8, overflow: 'hidden' },
  sky: { width: SKY_W, height: SKY_H, alignSelf: 'center' },
  // Figma places the wire's 278×26 SVG so its ends land on (12,32) and (288,32).
  wire: { position: 'absolute', left: 11, top: 7 },
  dot: { position: 'absolute', top: 27 },
  sun: { position: 'absolute' },
  times: { flexDirection: 'row', gap: 10 },
  side: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { fontFamily: fonts.semibold },
});
