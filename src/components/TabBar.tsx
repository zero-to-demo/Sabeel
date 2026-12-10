/**
 * Floating tab bar (Figma 25:226): 68 dp pill, 12 dp from the screen edges and bottom.
 * The active tab shows icon + label; the others are icon-only with an accessibility label.
 */
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { layout, radius, shadow, useTheme } from '../theme';
import type { IconName } from './iconSet';
import { Icon, Txt } from './ui';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Today', icon: 'today' },
  street: { label: 'Street', icon: 'lantern' },
  ask: { label: 'Ask', icon: 'ask' },
  settings: { label: 'Settings', icon: 'settings' },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: layout.tabBarInset + insets.bottom }]}>
      <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.border }, shadow.float]}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              style={[styles.tab, focused && { backgroundColor: colors.primary, paddingHorizontal: 16 }]}
            >
              <Icon name={tab.icon} size={22} color={focused ? colors.onPrimary : colors.textMuted} />
              {focused && (
                <Txt v="button" color={colors.onPrimary}>
                  {tab.label}
                </Txt>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: layout.tabBarInset },
  bar: { width: '100%', maxWidth: 420, height: layout.tabBarHeight, borderRadius: 34, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  tab: { minWidth: 52, minHeight: 52, borderRadius: radius.pill, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
