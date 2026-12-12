# Core services: how the frontend connects

This is the prayer tracking, lamp, Islamic date, storage, reminder, fasting-time and Qibla logic. It has no UI. Screens use **four hooks** (plus `useHeading` for the compass) and never touch AsyncStorage directly.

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
const { slots, progress, toggle, look, dayNumber, monthLength, nextPrayer, isDemo } = usePrayerTracking();

<Text>Day {dayNumber} of {monthLength}</Text>        // "Day 14 of 30"
<Noor look={look} />                                // "Noor is {look.mood}", colours, gold star, face on/off
<Text>{progress?.completedCount} of 5 prayers lit</Text>

{slots.map(s => (
  <PrayerRow
    key={s.prayer}
    name={PRAYER_LABELS[s.prayer].en}             // or .ur
    time={s.start}                                // Date: format it however the design needs
    state={s.state}                               // 'locked' | 'open' | 'prayed' | 'missed' | 'qaza'
    nowBadge={s.isNow}
    onPress={() => s.state === 'missed' ? openQazaSheet(s.prayer) : toggle(s.prayer)}
  />
))}
```

| Field | Meaning |
|---|---|
| `slots` | Always 5 rows, Fajr to Isha: `start`, `end`, `state`, `isNow`, `available`, `record` |
| `slots[i].state` | The five row designs from Figma: `locked` (before its time), `open` (its time is running), `prayed`, `missed` (time passed, still tappable), `qaza` |
| `slots[i].isNow` | Show the "Now" badge. In demo every row has it |
| `look` | How to draw Noor: `mood` (`sleeping`, `waking`, `calm`, `happy`, `glowing`, `radiant`), `glassColor`, `shineOpacity`, `glowOpacity`, `showBlush`, `showSparkles`, `goldStar`, `frameColor`, `showFace` |
| `moodChangeIfMarked` | For the "Save Asr as qaza?" sheet: `{ from: 'happy', to: 'glowing' }` |
| `dayNumber`, `monthLength`, `monthName` | "Day 14 of 30", "Day 9 of Ramadan" |
| `progress.brightness` | `0, 20, 40, 60, 80, 100`. Each prayer adds 20, qaza too |
| `progress.completedCount / onTimeCount / qazaCount` | For labels such as "4 of 5" |
| `progress.dhikrComplete` | Dhikr target reached: show the gold light. Brightness is unchanged |
| `toggle(prayer)` | Ticks or unticks. Returns `{ ok: false, reason: 'not_started' \| 'future_day' }` if not allowed |
| `nextPrayer` | `{ prayer, at }`, for a "Maghrib in 25 min" line. `null` in demo or on other days |
| `loading` | True until the day is read from storage |

`progress` and `slots` update by themselves after `toggle`, and every other hook on screen updates too.

**A day opened from the street:** `usePrayerTracking('2027-02-10')`. Past days are fully open, and ticks there are saved as qaza. Future days are closed.

**Qaza sheet:** when a `missed` row is tapped, show the sheet. "Save as qaza" calls `toggle(prayer)`, which saves it as qaza; "Not now" does nothing.

**Undo toast:** after `toggle`, show the toast; its Undo button calls `toggle(prayer)` again.

**Lamp constants** (from the handoff): `LAMP_ANIMATION_MS` (450), `STREET_LAMP_SCALE` (0.38), `FUTURE_LAMP_OPACITY` (0.32). `lampLook(brightness, { dhikrComplete, showFace })` works anywhere.

## 3. Street screen: `useStreet()`

```tsx
const { month, history, openMonth, lookFor, goPrevious, goNext, isCurrentMonth } = useStreet();

<Text>{month?.monthName} {month?.hijriYear}</Text>   // "Ramadan 1448"
<Stats days={`${month?.daysSoFar}/${month?.length}`} radiant={month?.fullDays} goldStars={month?.goldDays} />
{month?.isEid && <EidBanner />}                       // "Eid Mubarak"
{month?.isNewMonth && <FreshStreetTitle />}           // "A fresh street"
{month?.days.map(d => (
  <StreetLamp
    key={d.dayKey}
    look={lookFor(d)}
    future={d.isFuture}
    today={d.isToday}
    onPress={() => !d.isFuture && openDay(d.dayKey)}
  />
))}

// "Your streets" sheet, opened from the month pill
{history.map(h => (
  <StreetCard key={`${h.hijriYear}-${h.hijriMonth}`}
    title={`${h.monthName} ${h.hijriYear}`} now={h.isCurrent}
    line={`${h.daysSoFar} days · ${h.radiantDays} radiant`} lamps={h.brightness}
    onPress={() => openMonth(h.hijriYear, h.hijriMonth)} />
))}
```

- `month.length` is 29 or 30, and `month.days` has exactly that many lamps.
- Past months stay viewable with `goPrevious()`. `goNext()` stops at the current month.
- Header stats: `daysSoFar` / `length` days, `fullDays` radiant, `goldDays` gold stars.
- `isEid`: Ramadan with every lamp radiant. Show the Eid street.
- `isNewMonth`: today is day 1. Show "A fresh street".
- `isFinished`: the month is over. `todayIndex` is today's day number, or `null` for other months.
- `history`: the current street first, then every past month with progress, newest first.
- `litDays` and `totalPrayers` are also there.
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
| `searchCities(text)` | The city search box. Matches name or country |
| `stopUsingDeviceLocation()` | "Use my location" switched off. Keeps the nearest city |
| `usingDefaultLocation` | True until either of the above is done. Times use Karachi until then |
| `setReminder(prayer, on)` | Turns one prayer's reminder on or off and reschedules automatically |
| `enableReminders()` | Asks for notification permission and schedules. Call it from onboarding's "Turn on reminders" |
| `setRemindersEnabled(on)` | The master "Prayer reminders" switch. The per-prayer switches are kept when it's off |
| `remindersOnCount` | "On for 4 of 5 prayers" |
| `setHijriAdjustment(n)` | -2 … 2 days, for moon sighting |
| `previewHijri(n)` | The "TODAY IN SABEEL 14 Ramadan" card for any adjustment, before saving |
| `previewTimes(method, madhab)` | The five times at the top of Settings → Prayer times, for any method |
| `setShowLampFaces(on)` | "Show Noor's face". Off = classic lanterns |
| `summary` | Right-hand values on the Settings list: `location`, `method`, `asr`, `islamicDate` ("Auto"), `reminders` ("4 of 5"), `appearance`, `language` |
| `update({ method, madhab, theme, language })` | Any other setting |
| `completeOnboarding()` | Sets `settings.onboarded` so Welcome isn't shown again |
| `enterDemo()` / `exitDemo()` / `isDemo` | Try Ramadan |
| `resetAllData()` | Settings → Reset data |

Lists for the pickers: `CALCULATION_METHODS` (the design's 5, Karachi first, with "Fajr 18°, Isha 18°" details and the Pakistan tag) and `ASR_OPTIONS` (Hanafi, Standard).

With "Use my location" on, the location refreshes by itself each time the app opens ("updates when you travel"). It never asks for permission again.

Reminders only work on Android (and iOS), and `notificationsSupported` is `false` on web. Hide the reminder toggles there, or show "Android only". The reminder reads "Asr in 15 minutes / Noor is waiting to light up ✦", as in the design.

## 6. Suhoor and Iftar: `fastingState()`

The Today card ("Suhoor & Iftar", Figma 120:17760) only reads the day's prayer times. Suhoor ends at Fajr and Iftar starts at Maghrib.

```tsx
import { fastingState } from './src/services/fastingService';

const f = fastingState(times, now);   // times from usePrayerTracking() / getPrayerTimes()
<Chip>{f.countdown}</Chip>             // "Iftar in 1h 47m", or "Suhoor ends in 9h 5m"
<Time label="Suhoor ends" at={f.suhoorEnds} />
<Time label="Iftar starts" at={f.iftar} />
<Sun progress={f.progress} />          // 0 at Fajr, 1 at Maghrib: where the sun sits on the wire
```

| Field | Meaning |
|---|---|
| `phase` | `before` (before Fajr), `fasting` (Fajr to Maghrib), `after` (Iftar has passed) |
| `suhoorEnds` | Fajr today, or tomorrow's Fajr once Iftar has passed |
| `iftar` | Maghrib today |
| `progress` | 0 to 1, how far the sun has moved along the wire |
| `countdown` | Ready-made text such as "Iftar in 1h 47m" |

The card is shown on Today during Ramadan, and always in the demo. In the demo, `clockOnDay(day, now)` puts the clock on the demo day so the sun sits at a sensible place. `formatDuration(ms)` gives "1h 47m", "47m" or "1m".

## 7. Qibla compass: `qiblaService` and `useHeading()`

```tsx
import { qiblaBearing, distanceToKaabaKm, turnHint } from './src/services/qiblaService';
import { useHeading } from './src/hooks/useHeading';

const bearing = qiblaBearing(lat, lon);        // degrees clockwise from true north, e.g. 255
const km = distanceToKaabaKm(lat, lon);        // great-circle distance to Makkah
const { status, heading, accuracy, enable } = useHeading();
const hint = turnHint(bearing, heading ?? 0);  // { aligned, label: "Turn right 31°", right }
```

- The bearing comes from adhan's `Qibla`. The distance uses the haversine formula. Both work offline, from the saved location.
- `turnHint` counts as aligned within `ALIGNED_WITHIN` (5°). The aligned label is "You're facing the Qibla", and the screen switches to its gold state.
- `useHeading()` reads the phone's compass with expo-location's heading watch. `status` is `loading`, `unsupported` (web, or no sensor), `needsPermission` or `live`. It never asks by itself: call `enable()` when the user taps. The heading stays on the phone.
- `accuracy` is 0 (unreliable) to 3 (high) on Android. A low value is the cue to offer the "Calibrate your compass" figure-8 sheet.

## 8. Share your street: `ShareSheet` and `ShareCard`

The Street screen's share button opens `ShareSheet`, which takes the month from `useStreet()`.

| Choice | Options |
|---|---|
| Shape | `story` (360 × 640, 9:16) or `post` (360 × 450, 4:5) |
| Look | `night` or `dawn` |

- `ShareCard` draws the picture on a fixed 360-wide canvas, so it looks the same on every phone. It shows lamps and counts only: the 30 lamps on three wires, days, radiant and gold stars, the Sabeel name, and "Light your own street". It never shows a name, location or prayer details.
- The sheet captures the card with `react-native-view-shot`, ahead of time, so Share opens at once. **Save image** uses `expo-media-library` (the app asks only for permission to save), and **Share** uses `expo-sharing` to open the phone's share menu for Stories, Status, Posts and more.
- Nothing is uploaded. On the web build the sheet shows a note to use the phone app.

## 9. Try Ramadan (demo mode)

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
npm test          # midnight/Fajr edges, qaza, month ends, 29/30-day months, moon-sighting
                  # adjustment, quick taps, restart, demo, reminders, content, saved items,
                  # Suhoor and Iftar, Qibla bearing and turn hints
npm run typecheck
```

The tests run in the `Asia/Karachi` time zone (`jest.global-setup.js`).
