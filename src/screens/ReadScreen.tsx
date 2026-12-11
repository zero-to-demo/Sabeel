/**
 * Full ayah or hadith of the day (Figma 27:511 Ayah, 27:556 Hadith).
 * Listen streams the ayah's recitation (Mishary Rashid Alafasy, everyayah.com) only when
 * tapped; Bookmark saves it to Settings › Saved. `?day=N` opens another content day.
 */
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Toast, type ToastData } from '../components/Toast';
import { Chip, Icon, Txt } from '../components/ui';
import type { IconName } from '../components/iconSet';
import { DAILY_CONTENT, normalizeContentDay } from '../data/dailyContent';
import { useDailyContent } from '../hooks/useDailyContent';
import { savedId, useSaved } from '../hooks/useSaved';
import { useSabeel } from '../hooks/SabeelProvider';
import { isScholarVerified } from '../services/hadithService';
import { hijriForDayKey } from '../services/islamicDateService';
import { fonts, radius, shadow, useTheme } from '../theme';

/** everyayah.com files are named SSSAAA.mp3, e.g. 002177 for Al-Baqarah 2:177. */
const recitationUrl = (surah: number, ayah: number) =>
  `https://everyayah.com/data/Alafasy_128kbps/${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;

const dayMonth = (key: string) =>
  new Date(`${key}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function ReadScreen() {
  const { kind, day: dayParam } = useLocalSearchParams<{ kind: string; day?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const app = useSabeel();
  const today = useDailyContent();
  // Opened from Saved: that content day; otherwise today's.
  const fixedDay = dayParam ? normalizeContentDay(Number(dayParam)) : null;
  const c = fixedDay ? DAILY_CONTENT[fixedDay - 1] : today;
  const [toast, setToast] = useState<ToastData | null>(null);
  const ur = app.settings.language === 'ur';
  const hadith = kind === 'hadith';
  const item = hadith ? c.hadith : c.ayah;
  const verified = isScholarVerified(item);
  const day = fixedDay ?? hijriForDayKey(app.today, app.demo ? 0 : app.settings.hijriAdjustment).day;
  const say = (message: string) => setToast({ id: Date.now(), message });

  const { saved, toggle } = useSaved();
  const id = savedId(hadith ? 'hadith' : 'ayah', c.day);
  const isSaved = saved.includes(id);
  const bookmark = async () => say((await toggle(id)) ? 'Saved. Find it in Settings › Saved' : 'Removed from Saved');

  // Recitation: nothing is downloaded until Listen is tapped.
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const loaded = useRef(false);
  const [waiting, setWaiting] = useState(false);
  // Waiting for the first sound: tapped, not playing, nothing played yet.
  const loading = waiting && !status.playing && status.currentTime === 0;
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => {
      setWaiting(false);
      setToast({ id: Date.now(), message: 'Listening needs an internet connection.' });
    }, 15000);
    return () => clearTimeout(t);
  }, [loading]);
  const listen = async () => {
    if (status.playing) {
      player.pause();
      setWaiting(false);
      return;
    }
    if (!loaded.current) {
      await setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
      player.replace({ uri: recitationUrl(c.ayah.surah, c.ayah.ayah) });
      loaded.current = true;
    } else if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration - 0.1)) {
      await player.seekTo(0);
    }
    setWaiting(true);
    player.play();
  };
  const listenLabel = status.playing ? 'Pause' : loading ? 'Loading…' : 'Listen';

  // The chosen language goes first; both are always shown.
  const sections: { label: string; text: string; urdu: boolean }[] = [
    { label: 'اردو', text: item.urdu, urdu: true },
    { label: 'ENGLISH', text: item.english, urdu: false },
  ];
  if (!ur) sections.reverse();

  const plain = [item.arabic, ...sections.map((s) => s.text), item.reference].join('\n\n');
  const copy = async () => {
    await Clipboard.setStringAsync(plain);
    say('Copied');
  };
  const share = () => Share.share({ message: `${plain}\n\nShared from Sabeel` }).catch(() => {});

  return (
    <View style={{ flex: 1 }}>
      <Screen withTabBar={false}>
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={[styles.round, { backgroundColor: colors.surface }, shadow.row]}>
            <Icon name="chevronLeft" size={20} />
          </Pressable>
          <Txt v="h2" style={{ flex: 1, textAlign: 'center' }}>
            {hadith ? 'Hadith of the day' : 'Ayah of the day'}
          </Txt>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSaved ? 'Remove from Saved' : 'Save'}
            accessibilityState={{ selected: isSaved }}
            onPress={bookmark}
            style={[styles.round, { backgroundColor: isSaved ? colors.lilac : colors.surface }, shadow.row]}
          >
            <Icon name="bookmark" size={20} color={isSaved ? colors.textAccent : undefined} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Txt v="h1">Day {day}</Txt>
          {!fixedDay && (
            <Txt v="serif" color={colors.textMuted}>
              · {dayMonth(app.today)}
            </Txt>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: hadith ? colors.mint : colors.lilac }]}>
          <Txt v="arabic" style={styles.arabic}>
            {item.arabic}
          </Txt>
          {sections.map((s) => (
            <View key={s.label} style={{ gap: 4 }}>
              <Txt v="overline" color={colors.textAccent}>
                {s.label}
              </Txt>
              <Txt v={s.urdu ? 'urdu' : 'h3'} style={s.urdu ? styles.rtl : styles.semibold}>
                {s.text}
              </Txt>
            </View>
          ))}
          <View style={styles.meta}>
            <Chip label={item.reference} />
            {hadith && c.hadith.grade ? <Chip label={c.hadith.grade} /> : null}
            {!verified && <Chip label="Pending scholar review" />}
          </View>
        </View>

        <View style={styles.actions}>
          {!hadith && <Action icon="volume" label={listenLabel} onPress={listen} />}
          <Action icon="copy" label="Copy" onPress={copy} />
          <Action icon="share" label="Share" onPress={share} />
        </View>

        <View style={[styles.note, { backgroundColor: colors.surfaceMuted }]}>
          <Icon name="info" size={18} color={colors.textAccent} />
          <Txt v="small" color={colors.textMuted} style={{ flex: 1 }}>
            {verified ? 'Hand-picked for Ramadan and checked by a scholar.' : 'Hand-picked for Ramadan. A scholar has not reviewed it yet.'}{' '}
            {hadith ? `Grade: ${c.hadith.gradeBasis}.` : `Translation: ${ur ? c.ayah.translators.urdu : c.ayah.translators.english}.`} {hadith ? 'Works offline.' : 'Recitation by Mishary Rashid Alafasy; listening needs internet.'}
          </Txt>
        </View>
      </Screen>
      <Toast toast={toast} onDone={() => setToast(null)} bottom={24} />
    </View>
  );
}

function Action({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.action, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }, shadow.row]}
    >
      <Icon name={icon} size={18} />
      <Txt v="button">{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  hero: { flexDirection: 'row', alignItems: 'baseline', gap: 6, paddingHorizontal: 4 },
  card: { borderRadius: radius.hero, paddingHorizontal: 20, paddingVertical: 22, gap: 16 },
  arabic: { fontSize: 28, lineHeight: 54, textAlign: 'right', writingDirection: 'rtl' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  semibold: { fontFamily: fonts.semibold },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, height: 48, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 12 },
});
