import { AYAHS, DAILY_CONTENT, DHIKR, HADITHS } from '../../data/dailyContent';
import { getAyahOfTheDay } from '../ayahService';
import { getDhikrOfTheDay } from '../dhikrService';
import { getHadithOfTheDay, isScholarVerified } from '../hadithService';
import { dayKeyForHijri } from '../islamicDateService';

describe('daily content (offline, 30 days)', () => {
  it('has 30 of each, one per day', () => {
    expect(AYAHS).toHaveLength(30);
    expect(HADITHS).toHaveLength(30);
    expect(DHIKR).toHaveLength(30);
    DAILY_CONTENT.forEach((c, i) => {
      expect(c.day).toBe(i + 1);
      expect([c.ayah.day, c.hadith.day, c.dhikr.day]).toEqual([i + 1, i + 1, i + 1]);
    });
  });

  it('every ayah has Arabic, English, Urdu, transliteration and an exact reference', () => {
    for (const a of AYAHS) {
      expect(a.arabic.length).toBeGreaterThan(5);
      expect(a.english.length).toBeGreaterThan(5);
      expect(a.urdu.length).toBeGreaterThan(5);
      expect(a.transliteration.length).toBeGreaterThan(5);
      expect(a.key).toBe(`${a.surah}:${a.ayah}`);
      expect(a.reference).toContain(a.key);
      expect(a.english).not.toMatch(/<|&nbsp;/); // no leftover markup
    }
  });

  it('has no duplicate ayahs or hadiths', () => {
    expect(new Set(AYAHS.map((a) => a.key)).size).toBe(30);
    expect(new Set(HADITHS.map((h) => h.hadithNumber)).size).toBe(30);
  });

  it('every hadith has text in three languages, a reference and a grade taken from the source', () => {
    for (const h of HADITHS) {
      expect(h.arabic.length).toBeGreaterThan(5);
      expect(h.english.length).toBeGreaterThan(5);
      expect(h.urdu.length).toBeGreaterThan(5);
      expect(h.reference).toBe(`${h.collection} ${h.hadithNumber}`);
      expect(h.grade).toBeTruthy();
      expect(h.gradeBasis).toMatch(/Collection-level/);
      expect(h.arabic).not.toMatch(/حَدَّثَنَا|حدثنا/); // the chain of narrators is removed
    }
  });

  it('every dhikr has Arabic, transliteration, translations, source and a target', () => {
    for (const d of DHIKR) {
      expect(d.arabic).toBeTruthy();
      expect(d.transliteration).toBeTruthy();
      expect(d.english).toBeTruthy();
      expect(d.urdu).toBeTruthy();
      expect(d.source).toBeTruthy();
      expect(d.target).toBeGreaterThan(0);
      expect(d.targetNote).toBeTruthy();
    }
  });

  it('nothing claims scholar verification until a scholar signs off', () => {
    for (const c of DAILY_CONTENT) {
      for (const item of [c.ayah, c.hadith, c.dhikr]) expect(isScholarVerified(item)).toBe(false);
    }
  });

  it('picks content by day of the Islamic month, and follows the moon-sighting adjustment', () => {
    const ramadan5 = dayKeyForHijri({ year: 1448, month: 9, day: 5 });
    expect(getAyahOfTheDay(ramadan5).day).toBe(5);
    expect(getHadithOfTheDay(ramadan5).day).toBe(5);
    expect(getDhikrOfTheDay(ramadan5).day).toBe(5);
    expect(getAyahOfTheDay(ramadan5, 1).day).toBe(6);
  });
});
