/**
 * Prayer tracking: mark/unmark prayers, qaza, daily and monthly progress.
 * Screens should go through the hooks; this file is for logic that needs no React.
 */
import {
  DailyProgress,
  DayKey,
  DayRecord,
  HijriDate,
  MonthlyProgress,
  PrayerName,
  PrayerTimesResult,
  PRAYERS,
} from '../types/prayer';
import { daysBetween } from './dateUtils';
import { daysOfMonth, hijriForDayKey, monthName } from './islamicDateService';
import { brightnessForCount, countPrayers } from './lampService';
import { isPrayerAvailable, statusForMark } from './prayerService';
import { getDay, getDays, Scope, updateDay } from './storageService';

/** Used until the content team supplies each day's dhikr target. */
export const DEFAULT_DHIKR_TARGET = 33;

export type ToggleResult =
  | { ok: true; day: DayRecord; marked: boolean }
  | { ok: false; reason: 'not_started' | 'future_day' };

/**
 * Tick or untick a prayer.
 * - `today` is the current app day (getCurrentDayKey); `times` are today's prayer times.
 * - On today, a prayer opens when its time begins (unless `demo`).
 * - Marked within its window → on time; marked later → qaza. Both add 20%.
 * - Past days can always be marked (they are saved as qaza), future days never.
 */
export async function togglePrayer(args: {
  dayKey: DayKey;
  prayer: PrayerName;
  today: DayKey;
  times: PrayerTimesResult;
  now?: Date;
  scope?: Scope;
  demo?: boolean;
}): Promise<ToggleResult> {
  const { dayKey, prayer, today, times, scope = 'real', demo = false } = args;
  const now = args.now ?? new Date();
  const offset = daysBetween(today, dayKey);
  if (offset > 0) return { ok: false, reason: 'future_day' };
  if (offset === 0 && !demo && !isPrayerAvailable(prayer, times, now)) {
    return { ok: false, reason: 'not_started' };
  }

  let marked = false;
  const day = await updateDay(
    dayKey,
    (d) => {
      const prayers = { ...d.prayers };
      if (prayers[prayer]) {
        delete prayers[prayer];
        marked = false;
      } else {
        prayers[prayer] = {
          prayer,
          // A past day's windows have all closed (its next Fajr has passed), so it is qaza.
          status: demo ? 'on_time' : offset < 0 ? 'qaza' : statusForMark(prayer, times, now),
          markedAt: now.toISOString(),
        };
        marked = true;
      }
      return { ...d, prayers };
    },
    scope,
  );
  return { ok: true, day, marked };
}

/** Set the dhikr counter for a day (the hook handles +1 taps). */
export function setDhikrCount(dayKey: DayKey, count: number, scope: Scope = 'real') {
  return updateDay(dayKey, (d) => ({ ...d, dhikrCount: Math.max(0, Math.floor(count)) }), scope);
}

export function incrementDhikr(dayKey: DayKey, by = 1, scope: Scope = 'real') {
  return updateDay(dayKey, (d) => ({ ...d, dhikrCount: Math.max(0, d.dhikrCount + by) }), scope);
}

/** Saved record + the values screens show. Pure: no storage. */
export function toDailyProgress(
  record: DayRecord,
  opts: { today: DayKey; hijri: HijriDate; dhikrTarget?: number },
): DailyProgress {
  const { completed, onTime, qaza } = countPrayers(record.prayers);
  const target = opts.dhikrTarget ?? DEFAULT_DHIKR_TARGET;
  const offset = daysBetween(opts.today, record.dayKey);
  return {
    dayKey: record.dayKey,
    hijri: opts.hijri,
    prayers: record.prayers,
    completedCount: completed,
    onTimeCount: onTime,
    qazaCount: qaza,
    brightness: brightnessForCount(completed),
    dhikrCount: record.dhikrCount,
    dhikrComplete: target > 0 && record.dhikrCount >= target,
    isFuture: offset > 0,
    isToday: offset === 0,
  };
}

export async function getDailyProgress(args: {
  dayKey: DayKey;
  today: DayKey;
  adjustment?: number;
  dhikrTarget?: number;
  scope?: Scope;
}): Promise<DailyProgress> {
  const record = await getDay(args.dayKey, args.scope);
  return toDailyProgress(record, {
    today: args.today,
    hijri: hijriForDayKey(args.dayKey, args.adjustment),
    dhikrTarget: args.dhikrTarget,
  });
}

/** One street: every day of a Hijri month with its lamp. */
export async function getMonthlyProgress(args: {
  hijriYear: number;
  hijriMonth: number;
  today: DayKey;
  adjustment?: number;
  dhikrTarget?: number;
  scope?: Scope;
}): Promise<MonthlyProgress> {
  const { hijriYear, hijriMonth, today, adjustment = 0, scope } = args;
  const keys = daysOfMonth(hijriYear, hijriMonth, adjustment);
  const records = await getDays(keys, scope);
  const days = records.map((r, i) =>
    toDailyProgress(r, {
      today,
      hijri: { year: hijriYear, month: hijriMonth, day: i + 1 },
      dhikrTarget: args.dhikrTarget,
    }),
  );
  return {
    hijriYear,
    hijriMonth,
    monthName: monthName(hijriMonth),
    length: keys.length,
    days,
    litDays: days.filter((d) => d.completedCount > 0).length,
    fullDays: days.filter((d) => d.completedCount === PRAYERS.length).length,
    totalPrayers: days.reduce((n, d) => n + d.completedCount, 0),
  };
}
