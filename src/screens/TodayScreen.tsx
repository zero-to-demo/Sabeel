/**
 * Today (Figma 26:65, 26:274; demo 36:9761). Noor, the five prayers, and the daily light.
 */
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AyahCard, DhikrCard, HadithCard } from '../components/DailyLight';
import { FastingCard } from '../components/FastingCard';
import { LampHero } from '../components/LampHero';
import { LibraryCards } from '../components/LibraryCards';
import { PrayerRow } from '../components/PrayerRow';
import { QazaSheet } from '../components/QazaSheet';
import { Screen } from '../components/Screen';
import { Toast } from '../components/Toast';
import { Button, Chip, Icon, SectionHead, Txt } from '../components/ui';
import { useSabeel } from '../hooks/SabeelProvider';
import { useDailyContent, useDailyDhikr } from '../hooks/useDailyContent';
import { usePrayerActions } from '../hooks/usePrayerActions';
import { usePrayerTracking } from '../hooks/usePrayerTracking';
import { clockOnDay, fastingState } from '../services/fastingService';
import { RAMADAN } from '../services/islamicDateService';
import { locationLabel } from '../services/locationService';
import { PRAYER_LABELS } from '../services/prayerService';
import { radius, shadow, useTheme } from '../theme';
import { formatShortDate, formatTime } from '../utils/format';

export function TodayScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const app = useSabeel();
  const content = useDailyContent();
  const dhikr = useDailyDhikr();
  const t = usePrayerTracking(undefined, content.dhikr.target);
  const actions = usePrayerActions(t);
  const count = t.progress?.completedCount ?? 0;
  const demo = t.isDemo;

  // Demo: once the last lamp is fully lit, walk the judge to the finished street.
  const wasFull = useRef(true);
  useEffect(() => {
    if (!t.progress) return;
    const full = t.progress.brightness === 100;
    if (demo && full && !wasFull.current) {
      const timer = setTimeout(() => router.navigate('/street'), 1400);
      wasFull.current = full;
      return () => clearTimeout(timer);
    }
    wasFull.current = full;
  }, [demo, t.progress, router]);

  let line: string | undefined;
  if (demo) line = count === 5 ? 'The whole street is lit.' : 'Tick every prayer to light the last lamp.';
  else if (count === 5) line = 'Every prayer lit today. Noor is radiant.';
  else if (t.nextPrayer) line = `Next up: ${PRAYER_LABELS[t.nextPrayer.prayer].en} at ${formatTime(t.nextPrayer.at)}`;

  return (
    <>
      <Screen>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Txt v="overline" color={colors.textAccent}>
              {demo ? 'DEMO · SAMPLE RAMADAN' : `${formatShortDate(t.dayKey)} · ${t.monthName.toUpperCase()}`}
            </Txt>
            <View style={styles.title}>
              <Txt v="h1">Day {t.dayNumber}</Txt>
              <Txt v="serif" color={colors.textMuted}>
                {demo && t.dayNumber === t.monthLength ? 'the last one' : `of ${t.monthLength}`}
              </Txt>
            </View>
          </View>
          {demo ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Exit demo" onPress={() => app.exitDemo()} style={[styles.pill, { backgroundColor: colors.surface }, shadow.pill]}>
              <Icon name="x" size={16} color={colors.textAccent} />
              <Txt v="caption">Exit demo</Txt>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Location: ${locationLabel(app.location)}. Change`}
              onPress={() => router.push('/prefs/location')}
              style={[styles.pill, { backgroundColor: colors.surface }, shadow.pill]}
            >
              <Icon name="mapPin" size={16} color={colors.textAccent} />
              <Txt v="caption" numberOfLines={1} style={{ maxWidth: 120 }}>
                {locationLabel(app.location)}
              </Txt>
            </Pressable>
          )}
        </View>

        <LampHero
          look={t.look}
          count={count}
          line={line}
          footer={
            demo && count === 5 ? (
              <Button label="See the street" variant="glow" icon="lantern" style={{ height: 44, marginTop: 4, alignSelf: 'flex-start' }} onPress={() => router.navigate('/street')} />
            ) : undefined
          }
        />

        <LibraryCards />

        {(t.hijriMonth === RAMADAN || demo) && (
          <FastingCard state={fastingState(t.times, demo ? clockOnDay(t.times.fajr, app.now) : app.now)} />
        )}

        {/* Prayers */}
        <View style={{ gap: 10 }}>
          <SectionHead title="Today’s prayers" right={<Chip label="Fajr → Fajr" />} />
          {t.slots.map((slot) => (
            <PrayerRow key={slot.prayer} slot={slot} demo={demo} onPress={actions.onRowPress} />
          ))}
        </View>

        {/* Daily light */}
        <View style={{ gap: 12 }}>
          <SectionHead title="Daily" serif="light" />
          <DhikrCard dhikr={dhikr.dhikr} count={dhikr.count} onPress={() => router.push('/dhikr')} />
          <AyahCard ayah={content.ayah} onPress={() => router.push('/read/ayah')} />
          <HadithCard hadith={content.hadith} onPress={() => router.push('/read/hadith')} />
        </View>
      </Screen>

      <Toast toast={actions.toast} onDone={actions.clearToast} />
      <QazaSheet prayer={actions.qaza} dayNumber={t.dayNumber} change={t.moodChangeIfMarked} onConfirm={actions.confirmQaza} onCancel={actions.cancelQaza} />
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 10, paddingRight: 12, paddingVertical: 8, borderRadius: radius.pill, minHeight: 36 },
});
