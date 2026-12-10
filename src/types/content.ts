/**
 * Types for Sabeel's Islamic content: Ayah, Hadith and Dhikr of the day,
 * and the AI assistant's request/response shapes.
 */

/**
 * Has a qualified scholar approved this item?
 * Every item ships as 'pending_scholar_review'. Flip it to 'verified' ONLY after
 * a scholar signs off, and fill in `reviewedBy`. The UI shows a "Pending review"
 * badge for anything that is not 'verified'.
 */
export type ReviewStatus = 'pending_scholar_review' | 'verified';

export interface ReviewInfo {
  status: ReviewStatus;
  reviewedBy?: string;
  reviewedOn?: string; // YYYY-MM-DD
}

export interface Ayah {
  /** 1..30: the day of the Islamic month this ayah is shown on. */
  day: number;
  surah: number;
  ayah: number;
  surahNameEn: string;
  surahNameAr: string;
  /** "2:183" */
  key: string;
  /** "Surah Al-Baqarah 2:183" */
  reference: string;
  arabic: string;
  transliteration: string;
  english: string;
  urdu: string;
  translators: { english: string; urdu: string };
  review: ReviewInfo;
}

export interface Hadith {
  day: number;
  collection: string; // "Sahih al-Bukhari"
  hadithNumber: number;
  /** "Sahih al-Bukhari 1899" */
  reference: string;
  narrator: string;
  /** The words of the Prophet ﷺ only (the chain of narrators is removed). */
  arabic: string;
  urdu: string;
  english: string;
  /** Taken from the collection (all of Bukhari is sahih); never guessed. */
  grade: string;
  gradeBasis: string;
  review: ReviewInfo;
}

export interface Dhikr {
  day: number;
  arabic: string;
  transliteration: string;
  english: string;
  urdu: string;
  /** Where the wording and its virtue come from. */
  source: string;
  target: number;
  /** Why this target: given by the hadith, or a suggestion by Sabeel when the source gives no number. */
  targetNote: string;
  review: ReviewInfo;
}

export interface DailyContent {
  day: number;
  ayah: Ayah;
  hadith: Hadith;
  dhikr: Dhikr;
}

// ---- AI assistant -------------------------------------------------------

export type AssistantLanguage = 'en' | 'ur';

export interface AssistantRequest {
  question: string;
  language: AssistantLanguage;
}

/** A passage the answer is based on. Always shown to the user. */
export interface AssistantSource {
  id: string;
  title: string;
  author?: string;
  /** Arabic passage as returned by Qaf. */
  excerpt: string;
  url?: string;
}

/**
 * - answer:      a short answer based on the sources
 * - suggestion:  an ayah/dua offered for how the person feels (labelled as a suggestion)
 * - no_source:   "I couldn't find a reliable source"
 * - ruling_referral: questions asking for a fatwa/ruling go to a scholar
 * - crisis:      the person may be in danger; points to real help
 * - rate_limited / unavailable: server-side limits or failures
 */
export type AssistantKind =
  | 'answer'
  | 'suggestion'
  | 'no_source'
  | 'ruling_referral'
  | 'crisis'
  | 'rate_limited'
  | 'unavailable';

export interface AssistantSuggestion {
  type: 'ayah' | 'dua';
  reference: string;
  arabic: string;
  translation: string;
}

export interface AssistantResponse {
  kind: AssistantKind;
  message: string;
  sources: AssistantSource[];
  suggestion?: AssistantSuggestion;
  /** Seconds to wait, when kind is 'rate_limited'. */
  retryAfterSeconds?: number;
}
