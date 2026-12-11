/**
 * Floating tab bar (Figma 25:226): a 56 dp pill of tabs plus the round Ask button,
 * 12 dp from the screen edges and bottom. The active tab shows icon + label on lilac;
 * the others are icon-only with an accessibility label. Ask is its own button, not a tab.
 * (The design also has a Qibla tab; it is added here when that screen exists.)
 */
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { layout, shadow, useTheme } from '../theme';
import type { IconName } from './iconSet';
import { Icon, Txt } from './ui';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Today', icon: 'today' },
  street: { label: 'Street', icon: 'lantern' },
  settings: { label: 'Settings', icon: 'settings' },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const ask = state.routes.find((r) => r.name === 'ask');
  const onAsk = state.routes[state.index]?.name === 'ask';

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: layout.tabBarInset + insets.bottom }]}>
      <View style={styles.row}>
        <View accessibilityRole="tablist" style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }, shadow.row]}>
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
                style={[styles.tab, focused && { backgroundColor: colors.lilac, paddingHorizontal: 14 }]}
              >
                <Icon name={tab.icon} size={22} color={focused ? colors.textAccent : colors.textMuted} />
                {focused && (
                  <Txt v="button" color={colors.textAccent}>
                    {tab.label}
                  </Txt>
                )}
              </Pressable>
            );
          })}
        </View>
        {ask && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask"
            accessibilityHint="Ask a question about Islam"
            accessibilityState={{ selected: onAsk }}
            onPress={() => {
              if (!onAsk) navigateToTab(ask.key);
            }}
            style={({ pressed }) => [styles.ask, { backgroundColor: colors.primary, transform: [{ scale: pressed ? 0.95 : 1 }] }]}
          >
            <Icon name="sparkle" size={26} color={colors.onPrimary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: layout.tabBarInset },
  row: { width: '100%', maxWidth: 420, flexDirection: 'row', alignItems: 'center', gap: 12 },
  pill: { flex: 1, height: layout.tabBarHeight, borderRadius: 28, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 6 },
  tab: { minWidth: 44, height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  ask: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#524AD9',
    shadowOpacity: 0.32,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
