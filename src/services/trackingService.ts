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
  StreetSummary,
} from '../types/prayer';
import { daysBetween } from './dateUtils';
import { daysOfMonth, hijriForDayKey, monthId, monthName, RAMADAN } from './islamicDateService';
import { brightnessForCount, countPrayers } from './lampService';
import { isPrayerAvailable, statusForMark } from './prayerService';
import { getDay, getDays, listSavedDayKeys, Scope, updateDay } from './storageService';

/** One target for every day, or a lookup per day (each day's dhikr has its own count). */
export type DhikrTarget = number | ((dayKey: DayKey) => number);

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
  opts: { today: DayKey; hijri: HijriDate; dhikrTarget?: DhikrTarget },
): DailyProgress {
  const { completed, onTime, qaza } = countPrayers(record.prayers);
  const target =
    typeof opts.dhikrTarget === 'function' ? opts.dhikrTarget(record.dayKey) : (opts.dhikrTarget ?? DEFAULT_DHIKR_TARGET);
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
  dhikrTarget?: DhikrTarget;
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
  dhikrTarget?: DhikrTarget;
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
  const todayPos = keys.indexOf(today);
  const isFinished = daysBetween(keys[keys.length - 1], today) > 0;
  const fullDays = days.filter((d) => d.completedCount === PRAYERS.length).length;
  return {
    hijriYear,
    hijriMonth,
    monthName: monthName(hijriMonth),
    length: keys.length,
    days,
    litDays: days.filter((d) => d.completedCount > 0).length,
    fullDays,
    totalPrayers: days.reduce((n, d) => n + d.completedCount, 0),
    goldDays: days.filter((d) => d.dhikrComplete).length,
    daysSoFar: todayPos >= 0 ? todayPos + 1 : isFinished ? keys.length : 0,
    todayIndex: todayPos >= 0 ? todayPos + 1 : null,
    isFinished,
    isEid: hijriMonth === RAMADAN && fullDays === keys.length,
    isNewMonth: todayPos === 0,
  };
}

/**
 * "Your streets": the current month first, then every earlier month that has
 * any saved progress, newest first.
 */
export async function getStreetHistory(args: {
  today: DayKey;
  adjustment?: number;
  dhikrTarget?: DhikrTarget;
  scope?: Scope;
}): Promise<StreetSummary[]> {
  const { today, adjustment = 0, scope } = args;
  const current = hijriForDayKey(today, adjustment);
  const ids = new Set<string>([monthId(current.year, current.month)]);
  for (const key of await listSavedDayKeys(scope)) {
    if (daysBetween(today, key) > 0) continue;
    const h = hijriForDayKey(key, adjustment);
    ids.add(monthId(h.year, h.month));
  }
  const months = [...ids].sort().reverse();
  const out: StreetSummary[] = [];
  for (const id of months) {
    const [year, month] = id.split('-').map(Number);
    const m = await getMonthlyProgress({ hijriYear: year, hijriMonth: month, today, adjustment, dhikrTarget: args.dhikrTarget, scope });
    out.push({
      hijriYear: year,
      hijriMonth: month,
      monthName: m.monthName,
      length: m.length,
      daysSoFar: m.daysSoFar,
      radiantDays: m.fullDays,
      goldDays: m.goldDays,
      isCurrent: year === current.year && month === current.month,
      brightness: m.days.slice(0, m.daysSoFar).map((d) => d.brightness),
    });
  }
  return out;
}
