/**
 * The Street screen: one lamp per day of an Islamic month.
 *
 *   const { month, goPrevious, goNext, canGoNext } = useStreet();
 *   month?.days.map(d => <Lamp brightness={d.brightness} gold={d.dhikrComplete} dim={d.isFuture} />)
 */
import { useCallback, useEffect, useState } from 'react';
import { DailyProgress, DayKey, LampLook, MonthlyProgress, StreetSummary } from '../types/prayer';
import { lampLook } from '../services/lampService';
import { hijriForDayKey, nextMonth, previousMonth } from '../services/islamicDateService';
import { getDhikrOfTheDay } from '../services/dhikrService';
import { getMonthlyProgress, getStreetHistory } from '../services/trackingService';
import { useSabeel } from './SabeelProvider';

export function useStreet(fixedDhikrTarget?: number) {
  const app = useSabeel();
  // Each day's lamp turns gold at that day's own dhikr target, as on the Today screen.
  const contentAdjustment = app.settings.hijriAdjustment;
  const dhikrTarget = useCallback(
    (dayKey: DayKey) => fixedDhikrTarget ?? getDhikrOfTheDay(dayKey, contentAdjustment).target,
    [fixedDhikrTarget, contentAdjustment],
  );
  const adjustment = app.demo ? 0 : app.settings.hijriAdjustment;
  const current = app.demo
    ? { year: app.demo.hijriYear, month: app.demo.hijriMonth }
    : (() => {
        const h = hijriForDayKey(app.today, adjustment);
        return { year: h.year, month: h.month };
      })();

  // A past month the user opened. It only counts while the current street and scope are the
  // ones it was opened from, so a new month or entering/leaving the demo goes back to today's street.
  const homeKey = `${app.scope}:${current.year}-${current.month}`;
  const [picked, setPicked] = useState<{ home: string; year: number; month: number } | null>(null);
  const shown = picked?.home === homeKey ? picked : null;
  const setShown = useCallback(
    (ym: { year: number; month: number } | null) => setPicked(ym && { home: homeKey, ...ym }),
    [homeKey],
  );
  const target = shown ?? current;
  const [month, setMonth] = useState<MonthlyProgress | null>(null);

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

  // "Your streets" list: current month and every past month with progress.
  const [history, setHistory] = useState<StreetSummary[]>([]);
  useEffect(() => {
    let alive = true;
    getStreetHistory({ today: app.today, adjustment, dhikrTarget, scope: app.scope }).then(
      (h) => alive && setHistory(h),
    );
    return () => {
      alive = false;
    };
  }, [app.today, adjustment, dhikrTarget, app.scope, app.dataVersion]);

  const isCurrent = target.year === current.year && target.month === current.month;

  const goPrevious = useCallback(() => setShown(previousMonth(target.year, target.month)), [setShown, target.year, target.month]);
  const goNext = useCallback(() => {
    if (!isCurrent) setShown(nextMonth(target.year, target.month));
  }, [isCurrent, setShown, target.year, target.month]);
  const goCurrent = useCallback(() => setShown(null), [setShown]);
  /** Open a street from the "Your streets" list. */
  const openMonth = useCallback(
    (year: number, month: number) =>
      setShown(year === current.year && month === current.month ? null : { year, month }),
    [setShown, current.year, current.month],
  );
  /** How to draw one lamp on the street. */
  const lookFor = useCallback(
    (day: DailyProgress): LampLook =>
      lampLook(day.brightness, { dhikrComplete: day.dhikrComplete, showFace: app.settings.showLampFaces }),
    [app.settings.showLampFaces],
  );

  return {
    month: month && month.hijriYear === target.year && month.hijriMonth === target.month ? month : null,
    isCurrentMonth: isCurrent,
    /** Past streets stay viewable; there is nothing to see after the current month. */
    canGoNext: !isCurrent,
    goPrevious,
    goNext,
    goCurrent,
    openMonth,
    history,
    lookFor,
  };
}
