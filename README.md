# Sabeel: Chiragh

**Chiragh** (چراغ, "lamp") is a prayer companion that turns the five daily prayers into light. Each prayer brightens the day's lamp, and each Islamic month becomes a glowing street, starting with Ramadan.

> Every prayer lights your lamp. Every month lights your street.

Built for the BuildGood Ramadan Global Buildathon 2026, Productivity track, as a web app and an Android app.

## Why

Many Muslims begin Ramadan strongly, then lose momentum. Most trackers show a checklist or a streak that resets to zero, so one missed prayer feels like failure. In Chiragh nothing resets: a missed day stays dim, and a prayer made up later (qaza) still lights the lamp.

It is for a practising Muslim with an Android phone who wants to pray all five prayers and needs a gentle reason to keep going.

## Features

| | Feature | Status |
|---|---|---|
| 1 | **Prayer tracker and street.** Fajr, Zuhr, Asr, Maghrib and Isha with times and checkboxes. Each prayer adds 20% light, qaza included. One lamp per day of the Islamic month (29 or 30); past months stay viewable. | Must-have |
| 2 | **Dhikr of the day.** Arabic, transliteration, translation, source and a tap counter. Reaching the target turns the day's light gold. | Must-have |
| 3 | **Ayah and hadith of the day.** Arabic with Urdu and English, exact reference and hadith grade. Thirty days of reviewed content, offline. | Must-have |
| 4 | **Ask.** An AI assistant that answers general questions with sources, refers rulings to a scholar, and says so when it can't find a reliable source. | Optional, built last |
| 5 | **Settings.** Automatic location or city, University of Karachi method and Hanafi Asr by default, reminders 15 minutes before each prayer, Islamic date adjustment of one or two days. | Must-have |

**For judges:** no sign-in is needed. Tap **Try Ramadan** on the welcome screen to open a sample Ramadan with 29 lamps lit, then light the last one.

## How it works

- One Expo (React Native + TypeScript) codebase builds both the web app and the Android APK.
- Prayer times are calculated on the device with the [adhan](https://github.com/batoulapps/adhan-js) library, so they work offline.
- The app's day runs from Fajr to the next Fajr, so Isha after midnight counts for the right day.
- Prayer records, dhikr progress and settings are saved on the device with AsyncStorage. There are no accounts.
- Reminders use expo-notifications (Android).
- Only the Ask screen goes online. It talks to a small server that holds the API keys (Qaf for sources, plus an AI model) and limits questions per visitor.

## Project layout

```
src/
  services/   prayer times, storage, Islamic date, lamp, notifications
  hooks/      usePrayerTracking and other shared state
  types/      shared TypeScript interfaces
  screens/    Welcome, Today, Street, Ask, Settings
  components/ lamp, street and shared UI
  content/    daily ayah, hadith and dhikr (offline)
server/       Ask assistant backend (keys stay here)
```

## Getting started

```bash
npm install
npx expo start          # press w for web, a for Android
```

Keys for the Ask server go in `server/.env`, which is ignored by git. Never commit API keys.

## Team

| Area | Owns |
|---|---|
| Design | UI/UX and Figma, lamp and street artwork |
| Frontend | React Native screens and navigation |
| Core logic | Prayer times, tracking, qaza, lamp brightness, Islamic date, storage, reminders |
| Content and AI | Daily ayah, hadith and dhikr, API integration, Ask assistant |

## Working together

- Agree on shared TypeScript interfaces in `src/types/` before wiring modules together, and say so before changing shared files.
- Work on a branch and open a pull request into `main`; test a feature before merging.
- Commit finished work every day. The commit history is part of the submission.
- Feature freeze on Sunday 13 December. Submissions close Monday 14 December, 9:59 AM Pakistan time.
