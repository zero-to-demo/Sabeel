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
  /** Days with all five prayers marked. */
  fullDays: number;
  totalPrayers: number;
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

/** One row of the Today screen. */
export interface PrayerSlot {
  prayer: PrayerName;
  /** When the prayer's time begins. */
  start: Date;
  /** When it ends (next prayer, sunrise for Fajr, next Fajr for Isha). */
  end: Date;
  /** The checkbox can be used: the prayer's time has begun (or demo mode). */
  available: boolean;
  record?: PrayerRecord;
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
  /** Reminder 15 minutes before each prayer, on or off per prayer. */
  reminders: Record<PrayerName, boolean>;
  reminderMinutesBefore: number;
  theme: 'system' | 'light' | 'dark';
  language: 'en' | 'ur';
  /** Shown the welcome screen already. */
  onboarded: boolean;
}
