/**
 * Everything Sabeel saves, on the device only (AsyncStorage; localStorage on web).
 * No login, no server.
 *
 * Keys:
 *   sabeel:v1:settings          UserSettings
 *   sabeel:v1:day:YYYY-MM-DD    DayRecord (prayers + dhikr count)
 *   sabeel:demo:day:…           the same, for Try Ramadan; never mixed with real data
 *   sabeel:demo:active          "1" while the demo is on, so it survives closing the app
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DayKey, DayRecord, PRAYERS, UserSettings } from '../types/prayer';
import { clampAdjustment } from './islamicDateService';

export type Scope = 'real' | 'demo';

const ROOT = 'sabeel:v1:';
const DEMO = 'sabeel:demo:';
const SETTINGS_KEY = `${ROOT}settings`;

const dayKeyFor = (key: DayKey, scope: Scope) => `${scope === 'demo' ? DEMO : ROOT}day:${key}`;

export const DEFAULT_SETTINGS: UserSettings = {
  location: null,
  method: 'Karachi',
  madhab: 'hanafi',
  hijriAdjustment: 0,
  remindersEnabled: true,
  reminders: { fajr: true, zuhr: true, asr: true, maghrib: true, isha: true },
  reminderMinutesBefore: 15,
  qazaReminders: true,
  theme: 'system',
  showLampFaces: true,
  language: 'en',
  onboarded: false,
};

export function emptyDay(dayKey: DayKey): DayRecord {
  return { dayKey, prayers: {}, dhikrCount: 0 };
}

// --- write queue: one change at a time per key, so quick taps never overwrite each other

const queues = new Map<string, Promise<unknown>>();

function serialize<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prev = queues.get(key) ?? Promise.resolve();
  const run = prev.then(task, task);
  const tail = run.catch(() => undefined);
  queues.set(key, tail);
  tail.then(() => {
    if (queues.get(key) === tail) queues.delete(key);
  });
  return run;
}

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null; // a corrupt entry is treated as empty rather than crashing the app
  }
}

// --- settings

function normalizeSettings(s: Partial<UserSettings> | null): UserSettings {
  const merged: UserSettings = {
    ...DEFAULT_SETTINGS,
    ...(s ?? {}),
    reminders: { ...DEFAULT_SETTINGS.reminders, ...(s?.reminders ?? {}) },
  };
  merged.hijriAdjustment = clampAdjustment(merged.hijriAdjustment);
  return merged;
}

export async function getSettings(): Promise<UserSettings> {
  return normalizeSettings(await readJson<Partial<UserSettings>>(SETTINGS_KEY));
}

/** Change some settings; returns the full saved settings. */
export function updateSettings(patch: Partial<UserSettings>): Promise<UserSettings> {
  return serialize(SETTINGS_KEY, async () => {
    const current = await getSettings();
    const next = normalizeSettings({
      ...current,
      ...patch,
      reminders: { ...current.reminders, ...(patch.reminders ?? {}) },
    });
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    return next;
  });
}

// --- days

function normalizeDay(key: DayKey, d: Partial<DayRecord> | null): DayRecord {
  const prayers: DayRecord['prayers'] = {};
  for (const p of PRAYERS) {
    const r = d?.prayers?.[p];
    if (r && (r.status === 'on_time' || r.status === 'qaza')) prayers[p] = r;
  }
  const count = Number(d?.dhikrCount);
  return { dayKey: key, prayers, dhikrCount: Number.isFinite(count) && count > 0 ? Math.floor(count) : 0 };
}

export async function getDay(key: DayKey, scope: Scope = 'real'): Promise<DayRecord> {
  return normalizeDay(key, await readJson<DayRecord>(dayKeyFor(key, scope)));
}

/** Read many days at once (a whole street). Missing days come back empty. */
export async function getDays(keys: DayKey[], scope: Scope = 'real'): Promise<DayRecord[]> {
  if (keys.length === 0) return [];
  const pairs = await AsyncStorage.multiGet(keys.map((k) => dayKeyFor(k, scope)));
  return pairs.map(([, raw], i) => {
    let parsed: DayRecord | null = null;
    if (raw != null) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = null;
      }
    }
    return normalizeDay(keys[i], parsed);
  });
}

/** Read, change and save one day, safely even when taps arrive quickly. */
export function updateDay(
  key: DayKey,
  change: (day: DayRecord) => DayRecord,
  scope: Scope = 'real',
): Promise<DayRecord> {
  const storageKey = dayKeyFor(key, scope);
  return serialize(storageKey, async () => {
    const next = normalizeDay(key, change(await getDay(key, scope)));
    await AsyncStorage.setItem(storageKey, JSON.stringify(next));
    return next;
  });
}

export async function saveDays(days: DayRecord[], scope: Scope = 'real'): Promise<void> {
  if (days.length === 0) return;
  await AsyncStorage.multiSet(days.map((d) => [dayKeyFor(d.dayKey, scope), JSON.stringify(d)]));
}

/** Every day key that has something saved, oldest first. */
export async function listSavedDayKeys(scope: Scope = 'real'): Promise<DayKey[]> {
  const prefix = dayKeyFor('', scope);
  return (await AsyncStorage.getAllKeys())
    .filter((k) => k.startsWith(prefix))
    .map((k) => k.slice(prefix.length))
    .sort();
}

// --- reset

async function removeWithPrefix(prefix: string) {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(prefix));
  if (keys.length) await AsyncStorage.multiRemove(keys);
}

const DEMO_ACTIVE_KEY = `${DEMO}active`;

/** Remember that the demo is on. Cleared with the rest of the demo data. */
export function setDemoActive(): Promise<void> {
  return AsyncStorage.setItem(DEMO_ACTIVE_KEY, '1');
}

export async function isDemoActive(): Promise<boolean> {
  return (await AsyncStorage.getItem(DEMO_ACTIVE_KEY)) === '1';
}

// --- saved ayahs and hadith (reader bookmark)

const SAVED_KEY = `${ROOT}saved`;

/** Saved items as "ayah:5" / "hadith:12" (kind and content day 1–30), newest first. */
export async function getSaved(): Promise<string[]> {
  const list = await readJson<string[]>(SAVED_KEY);
  return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
}

export function toggleSaved(id: string): Promise<string[]> {
  return serialize(SAVED_KEY, async () => {
    const list = await getSaved();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
    return next;
  });
}

/** Wipe the Try Ramadan data only. */
export function clearDemoData(): Promise<void> {
  return removeWithPrefix(DEMO);
}

/** Settings → Reset data: wipes prayers, dhikr, settings and demo data. */
export async function clearAllData(): Promise<void> {
  await removeWithPrefix(ROOT);
  await removeWithPrefix(DEMO);
}
