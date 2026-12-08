/**
 * Islamic (Hijri) dates, calculated offline with the tabular calendar.
 *
 * The table can differ from local moon sighting by a day or two, so every
 * function takes `adjustment` (settings.hijriAdjustment, -2 … 2), which shifts
 * the whole calendar. Records are saved by civil date, so changing the
 * adjustment never loses progress: days only move between streets.
 */
import { DayKey, HijriDate } from '../types/prayer';
import { fromDateKey, toDateKey } from './dateUtils';

export const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qa'dah",
  'Dhu al-Hijjah',
] as const;

export const RAMADAN = 9;
export const MAX_ADJUSTMENT = 2;

const ISLAMIC_EPOCH = 1948439.5; // 1 Muharram 1 AH (civil), Julian day

export function clampAdjustment(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(-MAX_ADJUSTMENT, Math.min(MAX_ADJUSTMENT, Math.round(n)));
}

/** Julian day (at 00:00 UTC, i.e. .5) for a civil date key. */
function keyToJd(key: DayKey): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000 + 2440587.5;
}

function jdToKey(jd: number): DayKey {
  const ms = (jd - 2440587.5) * 86_400_000;
  const d = new Date(ms);
  return toDateKey(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
}

function islamicToJd(year: number, month: number, day: number): number {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    ISLAMIC_EPOCH -
    1
  );
}

function jdToIslamic(jd: number): HijriDate {
  const j = Math.floor(jd) + 0.5;
  const year = Math.floor((30 * (j - ISLAMIC_EPOCH) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((j - (29 + islamicToJd(year, 1, 1))) / 29.5) + 1);
  const day = j - islamicToJd(year, month, 1) + 1;
  return { year, month, day };
}

/** Hijri date of an app day (keyed by the civil date of its Fajr). */
export function hijriForDayKey(key: DayKey, adjustment = 0): HijriDate {
  return jdToIslamic(keyToJd(key) + clampAdjustment(adjustment));
}

/** Civil date key of a Hijri date. */
export function dayKeyForHijri(h: HijriDate, adjustment = 0): DayKey {
  return jdToKey(islamicToJd(h.year, h.month, h.day) - clampAdjustment(adjustment));
}

/** 29 or 30. */
export function monthLength(year: number, month: number): number {
  const next = month === 12 ? islamicToJd(year + 1, 1, 1) : islamicToJd(year, month + 1, 1);
  return next - islamicToJd(year, month, 1);
}

/** Every day key of a Hijri month, in order: one lamp each. */
export function daysOfMonth(year: number, month: number, adjustment = 0): DayKey[] {
  const first = dayKeyForHijri({ year, month, day: 1 }, adjustment);
  const len = monthLength(year, month);
  const start = fromDateKey(first);
  const keys: DayKey[] = [];
  for (let i = 0; i < len; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    keys.push(toDateKey(d));
  }
  return keys;
}

export function previousMonth(year: number, month: number) {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
}

export function nextMonth(year: number, month: number) {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

export function monthName(month: number): string {
  return HIJRI_MONTHS[month - 1] ?? '';
}

/** "12 Ramadan 1448" */
export function formatHijri(h: HijriDate): string {
  return `${h.day} ${monthName(h.month)} ${h.year}`;
}

/** A stable id for a street, e.g. "1448-09". */
export function monthId(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}
