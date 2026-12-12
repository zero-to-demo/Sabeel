/** Hadith collection (Figma 183:47482): the collection's books, searchable. */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import PopularStar from '../assets/art/library/popularStar.svg';
import { LibraryHeader, NumberBadge, RoundButton, SearchField } from '../components/library';
import { Screen } from '../components/Screen';
import { Icon, Txt } from '../components/ui';
import { HADITH_COLLECTIONS } from '../data/hadithIndex';
import { collectionById } from '../services/hadithBooksService';
import { fonts, radius, useTheme } from '../theme';

export function HadithCollectionScreen() {
  const { c: id } = useLocalSearchParams<{ c?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const c = collectionById(id ?? '') ?? HADITH_COLLECTIONS[0];
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const books = c.books.filter((b) => !q || String(b[0]) === q || b[1].toLowerCase().includes(q) || b[2].toLowerCase().includes(q));

  return (
    <Screen contentStyle={{ gap: 18 }}>
      <LibraryHeader title={c.name} subtitle="Collection" right={<RoundButton icon="search" label="Search books" onPress={() => setQuery((v) => v)} />} />
      <View style={[styles.hero, { backgroundColor: c.color }]}>
        <PopularStar width={150} height={150} style={{ position: 'absolute', left: -40, top: -40 }} />
        <PopularStar width={110} height={110} style={{ position: 'absolute', right: 40, bottom: -50 }} />
        <Txt style={styles.heroAr}>{c.arabic}</Txt>
        <Txt v="serif" style={{ fontSize: 20, textAlign: 'right' }} color="#FFFFFF">
          Compiled by {c.author}
        </Txt>
        <View style={[styles.kind, { backgroundColor: colors.gold }]}>
          <Txt v="caption" color={colors.textOnGold}>
            {c.kind === 'sahih' ? 'Sahih collection' : 'Sunan collection'}
          </Txt>
        </View>
      </View>
      <SearchField value={query} onChange={setQuery} placeholder="Search this collection" />
      <Txt v="h3" style={{ fontSize: 17 }}>
        {q ? `${books.length} books` : 'Books'}
      </Txt>
      <View style={{ gap: 10 }}>
        {books.map((b, i) => (
          <Pressable
            key={b[0]}
            accessibilityRole="button"
            accessibilityLabel={`Book ${b[0]}, ${b[1]}, hadith ${b[3]} to ${b[4]}`}
            onPress={() => router.push({ pathname: '/hadith/book', params: { c: c.id, b: String(b[0]) } })}
            style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <NumberBadge n={b[0]} tint={i} />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Txt v="h3" numberOfLines={2}>
                {b[1]}
              </Txt>
              <Txt v="serif" style={{ fontSize: 15, lineHeight: 18 }} color={colors.textMuted} numberOfLines={1}>
                {b[2] || `Hadith ${b[3]}–${b[4]}`}
              </Txt>
            </View>
            <Icon name="chevronRight" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 32, paddingHorizontal: 22, paddingVertical: 24, alignItems: 'flex-end', gap: 6, overflow: 'hidden' },
  heroAr: { fontFamily: fonts.arabicBold, fontSize: 40, lineHeight: 64, color: '#F2B93B', textAlign: 'right', writingDirection: 'rtl' },
  kind: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.row, borderWidth: 1, paddingLeft: 10, paddingRight: 16, paddingVertical: 10 },
});
