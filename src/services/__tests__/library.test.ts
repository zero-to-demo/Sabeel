import AsyncStorage from '@react-native-async-storage/async-storage';
import { HADITH_COLLECTIONS } from '../../data/hadithIndex';
import { PARAS, SURAHS } from '../../data/quranIndex';
import { hadithSavedId, parseSavedId, quranSavedId } from '../../hooks/useSaved';
import { getBook, gradeLabel, TOPICS } from '../hadithBooksService';
import { arabicNumber, getVerses, groupByRuku, rangeLabel } from '../quranService';
import { getReading, updateReading } from '../readingService';
import { clearAllData } from '../storageService';

const realFetch = global.fetch;
const json = (body: unknown) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response);

beforeEach(() => AsyncStorage.clear());
afterEach(() => {
  global.fetch = realFetch;
});

const ayah = (surah: number, n: number, text: string, ruku: number) => ({ numberInSurah: n, text, ruku, page: 40 + ruku, juz: 3, surah: { number: surah } });

describe('Quran text', () => {
  it('strips the Bismillah from ayah 1 (not Al-Fatiha), joins translations and caches', async () => {
    const ar = [ayah(2, 286, 'لَا يُكَلِّفُ', 34), ayah(3, 1, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ', 35), ayah(3, 2, 'ٱللَّهُ', 35)];
    const fetchMock = jest.fn((url: string) => {
      const text = url.includes('en.sahih') ? 'EN' : url.includes('ur.') ? 'UR' : null;
      return json({ code: 200, data: { ayahs: ar.map((a) => (text ? { ...a, text: `${text} ${a.numberInSurah}` } : a)) } });
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const verses = await getVerses({ kind: 'para', n: 3 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(verses.map((v) => v.key)).toEqual(['2:286', '3:1', '3:2']);
    expect(verses[1].arabic).toBe('الٓمٓ');
    expect(verses[1].english).toBe('EN 1');
    expect(verses[1].urdu).toBe('UR 1');

    const pages = groupByRuku(verses);
    expect(pages.map((p) => p.length)).toEqual([1, 2]);
    expect(rangeLabel(verses)).toBe(`${SURAHS[1][0]} 2:286 – 3:2`);

    await getVerses({ kind: 'para', n: 3 });
    expect(fetchMock).toHaveBeenCalledTimes(3); // second open comes from the phone
  });

  it('writes Arabic-Indic digits and has a complete index', () => {
    expect(arabicNumber(255)).toBe('٢٥٥');
    expect(SURAHS).toHaveLength(114);
    expect(PARAS).toHaveLength(30);
    expect(SURAHS.reduce((n, s) => n + s[3], 0)).toBe(6236);
    expect(PARAS.reduce((n, p) => n + p[2], 0)).toBe(6236);
  });
});

describe('Hadith books', () => {
  it('splits the narrator, matches the Arabic and keeps grades as given', async () => {
    global.fetch = jest.fn((url: string) =>
      json({
        hadiths: url.includes('/eng-')
          ? [
              { hadithnumber: 8, text: "Narrated Ibn 'Umar: Allah's Messenger said: Islam is based on five.", grades: [] },
              { hadithnumber: 9, text: 'The Prophet said: Faith has over sixty branches.', grades: [{ name: 'Al-Albani', grade: 'Sahih' }] },
              { hadithnumber: 10, text: '  ', grades: [] },
            ]
          : [
              { hadithnumber: 8, text: 'بني الإسلام على خمس' },
              { hadithnumber: 9, text: 'الإيمان بضع وستون شعبة' },
            ],
      }),
    ) as unknown as typeof fetch;

    const items = await getBook('bukhari', 2);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ number: 8, narrator: "Ibn 'Umar", english: "Allah's Messenger said: Islam is based on five.", arabic: 'بني الإسلام على خمس' });
    expect(items[1].narrator).toBeNull();

    const bukhari = HADITH_COLLECTIONS.find((c) => c.id === 'bukhari')!;
    const abudawud = HADITH_COLLECTIONS.find((c) => c.id === 'abudawud')!;
    expect(gradeLabel(bukhari, items[0])).toEqual({ label: 'Sahih', by: null });
    expect(gradeLabel(abudawud, items[1])).toEqual({ label: 'Sahih', by: 'Al-Albani' });
    expect(gradeLabel(abudawud, items[0])).toBeNull(); // never guessed
  });

  it('points every topic at a real Bukhari book', () => {
    const books = HADITH_COLLECTIONS.find((c) => c.id === 'bukhari')!.books.map((b) => b[0]);
    for (const t of TOPICS) expect(books).toContain(t.book);
  });
});

describe('Saved ids and reading progress', () => {
  it('parses Quran and hadith bookmarks and rejects bad ones', () => {
    expect(parseSavedId(quranSavedId(2, 255))).toEqual({ kind: 'quran', surah: 2, ayah: 255 });
    expect(parseSavedId(hadithSavedId('bukhari', 2, 13))).toEqual({ kind: 'hbook', collection: 'bukhari', book: 2, n: 13 });
    expect(parseSavedId('quran:115:1')).toBeNull();
    expect(parseSavedId('hbook:Bukhari:2:x')).toBeNull();
  });

  it('stores progress on the phone and Reset all data clears it', async () => {
    await updateReading((r) => ({ ...r, parasDone: [3, 1], settings: { ...r.settings, size: 4 } }));
    const r = await getReading();
    expect(r.parasDone).toEqual([3, 1]);
    expect(r.settings).toMatchObject({ size: 4, translation: true, lang: 'en' });
    await clearAllData();
    expect((await getReading()).parasDone).toEqual([]);
  });
});
