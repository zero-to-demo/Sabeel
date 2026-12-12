/** A book of hadith (Figma 183:47591): every hadith with its number, grade and narrator. */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LibraryHeader, LoadState, Tag } from '../components/library';
import { Screen } from '../components/Screen';
import { Toast, type ToastData } from '../components/Toast';
import { Icon, Txt } from '../components/ui';
import { HADITH_COLLECTIONS } from '../data/hadithIndex';
import { hadithSavedId, useSaved } from '../hooks/useSaved';
import { bookInfo, collectionById, getBook, gradeLabel, type HadithItem } from '../services/hadithBooksService';
import { fonts, useTheme } from '../theme';

const PAGE = 25;

export function HadithBookScreen() {
  const params = useLocalSearchParams<{ c?: string; b?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const c = collectionById(params.c ?? '') ?? HADITH_COLLECTIONS[0];
  const bookNo = Number(params.b) || c.books[0][0];
  const book = bookInfo(c, bookNo) ?? c.books[0];
  const [items, setItems] = useState<HadithItem[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [shown, setShown] = useState(PAGE);
  const [toast, setToast] = useState<ToastData | null>(null);
  const { saved, toggle } = useSaved();

  useEffect(() => {
    let alive = true;
    getBook(c.id, book[0])
      .then((x) => {
        if (!alive) return;
        setItems(x);
        setError(false);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [c.id, book, attempt]);

  return (
    <View style={{ flex: 1 }}>
      <Screen withTabBar={false} contentStyle={{ gap: 16 }}>
        <LibraryHeader title={book[1]} subtitle={`Book ${book[0]}${book[2] ? ` · ${book[2]}` : ''} · ${c.name}`} />
        <View style={[styles.banner, { backgroundColor: colors.lilac }]}>
          <View style={[styles.bannerIcon, { backgroundColor: colors.primary }]}>
            <Icon name="book" size={20} color={colors.onPrimary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="h3" color={colors.textAccent}>
              Hadith {book[3]}–{book[4]}
            </Txt>
            <Txt v="small" color={colors.textMuted}>
              Every hadith shows its number, grade and narrator where the source gives them.
            </Txt>
          </View>
        </View>
        {!items ? (
          <LoadState error={error} what="this book" onRetry={() => setAttempt((a) => a + 1)} />
        ) : (
          <>
            {items.slice(0, shown).map((h) => {
              const g = gradeLabel(c, h);
              const id = hadithSavedId(c.id, book[0], h.number);
              const isSaved = saved.includes(id);
              return (
                <View key={h.number} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.cardTop}>
                    <Tag label={`${c.short} ${h.number}`} />
                    {g ? <Tag label={g.label} tone="mint" /> : null}
                    <View style={{ flex: 1 }} />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={isSaved ? 'Remove from Saved' : 'Save'}
                      onPress={async () => setToast({ id: Date.now(), message: (await toggle(id)) ? 'Saved. Find it in Settings › Saved' : 'Removed from Saved' })}
                      hitSlop={10}
                    >
                      <Icon name="bookmark" size={18} color={isSaved ? colors.textAccent : colors.textPrimary} />
                    </Pressable>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${c.short} ${h.number}. Open`}
                    onPress={() => router.push({ pathname: '/hadith/item', params: { c: c.id, b: String(book[0]), n: String(h.number) } })}
                    style={{ gap: 10 }}
                  >
                  {h.arabic ? (
                    <Txt style={[styles.arabic, { color: colors.textPrimary }]} numberOfLines={3}>
                      {h.arabic}
                    </Txt>
                  ) : null}
                  <Txt v="serif" style={styles.english} numberOfLines={5}>
                    {h.english}
                  </Txt>
                  {h.narrator ? (
                    <View style={styles.narrator}>
                      <Icon name="smile" size={14} color={colors.textMuted} />
                      <Txt v="caption" color={colors.textMuted}>
                        Narrated by {h.narrator}
                      </Txt>
                    </View>
                  ) : null}
                  </Pressable>
                </View>
              );
            })}
            {shown < items.length && (
              <Pressable accessibilityRole="button" onPress={() => setShown((s) => s + PAGE)} style={[styles.more, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Txt v="button" color={colors.textAccent}>
                  Show more ({items.length - shown} left)
                </Txt>
              </Pressable>
            )}
            <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
              Source: hadith-api (sunnah.com text). English translation; Arabic includes the full chain.
            </Txt>
          </>
        )}
      </Screen>
      <Toast toast={toast} onDone={() => setToast(null)} bottom={24} />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 24, padding: 16 },
  bannerIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 28, borderWidth: 1, padding: 18, gap: 10 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  arabic: { fontFamily: fonts.arabic, fontSize: 21, lineHeight: 38, textAlign: 'right', writingDirection: 'rtl' },
  english: { fontSize: 19, lineHeight: 24 },
  narrator: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  more: { height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
