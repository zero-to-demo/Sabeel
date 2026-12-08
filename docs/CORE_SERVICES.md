# Core services: how the frontend connects

This is the prayer tracking, lamp, Islamic date, storage and reminder logic. It has no UI. Screens use **four hooks** and never touch AsyncStorage directly.

```ts
import { SabeelProvider, usePrayerTracking, useStreet, useDhikr, useSettings } from './src';
```

## 1. Wrap the app once

```tsx
export default function App() {
  return (
    <SabeelProvider>
      <Navigation />
    </SabeelProvider>
  );
}
```

The provider loads settings, works out the current app day, refreshes every 30 seconds and when the app returns to the front, and schedules reminders. It renders nothing until settings are loaded, which takes a few milliseconds.

## 2. Today screen: `usePrayerTracking()`

```tsx
const { slots, progress, toggle, hijriLabel, nextPrayer, isDemo } = usePrayerTracking();

<Lamp brightness={progress?.brightness ?? 0} gold={progress?.dhikrComplete} />
<Text>{hijriLabel}</Text>                         // "28 Jumada al-Thani 1448"

{slots.map(s => (
  <PrayerRow
    key={s.prayer}
    name={PRAYER_LABELS[s.prayer].en}             // or .ur
    time={s.start}                                // Date: format it however the design needs
    disabled={!s.available}                       // opens when the prayer's time begins
    checked={!!s.record}
    qaza={s.record?.status === 'qaza'}
    onPress={() => toggle(s.prayer)}
  />
))}
```

| Field | Meaning |
|---|---|
| `slots` | Always 5 rows, Fajr to Isha: `start`, `end`, `available`, `record` |
| `progress.brightness` | `0, 20, 40, 60, 80, 100`. Each prayer adds 20, qaza too |
| `progress.completedCount / onTimeCount / qazaCount` | For labels such as "4 of 5" |
| `progress.dhikrComplete` | Dhikr target reached: show the gold light. Brightness is unchanged |
| `toggle(prayer)` | Ticks or unticks. Returns `{ ok: false, reason: 'not_started' \| 'future_day' }` if not allowed |
| `nextPrayer` | `{ prayer, at }`, for a "Maghrib in 25 min" line. `null` in demo or on other days |
| `loading` | True until the day is read from storage |

`progress` and `slots` update by themselves after `toggle`, and every other hook on screen updates too.

**A day opened from the street:** `usePrayerTracking('2027-02-10')`. Past days are fully open, and ticks there are saved as qaza. Future days are closed.

**Lamp opacity:** `brightnessToOpacity(progress.brightness)` gives 0–1 for SVG layers.

## 3. Street screen: `useStreet()`

```tsx
const { month, goPrevious, goNext, canGoNext, isCurrentMonth } = useStreet();

<Text>{month?.monthName} {month?.hijriYear}</Text>   // "Ramadan 1448"
{month?.days.map(d => (
  <StreetLamp
    key={d.dayKey}
    brightness={d.brightness}
    gold={d.dhikrComplete}
    future={d.isFuture}
    today={d.isToday}
    onPress={() => !d.isFuture && openDay(d.dayKey)}
  />
))}
```

- `month.length` is 29 or 30, and `month.days` has exactly that many lamps.
- Past months stay viewable with `goPrevious()`. `goNext()` stops at the current month.
- `litDays`, `fullDays` and `totalPrayers` are there for a summary line.
- A missed day stays at brightness 0. Nothing else resets.

## 4. Dhikr counter: `useDhikr(target)`

```tsx
const { count, target, complete, increment, reset } = useDhikr(todaysDhikr.target);
<BigButton onPress={increment}>{count} / {target}</BigButton>
```

Every tap is saved. The `target` comes from the daily dhikr content (Person 4) and defaults to 33.

## 5. Settings and Welcome: `useSettings()`

| Call | Use |
|---|---|
| `settings` | Current `UserSettings` (see `src/types/prayer.ts`) |
| `detectLocation()` | Asks for location permission. Resolves `false` if refused, so show the city picker |
| `chooseCity(id)` | `id` comes from `CITIES` |
| `usingDefaultLocation` | True until either of the above is done. Times use Karachi until then |
| `setReminder(prayer, on)` | Turns one prayer's reminder on or off and reschedules automatically |
| `enableReminders()` | Asks for notification permission and schedules. Call it from Welcome |
| `setHijriAdjustment(n)` | -2 … 2 days, for moon sighting |
| `update({ method, madhab, theme, language })` | Any other setting |
| `completeOnboarding()` | Sets `settings.onboarded` so Welcome isn't shown again |
| `enterDemo()` / `exitDemo()` / `isDemo` | Try Ramadan |
| `resetAllData()` | Settings → Reset data |

Reminders only work on Android (and iOS), and `notificationsSupported` is `false` on web. Hide the reminder toggles there, or show "Android only".

## 6. Try Ramadan (demo mode)

`enterDemo()` opens a sample **Ramadan 1448** of 30 days. Days 1–29 are fully lit, with a few qaza prayers to show that qaza still lights the lamp. Day 30 is "today", with all five prayers open. Every hook switches to the demo automatically. The demo is saved under separate keys, so it never mixes with real progress, and `exitDemo()` wipes it.

## Rules the logic follows

- **The app day runs from Fajr to the next Fajr.** It is keyed by the civil date of its Fajr (`"YYYY-MM-DD"`, device time zone). Isha at 1 AM on the 11th belongs to day `2026-12-10`, and is still on time.
- **Prayer windows:** Fajr→sunrise, Zuhr→Asr, Asr→Maghrib, Maghrib→Isha, Isha→next Fajr. A prayer ticked inside its window is `on_time`; ticked after it is `qaza`.
- **Calculation:** done with adhan, fully offline. The University of Karachi method and Hanafi Asr are the defaults.
- **Islamic date:** the tabular calendar, plus the user's ±2 day adjustment. Records are saved by civil date, so changing the adjustment moves days between streets but never deletes them.
- **Reminders** fire 15 minutes before each enabled prayer for the next 7 days. They are rescheduled when the app opens and whenever a setting that affects them changes.

## What is saved (AsyncStorage)

| Key | Value |
|---|---|
| `sabeel:v1:settings` | `UserSettings` |
| `sabeel:v1:day:2026-12-09` | `{ dayKey, prayers: { fajr: { status, markedAt }, … }, dhikrCount }` |
| `sabeel:demo:day:…` | The same, for the demo |

There is no login and no server. On web, the same data lives in the browser's localStorage.

## Without React

Everything the hooks do is also available as plain functions in `src/services/`: `getPrayerTimes`, `getCurrentDayKey`, `togglePrayer`, `getDailyProgress`, `getMonthlyProgress`, `hijriForDayKey`, `daysOfMonth`, `brightnessForCount`, `planReminders` and `syncPrayerReminders`.

## Tests

```bash
npm test          # 32 tests: midnight/Fajr edges, qaza, month ends, 29/30-day months,
                  # moon-sighting adjustment, quick taps, restart, demo, reminders
npm run typecheck
```

The tests run in the `Asia/Karachi` time zone (`jest.global-setup.js`).
