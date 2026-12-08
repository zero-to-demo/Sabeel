/**
 * Settings screen and Welcome screen helpers.
 *
 *   const { settings, setReminder, detectLocation, chooseCity, setHijriAdjustment } = useSettings();
 */
import { useCallback } from 'react';
import { PrayerName, UserSettings } from '../types/prayer';
import { clampAdjustment } from '../services/islamicDateService';
import { cityLocation, findCity, getDeviceLocation } from '../services/locationService';
import { requestNotificationPermission, syncPrayerReminders } from '../services/notificationService';
import { useSabeel } from './SabeelProvider';

export function useSettings() {
  const app = useSabeel();
  const { updateSettings, settings } = app;

  const setReminder = useCallback(
    (prayer: PrayerName, on: boolean) => updateSettings({ reminders: { ...settings.reminders, [prayer]: on } }),
    [updateSettings, settings.reminders],
  );

  /** Ask for the phone's location. Returns false if refused; then show the city list. */
  const detectLocation = useCallback(async () => {
    const loc = await getDeviceLocation();
    if (!loc) return false;
    await updateSettings({ location: loc });
    return true;
  }, [updateSettings]);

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

  /** Ask permission for reminders, then schedule them. Returns whether allowed. */
  const enableReminders = useCallback(async () => {
    const ok = await requestNotificationPermission();
    if (ok) await syncPrayerReminders(settings);
    return ok;
  }, [settings]);

  const update = useCallback((patch: Partial<UserSettings>) => updateSettings(patch), [updateSettings]);

  return {
    settings,
    usingDefaultLocation: app.usingDefaultLocation,
    update,
    setReminder,
    detectLocation,
    chooseCity,
    setHijriAdjustment,
    enableReminders,
    completeOnboarding: () => updateSettings({ onboarded: true }),
    resetAllData: app.resetAllData,
    enterDemo: app.enterDemo,
    exitDemo: app.exitDemo,
    isDemo: !!app.demo,
  };
}
