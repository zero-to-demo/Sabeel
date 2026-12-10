/** Hadith of the day. Works fully offline. Never shows a grade that is not in the data. */
import { DAILY_CONTENT, normalizeContentDay } from '../data/dailyContent';
import type { Hadith } from '../types/content';
import { DayKey } from '../types/prayer';
import { contentDayForKey } from './ayahService';

export function getHadithForDay(day: number): Hadith {
  return DAILY_CONTENT[normalizeContentDay(day) - 1].hadith;
}

export function getHadithOfTheDay(dayKey: DayKey, hijriAdjustment = 0): Hadith {
  return getHadithForDay(contentDayForKey(dayKey, hijriAdjustment));
}

/** True only after a scholar has signed off. The UI shows "Pending review" otherwise. */
export function isScholarVerified(item: { review: { status: string } }): boolean {
  return item.review.status === 'verified';
}
