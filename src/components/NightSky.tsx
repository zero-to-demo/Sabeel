/** Night background: soft indigo blobs and a few gold stars (Onboarding, Street). */
import { StyleSheet, View } from 'react-native';
import HeroBlob from '../assets/art/heroBlob.svg';
import { useTheme } from '../theme';

const STARS: [number, number, number][] = [
  [30, 70, 2.5],
  [318, 52, 3],
  [290, 210, 2],
  [48, 260, 2],
  [176, 34, 2],
  [330, 330, 2],
];

export function NightSky() {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <HeroBlob width={380} height={380} style={{ position: 'absolute', left: -140, top: -120 }} />
      <HeroBlob width={300} height={300} style={{ position: 'absolute', right: -100, top: 340 }} />
      {STARS.map(([x, y, s], i) => (
        <View key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, backgroundColor: colors.gold, opacity: 0.7 }} />
      ))}
    </View>
  );
}
