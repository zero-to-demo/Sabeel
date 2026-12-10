# Core logic added for the Figma design

**From:** Person 3 (prayer tracking, calculations, storage)
**Design:** Sabeel Mobile App (Figma)

I went through every screen in the Figma file and checked it against the core logic. Below is everything the design shows that the logic didn't support yet. I'm adding all of it, so the screens can read it from the hooks instead of working it out themselves.

Nothing that already worked has changed behaviour. The only change to existing code: `getPrayerSlots()` now takes `{ demo, dayOffset }` instead of a single true/false. The hooks were the only caller.

## What I'm adding

| Design screen | What it needs | Where it is now |
|---|---|---|
| Prayer row states | Locked, Open, Prayed, Missed, Qaza, plus the "Now" badge | `slots[i].state`, `slots[i].isNow` in `usePrayerTracking()` |
| Today, Day detail | "Noor is calm", "Noor was happy" | `look.mood` (sleeping → waking → calm → happy → glowing → radiant) |
| Developer handoff: Noor | Glass colour, shine, glow, blush from 60%, sparkles at 100%, gold star and frame when dhikr is done | `look` from `usePrayerTracking()`, `lookFor(day)` from `useStreet()`, `lampLook()` |
| Save as qaza sheet | "Noor goes from happy to glowing" | `moodChangeIfMarked` |
| Today, Day detail | "Day 14 of 30", "Day 9 of Ramadan" | `dayNumber`, `monthLength`, `monthName` |
| Street | "14/30 days · 9 radiant · 4 gold stars" | `month.daysSoFar`, `month.fullDays`, `month.goldDays` |
| Street: Eid | Eid street when Ramadan is fully lit | `month.isEid` |
| Street: New month | "A fresh street, Day 1 of 29" | `month.isNewMonth`, `month.todayIndex` |
| Street: Past months | "Your streets" list with days, radiant count and small lamps | `history` and `openMonth()` from `useStreet()` |
| Settings | Right-hand values: Rawalpindi, Karachi, Hanafi, Auto, 4 of 5… | `summary` from `useSettings()` |
| Settings: Prayer times | The 5 methods with their angles, Pakistan tag, live time preview | `CALCULATION_METHODS`, `ASR_OPTIONS`, `previewTimes()` |
| Settings: Islamic date | "Today in Sabeel" card while choosing −2 … +2 | `previewHijri(n)` |
| Settings: Reminders | Master "Prayer reminders" switch, "On for 4 of 5 prayers" | `settings.remindersEnabled`, `setRemindersEnabled()`, `remindersOnCount` |
| Settings: Reminders preview | "Asr in 15 minutes / Noor is waiting to light up ✦" | The real reminder text now matches |
| Settings: Location | "Use my location: updates when you travel", city search | Refreshes automatically on app open; `searchCities()`, `stopUsingDeviceLocation()` |
| Settings: Appearance | "Show Noor's face" switch | `settings.showLampFaces`, `setShowLampFaces()` |

## Not mine (other people's parts)

- **Ayah, hadith and dhikr text and targets** (e.g. "37 / 100"): Person 4's content. The dhikr counter and the gold light already work through `useDhikr(target)`.
- **Ask screens and "Clear Ask history"**: Person 4.
- **Fonts, colours, animation, haptics, Undo toast, RTL for Urdu**: frontend (Person 2). The lamp values they need are in `lampLook()`.

## Tested

There are 18 new tests (50 in total, all passing) for the row states, Noor's moods and colours, the qaza sheet preview, the street stats, Eid and new-month streets, the past-streets list, the master reminder switch, the method list and city search.

How to use each piece: `docs/CORE_SERVICES.md`.
