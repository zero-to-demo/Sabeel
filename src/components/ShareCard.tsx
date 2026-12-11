/**
 * The street as a picture to share (Figma 142:20610 Story · Night, 142:22258 Story · Dawn,
 * 142:23892 Post · Night, 142:25540 Post · Dawn). Fixed 360-wide canvas so the saved
 * image looks the same on every phone. Shows only lamps and counts: no name, no prayer details.
 */
import { forwardRef } from 'react';
import { type HostInstance, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import DawnCrescent from '../assets/art/share/dawnCrescent.svg';
import DawnGlowViolet from '../assets/art/share/dawnGlowViolet.svg';
import DawnGlowWarm from '../assets/art/share/dawnGlowWarm.svg';
import DawnSkyline from '../assets/art/share/dawnSkylinePost.svg';
import DawnWire from '../assets/art/share/dawnWirePost.svg';
import NightCrescent from '../assets/art/share/nightCrescent.svg';
import NightGlowViolet from '../assets/art/share/nightGlowViolet.svg';
import NightGlowWarm from '../assets/art/share/nightGlowWarm.svg';
import NightSkyline from '../assets/art/share/nightSkylineStory.svg';
import NightWire from '../assets/art/share/nightWireStory.svg';
import { fonts } from '../theme';
import type { MonthlyProgress } from '../types/prayer';
import { LampArt } from './lamp/Lamp';
import { Icon } from './ui';

export type ShareLook = 'night' | 'dawn';
export type ShareShape = 'story' | 'post';

export const SHARE_W = 360;
export const SHARE_H: Record<ShareShape, number> = { story: 640, post: 450 };

const LAMP_W = 30.4;
const LAMP_H = 38;
/** Lamps hang lower toward the middle of each wire (Figma strand, 10 lamps per wire). */
const SAG = [0, 6.69, 11.71, 15.05, 16.73, 16.73, 15.05, 11.71, 6.69, 0];

const LOOKS = {
  night: {
    sky: ['#0E0C30', '#241C6A', '#4E2C73'],
    text: '#FFFFFF',
    accent: '#FFC83D',
    statBg: 'rgba(255,255,255,0.10)',
    statBorder: 'rgba(255,255,255,0.18)',
    statLabel: '#CFCBF5',
    ctaBg: '#FFC83D',
    ctaText: '#1C1A33',
    star: 'rgba(255,255,255,0.75)',
  },
  dawn: {
    sky: ['#FFFAF2', '#F6EAF6', '#E4DBFB'],
    text: '#1C1A33',
    accent: '#E39A00',
    statBg: 'rgba(255,255,255,0.75)',
    statBorder: '#EEEAF6',
    statLabel: '#5D5A78',
    ctaBg: '#514BD9',
    ctaText: '#FFFFFF',
    star: 'rgba(124,107,255,0.45)',
  },
};

/** Figma positions per shape. */
const LAYOUT = {
  story: {
    glowWarm: 430,
    glowViolet: 192,
    crescent: [270, 74],
    brandY: 33,
    overlineY: 82,
    wires: [268, 344, 420],
    wireH: 24,
    lampDrop: 6.07,
    sag: 1,
    statsY: 496,
    statH: 52,
    statV: 20,
    skylineY: 557,
    skylineH: 82.8,
    ctaY: 576,
  },
  post: {
    glowWarm: 240,
    glowViolet: 135,
    crescent: [280, -4],
    brandY: 20,
    overlineY: 52,
    wires: [118, 180, 242],
    wireH: 18,
    lampDrop: 4.3,
    sag: 0.75,
    statsY: 318,
    statH: 46,
    statV: 17,
    skylineY: 390,
    skylineH: 60,
    ctaY: 387,
  },
};

const STARS = [
  [201.9, 29.8],
  [182.3, 20.3],
  [147.9, 73.4],
  [27.6, 128.6],
  [56.9, 144.6],
  [18, 242.3],
  [159.9, 246.6],
  [198.1, 173.3],
  [354.8, 115],
  [118.9, 39.6],
  [126, 20.5],
  [318.3, 121.4],
  [80.6, 116.2],
  [116.9, 113],
];

export const ShareCard = forwardRef<
  HostInstance,
  {
    month: MonthlyProgress;
    look: ShareLook;
    shape: ShareShape;
    showFace: boolean;
  }
>(function ShareCard({ month: m, look, shape, showFace }, ref) {
  const c = LOOKS[look];
  const L = LAYOUT[shape];
  const H = SHARE_H[shape];
  const story = shape === 'story';
  const night = look === 'night';
  const over = m.todayIndex === null;
  const overline = over ? `${m.monthName.toUpperCase()} ${m.hijriYear}` : `DAY ${m.daysSoFar} OF ${m.length} · ${m.monthName.toUpperCase()} ${m.hijriYear}`;
  const verb = m.litDays === 0 ? 'is waiting' : 'is glowing';
  const Wire = night ? NightWire : DawnWire;
  const Skyline = night ? NightSkyline : DawnSkyline;
  const Crescent = night ? NightCrescent : DawnCrescent;
  const GlowWarm = night ? NightGlowWarm : DawnGlowWarm;
  const GlowViolet = night ? NightGlowViolet : DawnGlowViolet;
  // Post stars sit in the top band only.
  const stars = story ? STARS : STARS.slice(0, 12).map(([x, y]) => [x, y * 0.42]);

  return (
    <View ref={ref} collapsable={false} style={{ width: SHARE_W, height: H, overflow: 'hidden' }}>
      <Svg width={SHARE_W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`sky-${look}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.sky[0]} />
            <Stop offset="0.45" stopColor={c.sky[1]} />
            <Stop offset="1" stopColor={c.sky[2]} />
          </LinearGradient>
        </Defs>
        <Rect width={SHARE_W} height={H} fill={`url(#sky-${look})`} />
      </Svg>
      <View style={[styles.abs, { left: -70, top: L.glowWarm }]}>
        <GlowWarm />
      </View>
      <View style={[styles.abs, { left: 190, top: L.glowViolet }]}>
        <GlowViolet />
      </View>
      {stars.map(([x, y], i) => (
        <View key={i} style={[styles.star, { left: x, top: y, backgroundColor: c.star }]} />
      ))}
      <View style={[styles.abs, { left: L.crescent[0], top: L.crescent[1] }]}>
        <Crescent />
      </View>

      <View style={[styles.brand, { top: L.brandY }]}>
        <Icon name="lantern" size={20} color={c.accent} />
        <Text style={[styles.brandText, { color: c.text }]}>Sabeel</Text>
      </View>
      <Text style={[styles.overline, { top: L.overlineY, color: c.accent }]}>{overline}</Text>
      {story ? (
        <>
          <Text style={[styles.h1, { top: 104, color: c.text }]}>My street</Text>
          <Text style={[styles.h2, { top: 154, color: c.accent }]}>{verb}</Text>
        </>
      ) : (
        <View style={styles.postTitle}>
          <Text style={[styles.h1Post, { color: c.text }]}>My street</Text>
          <Text style={[styles.h2Post, { color: c.accent }]}>{verb}</Text>
        </View>
      )}

      {L.wires.map((wy, row) => (
        <View key={row} style={[styles.abs, { left: 0, top: wy }]}>
          <Wire width={SHARE_W} height={L.wireH} />
        </View>
      ))}
      {m.days.map((d, i) => {
        const row = Math.floor(i / 10);
        const col = i % 10;
        const x = 13.6 + col * 33.6;
        const y = L.wires[row] + L.lampDrop + SAG[col] * L.sag;
        return (
          <View key={d.dayKey}>
            <View style={[styles.abs, { left: x, top: y, opacity: d.isFuture ? 0.45 : 1 }]}>
              <LampArt brightness={d.brightness} gold={d.dhikrComplete} showFace={showFace} size={LAMP_W} />
            </View>
            {d.isToday && (
              <View style={[styles.today, { left: x - 1, top: y + LAMP_H + 3 }]}>
                <Text style={styles.todayText}>today</Text>
              </View>
            )}
          </View>
        );
      })}

      <View style={[styles.stats, { top: L.statsY }]}>
        {[
          [`${m.daysSoFar}/${m.length}`, 'days'],
          [`${m.fullDays}`, 'radiant'],
          [`${m.goldDays}`, 'gold stars'],
        ].map(([v, l]) => (
          <View
            key={l}
            style={[
              styles.stat,
              {
                height: L.statH,
                backgroundColor: c.statBg,
                borderColor: c.statBorder,
              },
            ]}
          >
            <Text style={[styles.statV, { fontSize: L.statV, color: c.text }]}>{v}</Text>
            <Text style={[styles.statL, { color: c.statLabel }]}>{l}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.abs, { left: 0, top: L.skylineY }]}>
        <Skyline width={SHARE_W} height={L.skylineH} />
      </View>
      <View style={[styles.cta, { top: L.ctaY, backgroundColor: c.ctaBg, shadowColor: c.ctaBg }]}>
        <Text style={[styles.ctaText, { color: c.ctaText }]}>Light your own street</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  star: { position: 'absolute', width: 3, height: 3, borderRadius: 1.5 },
  brand: {
    position: 'absolute',
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandText: { fontFamily: fonts.heading, fontSize: 17 },
  overline: {
    position: 'absolute',
    left: 20,
    fontFamily: fonts.bold,
    fontSize: 10.5,
    letterSpacing: 1.26,
  },
  h1: {
    position: 'absolute',
    left: 20,
    fontFamily: fonts.heading,
    fontSize: 46,
    lineHeight: 50,
  },
  h2: {
    position: 'absolute',
    left: 20,
    fontFamily: fonts.serif,
    fontSize: 52,
    lineHeight: 54,
  },
  postTitle: {
    position: 'absolute',
    left: 20,
    top: 66,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  h1Post: { fontFamily: fonts.heading, fontSize: 31, lineHeight: 38 },
  h2Post: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 40 },
  today: {
    position: 'absolute',
    width: 34,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#FFC83D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayText: { fontFamily: fonts.bold, fontSize: 8, color: '#1C1A33' },
  stats: {
    position: 'absolute',
    left: 20,
    width: 320,
    flexDirection: 'row',
    gap: 8,
  },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statV: { fontFamily: fonts.heading },
  statL: { fontFamily: fonts.medium, fontSize: 10 },
  cta: {
    position: 'absolute',
    left: 90.5,
    width: 179,
    height: 39,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  ctaText: { fontFamily: fonts.bold, fontSize: 13.5 },
});
