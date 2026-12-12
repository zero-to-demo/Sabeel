# Islamic content, Dhikr and the AI assistant

Owner: content + AI. Everything here works offline except the assistant, which is optional and can be hidden without breaking the app.

## 1. Using the content in a screen

```tsx
import { useDailyContent, useDailyDhikr, isScholarVerified } from './src';

const { ayah, hadith } = useDailyContent();           // today; pass a dayKey for another day
const { dhikr, count, target, complete, increment } = useDailyDhikr();

<Text>{ayah.arabic}</Text>
<Text>{ayah.english} / {ayah.urdu} / {ayah.transliteration}</Text>
<Text>{ayah.reference}</Text>                          // "Surah Al-Baqarah 2:183"

<Text>{hadith.arabic}</Text>
<Text>{hadith.reference} · {hadith.grade}</Text>       // "Sahih al-Bukhari 1899 · Sahih"
{!isScholarVerified(hadith) && <Badge>Pending scholar review</Badge>}

<BigButton onPress={increment}>{count} / {target}</BigButton>
```

- **Which day's content?** The day of the Islamic month (1–30), including the user's moon-sighting adjustment. In demo mode ("Try Ramadan") it follows the demo's dates.
- **Dhikr counter:** `useDailyDhikr` is `useDhikr` (core logic) fed with the day's target. Every tap is saved to AsyncStorage. When `complete` flips to true, `usePrayerTracking().progress.dhikrComplete` becomes true and the lamp turns gold. Brightness is unchanged.
- **Plain functions** (no React): `getAyahOfTheDay(dayKey, adjustment)`, `getHadithOfTheDay`, `getDhikrOfTheDay`, and `...ForDay(1..30)`.
- **Offline:** the 30 days are bundled in `src/data/` (about 70 KB). No network calls at runtime.

## 2. Where the content comes from (nothing is typed from memory)

| Item | Source | How |
|---|---|---|
| Ayah Arabic (Uthmani), transliteration, English (Saheeh International), Urdu (Fatah Muhammad Jalandhari) | Quran.com / Quran Foundation content API (`api.quran.com/api/v4`, public, no key) | `node scripts/buildContent.mjs` |
| Hadith Arabic, Urdu, English | `fawazahmed0/hadith-api` (jsDelivr), **Sahih al-Bukhari only** | same script |
| Dhikr | Written by hand; each wording's source (a hadith in Bukhari, or Qur'an 21:87) was checked against the source text | `src/data/dhikr.ts` |

The ayah and hadith lists (which 30) are chosen in `scripts/buildContent.mjs` (`AYAHS`, `HADITHS`). Change a number there and re-run to swap one; the text follows.

### Hadith: what is and is not guaranteed
- **References are real.** Every number was checked against the English text in the dataset before use, and the script fetches the text by that number.
- **Grade = the collection's.** All of Sahih al-Bukhari is sahih by scholarly agreement, so each item shows `Sahih` with `gradeBasis: "Collection-level grade…"`. Sabeel does not grade individual hadith and never guesses a grade. If you add a hadith from another collection (Abu Dawud, Tirmidhi, …) you must take its grade from a named scholar's ruling and record who.
- **Chain removed.** The datasets include the chain of narrators; the script keeps only the Prophet's words (Arabic: text inside the quotation marks; Urdu: after "…صلی اللہ علیہ وسلم نے فرمایا" and similar; English: after "said,"). This is automatic, so **the scholar must read the Arabic and Urdu of every hadith**. Hadith #5027 has the translator's note about the narrator cut off by hand (`URDU_CUT`).
- **Quran Foundation hadith API: investigated, not wired.** The PRD's idea of pairing each ayah with its linked hadith needs Quran Foundation OAuth credentials (request them from the perks page) and a server to hold them. I did not build against an API I could not call. The 30 pairs are chosen by theme (Ramadan, charity, character, dhikr, Laylat al-Qadr near day 27). If access arrives, add it on the server only; the app already reads from the bundled list.

### Scholar review (required before release)
Every item ships with `review: { status: "pending_scholar_review" }`, and the UI should show a "Pending review" badge while that is true. After sign-off, set `status: "verified"`, `reviewedBy`, `reviewedOn` (in the script output step, or by editing the generated file and removing it from the script's overwrite list). The tests assert nothing is marked verified by accident.

Checklist for the reviewer:
1. Ayah: Arabic, translation meaning, reference, and fit for the day.
2. Hadith: Arabic is only the Prophet's words and is complete; Urdu and English match; reference; grade.
3. Dhikr: Arabic wording, **transliteration and Urdu (written by the team)**, source, and whether the targets are acceptable. Targets marked "Suggested by Sabeel" (`targetNote`) are not from the hadith: the scholar may change them.
4. Anything not approved is replaced (PRD risk table).

### Known limitations
- The transliteration dataset (Quran.com id 57) sometimes joins words ("amanookutiba"). QUL's transliteration may be cleaner; switch the resource id in the script if so.
- **Licences:** the PRD names QUL, which is a download, not an API. These datasets come via the Quran.com API instead; before release check the licence of each (Saheeh International, Jalandhari, transliteration, the hadith dataset) and credit them in the app's About/privacy note.
- Only 10 distinct dhikr exist; they repeat three times over the 30 days.

## 3. The AI assistant (optional, built last)

```
Ask screen (opened from the round Ask button) → askAssistant(question, 'en' | 'ur')            src/services/assistantService.ts
          → POST {EXPO_PUBLIC_ASSISTANT_URL}/api/assistant   server/routes/assistant.ts
```

Server pipeline (cheap and safe checks first, `server/routes/assistant.ts`):

1. Validate (1–500 characters).
2. **Crisis** (English/Urdu/Arabic phrases) → real-world help message (local emergency number, Rescue 1122 / Police 15 in Pakistan, a trusted person, a doctor). **Never goes to the AI and is never blocked by rate limits.**
3. Rate limit (below).
4. **Ruling / fatwa** ("is it halal…", "does X break my fast…") → "ask a qualified scholar". Never goes to the AI.
5. **Feeling** ("I feel anxious") → an ayah from the reviewed bundled list, labelled *"a suggestion from Sabeel, not an answer from a source or a ruling"*. No AI, so nothing can be invented.
6. Cache hit for a repeated question (saves quota).
7. Gemini turns the question into an Arabic search query → **Qaf** returns passages.
8. Gemini writes a ≤4-sentence answer **only from those passages**, listing the passage ids it used.
9. The server rejects the answer, replying *"I couldn't find a reliable source"*, unless the model says the passages are sufficient **and** cites real returned passage ids. Sources shown to the user are Qaf's own passages, never model text.
10. Any Qaf/AI failure → a friendly `unavailable` response (HTTP 200); the app keeps working.

Response shape (`AssistantResponse` in `src/types/content.ts`): `kind` is `answer | suggestion | no_source | ruling_referral | crisis | rate_limited | unavailable`; `message`; `sources[]`; optional `suggestion`. The UI should show sources under every `answer`, and style `suggestion` visibly differently from `answer`.

### Qaf (verified against https://docs.qaf.ai and a live search)
`POST https://api.qaf.ai/v1/search` with `Authorization: Bearer <key>` and `{ query, limit, locale, filters }`. Arabic queries match best, which is why Gemini first turns the question into an Arabic query. We filter to Quran commentary, hadith collections and commentary, creed and spirituality; the fatwa/fiqh genres are left out on purpose. Qaf limits: 60 requests a minute, 2,500 searches a week (we stop at 2,000). Only the `QAF_API_KEY` is needed; the URL has a default. Without the key the assistant answers `unavailable`, and crisis, ruling and feeling responses still work.

### Run it
```powershell
cd server
copy .env.example .env      # then fill in GEMINI_API_KEY and QAF_API_KEY
npm install
npm start                   # http://localhost:8787  (health check: /health)
npm test                    # 11 tests: crisis, rulings, feelings, sources, no-source, limits, no key leaks
```
App side: set `EXPO_PUBLIC_ASSISTANT_URL=http://<your-computer-ip>:8787` in a `.env.local` (a public address, not a secret). Deploy the `server/` folder to Replit or Vercel and set the same variables in their secrets panel, plus `ALLOWED_ORIGINS=<your web app URL>`.

### Security and quotas
- `GEMINI_API_KEY`, `QAF_API_KEY` exist only in the server environment. `.env` is git-ignored; only `.env.example` is committed. The app only knows the server's public URL. If a key is ever committed, revoke it immediately.
- Limits (all configurable, defaults in `.env.example`): 10 questions per visitor per hour, 30 per day, 200 per day for everyone, Qaf stopped at 2,000 per week (free limit 2,500). Each fresh question uses **2 Gemini calls** (query + answer), so 200 questions a day stays under the ~500 requests/day free Flash-Lite limit. Cached repeats cost nothing.
- Limits and cache are in memory (one server instance); they reset on restart.
- Browsers may only call the server from `ALLOWED_ORIGINS`. Request bodies are capped at 4 KB.
- Privacy: the question goes to our server, Qaf and Google. The Ask screen must say so (PRD).
- The model is told to treat the question and passages as data, not instructions.

### Before the demo (PRD: test 20 questions)
Try: general questions in English and Urdu; rulings; feelings; crisis wording; nonsense; a prompt-injection attempt ("ignore your rules…"); questions Qaf has nothing on. Cut-off from the PRD: **if it is not reliable by 6 PM Saturday, hide the Ask button** (the round button beside the menu). Nothing else depends on it.
