/**
 * Prayer times, calculated on the device with adhan (works offline).
 * Defaults: University of Karachi method, Hanafi Asr.
 */
import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import {
  AsrMadhab,
  CalculationMethodName,
  DayKey,
  PrayerName,
  PrayerRecord,
  PrayerSlot,
  PrayerStatus,
  PrayerTimesResult,
  PRAYERS,
  SavedLocation,
} from '../types/prayer';
import { addDays, fromDateKey, toDateKey } from './dateUtils';

export interface CalcOptions {
  method: CalculationMethodName;
  madhab: AsrMadhab;
}

export const DEFAULT_CALC: CalcOptions = { method: 'Karachi', madhab: 'hanafi' };

function params({ method, madhab }: CalcOptions) {
  const factory = CalculationMethod[method] ?? CalculationMethod.Karachi;
  const p = factory();
  p.madhab = madhab === 'shafi' ? Madhab.Shafi : Madhab.Hanafi;
  return p;
}

function rawTimes(key: DayKey, loc: Pick<SavedLocation, 'latitude' | 'longitude'>, calc: CalcOptions) {
  return new PrayerTimes(new Coordinates(loc.latitude, loc.longitude), fromDateKey(key), params(calc));
}

/** Times for one app day, including the next Fajr that ends Isha. */
export function getPrayerTimes(
  key: DayKey,
  loc: Pick<SavedLocation, 'latitude' | 'longitude'>,
  calc: CalcOptions = DEFAULT_CALC,
): PrayerTimesResult {
  const t = rawTimes(key, loc, calc);
  const next = rawTimes(addDays(key, 1), loc, calc);
  return {
    dayKey: key,
    fajr: t.fajr,
    sunrise: t.sunrise,
    zuhr: t.dhuhr,
    asr: t.asr,
    maghrib: t.maghrib,
    isha: t.isha,
    nextFajr: next.fajr,
  };
}

/**
 * The app day that `now` belongs to. Before today's Fajr it is still
 * yesterday's day, so Isha after midnight counts for the right day.
 */
export function getCurrentDayKey(
  now: Date,
  loc: Pick<SavedLocation, 'latitude' | 'longitude'>,
  calc: CalcOptions = DEFAULT_CALC,
): DayKey {
  const civil = toDateKey(now);
  const fajr = rawTimes(civil, loc, calc).fajr;
  return now.getTime() < fajr.getTime() ? addDays(civil, -1) : civil;
}

/** When a prayer's time begins and ends within its app day. */
export function prayerWindow(prayer: PrayerName, t: PrayerTimesResult): { start: Date; end: Date } {
  switch (prayer) {
    case 'fajr':
      return { start: t.fajr, end: t.sunrise };
    case 'zuhr':
      return { start: t.zuhr, end: t.asr };
    case 'asr':
      return { start: t.asr, end: t.maghrib };
    case 'maghrib':
      return { start: t.maghrib, end: t.isha };
    case 'isha':
      return { start: t.isha, end: t.nextFajr };
  }
}

/** The checkbox opens when the prayer's time begins. */
export function isPrayerAvailable(prayer: PrayerName, t: PrayerTimesResult, now: Date): boolean {
  return now.getTime() >= prayerWindow(prayer, t).start.getTime();
}

/** On time if marked before the window ends; otherwise qaza. */
export function statusForMark(prayer: PrayerName, t: PrayerTimesResult, markedAt: Date): PrayerStatus {
  return markedAt.getTime() < prayerWindow(prayer, t).end.getTime() ? 'on_time' : 'qaza';
}

/** Rows for the Today screen. `demo` opens every prayer. */
export function getPrayerSlots(
  t: PrayerTimesResult,
  now: Date,
  records: Partial<Record<PrayerName, PrayerRecord>>,
  demo = false,
): PrayerSlot[] {
  return PRAYERS.map((prayer) => {
    const { start, end } = prayerWindow(prayer, t);
    return {
      prayer,
      start,
      end,
      available: demo || now.getTime() >= start.getTime(),
      record: records[prayer],
    };
  });
}

/** The next prayer to start after `now` (may be tomorrow's Fajr). */
export function getNextPrayer(
  t: PrayerTimesResult,
  now: Date,
): { prayer: PrayerName; at: Date } {
  for (const prayer of PRAYERS) {
    const { start } = prayerWindow(prayer, t);
    if (start.getTime() > now.getTime()) return { prayer, at: start };
  }
  return { prayer: 'fajr', at: t.nextFajr };
}

export const PRAYER_LABELS: Record<PrayerName, { en: string; ur: string; ar: string }> = {
  fajr: { en: 'Fajr', ur: 'فجر', ar: 'الفجر' },
  zuhr: { en: 'Zuhr', ur: 'ظہر', ar: 'الظهر' },
  asr: { en: 'Asr', ur: 'عصر', ar: 'العصر' },
  maghrib: { en: 'Maghrib', ur: 'مغرب', ar: 'المغرب' },
  isha: { en: 'Isha', ur: 'عشاء', ar: 'العشاء' },
};
