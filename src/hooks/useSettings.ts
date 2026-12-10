/**
 * Settings screens and onboarding.
 *
 *   const { settings, setReminder, detectLocation, chooseCity, setHijriAdjustment } = useSettings();
 */
import { useCallback, useMemo } from 'react';
import { AsrMadhab, CalculationMethodName, PrayerName, PRAYERS, UserSettings } from '../types/prayer';
import { clampAdjustment, hijriForDayKey, monthName } from '../services/islamicDateService';
import {
  cityLocation,
  findCity,
  getDeviceLocation,
  locationLabel,
  nearestCity,
  searchCities,
} from '../services/locationService';
import { requestNotificationPermission, syncPrayerReminders } from '../services/notificationService';
import { getPrayerTimes, methodLabel } from '../services/prayerService';
import { useSabeel } from './SabeelProvider';

export function useSettings() {
  const app = useSabeel();
  const { updateSettings, settings } = app;

  const setReminder = useCallback(
    (prayer: PrayerName, on: boolean) => updateSettings({ reminders: { ...settings.reminders, [prayer]: on } }),
    [updateSettings, settings.reminders],
  );

  /** Master "Prayer reminders" switch. Per-prayer choices are kept when it's off. */
  const setRemindersEnabled = useCallback(
    async (on: boolean) => {
      if (on && !(await requestNotificationPermission())) return false;
      await updateSettings({ remindersEnabled: on });
      return true;
    },
    [updateSettings],
  );

  /** Ask for the phone's location. Returns false if refused; then show the city list. */
  const detectLocation = useCallback(async () => {
    const loc = await getDeviceLocation();
    if (!loc) return false;
    await updateSettings({ location: loc });
    return true;
  }, [updateSettings]);

  /** "Use my location" switched off: keep the nearest city so times don't jump. */
  const stopUsingDeviceLocation = useCallback(async () => {
    const loc = settings.location;
    const city = loc ? nearestCity(loc.latitude, loc.longitude) : findCity('karachi')!;
    await updateSettings({ location: cityLocation(city) });
  }, [updateSettings, settings.location]);

  const chooseCity = useCallback(
    async (cityId: string) => {
      const city = findCity(cityId);
      if (!city) return false;
      await updateSettings({ location: cityLocation(city) });
      return true;
    },
    [updateSettings],
  );

  /** -2 … 2 days, for local moon sighting. */
  const setHijriAdjustment = useCallback(
    (days: number) => updateSettings({ hijriAdjustment: clampAdjustment(days) }),
    [updateSettings],
  );

  /** Onboarding "Turn on reminders": ask permission, keep the chosen prayers, schedule. */
  const enableReminders = useCallback(async () => {
    const ok = await requestNotificationPermission();
    const next = await updateSettings({ remindersEnabled: ok });
    if (ok) await syncPrayerReminders(next);
    return ok;
  }, [updateSettings]);

  /** Times at the top of Settings → Prayer times, for any method before saving it. */
  const previewTimes = useCallback(
    (method: CalculationMethodName = settings.method, madhab: AsrMadhab = settings.madhab) =>
      getPrayerTimes(app.today, app.location, { method, madhab }),
    [app.today, app.location, settings.method, settings.madhab],
  );

  /** "TODAY IN SABEEL 14 Ramadan" card, for any adjustment before saving it. */
  const previewHijri = useCallback(
    (adjustment: number = settings.hijriAdjustment) => {
      const h = hijriForDayKey(app.today, adjustment);
      return { ...h, monthName: monthName(h.month) };
    },
    [app.today, settings.hijriAdjustment],
  );

  const remindersOnCount = PRAYERS.filter((p) => settings.reminders[p]).length;

  /** Right-hand values on the main Settings list. */
  const summary = useMemo(
    () => ({
      location: locationLabel(settings.location),
      method: settings.method === 'Karachi' ? 'Karachi' : methodLabel(settings.method),
      asr: settings.madhab === 'hanafi' ? 'Hanafi' : 'Standard',
      islamicDate:
        settings.hijriAdjustment === 0
          ? 'Auto'
          : `${settings.hijriAdjustment > 0 ? '+' : ''}${settings.hijriAdjustment} day${Math.abs(settings.hijriAdjustment) === 1 ? '' : 's'}`,
      reminders: settings.remindersEnabled ? `${remindersOnCount} of 5` : 'Off',
      appearance: settings.theme === 'system' ? 'Auto' : settings.theme === 'dark' ? 'Dark' : 'Light',
      language: settings.language === 'ur' ? 'اردو' : 'English',
    }),
    [settings, remindersOnCount],
  );

  const update = useCallback((patch: Partial<UserSettings>) => updateSettings(patch), [updateSettings]);

  return {
    settings,
    summary,
    usingDefaultLocation: app.usingDefaultLocation,
    update,
    setReminder,
    setRemindersEnabled,
    remindersOnCount,
    detectLocation,
    stopUsingDeviceLocation,
    chooseCity,
    searchCities,
    setHijriAdjustment,
    previewHijri,
    previewTimes,
    setShowLampFaces: (on: boolean) => updateSettings({ showLampFaces: on }),
    enableReminders,
    completeOnboarding: () => updateSettings({ onboarded: true }),
    resetAllData: app.resetAllData,
    enterDemo: app.enterDemo,
    exitDemo: app.exitDemo,
    isDemo: !!app.demo,
  };
}
