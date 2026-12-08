/**
 * The Street screen: one lamp per day of an Islamic month.
 *
 *   const { month, goPrevious, goNext, canGoNext } = useStreet();
 *   month?.days.map(d => <Lamp brightness={d.brightness} gold={d.dhikrComplete} dim={d.isFuture} />)
 */
import { useCallback, useEffect, useState } from 'react';
import { MonthlyProgress } from '../types/prayer';
import { hijriForDayKey, nextMonth, previousMonth } from '../services/islamicDateService';
import { getMonthlyProgress } from '../services/trackingService';
import { useSabeel } from './SabeelProvider';

export function useStreet(dhikrTarget?: number) {
  const app = useSabeel();
  const adjustment = app.demo ? 0 : app.settings.hijriAdjustment;
  const current = app.demo
    ? { year: app.demo.hijriYear, month: app.demo.hijriMonth }
    : (() => {
        const h = hijriForDayKey(app.today, adjustment);
        return { year: h.year, month: h.month };
      })();

  const [shown, setShown] = useState<{ year: number; month: number } | null>(null);
  const target = shown ?? current;
  const [month, setMonth] = useState<MonthlyProgress | null>(null);

  // Back to the current street when the month changes or demo mode starts/ends.
  useEffect(() => {
    setShown(null);
  }, [current.year, current.month, app.scope]);

  useEffect(() => {
    let alive = true;
    getMonthlyProgress({
      hijriYear: target.year,
      hijriMonth: target.month,
      today: app.today,
      adjustment,
      dhikrTarget,
      scope: app.scope,
    }).then((m) => alive && setMonth(m));
    return () => {
      alive = false;
    };
  }, [target.year, target.month, app.today, adjustment, dhikrTarget, app.scope, app.dataVersion]);

  const isCurrent = target.year === current.year && target.month === current.month;

  const goPrevious = useCallback(() => setShown(previousMonth(target.year, target.month)), [target.year, target.month]);
  const goNext = useCallback(() => {
    if (!isCurrent) setShown(nextMonth(target.year, target.month));
  }, [isCurrent, target.year, target.month]);
  const goCurrent = useCallback(() => setShown(null), []);

  return {
    month: month && month.hijriYear === target.year && month.hijriMonth === target.month ? month : null,
    isCurrentMonth: isCurrent,
    /** Past streets stay viewable; there is nothing to see after the current month. */
    canGoNext: !isCurrent,
    goPrevious,
    goNext,
    goCurrent,
  };
}
