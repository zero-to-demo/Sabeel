/** Scrolling screen body: canvas background, 16 dp sides, 20 dp gaps, room for the tab bar. */
import { ReactNode } from 'react';
import { ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { layout, space, useTheme } from '../theme';

export function Screen({ children, bg, withTabBar = true, footer, contentStyle }: { children: ReactNode; bg?: string; withTabBar?: boolean; footer?: ReactNode; contentStyle?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: bg ?? colors.canvas }}>
      <ScrollView
        style={{ width: '100%' }}
        contentContainerStyle={[
          {
            paddingTop: insets.top + 24,
            paddingHorizontal: space.side,
            paddingBottom: (withTabBar ? layout.scrollBottom : 32) + insets.bottom,
            gap: space.section,
            width: '100%',
            maxWidth: 560,
            alignSelf: 'center',
          },
          contentStyle,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}
