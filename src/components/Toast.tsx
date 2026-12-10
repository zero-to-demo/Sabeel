/** Night pill at the bottom with an optional Undo (Figma "Toast", 25:227). */
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { layout, radius, shadow, useTheme } from '../theme';
import { Icon, Txt } from './ui';

export interface ToastData {
  id: number;
  message: string;
  onUndo?: () => void;
}

export function Toast({ toast, onDone, bottom = layout.tabBarHeight + layout.tabBarInset * 2 }: { toast: ToastData | null; onDone: () => void; bottom?: number }) {
  const { colors } = useTheme();
  const [y] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!toast) return;
    y.setValue(0);
    Animated.spring(y, { toValue: 1, useNativeDriver: true, friction: 7 }).start();
    const t = setTimeout(onDone, 4000);
    return () => clearTimeout(t);
  }, [toast, y, onDone]);

  if (!toast) return null;
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        { backgroundColor: colors.night, bottom, opacity: y, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
        shadow.float,
      ]}
    >
      <Txt v="body" color={colors.textOnNight} style={{ flex: 1 }}>
        {toast.message}
      </Txt>
      {toast.onUndo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Undo"
          onPress={() => {
            toast.onUndo?.();
            onDone();
          }}
          style={[styles.undo, { backgroundColor: colors.nightRaised }]}
        >
          <Icon name="undo" size={16} color={colors.gold} />
          <Txt v="button" color={colors.gold}>
            Undo
          </Txt>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 8, paddingVertical: 8, borderRadius: radius.pill, minHeight: 56 },
  undo: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, minHeight: 40 },
});
