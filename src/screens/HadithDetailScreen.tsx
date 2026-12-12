/** One hadith (Figma 183:47675): full text, narrator, grade, actions and previous/next. */
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { LibraryHeader, LoadState, RoundButton, Tag } from '../components/library';
import { Screen } from '../components/Screen';
import { Toast, type ToastData } from '../components/Toast';
import { Icon, Txt } from '../components/ui';
import type { IconName } from '../components/iconSet';
import { HADITH_COLLECTIONS } from '../data/hadithIndex';
import { hadithSavedId, useSaved } from '../hooks/useSaved';
import { bookInfo, collectionById, getBook, gradeLabel, type HadithItem } from '../services/hadithBooksService';
import { fonts, shadow, useTheme } from '../theme';

export function HadithDetailScreen() {
  const params = useLocalSearchParams<{ c?: string; b?: string; n?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const c = collectionById(params.c ?? '') ?? HADITH_COLLECTIONS[0];
  const book = bookInfo(c, Number(params.b)) ?? c.books[0];
  const n = Number(params.n) || book[3];
  const [items, setItems] = useState<HadithItem[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [toast, setToast] = useState<ToastData | null>(null);
  const { saved, toggle } = useSaved();
  const say = (message: string) => setToast({ id: Date.now(), message });

  useEffect(() => {
    let alive = true;
    getBook(c.id, book[0])
      .then((x) => alive && (setItems(x), setError(false)))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [c.id, book, attempt]);

  const index = items ? items.findIndex((h) => h.number === n) : -1;
  const h = items && index >= 0 ? items[index] : null;
  const nextItem = items && index >= 0 ? items[index + 1] : undefined;
  const prevItem = items && index > 0 ? items[index - 1] : undefined;
  const id = hadithSavedId(c.id, book[0], n);
  const isSaved = saved.includes(id);
  const g = h ? gradeLabel(c, h) : null;
  const ref = `${c.name} ${n}`;
  const plain = h ? [h.arabic, h.narrator ? `Narrated ${h.narrator}: ${h.english}` : h.english, `${ref}${g ? ` · ${g.label}` : ''}`].filter(Boolean).join('\n\n') : '';

  const go = (x?: HadithItem) => x && router.setParams({ n: String(x.number) });
  const save = async () => say((await toggle(id)) ? 'Saved. Find it in Settings › Saved' : 'Removed from Saved');
  const copy = async () => {
    await Clipboard.setStringAsync(plain);
    say('Copied');
  };
  const share = () => Share.share({ message: `${plain}\n\nShared from Sabeel` }).catch(() => {});
  const ask = () => router.navigate({ pathname: '/ask', params: { q: `Explain the hadith ${ref} in simple words.` } });

  return (
    <View style={{ flex: 1 }}>
      <Screen withTabBar={false} contentStyle={{ gap: 16 }}>
        <LibraryHeader
          title={`${c.short} ${n}`}
          subtitle={`Book of ${book[1]}`}
          right={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <RoundButton icon="bookmark" label={isSaved ? 'Remove from Saved' : 'Save'} active={isSaved} onPress={save} />
              <RoundButton icon="share" label="Share" onPress={share} />
            </View>
          }
        />
        {!h ? (
          <LoadState error={error || (!!items && index < 0)} what="this hadith" onRetry={() => setAttempt((a) => a + 1)} />
        ) : (
          <>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Tag label={ref} />
                {g ? <Tag label={g.label} tone="mint" /> : <Tag label="Grade not given" />}
              </View>
              {h.arabic ? <Txt style={[styles.arabic, { color: colors.textPrimary }]}>{h.arabic}</Txt> : null}
              <View style={{ height: 1, backgroundColor: colors.border }} />
              <Txt v="serif" style={styles.english}>
                {h.english}
              </Txt>
              <View style={[styles.narrator, { backgroundColor: colors.surfaceMuted }]}>
                <View style={[styles.narratorIcon, { backgroundColor: colors.lilac }]}>
                  <Icon name="smile" size={16} color={colors.textAccent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt v="h3" style={{ fontSize: 14 }}>
                    {h.narrator ? `Narrated by ${h.narrator}` : 'Narrator in the Arabic chain'}
                  </Txt>
                  <Txt v="caption" color={colors.textMuted}>
                    Book {book[0]} · {book[1]}
                    {g?.by ? ` · Graded by ${g.by}` : ''}
                  </Txt>
                </View>
              </View>
            </View>

            <View style={styles.actions}>
              <Action icon="copy" label="Copy" onPress={copy} />
              <Action icon="share" label="Share" onPress={share} />
              <Action icon="bookmark" label={isSaved ? 'Saved' : 'Save'} onPress={save} active={isSaved} />
              <Action icon="sparkle" label="Ask" onPress={ask} primary />
            </View>

            <View style={[styles.note, { backgroundColor: colors.mint }]}>
              <Icon name="info" size={18} color={colors.textSuccess} />
              <Txt v="small" style={{ flex: 1 }}>
                English translation from sunnah.com via hadith-api. For a ruling, ask a scholar.
              </Txt>
            </View>

            <View style={[styles.pager, { backgroundColor: colors.surface, borderColor: colors.border }, shadow.row]}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous hadith" disabled={!prevItem} onPress={() => go(prevItem)} style={[styles.pagerBtn, { backgroundColor: colors.lilac, opacity: prevItem ? 1 : 0.4 }]}>
                <Icon name="chevronLeft" size={20} color={colors.textAccent} />
              </Pressable>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Txt v="h3" style={{ fontSize: 15 }}>
                  Hadith {n}
                </Txt>
                <Txt v="caption" color={colors.textMuted}>
                  {nextItem ? `Next: ${c.short} ${nextItem.number}` : 'Last in this book'}
                </Txt>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Next hadith" disabled={!nextItem} onPress={() => go(nextItem)} style={[styles.pagerBtn, { backgroundColor: colors.primary, opacity: nextItem ? 1 : 0.4 }]}>
                <Icon name="chevronRight" size={20} color={colors.onPrimary} />
              </Pressable>
            </View>
          </>
        )}
      </Screen>
      <Toast toast={toast} onDone={() => setToast(null)} bottom={24} />
    </View>
  );
}

function Action({ icon, label, onPress, primary, active }: { icon: IconName; label: string; onPress: () => void; primary?: boolean; active?: boolean }) {
  const { colors } = useTheme();
  const fg = primary ? colors.onPrimary : active ? colors.textAccent : colors.textPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.action, primary ? { backgroundColor: colors.primary } : { backgroundColor: active ? colors.lilac : colors.surface, borderColor: colors.border, borderWidth: 1 }]}
    >
      <Icon name={icon} size={20} color={fg} />
      <Txt v="caption" style={{ fontSize: 13 }} color={fg}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 32, borderWidth: 1, padding: 20, gap: 14 },
  arabic: { fontFamily: fonts.arabic, fontSize: 24, lineHeight: 44, textAlign: 'right', writingDirection: 'rtl' },
  english: { fontSize: 22, lineHeight: 28 },
  narrator: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 12 },
  narratorIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center', gap: 4 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14 },
  pager: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 32, borderWidth: 1, padding: 10 },
  pagerBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
