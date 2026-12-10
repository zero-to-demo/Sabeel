/**
 * Prayer reminders with expo-notifications: N minutes (default 15) before
 * each prayer whose reminder is on. Android (and iOS); on web it does nothing.
 *
 * Phones only keep a limited number of scheduled alarms, so we schedule the
 * next DAYS_AHEAD days and reschedule whenever the app opens or settings change.
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { PrayerName, PRAYERS, UserSettings } from '../types/prayer';
import { addDays } from './dateUtils';
import { getCurrentDayKey, getPrayerTimes, PRAYER_LABELS, prayerWindow } from './prayerService';

export const DAYS_AHEAD = 7;
const CHANNEL_ID = 'prayer-reminders';
const ID_PREFIX = 'sabeel-prayer-';

export const notificationsSupported = Platform.OS !== 'web';

let handlerSet = false;

/** Call once at app start so reminders also show while the app is open. */
export async function initNotifications(): Promise<void> {
  if (!notificationsSupported) return;
  if (!handlerSet) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    handlerSet = true;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Prayer reminders',
      // AndroidImportance is re-exported with `export *`, which eslint-plugin-import can't follow.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

/** Ask the user. Returns true if reminders can be shown. */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export interface PlannedReminder {
  id: string;
  prayer: PrayerName;
  prayerAt: Date;
  fireAt: Date;
}

/** Which reminders should exist from `now` on. Pure, so it can be tested. */
export function planReminders(settings: UserSettings, now: Date, daysAhead = DAYS_AHEAD): PlannedReminder[] {
  if (!settings.location || !settings.remindersEnabled) return [];
  const calc = { method: settings.method, madhab: settings.madhab };
  const today = getCurrentDayKey(now, settings.location, calc);
  const before = settings.reminderMinutesBefore * 60_000;
  const out: PlannedReminder[] = [];
  for (let i = 0; i <= daysAhead; i++) {
    const key = addDays(today, i);
    const times = getPrayerTimes(key, settings.location, calc);
    for (const prayer of PRAYERS) {
      if (!settings.reminders[prayer]) continue;
      const prayerAt = prayerWindow(prayer, times).start;
      const fireAt = new Date(prayerAt.getTime() - before);
      if (fireAt.getTime() <= now.getTime()) continue;
      out.push({ id: `${ID_PREFIX}${key}-${prayer}`, prayer, prayerAt, fireAt });
    }
  }
  return out;
}

/** Cancel only Sabeel's prayer reminders (leaves any other notifications alone). */
export async function cancelPrayerReminders(): Promise<void> {
  if (!notificationsSupported) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(ID_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/**
 * Replace all scheduled prayer reminders to match settings.
 * Call on app open, after changing reminders/location/method, and after onboarding.
 * Returns how many were scheduled (0 if not allowed or on web).
 */
export async function syncPrayerReminders(settings: UserSettings, now = new Date()): Promise<number> {
  if (!notificationsSupported) return 0;
  await cancelPrayerReminders();
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return 0;
  const plan = planReminders(settings, now);
  const minutes = settings.reminderMinutesBefore;
  for (const r of plan) {
    const name = PRAYER_LABELS[r.prayer].en;
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: {
        title: `${name} in ${minutes} minutes`,
        body: 'Noor is waiting to light up ✦',
        data: { prayer: r.prayer, at: r.prayerAt.toISOString() },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: r.fireAt,
        channelId: CHANNEL_ID,
      },
    });
  }
  return plan.length;
}
