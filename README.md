# Sabeel

**Sabeel** (سبیل, "the path") is a prayer companion that turns the five daily prayers into light. Each prayer brightens the day's lamp, and each Islamic month becomes a glowing street, starting with Ramadan.

> Every prayer lights your lamp. Every month lights your street.

Built for the BuildGood Ramadan Global Buildathon 2026, Productivity track, as a web app and an Android app.

## Why

Many Muslims begin Ramadan strongly, then lose momentum. Most trackers show a checklist or a streak that resets to zero, so one missed prayer feels like failure. In Sabeel nothing resets: a missed day stays dim, and a prayer made up later (qaza) still lights the lamp.

It is for a practising Muslim with an Android phone who wants to pray all five prayers and needs a gentle reason to keep going.

## Features

| | Feature | Status |
|---|---|---|
| 1 | **Prayer tracker and street.** Fajr, Zuhr, Asr, Maghrib and Isha with times and checkboxes. Each prayer adds 20% light, qaza included. One lamp per day of the Islamic month (29 or 30); past months stay viewable. | Must-have |
| 2 | **Dhikr of the day.** Arabic, transliteration, Urdu and English, source, target count and a tap counter saved on the device. Reaching the target turns the day's light gold. | Must-have |
| 3 | **Ayah and hadith of the day.** Arabic with Urdu and English, exact reference, and for hadith the authenticity grade. Thirty days of content, bundled so it works offline. | Must-have |
| 4 | **Ask.** An AI assistant that answers general questions with sources, refers rulings to a scholar, and says so when it can't find a reliable source. | Optional, built last |
| 5 | **Settings.** Automatic location or city, University of Karachi method and Hanafi Asr by default, reminders 15 minutes before each prayer, Islamic date adjustment of one or two days, language, appearance, privacy. | Must-have |

**For judges:** no sign-in is needed. Tap **Try Ramadan** on the welcome screen to open a sample Ramadan with 29 lamps lit, then light the last one.

## How it works

- One Expo (React Native + TypeScript) codebase builds both the web app and the Android APK. Navigation uses Expo Router.
- Prayer times are calculated on the device with the [adhan](https://github.com/batoulapps/adhan-js) library, so they work offline.
- The app's day runs from Fajr to the next Fajr, so Isha after midnight counts for the right day.
- Prayer records, dhikr progress and settings are saved on the device with AsyncStorage. There are no accounts.
- Reminders use expo-notifications (Android).
- Only the Ask screen goes online. It talks to a small server that holds the API keys and limits questions per visitor.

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

Ask is optional and built so that it can never get in the way of prayer tracking. If the server is off or unreachable the app shows a friendly "unavailable" message and everything else keeps working.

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

`render.yaml` is a [Render](https://render.com) blueprint for the free plan (added on the `fix/content-gaps` branch). Create a new Blueprint from this repo, then enter `GEMINI_API_KEY`, `QAF_API_KEY` and `ALLOWED_ORIGINS` (the web app's address) in the Render dashboard. They are never stored in the repo. Check `https://<your-service>/health`, then point `EXPO_PUBLIC_ASSISTANT_URL` at the service. Free services sleep when idle, so the first question after a break can be slow.

### Security

- API keys exist **only** in `server/.env`, which is ignored by git. They are never in the Expo app.
- Limits (configurable in `.env`): 10 questions per IP per hour, 30 per IP per day, 200 per day overall, and a weekly cap on Qaf searches.
- The server caches answers, caps the request body, restricts CORS to the configured origins, and fails gracefully with a clear message.
- Limits and the cache are kept in memory, so they reset when the server restarts.

## Project layout

```
src/
  app/        Expo Router routes: tabs (Today, Street, Ask, Settings), day, dhikr, read, prefs
  screens/    Screen components and the settings sub-screens
  components/ lamp, street, prayer rows and shared UI
  hooks/      SabeelProvider, usePrayerTracking, useStreet, useDhikr, useDailyContent, useSettings
  services/   prayer times, storage, Islamic date, lamp, reminders, demo mode,
              ayahService, hadithService, dhikrService, assistantService
  data/       bundled 30-day ayahs, hadiths, dhikr and dailyContent
  types/      shared TypeScript interfaces (content.ts holds the content and Ask types)
  theme/      colours and typography
scripts/      buildContent.mjs generates the ayah and hadith data
server/       Ask backend: routes, Qaf and Gemini services, safety, rate limiting, tests
docs/         CONTENT_AND_AI.md, CORE_SERVICES.md, DESIGN_ALIGNMENT.md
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
- Audio recitation is not included.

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

Qur'an text and translations from the Quran.com API, hadith text from hadith-api, passage search by Qaf, answers drafted with Google Gemini. Check each dataset's licence before redistributing the data.
