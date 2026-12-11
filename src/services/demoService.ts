/**
 * "Try Ramadan" for judges: a sample Ramadan with 29 lamps already lit and
 * every prayer open on the last day, so the judge lights the final lamp.
 * Demo data lives under its own storage keys and never touches real progress.
 */
import { DayKey, DayRecord, PRAYERS, PrayerRecord } from '../types/prayer';
import { daysOfMonth, monthLength, RAMADAN } from './islamicDateService';
import { DEFAULT_DHIKR_TARGET } from './trackingService';
import { clearDemoData, isDemoActive, saveDays, setDemoActive } from './storageService';

/** Ramadan 1448 (expected around 8 February 2027) has 30 days in the table. */
export const DEMO_HIJRI_YEAR = 1448;
export const DEMO_HIJRI_MONTH = RAMADAN;

/** Days of the sample month on which one prayer was made up as qaza, to show it still lights fully. */
const QAZA_DAYS: Record<number, (typeof PRAYERS)[number]> = { 6: 'fajr', 13: 'asr', 21: 'isha' };

export interface DemoMonth {
  hijriYear: number;
  hijriMonth: number;
  /** The demo's "today": the last day of the month, all prayers open. */
  today: DayKey;
  days: DayKey[];
}

export function getDemoMonth(): DemoMonth {
  const days = daysOfMonth(DEMO_HIJRI_YEAR, DEMO_HIJRI_MONTH, 0);
  return { hijriYear: DEMO_HIJRI_YEAR, hijriMonth: DEMO_HIJRI_MONTH, today: days[days.length - 1], days };
}

/** Wipe and re-create the demo: every day but the last fully lit. */
export async function startDemo(): Promise<DemoMonth> {
  const month = getDemoMonth();
  await clearDemoData();
  const records: DayRecord[] = month.days.slice(0, -1).map((dayKey, i) => {
    const dayNum = i + 1;
    const markedAt = `${dayKey}T12:00:00.000Z`;
    const prayers: DayRecord['prayers'] = {};
    for (const p of PRAYERS) {
      const record: PrayerRecord = {
        prayer: p,
        status: QAZA_DAYS[dayNum] === p ? 'qaza' : 'on_time',
        markedAt,
      };
      prayers[p] = record;
    }
    // Most days finished the dhikr (gold light); a few did not.
    return { dayKey, prayers, dhikrCount: dayNum % 4 === 0 ? 10 : DEFAULT_DHIKR_TARGET };
  });
  await saveDays(records, 'demo');
  await setDemoActive();
  return month;
}

/** The demo the user left on last time (it stays on after the app is closed), or null. */
export async function resumeDemo(): Promise<DemoMonth | null> {
  return (await isDemoActive()) ? getDemoMonth() : null;
}

export function demoMonthLength() {
  return monthLength(DEMO_HIJRI_YEAR, DEMO_HIJRI_MONTH);
}
