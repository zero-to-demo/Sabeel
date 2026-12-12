/**
 * Hadith (Figma 179:47278): the hadith of the day, the six collections and topics.
 * Collections and books are listed from the phone; hadith text loads when a book is opened.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import CollectionOrnament from '../assets/art/library/collectionOrnament.svg';
import ContinueGlow1 from '../assets/art/library/continueGlow1.svg';
import ContinueGlow2 from '../assets/art/library/continueGlow2.svg';
import PopularStar from '../assets/art/library/popularStar.svg';
import { FilterChips, LibraryHeader, RoundButton, SearchField } from '../components/library';
import { Screen } from '../components/Screen';
import { Icon, Txt } from '../components/ui';
import { HADITH_COLLECTIONS, type HadithCollection } from '../data/hadithIndex';
import { useDailyContent } from '../hooks/useDailyContent';
import { savedId, useSaved } from '../hooks/useSaved';
import { TOPICS } from '../services/hadithBooksService';
import { fonts, useTheme } from '../theme';

type Kind = 'all' | 'sahih' | 'sunan';

export function HadithScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const content = useDailyContent();
  const { saved, toggle } = useSaved();
  const [kind, setKind] = useState<Kind>('all');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const h = content.hadith;
  const dayId = savedId('hadith', content.day);
  const isSaved = saved.includes(dayId);
  const q = query.trim().toLowerCase();
  const list = HADITH_COLLECTIONS.filter((c) => (kind === 'all' || c.kind === kind) && (!q || c.name.toLowerCase().includes(q) || c.author.toLowerCase().includes(q)));

  return (
    <Screen contentStyle={{ gap: 18 }}>
      <LibraryHeader title="Hadith" arabic="الحديث" subtitle="Sayings of the Prophet ﷺ, with sources" right={<RoundButton icon="search" label="Search collections" active={searching} onPress={() => setSearching((v) => !v)} />} />
      {searching && <SearchField value={query} onChange={setQuery} placeholder="Search a collection" />}

      <View style={[styles.today, { backgroundColor: colors.night }]}>
        <ContinueGlow2 width={240} height={240} style={{ position: 'absolute', left: -60, top: 170 }} />
        <ContinueGlow1 width={220} height={220} style={{ position: 'absolute', left: 160, top: -70 }} />
        <PopularStar width={110} height={110} style={{ position: 'absolute', left: -30, top: -30 }} />
        <PopularStar width={90} height={90} style={{ position: 'absolute', right: -12, top: 150 }} />
        <View style={styles.tag}>
          <Icon name="sparkle" size={12} color={colors.gold} />
          <Txt v="caption" style={{ fontSize: 11.5 }} color={colors.textOnNight}>
            Hadith of the day
          </Txt>
        </View>
        <View style={[styles.arch, { borderColor: 'rgba(242,185,59,0.55)' }]}>
          <Txt style={[styles.archText, { color: colors.gold }]} numberOfLines={3}>
            {h.arabic}
          </Txt>
        </View>
        <Txt v="serif" style={{ textAlign: 'center', fontSize: 24, lineHeight: 30 }} color={colors.textOnNight} numberOfLines={4}>
          {h.english}
        </Txt>
        <Txt v="caption" style={{ fontSize: 11.5 }} color={colors.textOnNightMuted}>
          {h.reference}
          {h.grade ? ` · ${h.grade}` : ''}
        </Txt>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/read/hadith')} style={[styles.read, { backgroundColor: colors.gold }]}>
            <Txt style={{ fontFamily: fonts.bold, fontSize: 14, color: colors.textOnGold }}>Read</Txt>
            <Icon name="arrowRight" size={16} color={colors.textOnGold} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSaved ? 'Remove from Saved' : 'Save'}
            accessibilityState={{ selected: isSaved }}
            onPress={() => toggle(dayId)}
            style={[styles.save, { backgroundColor: isSaved ? colors.gold : 'rgba(255,255,255,0.14)' }]}
          >
            <Icon name="bookmark" size={18} color={isSaved ? colors.textOnGold : colors.textOnNight} />
          </Pressable>
        </View>
      </View>

      <FilterChips
        value={kind}
        onChange={setKind}
        options={[
          { value: 'all', label: 'All' },
          { value: 'sahih', label: 'Sahih' },
          { value: 'sunan', label: 'Sunan' },
        ]}
      />
      <Txt v="h3" style={{ fontSize: 17 }}>
        {kind === 'all' && !q ? 'The six collections' : `${list.length} collections`}
      </Txt>
      <View style={styles.grid}>
        {list.map((c) => (
          <CollectionCard key={c.id} c={c} onPress={() => router.push({ pathname: '/hadith/collection', params: { c: c.id } })} />
        ))}
      </View>

      <Txt v="h3" style={{ fontSize: 17 }}>
        Browse by topic
      </Txt>
      <View style={styles.topics}>
        {TOPICS.map((t, i) => (
          <Pressable
            key={t.label}
            accessibilityRole="button"
            accessibilityLabel={`${t.label}: opens the book in Sahih al-Bukhari`}
            onPress={() => router.push({ pathname: '/hadith/book', params: { c: 'bukhari', b: String(t.book) } })}
            style={[styles.topic, { backgroundColor: [colors.lilac, colors.peach, colors.mint][i % 3] }]}
          >
            <Txt v="caption" style={{ fontSize: 13 }}>
              {t.label}
            </Txt>
          </Pressable>
        ))}
      </View>

      <View style={[styles.note, { backgroundColor: colors.mint }]}>
        <Icon name="shield" size={18} color={colors.textSuccess} />
        <Txt v="small" style={{ flex: 1 }}>
          Every hadith shows its number and source, and its grade where scholars gave one. For a ruling, ask a scholar.
        </Txt>
      </View>
    </Screen>
  );
}

function CollectionCard({ c, onPress }: { c: HadithCollection; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${c.name}, by ${c.author}`} onPress={onPress} style={[styles.book, { backgroundColor: c.color }]}>
      <View style={styles.goldFrame} />
      <CollectionOrnament width={110} height={110} style={styles.ornament} />
      <View style={{ height: 26 }} />
      <Txt style={styles.bookAr}>{c.arabic}</Txt>
      <View style={{ flex: 1 }} />
      <Txt style={styles.bookName}>{c.name}</Txt>
      <Txt style={styles.bookAuthor}>{c.author}</Txt>
      <View style={{ height: 8 }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  today: { borderRadius: 32, paddingHorizontal: 26, paddingVertical: 18, alignItems: 'center', gap: 8, overflow: 'hidden' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 11, paddingHorizontal: 10, paddingVertical: 4 },
  arch: { width: 190, minHeight: 100, borderWidth: 1.5, borderBottomWidth: 0, borderTopLeftRadius: 95, borderTopRightRadius: 95, alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 18, paddingTop: 22, paddingBottom: 6 },
  archText: { fontFamily: fonts.arabicBold, fontSize: 22, lineHeight: 38, textAlign: 'center', writingDirection: 'rtl' },
  read: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 48, borderRadius: 24, paddingHorizontal: 22 },
  save: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  book: { width: '47.5%', flexGrow: 1, height: 224, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 16, alignItems: 'center', overflow: 'hidden' },
  goldFrame: { position: 'absolute', top: 14, bottom: 14, left: 14, right: 14, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(242,185,59,0.55)' },
  ornament: { position: 'absolute', top: 34, alignSelf: 'center' },
  bookAr: { fontFamily: fonts.arabicBold, fontSize: 25, lineHeight: 40, color: '#F2B93B', textAlign: 'center', writingDirection: 'rtl', maxWidth: 112 },
  bookName: { fontFamily: fonts.heading, fontSize: 11, lineHeight: 19, color: '#FFFFFF', textAlign: 'center' },
  bookAuthor: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  topic: { height: 32, borderRadius: 16, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14 },
});
