/**
 * Quran reader (Figma 182:47384 Reader, 182:47476 Verse actions, 182:47618 Reader settings).
 * One ruku per page, Arabic with the chosen translation. The place is saved as you read; the
 * last page of a para leads to Para complete (182:47728).
 */
import * as Clipboard from 'expo-clipboard';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import VerseKhatam from '../assets/art/library/verseKhatam.svg';
import { LoadState, RoundButton, Segmented, Tag } from '../components/library';
import { Sheet } from '../components/Sheet';
import { Toast, type ToastData } from '../components/Toast';
import { Icon, Switch, Txt } from '../components/ui';
import type { IconName } from '../components/iconSet';
import { PARAS, SURAHS } from '../data/quranIndex';
import { useReading } from '../hooks/useReading';
import { quranSavedId, useSaved } from '../hooks/useSaved';
import { arabicNumber, getVerses, groupByRuku, hasBismillahHeading, type QuranScope, rangeLabel, scopeTitle, type Verse, VERSE_NAMES } from '../services/quranService';
import { ARABIC_SIZES } from '../services/readingService';
import { fonts, radius, shadow, useTheme } from '../theme';

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

const keyName = (v: Verse) => `${SURAHS[v.surah - 1][0]} ${v.key}`;

export function QuranReaderScreen() {
  const params = useLocalSearchParams<{ para?: string; surah?: string; page?: string; ayah?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { reading, loaded, update } = useReading();
  const { saved, toggle } = useSaved();

  const scope: QuranScope = useMemo(() => {
    const s = Number(params.surah);
    if (Number.isInteger(s) && s >= 1 && s <= 114) return { kind: 'surah', n: s };
    const p = Number(params.para);
    return { kind: 'para', n: Number.isInteger(p) && p >= 1 && p <= 30 ? p : 1 };
  }, [params.para, params.surah]);

  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(() => Math.max(0, Number(params.page) || 0));
  const [toast, setToast] = useState<ToastData | null>(null);
  const [actions, setActions] = useState<Verse | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const scroller = useRef<ScrollViewInstance>(null);
  const say = (message: string) => setToast({ id: Date.now(), message });

  useEffect(() => {
    let alive = true;
    getVerses(scope)
      .then((v) => {
        if (!alive) return;
        setVerses(v);
        setError(false);
        // Opened at a saved ayah: start on its page.
        if (params.ayah) {
          const pages = groupByRuku(v, scope.kind === 'para' ? PARAS[scope.n - 1][3] : undefined);
          const at = pages.findIndex((pg) => pg.some((x) => x.key === params.ayah));
          if (at >= 0) setPage(at);
        }
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [scope, attempt, params.ayah]);

  const pages = useMemo(() => (verses ? groupByRuku(verses, scope.kind === 'para' ? PARAS[scope.n - 1][3] : undefined) : []), [verses, scope]);
  const current = useMemo(() => pages[Math.min(page, Math.max(0, pages.length - 1))] ?? [], [pages, page]);
  const { title, name } = scopeTitle(scope);
  const settings = reading.settings;

  // Save the place whenever the page changes.
  useEffect(() => {
    if (!current.length) return;
    update((r) => ({ ...r, last: { scope, page, pages: pages.length, mushafPage: current[0].page, key: r.last?.key } }));
    scroller.current?.scrollTo({ y: 0, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pages.length, scope.kind, scope.n]);

  useEffect(() => {
    if (!loaded || !settings.keepAwake) return;
    activateKeepAwakeAsync('quran-reader').catch(() => {});
    return () => {
      deactivateKeepAwake('quran-reader').catch(() => {});
    };
  }, [loaded, settings.keepAwake]);

  const markPlace = useCallback(
    async (v?: Verse) => {
      await update((r) => ({ ...r, last: { scope, page, pages: pages.length, mushafPage: (v ?? current[0])?.page, key: v?.key } }));
      say(v ? `Saved your place at ${v.key}` : 'Saved your place');
    },
    [update, scope, page, pages.length, current],
  );

  const next = async () => {
    if (page < pages.length - 1) return setPage(page + 1);
    if (scope.kind === 'para') {
      await update((r) => ({ ...r, parasDone: r.parasDone.includes(scope.n) ? r.parasDone : [...r.parasDone, scope.n].sort((a, b) => a - b) }));
      router.replace({ pathname: '/quran/done', params: { para: String(scope.n) } });
    } else {
      say(`You finished Surah ${SURAHS[scope.n - 1][0]}`);
      if (scope.n < 114) router.replace({ pathname: '/quran/read', params: { surah: String(scope.n + 1) } });
    }
  };

  const text = (v: Verse) => `${v.arabic}\n\n${settings.lang === 'ur' ? v.urdu : v.english}\n\n${keyName(v)}`;
  const copy = async (v: Verse) => {
    await Clipboard.setStringAsync(text(v));
    say('Copied');
  };
  const share = (v: Verse) => Share.share({ message: `${text(v)}\n\nShared from Sabeel` }).catch(() => {});
  const bookmark = async (v: Verse) => say((await toggle(quranSavedId(v.surah, v.ayah))) ? 'Saved. Find it in Settings › Saved' : 'Removed from Saved');
  const ask = (v: Verse) => {
    const q = `What does ${keyName(v)} teach? "${v.english}"`;
    router.navigate({ pathname: '/ask', params: { q: q.length > 480 ? `What does ${keyName(v)} teach?` : q } });
  };

  const arabicSize = ARABIC_SIZES[Math.min(4, Math.max(0, settings.size))];
  const rukuLabel = pages.length ? `Ruku ${page + 1} of ${pages.length}` : '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView ref={scroller} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 120 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <RoundButton icon="chevronLeft" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/quran'))} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
              {title} · {name}
            </Txt>
            <Txt v="caption" style={{ fontSize: 11.5 }} color={colors.textMuted} numberOfLines={1}>
              {verses ? rangeLabel(verses) : scope.kind === 'surah' ? SURAHS[scope.n - 1][1] : ' '}
            </Txt>
          </View>
          <RoundButton label="Reading settings" onPress={() => setSettingsOpen(true)}>
            <Txt style={{ fontFamily: fonts.heading, fontSize: 14, color: colors.textAccent }}>Aa</Txt>
          </RoundButton>
          <RoundButton icon="bookmark" label="Mark where I stopped" onPress={() => markPlace()} />
        </View>

        <View style={[styles.progress, { backgroundColor: colors.lilac }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${pages.length ? ((page + 1) / pages.length) * 100 : 0}%` }]} />
        </View>

        {!verses ? (
          <LoadState error={error} what={`${title}`} onRetry={() => setAttempt((a) => a + 1)} />
        ) : (
          <>
            <View style={styles.divider}>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
              <View style={[styles.rukuChip, { backgroundColor: colors.lilac }]}>
                <Txt style={{ fontFamily: fonts.arabicBold, fontSize: 14, lineHeight: 20, color: colors.textAccent }}>ع</Txt>
                <Txt v="caption" color={colors.textAccent}>
                  {rukuLabel}
                </Txt>
              </View>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
            </View>

            {current.map((v) => (
              <View key={v.key} style={{ gap: 12 }}>
                {hasBismillahHeading(v) && (
                  <View style={{ alignItems: 'center', gap: 2 }}>
                    <Txt v="caption" color={colors.textMuted}>
                      Surah {v.surah} · {SURAHS[v.surah - 1][0]}
                    </Txt>
                    <Txt style={[styles.bismillah, { color: colors.textAccent }]}>{BISMILLAH_TEXT}</Txt>
                  </View>
                )}
                <VerseCard
                  v={v}
                  size={arabicSize}
                  translation={settings.translation ? (settings.lang === 'ur' ? v.urdu : v.english) : null}
                  urdu={settings.lang === 'ur'}
                  saved={saved.includes(quranSavedId(v.surah, v.ayah))}
                  marked={reading.last?.key === v.key}
                  onOpen={() => setActions(v)}
                  onBookmark={() => bookmark(v)}
                  onCopy={() => copy(v)}
                  onShare={() => share(v)}
                  onAsk={() => ask(v)}
                />
              </View>
            ))}
            {page < pages.length - 1 && (
              <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
                Ruku {page + 2} continues on the next page
              </Txt>
            )}
            <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
              Text: Tanzil (Uthmani). Translation: {settings.lang === 'ur' ? 'Fateh Muhammad Jalandhry' : 'Saheeh International'}.
            </Txt>
          </>
        )}
      </ScrollView>

      {pages.length > 0 && (
        <View style={[styles.pagerWrap, { bottom: insets.bottom + 12 }]}>
          <View style={[styles.pager, { backgroundColor: colors.surface, borderColor: colors.border }, shadow.float]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous ruku" disabled={page === 0} onPress={() => setPage(page - 1)} style={[styles.pagerBtn, { backgroundColor: colors.lilac, opacity: page === 0 ? 0.4 : 1 }]}>
              <Icon name="chevronLeft" size={20} color={colors.textAccent} />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <Txt v="h3" style={{ fontSize: 14 }}>
                {rukuLabel}
              </Txt>
              <View style={[styles.miniTrack, { backgroundColor: colors.lilac }]}>
                <View style={{ height: 3, borderRadius: 2, backgroundColor: colors.primary, width: `${((page + 1) / pages.length) * 100}%` }} />
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={page < pages.length - 1 ? 'Next ruku' : scope.kind === 'para' ? 'Finish para' : 'Finish surah'}
              onPress={next}
              style={[styles.pagerBtn, { backgroundColor: colors.primary }]}
            >
              <Icon name={page < pages.length - 1 ? 'chevronRight' : 'check'} size={20} color={colors.onPrimary} />
            </Pressable>
          </View>
        </View>
      )}

      <VerseActions
        verse={actions}
        saved={!!actions && saved.includes(quranSavedId(actions.surah, actions.ayah))}
        onClose={() => setActions(null)}
        onSave={(v) => bookmark(v)}
        onCopy={(v) => copy(v)}
        onShare={(v) => share(v)}
        onAsk={(v) => ask(v)}
        onMark={(v) => markPlace(v)}
      />
      <ReaderSettings visible={settingsOpen} onClose={() => setSettingsOpen(false)} sample={current[current.length - 1]?.arabic.split(' ').slice(-3).join(' ') ?? 'بِسْمِ ٱللَّهِ'} />
      <Toast toast={toast} onDone={() => setToast(null)} bottom={insets.bottom + 96} />
    </View>
  );
}

function VerseCard({
  v,
  size,
  translation,
  urdu,
  saved,
  marked,
  onOpen,
  onBookmark,
  onCopy,
  onShare,
  onAsk,
}: {
  v: Verse;
  size: number;
  translation: string | null;
  urdu: boolean;
  saved: boolean;
  marked: boolean;
  onOpen: () => void;
  onBookmark: () => void;
  onCopy: () => void;
  onShare: () => void;
  onAsk: () => void;
}) {
  const { colors } = useTheme();
  const named = VERSE_NAMES[v.key];
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: marked ? colors.primary : colors.border }]}>
      <View style={styles.cardTop}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Tag label={v.key} />
          {named ? <Tag label={named} tone="gold" /> : null}
          {marked ? <Tag label="Your place" tone="mint" /> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`${keyName(v)}. More actions`} onPress={onOpen} hitSlop={6} style={{ width: 34, height: 34 }}>
          <VerseKhatam width={34} height={34} />
          <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
            <Txt style={{ fontFamily: fonts.arabicBold, fontSize: 14, color: colors.textAccent }}>{arabicNumber(v.ayah)}</Txt>
          </View>
        </Pressable>
      </View>
      <Pressable accessible={false} onLongPress={onOpen} delayLongPress={350}>
      <Txt style={{ fontFamily: fonts.arabic, fontSize: size, lineHeight: size * 1.9, textAlign: 'right', writingDirection: 'rtl', color: colors.textPrimary }}>{v.arabic}</Txt>
      {translation ? (
        <>
          <View style={[styles.hr, { backgroundColor: colors.border }]} />
          <Txt
            style={
              urdu
                ? { fontFamily: fonts.urdu, fontSize: 15, lineHeight: 33, textAlign: 'right', writingDirection: 'rtl', color: colors.textPrimary }
                : { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.textPrimary }
            }
          >
            {translation}
          </Txt>
        </>
      ) : null}
      </Pressable>
      <View style={styles.cardActions}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <IconAction icon="bookmark" label={saved ? 'Remove from Saved' : 'Save'} active={saved} onPress={onBookmark} />
          <IconAction icon="copy" label="Copy" onPress={onCopy} />
          <IconAction icon="share" label="Share" onPress={onShare} />
        </View>
        <Pressable accessibilityRole="button" onPress={onAsk} style={[styles.askBtn, { backgroundColor: colors.lilac }]}>
          <Icon name="sparkle" size={14} color={colors.textAccent} />
          <Txt v="caption" color={colors.textAccent}>
            Ask Sabeel
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}

function IconAction({ icon, label, onPress, active }: { icon: IconName; label: string; onPress: () => void; active?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={[styles.iconAction, { backgroundColor: active ? colors.lilac : colors.surfaceMuted }]}>
      <Icon name={icon} size={16} color={active ? colors.textAccent : colors.textPrimary} />
    </Pressable>
  );
}

function VerseActions({
  verse,
  saved,
  onClose,
  onSave,
  onCopy,
  onShare,
  onAsk,
  onMark,
}: {
  verse: Verse | null;
  saved: boolean;
  onClose: () => void;
  onSave: (v: Verse) => void;
  onCopy: (v: Verse) => void;
  onShare: (v: Verse) => void;
  onAsk: (v: Verse) => void;
  onMark: (v: Verse) => void;
}) {
  const { colors } = useTheme();
  if (!verse) return null;
  const run = (fn: (v: Verse) => void) => () => {
    onClose();
    fn(verse);
  };
  const rows: { icon: IconName; title: string; sub: string; fn: (v: Verse) => void; accent?: boolean }[] = [
    { icon: 'bookmark', title: saved ? 'Remove from Saved' : 'Save this ayah', sub: 'Find it later in Saved', fn: onSave },
    { icon: 'copy', title: 'Copy', sub: 'Arabic and translation', fn: onCopy },
    { icon: 'share', title: 'Share', sub: 'Send the ayah and its translation', fn: onShare },
    { icon: 'sparkle', title: 'Ask Sabeel about this ayah', sub: 'Meaning and sources, in plain words', fn: onAsk, accent: true },
    { icon: 'book', title: 'Mark as where I stopped', sub: 'Resume from here next time', fn: onMark },
  ];
  return (
    <Sheet visible onClose={onClose}>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Txt v="h2">{keyName(verse)}</Txt>
        {VERSE_NAMES[verse.key] ? (
          <Txt v="serif" style={{ fontSize: 18 }} color={colors.textMuted}>
            {VERSE_NAMES[verse.key]}
          </Txt>
        ) : null}
      </View>
      <View style={{ gap: 8 }}>
        {rows.map((r) => (
          <Pressable key={r.title} accessibilityRole="button" onPress={run(r.fn)} style={[styles.actionRow, { backgroundColor: r.accent ? colors.lilac : colors.surfaceMuted, borderColor: r.accent ? colors.primary : 'transparent' }]}>
            <View style={[styles.actionIcon, { backgroundColor: r.accent ? colors.primary : colors.surface }]}>
              <Icon name={r.icon} size={18} color={r.accent ? colors.onPrimary : colors.textAccent} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="h3" style={{ fontSize: 15 }}>
                {r.title}
              </Txt>
              <Txt v="caption" color={colors.textMuted}>
                {r.sub}
              </Txt>
            </View>
            <Icon name="chevronRight" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

function ReaderSettings({ visible, onClose, sample }: { visible: boolean; onClose: () => void; sample: string }) {
  const { colors } = useTheme();
  const { reading, update } = useReading();
  const s = reading.settings;
  const set = (patch: Partial<typeof s>) => update((r) => ({ ...r, settings: { ...r.settings, ...patch } }));
  const size = ARABIC_SIZES[s.size];
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Txt v="h2" style={{ textAlign: 'center' }}>
        Reading
      </Txt>
      <View style={[styles.sample, { backgroundColor: colors.lilac }]}>
        <Txt style={{ fontFamily: fonts.arabic, fontSize: size, lineHeight: size * 1.8, textAlign: 'center', writingDirection: 'rtl', color: colors.textPrimary }}>{sample}</Txt>
      </View>
      <View style={styles.sizeRow} accessibilityRole="adjustable" accessibilityLabel="Arabic text size" accessibilityValue={{ min: 1, max: 5, now: s.size + 1 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Smaller text" onPress={() => set({ size: Math.max(0, s.size - 1) })} hitSlop={8}>
          <Txt style={{ fontFamily: fonts.heading, fontSize: 14, color: colors.textPrimary }}>A</Txt>
        </Pressable>
        <View style={styles.sizeTrack}>
          {ARABIC_SIZES.map((_, i) => (
            <Pressable key={i} accessibilityLabel={`Size ${i + 1}`} onPress={() => set({ size: i })} style={styles.sizeStop} hitSlop={6}>
              <View style={[styles.sizeBar, { backgroundColor: i <= s.size ? colors.primary : colors.border }]} />
              {i === s.size && <View style={[styles.knob, { borderColor: colors.primary, backgroundColor: colors.surface }]} />}
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Bigger text" onPress={() => set({ size: Math.min(4, s.size + 1) })} hitSlop={8}>
          <Txt style={{ fontFamily: fonts.heading, fontSize: 24, color: colors.textPrimary }}>A</Txt>
        </Pressable>
      </View>
      <SettingRow title="Show translation" sub="Under every ayah" right={<Switch label="Show translation" value={s.translation} onValueChange={(v) => set({ translation: v })} />} />
      <SettingRow
        title="Translation language"
        right={
          <View style={{ width: 140 }}>
            <Segmented
              value={s.lang}
              onChange={(v) => set({ lang: v })}
              options={[
                { value: 'en', label: 'English' },
                { value: 'ur', label: 'Urdu' },
              ]}
            />
          </View>
        }
      />
      <SettingRow title="Keep screen on" sub="While the reader is open" right={<Switch label="Keep screen on" value={s.keepAwake} onValueChange={(v) => set({ keepAwake: v })} />} />
    </Sheet>
  );
}

function SettingRow({ title, sub, right }: { title: string; sub?: string; right: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Txt v="h3" style={{ fontSize: 15 }}>
          {title}
        </Txt>
        {sub ? (
          <Txt v="caption" color={colors.textMuted}>
            {sub}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function paraName(n: number) {
  return PARAS[n - 1]?.[0] ?? '';
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 21 },
  progress: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: 1 },
  rukuChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 14, paddingHorizontal: 10, height: 28 },
  bismillah: { fontFamily: fonts.arabicBold, fontSize: 26, lineHeight: 48, textAlign: 'center', writingDirection: 'rtl' },
  card: { borderRadius: 28, borderWidth: 1, paddingHorizontal: 19, paddingVertical: 17, gap: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hr: { height: 1 },
  cardActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconAction: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  askBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 18, paddingHorizontal: 14, height: 36 },
  pagerWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  pager: { width: '100%', maxWidth: 528, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 32, borderWidth: 1, padding: 10 },
  pagerBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  miniTrack: { width: 90, height: 3, borderRadius: 2, overflow: 'hidden' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.row - 4, borderWidth: 1, padding: 12 },
  actionIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  sample: { borderRadius: 20, padding: 12, alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sizeTrack: { flex: 1, flexDirection: 'row', alignItems: 'center', height: 28 },
  sizeStop: { flex: 1, height: 28, justifyContent: 'center' },
  sizeBar: { height: 4 },
  knob: { position: 'absolute', right: -11, width: 22, height: 22, borderRadius: 11, borderWidth: 2.5 },
});
