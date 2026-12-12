/** Logic the Figma design needs: row states, Noor's mood, street stats, settings helpers. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PRAYERS } from '../../types/prayer';
import { startDemo } from '../demoService';
import { addDays } from '../dateUtils';
import { daysOfMonth, hijriForDayKey, nextMonth, previousMonth } from '../islamicDateService';
import { brightnessForCount, lampLook, moodChangeIfMarked, moodForBrightness } from '../lampService';
import { locationLabel, nearestCity, searchCities } from '../locationService';
import { planQazaReminders, planReminders, QAZA_AFTER_MINUTES } from '../notificationService';
import { CALCULATION_METHODS, getPrayerSlots, getPrayerTimes } from '../prayerService';
import { getSettings, updateSettings } from '../storageService';
import { getMonthlyProgress, getStreetHistory, incrementDhikr, togglePrayer } from '../trackingService';

const KARACHI = { latitude: 24.8607, longitude: 67.0011 };
const DAY = '2026-12-09';
const t = getPrayerTimes(DAY, KARACHI);
const plus = (d: Date, min: number) => new Date(d.getTime() + min * 60_000);

beforeEach(() => AsyncStorage.clear());

async function light(dayKey: string, count: number, today = dayKey) {
  const times = getPrayerTimes(today, KARACHI);
  for (const prayer of PRAYERS.slice(0, count)) {
    await togglePrayer({ dayKey, prayer, today, times, now: plus(times.isha, 5) });
  }
}

describe('prayer row states', () => {
  const rec = (status: 'on_time' | 'qaza') => ({ prayer: 'fajr' as const, status, markedAt: '' });

  it('locked → open (Now) → missed on today', () => {
    const atAsr = plus(t.asr, 10);
    const s = getPrayerSlots(t, atAsr, {});
    expect(s.map((x) => x.state)).toEqual(['missed', 'missed', 'open', 'locked', 'locked']);
    expect(s.map((x) => x.isNow)).toEqual([false, false, true, false, false]);
    expect(s.map((x) => x.available)).toEqual([true, true, true, false, false]);
  });

  it('prayed and qaza come from the saved record', () => {
    const s = getPrayerSlots(t, plus(t.asr, 10), { fajr: rec('on_time'), zuhr: { ...rec('qaza'), prayer: 'zuhr' } });
    expect(s[0].state).toBe('prayed');
    expect(s[1].state).toBe('qaza');
    expect(s[0].isNow).toBe(false);
  });

  it('past days: unmarked rows are missed and tappable; future days are locked', () => {
    expect(getPrayerSlots(t, plus(t.asr, 10), {}, { dayOffset: -1 }).every((x) => x.state === 'missed' && x.available)).toBe(true);
    expect(getPrayerSlots(t, plus(t.asr, 10), {}, { dayOffset: 1 }).every((x) => x.state === 'locked' && !x.available)).toBe(true);
  });

  it('demo: every row open with the Now badge', () => {
    const s = getPrayerSlots(t, t.fajr, {}, { demo: true });
    expect(s.every((x) => x.state === 'open' && x.isNow && x.available)).toBe(true);
  });

  it('Isha after midnight is still open, not missed', () => {
    expect(getPrayerSlots(t, new Date('2026-12-10T01:00:00'), {})[4].state).toBe('open');
  });
});

describe('Noor', () => {
  it('has one mood per light level', () => {
    expect([0, 1, 2, 3, 4, 5].map((n) => moodForBrightness(brightnessForCount(n)))).toEqual([
      'sleeping', 'waking', 'calm', 'happy', 'glowing', 'radiant',
    ]);
  });

  it('follows the handoff: blush from 60%, sparkles at 100%, gold star with dhikr', () => {
    expect(lampLook(40).showBlush).toBe(false);
    expect(lampLook(60).showBlush).toBe(true);
    expect(lampLook(80).showSparkles).toBe(false);
    const full = lampLook(100, { dhikrComplete: true, showFace: false });
    expect(full).toMatchObject({ glassColor: '#FFCB4D', showSparkles: true, goldStar: true, frameColor: '#FFC23D', showFace: false });
    expect(lampLook(0)).toMatchObject({ glassColor: '#3A3770', glowOpacity: 0, goldStar: false, frameColor: null, showFace: true });
  });

  it('previews the qaza sheet: happy → glowing', () => {
    expect(moodChangeIfMarked(3)).toEqual({ from: 'happy', to: 'glowing' });
    expect(moodChangeIfMarked(5)).toEqual({ from: 'radiant', to: 'radiant' });
  });
});

describe('street', () => {
  const h = hijriForDayKey(DAY);
  const days = daysOfMonth(h.year, h.month);

  it('counts days so far, radiant days and gold stars', async () => {
    await light(days[0], 5, days[3]);
    await light(days[1], 3, days[3]);
    for (let i = 0; i < 33; i++) await incrementDhikr(days[1]);
    const m = await getMonthlyProgress({ hijriYear: h.year, hijriMonth: h.month, today: days[3] });
    expect(m.daysSoFar).toBe(4);
    expect(m.todayIndex).toBe(4);
    expect(m.fullDays).toBe(1);
    expect(m.goldDays).toBe(1);
    expect(m.isFinished).toBe(false);
    expect(m.isNewMonth).toBe(false);
    expect(m.isEid).toBe(false);
  });

  it('a past month shows its full length and is finished', async () => {
    const m = await getMonthlyProgress({ hijriYear: h.year, hijriMonth: h.month, today: addDays(days[days.length - 1], 2) });
    expect(m.daysSoFar).toBe(days.length);
    expect(m.todayIndex).toBeNull();
    expect(m.isFinished).toBe(true);
  });

  it('day 1 of a month is "a fresh street"', async () => {
    const m = await getMonthlyProgress({ hijriYear: h.year, hijriMonth: h.month, today: days[0] });
    expect(m.isNewMonth).toBe(true);
    expect(m.daysSoFar).toBe(1);
  });

  it('demo Ramadan becomes the Eid street once the last lamp is lit', async () => {
    const demo = await startDemo();
    const args = { hijriYear: demo.hijriYear, hijriMonth: demo.hijriMonth, today: demo.today, scope: 'demo' as const };
    expect((await getMonthlyProgress(args)).isEid).toBe(false);
    const times = getPrayerTimes(demo.today, KARACHI);
    for (const prayer of PRAYERS) {
      await togglePrayer({ dayKey: demo.today, prayer, today: demo.today, times, scope: 'demo', demo: true });
    }
    const m = await getMonthlyProgress(args);
    expect(m.isEid).toBe(true);
    expect(m.fullDays).toBe(30);
    expect(m.daysSoFar).toBe(30);
  });

  it('"Your streets" lists the current month first, then past months with progress', async () => {
    const prev = previousMonth(h.year, h.month);
    const prevDays = daysOfMonth(prev.year, prev.month);
    const older = previousMonth(prev.year, prev.month);
    await light(prevDays[4], 5, DAY);
    await light(daysOfMonth(older.year, older.month)[0], 2, DAY);
    const list = await getStreetHistory({ today: DAY });
    expect(list.map((s) => [s.hijriYear, s.hijriMonth])).toEqual([
      [h.year, h.month],
      [prev.year, prev.month],
      [older.year, older.month],
    ]);
    expect(list[0].isCurrent).toBe(true);
    expect(list[0].daysSoFar).toBe(h.day);
    expect(list[1].daysSoFar).toBe(prevDays.length);
    expect(list[1].radiantDays).toBe(1);
    expect(list[1].brightness).toHaveLength(prevDays.length);
    expect(list[1].brightness[4]).toBe(100);
  });

  it('"Your streets" ignores future days and months', async () => {
    const next = nextMonth(h.year, h.month);
    await AsyncStorage.setItem(`sabeel:v1:day:${daysOfMonth(next.year, next.month)[0]}`, '{"prayers":{},"dhikrCount":0}');
    expect((await getStreetHistory({ today: DAY })).map((s) => s.hijriMonth)).toEqual([h.month]);
  });
});

describe('settings for the design', () => {
  it('new settings default on: reminders master switch and Noor faces', async () => {
    const s = await getSettings();
    expect(s.remindersEnabled).toBe(true);
    expect(s.showLampFaces).toBe(true);
  });

  it('the master reminder switch stops every reminder but keeps per-prayer choices', async () => {
    const s = await updateSettings({
      location: { mode: 'city', label: 'karachi', ...KARACHI },
      remindersEnabled: false,
      reminders: { isha: false } as any,
    });
    expect(planReminders(s, t.fajr, 1)).toEqual([]);
    expect(s.reminders.isha).toBe(false);
    expect(planReminders({ ...s, remindersEnabled: true }, t.fajr, 0).map((r) => r.prayer)).toEqual(['zuhr', 'asr', 'maghrib']);
  });

  it('plans a qaza nudge after each unmarked prayer ends, skipping marked ones', async () => {
    const s = await updateSettings({ location: { mode: 'city', label: 'karachi', ...KARACHI }, method: 'Karachi', madhab: 'hanafi' });
    const atAsr = plus(t.asr, 10);
    const today = planQazaReminders(s, atAsr, (_, p) => p === 'asr', 0);
    // Fajr's nudge has passed; Zuhr's is due 20 min after Asr begins; Asr is marked.
    expect(today.map((r) => r.prayer)).toEqual(['zuhr', 'maghrib', 'isha']);
    expect(today[0].fireAt).toEqual(plus(t.asr, QAZA_AFTER_MINUTES));
    expect(today[1].fireAt).toEqual(plus(t.isha, QAZA_AFTER_MINUTES));
    expect(today[2].fireAt).toEqual(plus(t.nextFajr, QAZA_AFTER_MINUTES));
    expect(today[1].id).toBe(`sabeel-prayer-qaza-${DAY}-maghrib`);
    expect(planQazaReminders({ ...s, qazaReminders: false }, atAsr, () => false)).toEqual([]);
    expect(planQazaReminders({ ...s, remindersEnabled: false }, atAsr, () => false)).toEqual([]);
    expect(planQazaReminders(s, atAsr, () => false, 1)).toHaveLength(4 + 5);
  });

  it('lists the five methods from the design, Karachi first', () => {
    expect(CALCULATION_METHODS.map((m) => m.id)).toEqual(['Karachi', 'MuslimWorldLeague', 'UmmAlQura', 'NorthAmerica', 'Egyptian']);
    for (const m of CALCULATION_METHODS) expect(getPrayerTimes(DAY, KARACHI, { method: m.id, madhab: 'hanafi' }).fajr).toBeInstanceOf(Date);
  });

  it('searches cities and labels the current location', () => {
    expect(searchCities('lah').map((c) => c.id)).toEqual(['lahore']);
    expect(searchCities('pakistan').length).toBeGreaterThan(5);
    expect(searchCities('').length).toBeGreaterThan(10);
    expect(nearestCity(33.6, 73.05).id).toBe('rawalpindi');
    expect(locationLabel({ mode: 'auto', label: 'current', latitude: 33.57, longitude: 73.02 })).toBe('Rawalpindi');
    expect(locationLabel({ mode: 'city', label: 'dubai', latitude: 0, longitude: 0 })).toBe('Dubai');
    expect(locationLabel(null)).toBe('Karachi');
  });
});
