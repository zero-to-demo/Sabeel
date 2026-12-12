# Figma screens and the code that implements them

The design file is **Sabeel Mobile App** (Figma), page **Design**. Every light screen has a dark twin named "<screen> · Dark". Light screens are on the left, dark ones in the same row 4,600 px to the right. Onboarding has one version only.

The frame ids below are written in the comment at the top of each code file, so you can search the repo for an id.

## Rows on the Design page

| Row | Screens | Code |
|---|---|---|
| Onboarding | Meet Noor, How it works, Location, Reminders (28:477 to 28:1124) | `src/screens/OnboardingScreen.tsx` |
| 04 · Today and daily light | Today (26:65), Today with Asr lit (26:274), Dhikr (27:339), Dhikr complete (27:426), Ayah (27:511), Hadith (27:556) | `TodayScreen.tsx`, `DhikrScreen.tsx`, `ReadScreen.tsx`, `components/DailyLight.tsx`, `components/LampHero.tsx` |
| 05 · Street | Street (117:10409 light, 30:1070 dark), Eid (30:2790), Past months (32:6055), New month (30:4514) | `StreetScreen.tsx` |
| Day detail | Day detail (32:5750), Save as qaza (32:5903) | `DayDetailScreen.tsx`, `components/QazaSheet.tsx` |
| 06 · Settings | Settings (33:8746), Reset dialog (34:9258), Location (33:8965), Prayer times (33:9049), Islamic date (34:8986), Reminders (33:9148), Appearance (34:9017), Language (34:9180), Privacy (34:9208) | `SettingsScreen.tsx`, `screens/settings/*` |
| 07 · Ask | Empty (35:9338), Answer (35:9443), Other states (35:9558) | `AskScreen.tsx` |
| Demo | Demo Today (36:9761), Demo all lit | `TodayScreen.tsx` in demo mode |
| 09 · Qibla compass and new menu | Qibla (134:20130), Aligned (134:20250), Calibrate (134:20372) | `QiblaScreen.tsx` |
| 10 · Share your street | Share sheet (143:26858), Saved (143:31911); pictures: Story Night (142:20610), Story Dawn (142:22258), Post Night (142:23892), Post Dawn (142:25540) | `components/ShareSheet.tsx`, `components/ShareCard.tsx` |

## Components

| Figma | Code |
|---|---|
| Tab bar (25:226): pill with four tabs and the round Ask button | `components/TabBar.tsx` |
| Suhoor and Iftar card (120:17760) | `components/FastingCard.tsx` |
| Noor lamp (Brightness and Dhikr variants) | `components/lamp/Lamp.tsx`, `src/assets/lamp/` |
| Icons (`icon/<name>`) | `components/iconSet.ts`, `src/assets/icons/` |
| Buttons, chips, section heads | `components/ui.tsx` |

## Colour and text

Colours come from the Figma variable collection **Color**, which has a Light and a Dark mode. They are mirrored in `src/theme/tokens.ts` (`lightColors`, `darkColors`). Text styles (Heading, Accent serif, Label, Body) map to the `type` and `fonts` exports in `src/theme/`. Fonts: Bricolage Grotesque, Instrument Serif (italic accent), Plus Jakarta Sans, Amiri for Arabic and Noto Nastaliq Urdu for Urdu.

## Flows

- **Today:** Today, tap a prayer, Undo toast, Dhikr, Ayah, Hadith.
- **Qaza:** Street, tap a lamp, Day detail, tap a missed prayer, Save as qaza sheet.
- **Street:** month picker opens past streets; Eid when Ramadan is fully lit; a fresh street on day 1 of a month.
- **Qibla:** open the Qibla tab, turn until the Kaaba is at the top and the dial goes gold; "Compass looks off?" opens the calibration sheet.
- **Share:** Street, share button, pick Story or Post and Night or Dawn, then Save image or send it to Stories, Status or Posts.
- **Ask:** the round Ask button next to the menu opens Ask from any tab.
- **Judges:** Welcome, Try Ramadan, light the last lamp.
