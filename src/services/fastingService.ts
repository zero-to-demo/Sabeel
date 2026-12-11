/**
 * Suhoor & Iftar for the Today card (Figma "Fasting card", 120:17760).
 * Suhoor ends at Fajr and Iftar starts at Maghrib, so this only reads the day's prayer times.
 */
import type { PrayerTimesResult } from '../types/prayer';

export type FastPhase = 'before' | 'fasting' | 'after';

export interface FastingState {
  phase: FastPhase;
  /** Fajr today, or tomorrow's Fajr once Iftar has passed (the next suhoor). */
  suhoorEnds: Date;
  iftar: Date;
  /** 0 at Fajr, 1 at Maghrib: how far the sun has moved along the wire. */
  progress: number;
  /** "Iftar in 1h 47m", "Suhoor ends in 9h 5m". */
  countdown: string;
}

/** "1h 47m", "47m", "1m". */
export function formatDuration(ms: number): string {
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function fastingState(times: PrayerTimesResult, now: Date): FastingState {
  const fajr = times.fajr.getTime();
  const maghrib = times.maghrib.getTime();
  const t = now.getTime();
  if (t < fajr) {
    return { phase: 'before', suhoorEnds: times.fajr, iftar: times.maghrib, progress: 0, countdown: `Suhoor ends in ${formatDuration(fajr - t)}` };
  }
  if (t < maghrib) {
    return {
      phase: 'fasting',
      suhoorEnds: times.fajr,
      iftar: times.maghrib,
      progress: (t - fajr) / (maghrib - fajr),
      countdown: `Iftar in ${formatDuration(maghrib - t)}`,
    };
  }
  return {
    phase: 'after',
    suhoorEnds: times.nextFajr,
    iftar: times.maghrib,
    progress: 1,
    countdown: `Suhoor ends in ${formatDuration(times.nextFajr.getTime() - t)}`,
  };
}

/** The demo day is a sample date: put today's clock time on it so the sun still moves. */
export function clockOnDay(day: Date, now: Date): Date {
  const d = new Date(day);
  d.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
  return d;
}
