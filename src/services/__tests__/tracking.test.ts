import AsyncStorage from '@react-native-async-storage/async-storage';
import { PRAYERS } from '../../types/prayer';
import { getDemoMonth, resumeDemo, startDemo } from '../demoService';
import { daysOfMonth, hijriForDayKey } from '../islamicDateService';
import { brightnessForCount, countPrayers } from '../lampService';
import { getPrayerTimes } from '../prayerService';
import { clearAllData, clearDemoData, getDay, getSettings, updateSettings } from '../storageService';
import { getDailyProgress, getMonthlyProgress, incrementDhikr, togglePrayer } from '../trackingService';
import { planReminders } from '../notificationService';

const KARACHI = { latitude: 24.8607, longitude: 67.0011 };
const DAY = '2026-12-09';
const times = getPrayerTimes(DAY, KARACHI);
const afterIsha = new Date(times.isha.getTime() + 5 * 60_000);

beforeEach(async () => {
  await AsyncStorage.clear();
});

async function markAll(dayKey: string, now = afterIsha, today = dayKey) {
  for (const prayer of PRAYERS) {
    await togglePrayer({ dayKey, prayer, today, times: getPrayerTimes(today, KARACHI), now });
  }
}

describe('lamp brightness', () => {
  it('is 20% per prayer, six states', () => {
    expect([0, 1, 2, 3, 4, 5].map(brightnessForCount)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(brightnessForCount(9)).toBe(100);
    expect(brightnessForCount(-1)).toBe(0);
  });

  it('counts qaza in full', () => {
    const r = (status: 'on_time' | 'qaza') => ({ prayer: 'fajr' as const, status, markedAt: '' });
    expect(countPrayers({ fajr: r('qaza'), zuhr: { ...r('on_time'), prayer: 'zuhr' } })).toEqual({
      completed: 2,
      onTime: 1,
      qaza: 1,
    });
  });
});

describe('marking prayers', () => {
  it('refuses a prayer before its time begins', async () => {
    const res = await togglePrayer({ dayKey: DAY, prayer: 'isha', today: DAY, times, now: times.maghrib });
    expect(res).toEqual({ ok: false, reason: 'not_started' });
    expect((await getDay(DAY)).prayers).toEqual({});
  });

  it('marks, unmarks, and lights 20% per prayer', async () => {
    const now = new Date(times.zuhr.getTime() + 60_000);
    let res = await togglePrayer({ dayKey: DAY, prayer: 'zuhr', today: DAY, times, now });
    expect(res.ok && res.marked).toBe(true);
    expect((await getDailyProgress({ dayKey: DAY, today: DAY })).brightness).toBe(20);
    res = await togglePrayer({ dayKey: DAY, prayer: 'zuhr', today: DAY, times, now });
    expect(res.ok && res.marked).toBe(false);
    expect((await getDailyProgress({ dayKey: DAY, today: DAY })).brightness).toBe(0);
  });

  it('five prayers light the full lamp, with late ones saved as qaza', async () => {
    await markAll(DAY);
    const p = await getDailyProgress({ dayKey: DAY, today: DAY });
    expect(p.brightness).toBe(100);
    // After Isha begins, Fajr–Maghrib windows have closed.
    expect(p.qazaCount).toBe(4);
    expect(p.onTimeCount).toBe(1);
  });

  it('saves quick taps on all five prayers without losing any', async () => {
    await Promise.all(
      PRAYERS.map((prayer) => togglePrayer({ dayKey: DAY, prayer, today: DAY, times, now: afterIsha })),
    );
    expect(Object.keys((await getDay(DAY)).prayers).sort()).toEqual([...PRAYERS].sort());
  });

  it('Isha prayed after midnight goes to the previous day, on time', async () => {
    const lateNight = new Date('2026-12-10T01:15:00'); // before Fajr on the 10th
    const res = await togglePrayer({ dayKey: DAY, prayer: 'isha', today: DAY, times, now: lateNight });
    expect(res.ok).toBe(true);
    expect((await getDay(DAY)).prayers.isha?.status).toBe('on_time');
    expect((await getDay('2026-12-10')).prayers).toEqual({});
  });

  it('a past day can be made up as qaza; a future day cannot be marked', async () => {
    const today = '2026-12-11';
    const todayTimes = getPrayerTimes(today, KARACHI);
    const now = new Date(todayTimes.zuhr.getTime() + 1000);
    const past = await togglePrayer({ dayKey: DAY, prayer: 'fajr', today, times: todayTimes, now });
    expect(past.ok).toBe(true);
    expect((await getDay(DAY)).prayers.fajr?.status).toBe('qaza');
    const future = await togglePrayer({ dayKey: '2026-12-12', prayer: 'fajr', today, times: todayTimes, now });
    expect(future).toEqual({ ok: false, reason: 'future_day' });
  });

  it('demo mode opens every prayer and saves them on time', async () => {
    const res = await togglePrayer({
      dayKey: DAY, prayer: 'isha', today: DAY, times, now: times.fajr, scope: 'demo', demo: true,
    });
    expect(res.ok).toBe(true);
    expect((await getDay(DAY, 'demo')).prayers.isha?.status).toBe('on_time');
    expect((await getDay(DAY)).prayers).toEqual({});
  });
});

describe('months and history', () => {
  it('a missed day stays dim and does not reset the others', async () => {
    const h = hijriForDayKey(DAY);
    const days = daysOfMonth(h.year, h.month);
    await markAll(days[0], afterIsha, days[0]);
    await markAll(days[2], afterIsha, days[2]);
    const month = await getMonthlyProgress({ hijriYear: h.year, hijriMonth: h.month, today: days[3] });
    expect(month.days.map((d) => d.brightness).slice(0, 4)).toEqual([100, 0, 100, 0]);
    expect(month.litDays).toBe(2);
    expect(month.fullDays).toBe(2);
    expect(month.totalPrayers).toBe(10);
    expect(month.days[3].isToday).toBe(true);
    expect(month.days[4].isFuture).toBe(true);
  });

  it('a street has one lamp per day, 29 or 30, and past streets keep their light', async () => {
    const h = hijriForDayKey(DAY);
    const prev = h.month === 1 ? { y: h.year - 1, m: 12 } : { y: h.year, m: h.month - 1 };
    const prevDays = daysOfMonth(prev.y, prev.m);
    await markAll(prevDays[5], afterIsha, prevDays[5]);
    const past = await getMonthlyProgress({ hijriYear: prev.y, hijriMonth: prev.m, today: DAY });
    expect([29, 30]).toContain(past.length);
    expect(past.days[5].brightness).toBe(100);
  });

  it('changing the Islamic date adjustment never deletes progress', async () => {
    await markAll(DAY);
    const before = await getDay(DAY);
    const h = hijriForDayKey(DAY, 2);
    const month = await getMonthlyProgress({ hijriYear: h.year, hijriMonth: h.month, today: DAY, adjustment: 2 });
    expect(month.days[h.day - 1].dayKey).toBe(DAY);
    expect(month.days[h.day - 1].brightness).toBe(100);
    expect(await getDay(DAY)).toEqual(before);
  });

  it('dhikr reaching the target turns gold without changing brightness', async () => {
    for (let i = 0; i < 33; i++) await incrementDhikr(DAY);
    const p = await getDailyProgress({ dayKey: DAY, today: DAY, dhikrTarget: 33 });
    expect(p.dhikrCount).toBe(33);
    expect(p.dhikrComplete).toBe(true);
    expect(p.brightness).toBe(0);
  });
});

describe('saved data', () => {
  it('survives a restart (fresh reads from storage)', async () => {
    await markAll(DAY);
    await updateSettings({ hijriAdjustment: -1, reminders: { fajr: false } as any });
    // Simulate a restart: copy only what is on "disk", throw away every module and its memory.
    const disk = await AsyncStorage.multiGet(await AsyncStorage.getAllKeys());
    jest.resetModules();
    const mod = require('@react-native-async-storage/async-storage');
    const freshDisk = mod.default ?? mod;
    await freshDisk.multiSet(disk.map(([k, v]) => [k, v as string]));
    const fresh = require('../storageService') as typeof import('../storageService');
    expect(Object.keys((await fresh.getDay(DAY)).prayers)).toHaveLength(5);
    const s = await fresh.getSettings();
    expect(s.hijriAdjustment).toBe(-1);
    expect(s.reminders).toEqual({ fajr: false, zuhr: true, asr: true, maghrib: true, isha: true });
  });

  it('uses Karachi method and Hanafi Asr by default, and clamps bad values', async () => {
    const s = await getSettings();
    expect(s.method).toBe('Karachi');
    expect(s.madhab).toBe('hanafi');
    expect((await updateSettings({ hijriAdjustment: 7 })).hijriAdjustment).toBe(2);
  });

  it('treats a corrupt entry as empty instead of crashing', async () => {
    await AsyncStorage.setItem(`sabeel:v1:day:${DAY}`, '{not json');
    expect(await getDay(DAY)).toEqual({ dayKey: DAY, prayers: {}, dhikrCount: 0 });
  });

  it('reset clears everything', async () => {
    await markAll(DAY);
    await updateSettings({ onboarded: true });
    await clearAllData();
    expect((await getDay(DAY)).prayers).toEqual({});
    expect((await getSettings()).onboarded).toBe(false);
  });
});

describe('Try Ramadan demo', () => {
  it('has 29 lit lamps and an open last day, separate from real data', async () => {
    await markAll(DAY);
    const demo = await startDemo();
    expect(demo).toEqual(getDemoMonth());
    const month = await getMonthlyProgress({
      hijriYear: demo.hijriYear, hijriMonth: demo.hijriMonth, today: demo.today, scope: 'demo',
    });
    expect(month.monthName).toBe('Ramadan');
    expect(month.length).toBe(30);
    expect(month.fullDays).toBe(29);
    expect(month.days[29].brightness).toBe(0);
    expect(month.days[29].isToday).toBe(true);
    expect(month.days.some((d) => d.qazaCount > 0)).toBe(true);
    expect(Object.keys((await getDay(DAY)).prayers)).toHaveLength(5);
  });

  it('stays on after the app restarts, until the user exits or resets', async () => {
    expect(await resumeDemo()).toBeNull();
    await startDemo();
    expect(await resumeDemo()).toEqual(getDemoMonth());
    await clearDemoData(); // Exit demo
    expect(await resumeDemo()).toBeNull();
    await startDemo();
    await clearAllData(); // Reset all data
    expect(await resumeDemo()).toBeNull();
  });
});

describe('reminders', () => {
  it('plans one reminder 15 minutes before each enabled prayer, none in the past', async () => {
    const settings = await updateSettings({
      location: { mode: 'city', label: 'karachi', ...KARACHI },
      reminders: { asr: false } as any,
    });
    const now = new Date(times.zuhr.getTime() + 60_000); // after Zuhr on the 9th
    const plan = planReminders(settings, now, 1);
    // Today: Maghrib, Isha (Asr off). Tomorrow: Fajr, Zuhr, Maghrib, Isha.
    expect(plan.map((r) => r.prayer)).toEqual(['maghrib', 'isha', 'fajr', 'zuhr', 'maghrib', 'isha']);
    for (const r of plan) {
      expect(r.prayerAt.getTime() - r.fireAt.getTime()).toBe(15 * 60_000);
      expect(r.fireAt.getTime()).toBeGreaterThan(now.getTime());
    }
    expect(new Set(plan.map((r) => r.id)).size).toBe(plan.length);
  });

  it('plans nothing until a location is set', async () => {
    expect(planReminders(await getSettings(), new Date())).toEqual([]);
  });
});
