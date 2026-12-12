/**
 * App-wide state for the core logic: settings, the current app day, demo mode.
 * Wrap the app once:  <SabeelProvider><App /></SabeelProvider>
 * Screens then use usePrayerTracking, useStreet, useDhikr and useSettings.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { DayKey, PrayerTimesResult, SavedLocation, UserSettings } from '../types/prayer';
import { DemoMonth, resumeDemo, startDemo } from '../services/demoService';
import { cityLocation, DEFAULT_CITY, hasMoved, refreshDeviceLocation } from '../services/locationService';
import { initNotifications, syncPrayerReminders } from '../services/notificationService';
import { getCurrentDayKey, getPrayerTimes } from '../services/prayerService';
import { clearAllData, clearDemoData, getSettings, Scope, updateSettings as saveSettings } from '../services/storageService';

const TICK_MS = 30_000;

export interface SabeelState {
  ready: boolean;
  settings: UserSettings;
  /** settings.location, or the default city until the user sets one. */
  location: SavedLocation;
  /** True when the user has not chosen a location yet. */
  usingDefaultLocation: boolean;
  /** "Now", refreshed every 30 s and when the app comes back to the front. */
  now: Date;
  /** The current app day (Fajr → Fajr), or the demo's last day. */
  today: DayKey;
  todayTimes: PrayerTimesResult;
  demo: DemoMonth | null;
  scope: Scope;
  /** Bumped after every saved change, so hooks know to reload. */
  dataVersion: number;
  markChanged: () => void;
  updateSettings: (patch: Partial<UserSettings>) => Promise<UserSettings>;
  enterDemo: () => Promise<void>;
  exitDemo: () => Promise<void>;
  resetAllData: () => Promise<void>;
}

const Ctx = createContext<SabeelState | null>(null);

/** Settings that change when or whether reminders fire. */
const REMINDER_KEYS: (keyof UserSettings)[] = ['location', 'method', 'madhab', 'reminders', 'reminderMinutesBefore', 'qazaReminders'];

export function SabeelProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [demo, setDemo] = useState<DemoMonth | null>(null);
  const [dataVersion, setDataVersion] = useState(0);
  const settingsRef = useRef<UserSettings | null>(null);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  /** "Use my location: updates when you travel". Never prompts; only re-reads if already allowed. */
  const followDevice = useCallback(async () => {
    const current = settingsRef.current?.location;
    if (current?.mode !== 'auto') return;
    const fresh = await refreshDeviceLocation();
    if (!fresh || !hasMoved(current, fresh)) return;
    const next = await saveSettings({ location: fresh });
    setSettings(next);
    syncPrayerReminders(next).catch(() => undefined);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [s, resumed] = await Promise.all([getSettings(), resumeDemo()]);
      if (!alive) return;
      settingsRef.current = s;
      // Set together, so the first screen is already the demo when it was left on.
      setDemo(resumed);
      setSettings(s);
      try {
        await initNotifications();
        await syncPrayerReminders(s);
      } catch (e) {
        console.warn('[sabeel] reminders not scheduled', e);
      }
      followDevice();
    })();
    return () => {
      alive = false;
    };
  }, [followDevice]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), TICK_MS);
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setNow(new Date());
      // Top up the rolling week of reminders whenever the app is opened.
      if (settingsRef.current) syncPrayerReminders(settingsRef.current).catch(() => undefined);
      followDevice();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [followDevice]);

  const markChanged = useCallback(() => setDataVersion((v) => v + 1), []);


  const updateSettings = useCallback(async (patch: Partial<UserSettings>) => {
    const next = await saveSettings(patch);
    setSettings(next);
    if (REMINDER_KEYS.some((k) => k in patch)) {
      syncPrayerReminders(next).catch((e) => console.warn('[sabeel] reminders not updated', e));
    }
    return next;
  }, []);

  const enterDemo = useCallback(async () => {
    setDemo(await startDemo());
    setDataVersion((v) => v + 1);
  }, []);

  const exitDemo = useCallback(async () => {
    await clearDemoData();
    setDemo(null);
    setDataVersion((v) => v + 1);
  }, []);

  const resetAllData = useCallback(async () => {
    await clearAllData();
    setDemo(null);
    const s = await getSettings();
    setSettings(s);
    setDataVersion((v) => v + 1);
    syncPrayerReminders(s).catch(() => undefined);
  }, []);

  const value = useMemo<SabeelState | null>(() => {
    if (!settings) return null;
    const location = settings.location ?? cityLocation(DEFAULT_CITY);
    const calc = { method: settings.method, madhab: settings.madhab };
    const today = demo ? demo.today : getCurrentDayKey(now, location, calc);
    return {
      ready: true,
      settings,
      location,
      usingDefaultLocation: !settings.location,
      now,
      today,
      todayTimes: getPrayerTimes(today, location, calc),
      demo,
      scope: demo ? 'demo' : 'real',
      dataVersion,
      markChanged,
      updateSettings,
      enterDemo,
      exitDemo,
      resetAllData,
    };
  }, [settings, now, demo, dataVersion, markChanged, updateSettings, enterDemo, exitDemo, resetAllData]);

  // Render nothing until settings load (a few ms); keeps every hook simple.
  if (!value) return null;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSabeel(): SabeelState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSabeel must be used inside <SabeelProvider>');
  return v;
}
