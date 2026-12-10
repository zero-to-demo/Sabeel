import {
  LampBrightness,
  LampLook,
  NoorMood,
  PrayerName,
  PrayerRecord,
  PRAYERS,
} from '../types/prayer';

/** Light each marked prayer adds. Qaza adds the same as on time. */
export const LIGHT_PER_PRAYER = 20;

/** 0 → 0%, 1 → 20%, … 5 → 100%. Counts outside 0–5 are clamped. */
export function brightnessForCount(count: number): LampBrightness {
  const n = Math.max(0, Math.min(PRAYERS.length, Math.floor(count)));
  return (n * LIGHT_PER_PRAYER) as LampBrightness;
}

/** Brightness for a day's saved prayers. */
export function brightnessForPrayers(
  prayers: Partial<Record<PrayerName, PrayerRecord>>,
): LampBrightness {
  return brightnessForCount(countPrayers(prayers).completed);
}

export function countPrayers(prayers: Partial<Record<PrayerName, PrayerRecord>>) {
  let onTime = 0;
  let qaza = 0;
  for (const name of PRAYERS) {
    const r = prayers[name];
    if (!r) continue;
    if (r.status === 'qaza') qaza++;
    else onTime++;
  }
  return { completed: onTime + qaza, onTime, qaza };
}

/** 0–1, handy for SVG opacity: brightness / 100. */
export function brightnessToOpacity(brightness: LampBrightness): number {
  return brightness / 100;
}

// --- Noor, the lamp (values from the Figma "Developer handoff" page)

/** Index = number of prayers lit (0–5). */
export const NOOR_MOODS: readonly NoorMood[] = ['sleeping', 'waking', 'calm', 'happy', 'glowing', 'radiant'];
const GLASS = ['#3A3770', '#5E5390', '#9A6F92', '#E08E7A', '#F7B35C', '#FFCB4D'];
const SHINE = [0, 0.15, 0.3, 0.45, 0.6, 0.8];
const GLOW = [0, 0.28, 0.42, 0.58, 0.78, 1];
export const GOLD_FRAME = '#FFC23D';
/** Street lamps are drawn at this scale; future days at this opacity. */
export const STREET_LAMP_SCALE = 0.38;
export const FUTURE_LAMP_OPACITY = 0.32;
/** Spring animation between states. */
export const LAMP_ANIMATION_MS = 450;

/** "Noor is calm", "Noor was happy". */
export function moodForBrightness(brightness: LampBrightness): NoorMood {
  return NOOR_MOODS[brightness / LIGHT_PER_PRAYER];
}

/** Everything needed to draw Noor's SVG layers for one day. */
export function lampLook(
  brightness: LampBrightness,
  opts: { dhikrComplete?: boolean; showFace?: boolean } = {},
): LampLook {
  const i = brightness / LIGHT_PER_PRAYER;
  const goldStar = !!opts.dhikrComplete;
  return {
    brightness,
    mood: NOOR_MOODS[i],
    glassColor: GLASS[i],
    shineOpacity: SHINE[i],
    glowOpacity: GLOW[i],
    showBlush: brightness >= 60,
    showSparkles: brightness === 100,
    goldStar,
    frameColor: goldStar ? GOLD_FRAME : null,
    showFace: opts.showFace ?? true,
  };
}

/** For the "Save Asr as qaza?" sheet: "Noor goes from happy to glowing". */
export function moodChangeIfMarked(completedCount: number): { from: NoorMood; to: NoorMood } {
  return {
    from: moodForBrightness(brightnessForCount(completedCount)),
    to: moodForBrightness(brightnessForCount(completedCount + 1)),
  };
}
