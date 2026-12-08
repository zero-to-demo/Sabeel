import { addDays, daysBetween, toDateKey } from '../dateUtils';
import {
  dayKeyForHijri,
  daysOfMonth,
  formatHijri,
  hijriForDayKey,
  monthLength,
  nextMonth,
  previousMonth,
} from '../islamicDateService';
import { getCurrentDayKey, getPrayerTimes, isPrayerAvailable, prayerWindow, statusForMark } from '../prayerService';

const KARACHI = { latitude: 24.8607, longitude: 67.0011 };
const at = (iso: string) => new Date(iso); // local Karachi time (TZ pinned in jest.global-setup)

describe('test time zone', () => {
  it('runs in Asia/Karachi', () => {
    expect(new Date('2026-12-10T00:30:00').toISOString()).toBe('2026-12-09T19:30:00.000Z');
  });
});

describe('date keys', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(daysBetween('2026-12-09', '2027-02-08')).toBe(61);
  });
});

describe('Islamic date', () => {
  it('matches known Ramadan starts', () => {
    expect(formatHijri(hijriForDayKey('2026-02-18'))).toBe('1 Ramadan 1447');
    expect(formatHijri(hijriForDayKey('2027-02-08'))).toBe('1 Ramadan 1448');
    expect(dayKeyForHijri({ year: 1448, month: 9, day: 1 })).toBe('2027-02-08');
  });

  it('shifts by one or two days for moon sighting, and clamps beyond that', () => {
    expect(hijriForDayKey('2027-02-08', -1)).toEqual({ year: 1448, month: 8, day: 29 });
    expect(dayKeyForHijri({ year: 1448, month: 9, day: 1 }, -1)).toBe('2027-02-09');
    expect(dayKeyForHijri({ year: 1448, month: 9, day: 1 }, -2)).toBe('2027-02-10');
    expect(dayKeyForHijri({ year: 1448, month: 9, day: 1 }, -5)).toBe('2027-02-10');
    expect(dayKeyForHijri({ year: 1448, month: 9, day: 1 }, 1)).toBe('2027-02-07');
  });

  it('has only 29- and 30-day months, both kinds, with no gaps or overlaps', () => {
    const lengths = new Set<number>();
    let { year, month } = { year: 1447, month: 1 };
    let prevLast: string | null = null;
    for (let i = 0; i < 36; i++) {
      for (const adj of [-2, 0, 2]) {
        const days = daysOfMonth(year, month, adj);
        expect(days.length).toBe(monthLength(year, month));
        days.forEach((k, j) => expect(hijriForDayKey(k, adj)).toEqual({ year, month, day: j + 1 }));
      }
      const days = daysOfMonth(year, month);
      lengths.add(days.length);
      if (prevLast) expect(addDays(prevLast, 1)).toBe(days[0]);
      prevLast = days[days.length - 1];
      ({ year, month } = nextMonth(year, month));
    }
    expect([...lengths].sort()).toEqual([29, 30]);
  });

  it('wraps months across the year', () => {
    expect(nextMonth(1448, 12)).toEqual({ year: 1449, month: 1 });
    expect(previousMonth(1448, 1)).toEqual({ year: 1447, month: 12 });
  });
});

describe('app day runs Fajr to Fajr', () => {
  const t9 = getPrayerTimes('2026-12-09', KARACHI);

  it('gives sensible Karachi times (Karachi method, Hanafi Asr)', () => {
    const hm = (d: Date) => toDateKey(d) + ' ' + d.toTimeString().slice(0, 5);
    expect(hm(t9.fajr)).toMatch(/^2026-12-09 05:[3-5]\d$/);
    expect(hm(t9.zuhr)).toMatch(/^2026-12-09 12:[0-3]\d$/);
    expect(hm(t9.maghrib)).toMatch(/^2026-12-09 17:[3-5]\d$/);
    expect(t9.nextFajr.getTime()).toBe(getPrayerTimes('2026-12-10', KARACHI).fajr.getTime());
    const shafi = getPrayerTimes('2026-12-09', KARACHI, { method: 'Karachi', madhab: 'shafi' });
    expect(t9.asr.getTime()).toBeGreaterThan(shafi.asr.getTime());
  });

  it('keeps the night after midnight on the previous day until Fajr', () => {
    expect(getCurrentDayKey(at('2026-12-09T23:59:00'), KARACHI)).toBe('2026-12-09');
    expect(getCurrentDayKey(at('2026-12-10T00:00:00'), KARACHI)).toBe('2026-12-09');
    expect(getCurrentDayKey(at('2026-12-10T01:30:00'), KARACHI)).toBe('2026-12-09');
    const fajr10 = getPrayerTimes('2026-12-10', KARACHI).fajr;
    expect(getCurrentDayKey(new Date(fajr10.getTime() - 1000), KARACHI)).toBe('2026-12-09');
    expect(getCurrentDayKey(fajr10, KARACHI)).toBe('2026-12-10');
  });

  it('crosses year and month ends at Fajr', () => {
    expect(getCurrentDayKey(at('2027-01-01T02:00:00'), KARACHI)).toBe('2026-12-31');
    expect(getCurrentDayKey(at('2027-01-01T10:00:00'), KARACHI)).toBe('2027-01-01');
  });

  it('Isha after midnight is on time; its window ends at the next Fajr', () => {
    expect(prayerWindow('isha', t9).end).toEqual(t9.nextFajr);
    expect(statusForMark('isha', t9, at('2026-12-10T01:00:00'))).toBe('on_time');
    expect(statusForMark('isha', t9, new Date(t9.nextFajr.getTime() + 60_000))).toBe('qaza');
  });

  it('Fajr after sunrise is qaza; Zuhr ends when Asr begins', () => {
    expect(statusForMark('fajr', t9, new Date(t9.sunrise.getTime() - 60_000))).toBe('on_time');
    expect(statusForMark('fajr', t9, t9.sunrise)).toBe('qaza');
    expect(statusForMark('zuhr', t9, new Date(t9.asr.getTime() + 1))).toBe('qaza');
  });

  it('opens each checkbox exactly when its time begins', () => {
    expect(isPrayerAvailable('zuhr', t9, new Date(t9.zuhr.getTime() - 1))).toBe(false);
    expect(isPrayerAvailable('zuhr', t9, t9.zuhr)).toBe(true);
    expect(isPrayerAvailable('isha', t9, t9.maghrib)).toBe(false);
  });
});
