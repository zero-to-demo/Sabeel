/**
 * Shared types for Sabeel's core logic.
 * The frontend imports from here; change these only after telling the team.
 */

export const PRAYERS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYERS)[number];

/** 'on_time' = marked inside the prayer's window; 'qaza' = marked after it ended. */
export type PrayerStatus = 'on_time' | 'qaza';

/** One prayer the user has marked as prayed. An unmarked prayer has no record. */
export interface PrayerRecord {
  prayer: PrayerName;
  status: PrayerStatus;
  /** ISO timestamp of when the user ticked it. */
  markedAt: string;
}

/**
 * An app day runs from Fajr to the next Fajr. It is keyed by the civil date
 * (device local time) on which that Fajr falls: "YYYY-MM-DD".
 * Isha prayed at 1 AM on the 11th therefore belongs to day "…-10".
 */
export type DayKey = string;

export interface HijriDate {
  year: number;
  /** 1 = Muharram … 9 = Ramadan … 12 = Dhu al-Hijjah */
  month: number;
  day: number;
}

/** What is saved on the device for one app day. */
export interface DayRecord {
  dayKey: DayKey;
  prayers: Partial<Record<PrayerName, PrayerRecord>>;
  dhikrCount: number;
}

/** Brightness in steps of 20: 0, 20, 40, 60, 80, 100. */
export type LampBrightness = 0 | 20 | 40 | 60 | 80 | 100;

/** A day as the screens need it: saved record plus derived values. */
export interface DailyProgress {
  dayKey: DayKey;
  hijri: HijriDate;
  prayers: Partial<Record<PrayerName, PrayerRecord>>;
  completedCount: number;
  onTimeCount: number;
  qazaCount: number;
  brightness: LampBrightness;
  dhikrCount: number;
  /** Dhikr target reached: the lamp's light turns gold. Brightness is unchanged. */
  dhikrComplete: boolean;
  /** True for days after today: nothing can be marked yet. */
  isFuture: boolean;
  isToday: boolean;
}

/** One street: an Islamic month of 29 or 30 lamps. */
export interface MonthlyProgress {
  hijriYear: number;
  hijriMonth: number;
  monthName: string;
  /** 29 or 30 */
  length: number;
  days: DailyProgress[];
  /** Days with at least one prayer marked. */
  litDays: number;
  /** Days with all five prayers marked ("radiant"). */
  fullDays: number;
  totalPrayers: number;
  /** Days whose dhikr target was reached ("gold stars"). */
  goldDays: number;
  /** "14/30 days": today's day number, or the full length once the month is over. */
  daysSoFar: number;
  /** 1-based day number of today in this month, or null if today is not in it. */
  todayIndex: number | null;
  /** The month has ended (today is after its last day). */
  isFinished: boolean;
  /** Show the Eid street: Ramadan with every lamp radiant. */
  isEid: boolean;
  /** Show "A fresh street": today is day 1 of this month. */
  isNewMonth: boolean;
}

/** Times for one app day, plus the next day's Fajr that closes Isha. */
export interface PrayerTimesResult {
  dayKey: DayKey;
  fajr: Date;
  sunrise: Date;
  zuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  nextFajr: Date;
}

/**
 * The five states of a prayer row (Figma "Prayer row states"):
 * locked → open → prayed, or open → missed → qaza.
 */
export type PrayerRowState = 'locked' | 'open' | 'prayed' | 'missed' | 'qaza';

/** One row of the Today screen. */
export interface PrayerSlot {
  prayer: PrayerName;
  /** When the prayer's time begins. */
  start: Date;
  /** When it ends (next prayer, sunrise for Fajr, next Fajr for Isha). */
  end: Date;
  /** The checkbox can be used: the prayer's time has begun (or demo mode). */
  available: boolean;
  /** Which of the five row designs to show. */
  state: PrayerRowState;
  /** Its time is running right now: the "Now" badge. True for every row in demo. */
  isNow: boolean;
  record?: PrayerRecord;
}

/** Noor's face, from 0% to 100% light. */
export type NoorMood = 'sleeping' | 'waking' | 'calm' | 'happy' | 'glowing' | 'radiant';

/** How to draw Noor for a given brightness (values from the Figma handoff). */
export interface LampLook {
  brightness: LampBrightness;
  mood: NoorMood;
  glassColor: string;
  /** 0–1 */
  shineOpacity: number;
  /** 0–1 */
  glowOpacity: number;
  showBlush: boolean;
  showSparkles: boolean;
  /** Dhikr target reached: gold star (hides the finial) and gold frame. */
  goldStar: boolean;
  frameColor: string | null;
  /** Settings → "Show Noor's face". */
  showFace: boolean;
}

/** One past or current street, for the "Your streets" list. */
export interface StreetSummary {
  hijriYear: number;
  hijriMonth: number;
  monthName: string;
  length: number;
  /** Days so far: today's day number for the current month, the full length for past months. */
  daysSoFar: number;
  radiantDays: number;
  goldDays: number;
  isCurrent: boolean;
  /** One brightness per day so far, for the row of small lamps. */
  brightness: LampBrightness[];
}

export type CalculationMethodName =
  | 'Karachi'
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'UmmAlQura'
  | 'NorthAmerica'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'Singapore'
  | 'Turkey'
  | 'Tehran'
  | 'MoonsightingCommittee';

export type AsrMadhab = 'hanafi' | 'shafi';

export interface SavedLocation {
  mode: 'auto' | 'city';
  /** City id from CITIES when mode is 'city', or a label for auto. */
  label: string;
  latitude: number;
  longitude: number;
}

export interface UserSettings {
  /** null until the user grants location or picks a city. */
  location: SavedLocation | null;
  method: CalculationMethodName;
  madhab: AsrMadhab;
  /** Days added to the calculated Islamic date for moon sighting: -2 … 2. */
  hijriAdjustment: number;
  /** Master switch "Prayer reminders". Off = no reminders, per-prayer choices are kept. */
  remindersEnabled: boolean;
  /** Reminder 15 minutes before each prayer, on or off per prayer. */
  reminders: Record<PrayerName, boolean>;
  reminderMinutesBefore: number;
  /** Qaza reminder: a nudge shortly after a prayer's time ends if it was not marked. */
  qazaReminders: boolean;
  /** 'system' is the design's "Auto". */
  theme: 'system' | 'light' | 'dark';
  /** Settings → "Show Noor's face". Off = classic lanterns. */
  showLampFaces: boolean;
  language: 'en' | 'ur';
  /** Shown the welcome screen already. */
  onboarded: boolean;
}
