/** Ayahs and hadith saved from the reader's bookmark. Kept on the phone only. */
import { type Href, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { Screen } from '../components/Screen';
import { Icon, Txt } from '../components/ui';
import { DAILY_CONTENT } from '../data/dailyContent';
import { HADITH_COLLECTIONS } from '../data/hadithIndex';
import { SURAHS } from '../data/quranIndex';
import { parseSavedId, type SavedItem, useSaved } from '../hooks/useSaved';
import { radius, shadow, useTheme } from '../theme';

export function SavedScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { saved } = useSaved();
  const items = saved.map(parseSavedId).filter((x) => x !== null);

  return (
    <Screen withTabBar={false}>
      <BackHeader overline="SETTINGS" title="Saved" serif="for later" />
      {items.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: colors.surfaceMuted }]}>
          <Icon name="bookmark" size={22} color={colors.textAccent} />
          <Txt v="small" color={colors.textMuted} style={{ flex: 1 }}>
            Nothing saved yet. Tap the bookmark on any ayah or hadith.
          </Txt>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((it) => {
            const view = describe(it);
            return (
              <Pressable
                key={view.key}
                accessibilityRole="button"
                accessibilityLabel={`${view.label}, ${view.title}. Open`}
                onPress={() => router.push(view.href)}
                style={[styles.card, { backgroundColor: colors.surface }, shadow.row]}
              >
                <View style={[styles.tile, { backgroundColor: view.quran ? colors.lilac : colors.mint }]}>
                  <Icon name={view.quran ? 'book' : 'scholar'} size={18} color={view.quran ? colors.textAccent : colors.textSuccess} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="overline" color={colors.textAccent}>
                    {view.label}
                  </Txt>
                  <Txt v="h3">{view.title}</Txt>
                  {view.text ? (
                    <Txt v="small" color={colors.textMuted} numberOfLines={2}>
                      {view.text}
                    </Txt>
                  ) : null}
                </View>
                <Icon name="chevronRight" size={18} color={colors.textMuted} />
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

function describe(it: SavedItem): { key: string; label: string; title: string; text?: string; href: Href; quran: boolean } {
  if (it.kind === 'quran') {
    const key = `${it.surah}:${it.ayah}`;
    return { key: `quran:${key}`, label: 'QURAN', title: `${SURAHS[it.surah - 1][0]} ${key}`, href: { pathname: '/quran/read', params: { surah: String(it.surah), ayah: key } }, quran: true };
  }
  if (it.kind === 'hbook') {
    const c = HADITH_COLLECTIONS.find((x) => x.id === it.collection);
    const book = c?.books.find((b) => b[0] === it.book);
    return {
      key: `hbook:${it.collection}:${it.book}:${it.n}`,
      label: 'HADITH',
      title: `${c?.name ?? it.collection} ${it.n}`,
      text: book ? `Book ${book[0]} · ${book[1]}` : undefined,
      href: { pathname: '/hadith/item', params: { c: it.collection, b: String(it.book), n: String(it.n) } },
      quran: false,
    };
  }
  const c = DAILY_CONTENT[it.day - 1];
  const item = it.kind === 'ayah' ? c.ayah : c.hadith;
  return {
    key: `${it.kind}:${it.day}`,
    label: `${it.kind === 'ayah' ? 'AYAH' : 'HADITH'} · DAY ${it.day}`,
    title: item.reference,
    text: item.english,
    href: { pathname: '/read/[kind]', params: { kind: it.kind, day: String(it.day) } },
    quran: it.kind === 'ayah',
  };
}

const styles = StyleSheet.create({
  empty: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.row, padding: 14 },
  tile: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
