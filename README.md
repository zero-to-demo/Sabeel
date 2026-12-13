# Sabeel

**Sabeel** (سبیل, "the path") is a prayer companion that turns the five daily prayers into light. Each prayer brightens the day's lamp, and each Islamic month becomes a glowing street, starting with Ramadan.

> Every prayer lights your lamp. Every month lights your street.

Built for the BuildGood Ramadan Global Buildathon 2026, Productivity track, as a web app and an Android app.

**Try it:** open the web app at [sabeel-app-two.vercel.app](https://sabeel-app-two.vercel.app) (works in Safari on iPhone too; tap **Try Ramadan demo** for a sample month), or [download the Android APK](https://expo.dev/artifacts/eas/xbygfmma_oC8JvhTiK4O-x4-BW71S41M1FBHG3s5YZ4.apk) (built from `main`). Android may warn that the app is from an unknown developer; that is normal for an APK installed from a link.

## Why

Many Muslims begin Ramadan strongly, then lose momentum. Most trackers show a checklist or a streak that resets to zero, so one missed prayer feels like failure. In Sabeel nothing resets: a missed day stays dim, and a prayer made up later (qaza) still lights the lamp.

It is for a practising Muslim with an Android phone who wants to pray all five prayers and needs a gentle reason to keep going.

## Features

| | Feature | Status |
|---|---|---|
| 1 | **Prayer tracker and street.** Fajr, Zuhr, Asr, Maghrib and Isha with times and checkboxes. Each prayer adds 20% light, qaza included. One lamp per day of the Islamic month (29 or 30); past months stay viewable. | Must-have |
| 2 | **Dhikr of the day.** Arabic, transliteration, Urdu and English, source, target count and a tap counter saved on the device. Reaching the target gives the day a gold star; the lamp's brightness does not change. | Must-have |
| 3 | **Ayah and hadith of the day.** Arabic with Urdu and English, exact reference, and for hadith the authenticity grade. Thirty days of content, bundled so it works offline. | Must-have |
| 4 | **Suhoor and Iftar card.** On Today during Ramadan: when Suhoor ends (Fajr) and Iftar starts (Maghrib) for the user's location, a live countdown, and a small sun that travels along a wire between the two. | Must-have |
| 5 | **Qibla compass.** A dial that turns with the phone, a Kaaba marker at the Qibla bearing, a "Turn right 31°" hint, and a gold "You're facing the Qibla" state when aligned. Shows the bearing, the direction you face and the distance to Makkah. Includes a figure-8 calibration sheet. Works offline. | Must-have |
| 6 | **Share your street.** A share button on Street opens a sheet to make a picture of the month's lamps as a Story (9:16) or Post (4:5), in a Night or Dawn look. Save it to photos or send it through the phone's share menu. The picture shows only lamps and counts, never a name or prayer details. | Must-have |
| 7 | **Ask.** An AI assistant, opened from the round button next to the menu. It answers general questions with sources, refers rulings to a scholar, and says so when it can't find a reliable source. | Optional, built last |
| 8 | **Settings.** Automatic location or city, University of Karachi method and Hanafi Asr by default, reminders 15 minutes before each prayer, Islamic date adjustment of one or two days, language, appearance (light, dark or automatic), privacy. | Must-have |
| 9 | **Qaza reminder.** If a prayer is not marked when its time ends, a gentle notification 20 minutes later suggests praying it as qaza. Marking the prayer cancels it. A switch in Settings, Reminders turns it off. | Added |
| 10 | **Quran.** Two cards on Today open all 30 paras and 114 surahs, with continue reading, search and Makki/Madani filters. The reader shows one ruku per page with Arabic and an English or Urdu translation, lets you save, copy, share or ask about an ayah, and has text size, translation and keep-screen-on settings. Finishing a para shows a Para complete screen. Recently opened paras read offline. | Added |
| 11 | **Hadith.** The six collections (Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah), their books, and each hadith with Arabic, English, narrator and number. Grades are shown only where the source gives one. Topic chips open the matching book of Bukhari. | Added |
| 12 | **Listen and Saved.** The Ayah of the day can be played aloud. Ayahs and hadith can be bookmarked and found again in Settings, Saved. | Added |
| 13 | **Ask by voice.** A mic button on Ask turns a spoken question (English or Urdu) into text you can check and edit before sending. The audio is never saved. | Added |

**Look and feel.** Every screen except the welcome screens has a light ("dawn") and a dark ("night") version, chosen in Settings, Appearance. In dark mode the street is a night sky; in light mode it is a soft dawn. Appearance also has a switch to show or hide Noor's face.

**For judges:** no sign-in is needed. Tap **Try Ramadan** on the welcome screen to open a sample Ramadan with 29 lamps lit, then light the last one.

## How it works

- One Expo (React Native + TypeScript) codebase builds both the web app and the Android APK. Navigation uses Expo Router.
- Prayer times are calculated on the device with the [adhan](https://github.com/batoulapps/adhan-js) library, so they work offline.
- The app's day runs from Fajr to the next Fajr, so Isha after midnight counts for the right day.
- Prayer records, dhikr progress and settings are saved on the device with AsyncStorage. There are no accounts.
- Reminders use expo-notifications (Android).
- Suhoor and Iftar come from the same calculated prayer times: Suhoor ends at Fajr and Iftar starts at Maghrib. The countdown and the sun's position follow the phone's clock.
- The Qibla bearing and distance to the Kaaba are calculated on the device (adhan plus a great-circle formula). The dial uses the phone's compass through expo-location's heading watch, which asks for location permission only when the user taps to turn it on. The compass is not available on the web build.
- The share picture is drawn on the phone and captured with react-native-view-shot. It is saved with expo-media-library or sent with expo-sharing. It is never uploaded. On the web build, sharing shows a note to use the phone app.
- Qaza reminders are planned for today and tomorrow and re-planned whenever the app opens. Marking a prayer cancels its reminder.
- The Quran reader loads text from [alquran.cloud](https://alquran.cloud/api) (Tanzil Uthmani, Saheeh International, Fateh Muhammad Jalandhry) and keeps the last few paras or surahs on the phone. Hadith books load from [hadith-api](https://github.com/fawazahmed0/hadith-api) through jsDelivr and are also kept on the phone. The para, surah, collection and book lists are bundled.
- Voice questions use the phone's speech service through expo-speech-recognition. The microphone is used only while recording, and the audio is never saved.
- What goes online: Ask questions (to our server), Quran and hadith text when a para or book is first opened, recitation audio when you tap Listen, and spoken questions (to the phone's speech service). None of these requests include a name or account. Settings, Privacy lists them.

## Screens and navigation

The app has a floating pill menu at the bottom with four tabs, and a separate round **Ask** button beside it. Ask is a button, not a tab, so the menu has Today, Qibla, Street and Settings. The active tab expands to show its label.

| Screen | What it shows |
|---|---|
| Welcome and onboarding | Meet Noor, how it works, location, reminders, and **Try Ramadan** for judges |
| **Today** | Noor and the day's light, the Suhoor and Iftar card, the five prayers, and the daily ayah, hadith and dhikr |
| Dhikr, Ayah, Hadith | The tap counter (with a gold-star completion state) and the full ayah and hadith |
| **Qibla** | The compass, an aligned state and the calibration sheet |
| **Street** | The month's lamps, stats (days, radiant, gold stars), the month picker with past streets, the Eid street, a fresh street for a new month, and the **Share** button |
| Day detail | One day opened from the street, with "Save as qaza" for a missed prayer |
| Quran | Paras and Surahs lists, the reader with verse actions and reading settings, and Para complete |
| Hadith | The six collections, a collection's books, a book's hadith, and one hadith with copy, share, save and Ask |
| Saved | Bookmarked ayahs and hadith |
| Share sheet | Story or Post, Night or Dawn, Save image, and a Saved confirmation |
| **Settings** | Location, prayer times, Islamic date, reminders, appearance, language, privacy and reset |
| **Ask** | Empty, answer and other states (ruling referral, no source, crisis, unavailable), plus voice: mic permission, listening, review and mic off |

Which Figma frame each screen follows is listed in [docs/FIGMA_SCREENS.md](docs/FIGMA_SCREENS.md).

## Daily content (ayah, hadith, dhikr)

The content for the day is picked by the **day of the Islamic month (1 to 30)**, including the user's moon-sighting adjustment, so everyone sees the right item for their date. All 30 days are bundled in the app and need no network.

| Item | Fields | Source |
|---|---|---|
| Ayah | Arabic (Uthmani), English, Urdu, transliteration, Surah:Ayah | [Quran.com API v4](https://api.quran.com), fetched at build time |
| Hadith | Arabic, Urdu, English, exact reference, grade | [hadith-api](https://github.com/fawazahmed0/hadith-api), Sahih al-Bukhari only |
| Dhikr | Arabic, transliteration, Urdu, English, source, target, tap counter | Hadith references in the data files |

How the content is kept honest:

- Text is **generated from the sources by `scripts/buildContent.mjs`**, not typed from memory. Re-run it with `node scripts/buildContent.mjs`.
- The hadith grade is the collection-level grade ("Sahih" for Bukhari). It is never guessed per hadith.
- Dhikr targets that come from a hadith say so. Targets chosen by the team are labelled "Suggested by Sabeel".
- Every item carries a `review` field. Items start as `pending_scholar_review` and are only switched to `verified`, with the reviewer's name and date, after a qualified scholar has checked them. The app should not present content as scholar-checked until that has happened.

Details, the scholar checklist and known limitations are in [docs/CONTENT_AND_AI.md](docs/CONTENT_AND_AI.md).

## Ask: the AI assistant

Ask opens from the round sparkle button beside the floating menu. It is optional and built so that it can never get in the way of prayer tracking. If the server is off or unreachable the app shows a friendly "unavailable" message and everything else keeps working.

How a question is handled, in order:

1. **Validate** the request (length and language).
2. **Crisis check.** Messages that suggest the user is in danger get a caring message and real-world help (for Pakistan, Rescue 1122 and Police 15), not an AI answer. This runs before rate limiting.
3. **Rate limit** per visitor and globally to protect the free quotas.
4. **Ruling check.** Questions that ask for a fatwa or a personal ruling are referred to a qualified scholar.
5. **Feelings.** If the user says how they feel (sad, anxious, grateful), the app suggests an ayah from the bundled content, clearly labelled as a suggestion.
6. **Search.** The question is turned into an Arabic search query and sent to the [Qaf](https://docs.qaf.ai/) API, which returns passages from Quran commentary, hadith collections and related works.
7. **Answer from the passages only.** Gemini drafts a short answer in simple English or Urdu using only those passages. The server then checks that the answer cites real retrieved sources and does not contain numbers that are not in them.
8. If the evidence is not enough, the answer is **"I couldn't find a reliable source"**.

The response always separates sourced information (with the source shown) from suggestions.

Questions can also be asked by voice. The phone turns speech into text, which the user checks and can edit before it is sent. "Ask Sabeel" on a Quran ayah or a hadith opens Ask with a question filled in, also for checking before sending.

### Running the server

```bash
cd server
npm install
cp .env.example .env     # then add GEMINI_API_KEY and QAF_API_KEY
npm run dev              # http://localhost:8787, health check at /health
npm test                 # server tests with the external APIs stubbed
```

In the app, set `EXPO_PUBLIC_ASSISTANT_URL` to the server address.

### Deploying the server

The live server runs on [Vercel](https://vercel.com) at `https://sabeel-server-one.vercel.app` (project root `server/`; `server/vercel.json` bundles it with `npm run vercel-build`). `GEMINI_API_KEY` and `QAF_API_KEY` are set as Secret environment variables in the Vercel project, never in the repo. The APK gets the address from `eas.json`. To redeploy from this folder: `npx vercel deploy --prod`.

Alternatively, `render.yaml` is a [Render](https://render.com) blueprint for the free plan. Create a new Blueprint from this repo, then enter `GEMINI_API_KEY`, `QAF_API_KEY` and `ALLOWED_ORIGINS` (the web app's address) in the Render dashboard. They are never stored in the repo. Check `https://<your-service>/health`, then point `EXPO_PUBLIC_ASSISTANT_URL` at the service. Free services sleep when idle, so the first question after a break can be slow.

### Security

- API keys exist **only** in `server/.env`, which is ignored by git. They are never in the Expo app.
- Limits (configurable in `.env`): 10 questions per IP per hour, 30 per IP per day, 200 per day overall, and a weekly cap on Qaf searches.
- The server caches answers, caps the request body, restricts CORS to the configured origins, and fails gracefully with a clear message.
- Limits and the cache are kept in memory, so they reset when the server restarts.

## Project layout

```
src/
  app/        Expo Router routes: tabs (Today, Qibla, Street, Ask, Settings), day, dhikr, read, saved, quran, hadith, onboarding, prefs
  screens/    Screen components and the settings sub-screens
  components/ lamp, floating tab bar, prayer rows, fasting card, share sheet and share card, shared UI
  hooks/      SabeelProvider, usePrayerTracking, useStreet, useDhikr, useDailyContent, useSettings, useHeading
  services/   prayer times, storage, Islamic date, lamp, reminders, demo mode,
              fastingService, qiblaService, ayahService, hadithService, dhikrService, assistantService,
              quranService, readingService, hadithBooksService
  data/       bundled 30-day ayahs, hadiths, dhikr and dailyContent; quranIndex and hadithIndex lists
  types/      shared TypeScript interfaces (content.ts holds the content and Ask types)
  theme/      light and dark colours, typography, spacing
scripts/      buildContent.mjs generates the ayah and hadith data
server/       Ask backend: routes, Qaf and Gemini services, safety, rate limiting, tests
docs/         CONTENT_AND_AI.md, CORE_SERVICES.md, DESIGN_ALIGNMENT.md, FIGMA_SCREENS.md
```

## Getting started

```bash
npm install
npx expo start          # press w for web, a for Android
```

Checks before committing:

```bash
npm run typecheck
npm run lint
npm test
```

Keys for the Ask server go in `server/.env`, which is ignored by git. Never commit API keys.

## Known limitations

- Content has **not yet been reviewed by a scholar**. See the review flag above.
- Hadith Arabic and Urdu are trimmed automatically from the source and need a human reading. Transliteration from the source sometimes joins words.
- Only 10 distinct dhikr are used, cycled across 30 days.
- Ask needs internet and a running server. It is an aid for learning, not a source of rulings.
- The Qibla compass needs the phone's compass sensor and location permission. It is not available on the web build, and accuracy drops near metal or magnets (the calibration sheet explains the figure-8 motion).
- Sharing a picture and saving it to photos work in the phone app, not on the web build.
- Only the Ayah of the day has recitation (Listen). The Quran reader has no audio yet.
- Quran and hadith text need internet the first time a para or book is opened.
- Hadith grades in the Sunan collections come from the dataset; many hadith have none, and those show "Grade not given".
- Voice depends on the phone's speech service; Urdu works only where the phone supports it. Voice does not run in Expo Go.
- Prayer and qaza reminders are sent by the phone app, not the web build.
- There is no iPhone build yet. iPhone users can use the [web app](https://sabeel-app-two.vercel.app) in Safari, without reminders.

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

## Credits

Qur'an text and translations from the Quran.com API (daily ayah) and alquran.cloud with Tanzil text (reader), recitation by Mishary Alafasy from everyayah.com, hadith text from hadith-api, passage search by Qaf, answers drafted with Google Gemini, voice through expo-speech-recognition. The web app and the Ask server are hosted on Vercel, and the APK is built with EAS Build. Claude Code helped write code during development. Check each dataset's licence before redistributing the data.
