/** Back button + title for pushed screens. */
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, shadow, useTheme } from '../theme';
import { Icon, Txt } from './ui';

export function BackHeader({ overline, title, serif, onNight }: { overline?: string; title: string; serif?: string; onNight?: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ gap: 14 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={[styles.back, { backgroundColor: onNight ? colors.nightRaised : colors.surface }, !onNight && shadow.pill]}
      >
        <Icon name="chevronLeft" size={22} color={onNight ? colors.textOnNight : colors.textPrimary} />
      </Pressable>
      <View style={{ gap: 2 }}>
        {overline && (
          <Txt v="overline" color={onNight ? colors.gold : colors.textAccent}>
            {overline}
          </Txt>
        )}
        <View style={styles.title}>
          <Txt v="h1" color={onNight ? colors.textOnNight : undefined}>
            {title}
          </Txt>
          {serif && (
            <Txt v="serif" color={onNight ? colors.textOnNightMuted : colors.textMuted}>
              {serif}
            </Txt>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
});
