/**
 * Quran (Figma 178:47352 Paras, 178:47960 Surahs). Continue reading, then all 30 paras or all
 * 114 surahs. The list is on the phone; verse text loads when a para or surah is opened.
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import ContinueGlow1 from '../assets/art/library/continueGlow1.svg';
import ContinueGlow2 from '../assets/art/library/continueGlow2.svg';
import PopularStar from '../assets/art/library/popularStar.svg';
import { FilterChips, LibraryHeader, NumberBadge, RoundButton, SearchField, Segmented } from '../components/library';
import { Screen } from '../components/Screen';
import { Icon, Txt } from '../components/ui';
import { PARAS, QURAN_PAGES, SURAHS } from '../data/quranIndex';
import { useReading } from '../hooks/useReading';
import { scopeTitle } from '../services/quranService';
import { fonts, radius, useTheme } from '../theme';

type Tab = 'paras' | 'surahs';
type Place = 'all' | 'makki' | 'madani';

/** "Often read" cards (Figma popular/*): fixed picks with the design's colours. */
const POPULAR = [
  { n: 36, bg: '#2B2A63' },
  { n: 18, bg: '#4A2F6E' },
  { n: 55, bg: '#12493F' },
  { n: 67, bg: '#5A2A3C' },
];

export function QuranScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const { colors, dark } = useTheme();
  const { reading } = useReading();
  const [tab, setTab] = useState<Tab>(params.tab === 'surahs' ? 'surahs' : 'paras');
  const [query, setQuery] = useState('');
  const [place, setPlace] = useState<Place>('all');
  const [searching, setSearching] = useState(false);

  const openPara = (n: number) => router.push({ pathname: '/quran/read', params: { para: String(n) } });
  const openSurah = (n: number) => router.push({ pathname: '/quran/read', params: { surah: String(n) } });

  const surahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURAHS.map((s, i) => ({ s, n: i + 1 })).filter(({ s, n }) => {
      if (place === 'makki' && !s[4]) return false;
      if (place === 'madani' && s[4]) return false;
      if (!q) return true;
      return String(n) === q || s[0].toLowerCase().includes(q) || s[1].toLowerCase().includes(q) || s[2].includes(query.trim());
    });
  }, [query, place]);

  const paras = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PARAS.map((p, i) => ({ p, n: i + 1 })).filter(({ p, n }) => !q || String(n) === q || p[0].toLowerCase().includes(q));
  }, [query]);

  const last = reading.last;
  const done = reading.parasDone.length;

  return (
    <Screen contentStyle={{ gap: 18 }}>
      <LibraryHeader
        title="Quran"
        arabic="القرآن"
        subtitle={tab === 'paras' ? '30 paras · pick up where you stopped' : '114 surahs'}
        right={<RoundButton icon="search" label="Search" active={searching} onPress={() => setSearching((v) => !v)} />}
      />

      <ContinueCard
        title={last ? `${scopeTitle(last.scope).title} · ${scopeTitle(last.scope).name}` : 'Para 1 · Alif Lam Meem'}
        sub={last?.mushafPage ? `Page ${last.mushafPage} of ${QURAN_PAGES}` : 'Start from the beginning'}
        progress={last?.pages ? (last.page + 1) / last.pages : 0}
        note={last ? `${done} of 30 paras read` : 'Your place is saved as you read'}
        cta={last ? 'Resume' : 'Start'}
        onPress={() =>
          last
            ? router.push({ pathname: '/quran/read', params: { [last.scope.kind]: String(last.scope.n), page: String(last.page) } })
            : openPara(1)
        }
      />

      <Segmented
        value={tab}
        onChange={(v) => {
          setTab(v);
          setQuery('');
        }}
        options={[
          { value: 'paras', label: 'Paras' },
          { value: 'surahs', label: 'Surahs' },
        ]}
      />

      {(tab === 'surahs' || searching) && (
        <SearchField value={query} onChange={setQuery} placeholder={tab === 'surahs' ? 'Search a surah by name or number' : 'Search a para by name or number'} />
      )}

      {tab === 'surahs' ? (
        <>
          <FilterChips
            value={place}
            onChange={setPlace}
            options={[
              { value: 'all', label: 'All' },
              { value: 'makki', label: 'Makki' },
              { value: 'madani', label: 'Madani' },
            ]}
          />
          {!query && place === 'all' && (
            <>
              <Txt v="h3" style={{ fontSize: 17 }}>
                Often read
              </Txt>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
                {POPULAR.map(({ n, bg }) => {
                  const s = SURAHS[n - 1];
                  return (
                    <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${s[0]}, ${s[3]} ayat`} onPress={() => openSurah(n)} style={[styles.popular, { backgroundColor: bg }]}>
                      <PopularStar width={90} height={90} style={styles.popularStar} />
                      <Txt style={styles.popularAr}>{s[2]}</Txt>
                      <View style={{ flex: 1 }} />
                      <Txt v="h3" color="#FFFFFF">
                        {s[0]}
                      </Txt>
                      <Txt v="caption" style={{ fontSize: 11.5 }} color="rgba(255,255,255,0.7)">
                        {s[3]} ayat
                      </Txt>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </>
          )}
          <Txt v="h3" style={{ fontSize: 17 }}>
            {query || place !== 'all' ? `${surahs.length} surahs` : 'All surahs'}
          </Txt>
          <View style={{ gap: 8 }}>
            {surahs.map(({ s, n }) => (
              <Pressable key={n} accessibilityRole="button" accessibilityLabel={`Surah ${n}, ${s[0]}, ${s[1]}, ${s[3]} ayat`} onPress={() => openSurah(n)} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <NumberBadge n={n} tint={n - 1} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Txt v="h3">{s[0]}</Txt>
                  <View style={styles.meta}>
                    <Txt v="caption" style={styles.metaText} color={colors.textMuted} numberOfLines={1}>
                      {s[1]}
                    </Txt>
                    <View style={[styles.dot, { backgroundColor: colors.textMuted }]} />
                    <Txt v="caption" style={styles.metaText} color={s[4] ? colors.textAccent : dark ? colors.gold : colors.textSuccess}>
                      {s[4] ? 'Makki' : 'Madani'}
                    </Txt>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt style={[styles.rowAr, { color: colors.textAccent }]}>{s[2]}</Txt>
                  <Txt v="caption" style={{ fontSize: 11 }} color={colors.textMuted}>
                    {s[3]} ayat
                  </Txt>
                </View>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <View style={{ gap: 8 }}>
          {paras.map(({ p, n }) => {
            const read = reading.parasDone.includes(n);
            return (
              <Pressable key={n} accessibilityRole="button" accessibilityLabel={`Para ${n}, ${p[0]}, ${p[3]} ruku, ${p[2]} ayat${read ? ', read' : ''}`} onPress={() => openPara(n)} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <NumberBadge n={n} tint={n - 1} filled={read} />
                <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <Txt v="h3">{p[0]}</Txt>
                  <View style={styles.meta}>
                    <Txt v="caption" style={styles.metaText}>
                      {p[3]} <Txt v="caption" style={styles.metaText} color={colors.textMuted}>Ruku</Txt>
                    </Txt>
                    <Txt v="caption" style={styles.metaText}>
                      {p[2]} <Txt v="caption" style={styles.metaText} color={colors.textMuted}>Ayat</Txt>
                    </Txt>
                  </View>
                </View>
                <Txt style={[styles.rowAr, { color: colors.textAccent }]}>{p[1]}</Txt>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

function ContinueCard({ title, sub, progress, note, cta, onPress }: { title: string; sub: string; progress: number; note: string; cta: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.continue, { backgroundColor: colors.night }]}>
      <ContinueGlow1 width={240} height={240} style={{ position: 'absolute', left: 170, top: -80 }} />
      <ContinueGlow2 width={200} height={200} style={{ position: 'absolute', left: -70, top: 60 }} />
      <View style={styles.badge}>
        <Icon name="book" size={14} color={colors.textOnNight} />
        <Txt v="caption" style={{ fontSize: 11.5 }} color={colors.textOnNight}>
          Continue reading
        </Txt>
      </View>
      <Txt style={[styles.continueTitle, { color: colors.textOnNight }]} numberOfLines={1}>
        {title}
      </Txt>
      <Txt v="small" color={colors.textOnNightMuted}>
        {sub}
      </Txt>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%`, backgroundColor: colors.gold }]} />
      </View>
      <View style={styles.continueRow}>
        <Txt v="caption" color={colors.textOnNightMuted} style={{ flex: 1 }}>
          {note}
        </Txt>
        <Pressable accessibilityRole="button" onPress={onPress} style={[styles.resume, { backgroundColor: colors.gold }]}>
          <Txt style={{ fontFamily: fonts.bold, fontSize: 13, color: colors.textOnGold }}>{cta}</Txt>
          <Icon name="arrowRight" size={16} color={colors.textOnGold} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  continue: { borderRadius: 28, padding: 18, gap: 4, overflow: 'hidden' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6 },
  continueTitle: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 30 },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden', marginTop: 8 },
  fill: { height: 6 },
  continueRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 10 },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 16, paddingRight: 12, paddingVertical: 10, borderRadius: 22 },
  popular: { width: 128, height: 116, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 12, overflow: 'hidden' },
  popularStar: { position: 'absolute', left: 60, top: -24 },
  popularAr: { fontFamily: fonts.arabicBold, fontSize: 26, lineHeight: 38, color: '#FFD14D', writingDirection: 'rtl' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.row, borderWidth: 1, paddingLeft: 10, paddingRight: 16, paddingVertical: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 11.5 },
  dot: { width: 3, height: 3, borderRadius: 1.5 },
  rowAr: { fontFamily: fonts.arabicBold, fontSize: 22, lineHeight: 34, writingDirection: 'rtl', textAlign: 'right' },
});
