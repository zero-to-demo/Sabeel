/** Settings › Appearance (Figma 34:9017): Light / Dark / Auto, and Noor's face. */
import { Pressable, View } from 'react-native';
import { BackHeader } from '../../components/BackHeader';
import { LampArt } from '../../components/lamp/Lamp';
import { Screen } from '../../components/Screen';
import { ListRow, RowGroup, Switch, Txt } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import type { UserSettings } from '../../types/prayer';
import { darkColors, lightColors, radius, useTheme } from '../../theme';

const THEMES: { id: UserSettings['theme']; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'Auto' },
];

export function AppearanceScreen() {
  const { colors } = useTheme();
  const s = useSettings();
  return (
    <Screen withTabBar={false}>
      <BackHeader title="Appearance" />
      <View style={{ flexDirection: 'row', gap: 10 }} accessibilityRole="radiogroup">
        {THEMES.map((t) => {
          const on = s.settings.theme === t.id;
          const swatch = t.id === 'dark' ? darkColors.canvas : t.id === 'light' ? lightColors.canvas : undefined;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="radio"
              accessibilityLabel={t.label}
              accessibilityState={{ selected: on }}
              onPress={() => s.update({ theme: t.id })}
              style={{ flex: 1, borderRadius: 20, padding: 10, gap: 8, alignItems: 'center', backgroundColor: colors.surface, borderWidth: 2, borderColor: on ? colors.primary : colors.border }}
            >
              <View style={{ width: '100%', height: 70, borderRadius: radius.tile, overflow: 'hidden', flexDirection: 'row' }}>
                <View style={{ flex: 1, backgroundColor: swatch ?? lightColors.canvas }} />
                {!swatch && <View style={{ flex: 1, backgroundColor: darkColors.canvas }} />}
              </View>
              <Txt v="button">{t.label}</Txt>
            </Pressable>
          );
        })}
      </View>
      <RowGroup title="NOOR">
        <ListRow
          title="Show Noor’s face"
          subtitle={s.settings.showLampFaces ? 'With face' : 'Classic lamp'}
          right={<Switch label="Show Noor's face" value={s.settings.showLampFaces} onValueChange={s.setShowLampFaces} />}
        />
      </RowGroup>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24, backgroundColor: colors.night, borderRadius: 28, paddingVertical: 16 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <LampArt brightness={80} size={80} showFace />
          <Txt v="caption" color={colors.textOnNightMuted}>
            With face
          </Txt>
        </View>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <LampArt brightness={80} size={80} showFace={false} />
          <Txt v="caption" color={colors.textOnNightMuted}>
            Classic
          </Txt>
        </View>
      </View>
    </Screen>
  );
}
