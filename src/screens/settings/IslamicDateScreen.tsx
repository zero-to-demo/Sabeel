/** Settings › Islamic date (Figma 34:8986): shift the Hijri date −2…+2 days for local moon sighting. */
import { Pressable, View } from 'react-native';
import { BackHeader } from '../../components/BackHeader';
import { Screen } from '../../components/Screen';
import { Card, Txt } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import { radius, useTheme } from '../../theme';

const STEPS = [-2, -1, 0, 1, 2];

export function IslamicDateScreen() {
  const { colors } = useTheme();
  const s = useSettings();
  const h = s.previewHijri();
  return (
    <Screen withTabBar={false}>
      <BackHeader title="Islamic date" />
      <Card bg={colors.night} style={{ alignItems: 'center', gap: 4, borderRadius: 28, paddingVertical: 24 }}>
        <Txt v="overline" color={colors.gold}>
          TODAY IN SABEEL
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <Txt v="display" color={colors.textOnNight}>
            {h.day}
          </Txt>
          <Txt v="serifLarge" color={colors.gold}>
            {h.monthName}
          </Txt>
        </View>
        <Txt v="small" color={colors.textOnNightMuted}>
          {h.year} AH
        </Txt>
      </Card>
      <Txt v="body" color={colors.textMuted}>
        If the moon was sighted a day earlier or later where you live, shift the date here.
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
        {STEPS.map((n) => {
          const on = s.settings.hijriAdjustment === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={n === 0 ? 'No change' : `${n > 0 ? 'Plus' : 'Minus'} ${Math.abs(n)} day`}
              onPress={() => s.setHijriAdjustment(n)}
              style={{ flex: 1, height: 52, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primary : colors.surface, borderWidth: 1, borderColor: on ? colors.primary : colors.border }}
            >
              <Txt v="h3" color={on ? colors.onPrimary : colors.textPrimary}>
                {n === 0 ? 'Auto' : `${n > 0 ? '+' : '−'}${Math.abs(n)}`}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      <Txt v="small" color={colors.textMuted}>
        Your lamps stay on the same days. Only the date labels shift.
      </Txt>
    </Screen>
  );
}
