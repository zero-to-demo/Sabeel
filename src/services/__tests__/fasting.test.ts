import { clockOnDay, fastingState, formatDuration } from '../fastingService';
import type { PrayerTimesResult } from '../../types/prayer';

const at = (h: number, m = 0, day = 21) => new Date(2027, 1, day, h, m);
const times: PrayerTimesResult = {
  dayKey: '2027-02-21',
  fajr: at(5, 24),
  sunrise: at(6, 45),
  zuhr: at(12, 20),
  asr: at(15, 45),
  maghrib: at(17, 52),
  isha: at(19, 10),
  nextFajr: at(5, 23, 22),
};

describe('Suhoor & Iftar', () => {
  it('counts down to iftar while fasting, with the sun part-way', () => {
    const s = fastingState(times, at(16, 5));
    expect(s.phase).toBe('fasting');
    expect(s.countdown).toBe('Iftar in 1h 47m');
    expect(s.suhoorEnds).toEqual(times.fajr);
    expect(s.progress).toBeGreaterThan(0.8);
    expect(s.progress).toBeLessThan(0.9);
  });

  it('before fajr counts down to the end of suhoor', () => {
    const s = fastingState(times, at(4, 0));
    expect(s.phase).toBe('before');
    expect(s.countdown).toBe('Suhoor ends in 1h 24m');
    expect(s.progress).toBe(0);
  });

  it('after iftar shows the next suhoor', () => {
    const s = fastingState(times, at(21, 0));
    expect(s.phase).toBe('after');
    expect(s.suhoorEnds).toEqual(times.nextFajr);
    expect(s.progress).toBe(1);
    expect(s.countdown).toBe('Suhoor ends in 8h 23m');
  });

  it('formats durations', () => {
    expect(formatDuration(47 * 60000)).toBe('47m');
    expect(formatDuration(2 * 3600000)).toBe('2h');
    expect(formatDuration(10000)).toBe('1m');
  });

  it('puts the current clock time on the demo day', () => {
    const d = clockOnDay(at(5, 24), new Date(2026, 11, 12, 15, 30));
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2027, 1, 21, 15, 30]);
  });
});
