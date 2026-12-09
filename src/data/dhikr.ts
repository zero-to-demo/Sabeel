/**
 * Dhikr of the day: 10 dhikr, repeated across the 30 days (see dailyContent.ts).
 * Arabic wording and sources were checked against the hadith text in
 * Sahih al-Bukhari (see docs/CONTENT_AND_AI.md). Urdu and transliteration are
 * written by the team and need the scholar's review before release.
 */
import type { Dhikr } from '../types/content';

type Base = Omit<Dhikr, 'day' | 'review'>;

const BASE: Base[] = [
  {
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    english: 'Glory be to Allah.',
    urdu: 'اللہ پاک ہے۔',
    source: 'Sahih al-Bukhari 843',
    target: 33,
    targetNote: 'The hadith teaches 33 after each prayer.',
  },
  {
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    english: 'All praise is for Allah.',
    urdu: 'تمام تعریفیں اللہ کے لیے ہیں۔',
    source: 'Sahih al-Bukhari 843',
    target: 33,
    targetNote: 'The hadith teaches 33 after each prayer.',
  },
  {
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    english: 'Allah is the Greatest.',
    urdu: 'اللہ سب سے بڑا ہے۔',
    source: 'Sahih al-Bukhari 843',
    target: 33,
    targetNote: 'The hadith teaches 33 after each prayer.',
  },
  {
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    english: 'Glory be to Allah and praise be to Him.',
    urdu: 'اللہ پاک ہے اور اسی کی تعریف کے ساتھ۔',
    source: 'Sahih al-Bukhari 6405',
    target: 100,
    targetNote: 'The hadith says one hundred times a day.',
  },
  {
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    transliteration: 'SubhanAllahi wa bihamdihi, SubhanAllahil Azeem',
    english: 'Glory be to Allah and praise be to Him; glory be to Allah the Magnificent.',
    urdu: 'اللہ پاک ہے اور اسی کی تعریف کے ساتھ، عظمت والا اللہ پاک ہے۔',
    source: 'Sahih al-Bukhari 6406',
    target: 33,
    targetNote: 'Suggested by Sabeel: the hadith gives no number.',
  },
  {
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul mulku wa lahul hamdu wa huwa ala kulli shay-in qadeer',
    english:
      'None has the right to be worshipped but Allah alone, with no partner. His is the dominion, His is the praise, and He is able to do all things.',
    urdu:
      'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، بادشاہی اسی کی ہے اور تعریف اسی کے لیے ہے، اور وہ ہر چیز پر قادر ہے۔',
    source: 'Sahih al-Bukhari 3293',
    target: 100,
    targetNote: 'The hadith says one hundred times in a day.',
  },
  {
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'La hawla wa la quwwata illa billah',
    english: 'There is no might and no power except with Allah.',
    urdu: 'گناہ سے بچنے کی طاقت اور نیکی کرنے کی قوت اللہ ہی کی مدد سے ہے۔',
    source: 'Sahih al-Bukhari 4205',
    target: 33,
    targetNote: 'Suggested by Sabeel: the hadith gives no number.',
  },
  {
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha wa atubu ilayh',
    english: 'I ask forgiveness from Allah and turn to Him in repentance.',
    urdu: 'میں اللہ سے مغفرت مانگتا ہوں اور اسی کی طرف رجوع کرتا ہوں۔',
    source: 'Sahih al-Bukhari 6307',
    target: 70,
    targetNote: 'The hadith says more than seventy times a day.',
  },
  {
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    transliteration: 'Allahumma salli ala Muhammadin wa ala ali Muhammad',
    english: 'O Allah, send prayers upon Muhammad and upon the family of Muhammad.',
    urdu: 'اے اللہ! محمد ﷺ اور آلِ محمد ﷺ پر رحمت نازل فرما۔',
    source: 'Sahih al-Bukhari 6357',
    target: 10,
    targetNote: 'Suggested by Sabeel: the hadith gives no number.',
  },
  {
    arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimeen',
    english: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    urdu: 'تیرے سوا کوئی معبود نہیں، تو پاک ہے، بے شک میں ظالموں میں سے تھا۔',
    source: "Qur'an 21:87 (the dua of Prophet Yunus)",
    target: 11,
    targetNote: 'Suggested by Sabeel: the ayah gives no number.',
  },
];

/** 30 entries: day 1..30, cycling through the 10 above. */
export const DHIKR: Dhikr[] = Array.from({ length: 30 }, (_, i) => ({
  ...BASE[i % BASE.length],
  day: i + 1,
  review: { status: 'pending_scholar_review' as const },
}));
