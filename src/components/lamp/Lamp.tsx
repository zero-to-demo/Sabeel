/**
 * Noor, the day lamp. Brightness = prayers × 20%. Dhikr complete adds the gold star.
 *
 *   <Lamp brightness={look.brightness} gold={look.goldStar} showFace={look.showFace} size={128} />
 *
 * When brightness or gold changes, the new look crossfades in over 450 ms with a small
 * spring pop (Figma handoff). Reduce-motion skips both.
 */
import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LAMP_ANIMATION_MS } from '../../services/lampService';
import type { LampBrightness } from '../../types/prayer';
import { LAMP_H, LAMP_W, lampLayers } from './layers';

interface LampArtProps {
  brightness: LampBrightness;
  gold?: boolean;
  showFace?: boolean;
  /** Width in dp; height is 1.25 × width. */
  size: number;
}

/** One still frame of the lamp. */
export const LampArt = memo(function LampArt({ brightness, gold = false, showFace = true, size }: LampArtProps) {
  const k = size / LAMP_W;
  return (
    <View style={{ width: size, height: LAMP_H * k }} pointerEvents="none">
      {lampLayers(brightness, gold, showFace).map(({ name, Art, box: [l, t, w, h] }) => (
        <Art
          key={name}
          width={w * k}
          height={h * k}
          style={{ position: 'absolute', left: l * k, top: t * k }}
        />
      ))}
    </View>
  );
});

interface LampProps extends LampArtProps {
  style?: StyleProp<ViewStyle>;
  /** Skip the change animation (street thumbnails). */
  still?: boolean;
  accessibilityLabel?: string;
}

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

export function Lamp({ brightness, gold = false, showFace = true, size, style, still, accessibilityLabel }: LampProps) {
  const reduce = useReduceMotion();
  const key = `${brightness}-${gold}-${showFace}`;
  const [prev, setPrev] = useState<{ key: string; brightness: LampBrightness; gold: boolean } | null>(null);
  const shown = useRef({ key, brightness, gold });
  const [fade] = useState(() => new Animated.Value(1));
  const [pop] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (shown.current.key === key) return;
    const before = shown.current;
    shown.current = { key, brightness, gold };
    if (still || reduce) return;
    setPrev(before);
    fade.setValue(0);
    pop.setValue(brightness > before.brightness || (gold && !before.gold) ? 0.92 : 1.04);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: LAMP_ANIMATION_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
    ]).start(({ finished }) => finished && setPrev(null));
  }, [key, brightness, gold, still, reduce, fade, pop]);

  return (
    <Animated.View
      style={[{ width: size, height: size * 1.25, transform: [{ scale: pop }] }, style]}
      accessible={!!accessibilityLabel}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      {prev && (
        <View style={StyleSheet.absoluteFill}>
          <LampArt brightness={prev.brightness} gold={prev.gold} showFace={showFace} size={size} />
        </View>
      )}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: prev ? fade : 1 }]}>
        <LampArt brightness={brightness} gold={gold} showFace={showFace} size={size} />
      </Animated.View>
    </Animated.View>
  );
}
