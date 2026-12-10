/**
 * Dhikr counter (Figma 27:339, complete 27:426). The whole circle is the tap target,
 * with a light haptic per tap; it turns gold at the target and Noor gets her gold star.
 */
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { Screen } from '../components/Screen';
import { Button, Chip, Txt } from '../components/ui';
import { useDailyDhikr } from '../hooks/useDailyContent';
import { useSabeel } from '../hooks/SabeelProvider';
import { shadow, useTheme } from '../theme';

export function DhikrScreen() {
  const { colors } = useTheme();
  const { settings } = useSabeel();
  const d = useDailyDhikr();
  const done = d.complete;
  const ur = settings.language === 'ur';

  const tap = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      if (d.count + 1 === d.target) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    d.increment();
  };

  return (
    <Screen withTabBar={false} contentStyle={{ alignItems: 'stretch' }}>
      <BackHeader overline="DHIKR OF THE DAY" title={done ? 'Gold light' : 'Count'} serif={done ? 'for Noor' : 'with me'} />
      <View style={{ gap: 6 }}>
        <Txt v="arabic" style={{ textAlign: 'center', writingDirection: 'rtl' }}>
          {d.dhikr.arabic}
        </Txt>
        <Txt v="h3" style={{ textAlign: 'center' }}>
          {d.dhikr.transliteration}
        </Txt>
        <Txt v={ur ? 'urdu' : 'small'} color={colors.textMuted} style={{ textAlign: 'center', writingDirection: ur ? 'rtl' : 'ltr' }}>
          {ur ? d.dhikr.urdu : d.dhikr.english}
        </Txt>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Count. ${d.count} of ${d.target}`}
        accessibilityHint="Tap once for each time you say it"
        onPress={tap}
        style={({ pressed }) => [
          styles.circle,
          { backgroundColor: done ? colors.gold : colors.surface, borderColor: done ? colors.gold : colors.lilac, transform: [{ scale: pressed ? 0.97 : 1 }] },
          done ? shadow.gold : shadow.float,
        ]}
      >
        <Txt v="count" color={done ? colors.textOnGold : colors.textPrimary}>
          {d.count}
        </Txt>
        <Txt v="caption" color={done ? colors.textOnGold : colors.textMuted}>
          of {d.target} · tap to count
        </Txt>
      </Pressable>
      {done && (
        <View style={{ alignItems: 'center' }}>
          <Chip label="Noor got her gold star ✦" tone="gold" />
        </View>
      )}
      <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
        {d.dhikr.source}
        {d.dhikr.targetNote ? `\n${d.dhikr.targetNote}` : ''}
      </Txt>
      {d.count > 0 && <Button label="Start again" variant="ghost" icon="refresh" onPress={d.reset} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  circle: { width: 240, height: 240, borderRadius: 120, borderWidth: 10, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', gap: 4, marginVertical: 12 },
});
