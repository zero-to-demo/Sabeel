/**
 * One day opened from the street (Figma 32:5750, qaza sheet 32:5903).
 * Missed prayers can still be saved as qaza: same 20% light, nothing ever resets.
 */
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { LampHero } from '../components/LampHero';
import { PrayerRow } from '../components/PrayerRow';
import { QazaSheet } from '../components/QazaSheet';
import { Screen } from '../components/Screen';
import { Toast } from '../components/Toast';
import { SectionHead, Txt } from '../components/ui';
import { useDailyContent } from '../hooks/useDailyContent';
import { usePrayerActions } from '../hooks/usePrayerActions';
import { usePrayerTracking } from '../hooks/usePrayerTracking';
import { isValidDateKey } from '../services/dateUtils';
import { useSabeel } from '../hooks/SabeelProvider';
import { useTheme } from '../theme';
import { formatShortDate } from '../utils/format';

export function DayDetailScreen() {
  const { dayKey } = useLocalSearchParams<{ dayKey: string }>();
  const app = useSabeel();
  const key = dayKey && isValidDateKey(dayKey) ? dayKey : app.today;
  return <DayDetail dayKey={key} />;
}

function DayDetail({ dayKey }: { dayKey: string }) {
  const { colors } = useTheme();
  const content = useDailyContent(dayKey);
  const t = usePrayerTracking(dayKey, content.dhikr.target);
  const actions = usePrayerActions(t);
  const p = t.progress;
  const count = p?.completedCount ?? 0;
  const qaza = p?.qazaCount ?? 0;
  const line = `${count} of 5 lit${qaza ? ` · ${qaza} as qaza` : ''}`;

  return (
    <>
      <Screen withTabBar={false}>
        <BackHeader overline={formatShortDate(dayKey)} title={`Day ${t.dayNumber}`} serif={t.isToday ? 'today' : `of ${t.monthName}`} />
        <LampHero
          look={t.look}
          count={count}
          verb={t.isToday ? 'is' : 'was'}
          line={`Dhikr ${p?.dhikrCount ?? 0}/${content.dhikr.target}`}
        />
        <View style={{ gap: 10 }}>
          <SectionHead title="Prayers" right={<Txt v="caption" color={colors.textMuted}>{line}</Txt>} />
          {t.slots.map((slot) => (
            <PrayerRow key={slot.prayer} slot={slot} past={!t.isToday} demo={t.isDemo && t.isToday} onPress={actions.onRowPress} />
          ))}
        </View>
        <Txt v="small" color={colors.textMuted} style={{ textAlign: 'center', paddingHorizontal: 12 }}>
          A missed prayer can still be saved as qaza. Same 20% light. Nothing ever resets.
        </Txt>
      </Screen>
      <Toast toast={actions.toast} onDone={actions.clearToast} bottom={24} />
      <QazaSheet prayer={actions.qaza} dayNumber={t.dayNumber} change={t.moodChangeIfMarked} onConfirm={actions.confirmQaza} onCancel={actions.cancelQaza} />
    </>
  );
}
