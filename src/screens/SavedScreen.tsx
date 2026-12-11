/** Ayahs and hadith saved from the reader's bookmark. Kept on the phone only. */
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { Screen } from '../components/Screen';
import { Icon, Txt } from '../components/ui';
import { DAILY_CONTENT } from '../data/dailyContent';
import { parseSavedId, useSaved } from '../hooks/useSaved';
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
            Nothing saved yet. Open the Ayah or Hadith of the day and tap the bookmark.
          </Txt>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map(({ kind, day }) => {
            const c = DAILY_CONTENT[day - 1];
            const item = kind === 'ayah' ? c.ayah : c.hadith;
            return (
              <Pressable
                key={`${kind}:${day}`}
                accessibilityRole="button"
                accessibilityLabel={`${kind === 'ayah' ? 'Ayah' : 'Hadith'}, ${item.reference}. Open`}
                onPress={() => router.push({ pathname: '/read/[kind]', params: { kind, day: String(day) } })}
                style={[styles.card, { backgroundColor: colors.surface }, shadow.row]}
              >
                <View style={[styles.tile, { backgroundColor: kind === 'ayah' ? colors.lilac : colors.mint }]}>
                  <Icon name={kind === 'ayah' ? 'book' : 'scholar'} size={18} color={kind === 'ayah' ? colors.textAccent : colors.textSuccess} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="overline" color={colors.textAccent}>
                    {kind === 'ayah' ? 'AYAH' : 'HADITH'} · DAY {day}
                  </Txt>
                  <Txt v="h3">{item.reference}</Txt>
                  <Txt v="small" color={colors.textMuted} numberOfLines={2}>
                    {item.english}
                  </Txt>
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

const styles = StyleSheet.create({
  empty: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.row, padding: 14 },
  tile: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
