/** Night card with Noor and the day's light: "Noor is happy · 3 of 5 prayers lit" (Figma 26:287). */
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import HeroBlob from '../assets/art/heroBlob.svg';
import type { LampLook } from '../types/prayer';
import { radius, useTheme } from '../theme';
import { Lamp } from './lamp/Lamp';
import { Txt } from './ui';

interface Props {
  look: LampLook;
  count: number;
  /** "Noor is" today, "Noor was" for a past day. */
  verb?: 'is' | 'was';
  line?: string;
  footer?: ReactNode;
}

export function LampHero({ look, count, verb = 'is', line, footer }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.hero, { backgroundColor: colors.night }]}>
      <HeroBlob width={300} height={300} style={styles.blob} />
      <Lamp
        brightness={look.brightness}
        gold={look.goldStar}
        showFace={look.showFace}
        size={128}
        accessibilityLabel={`Noor ${verb} ${look.mood}, ${look.brightness}% bright${look.goldStar ? ', dhikr complete' : ''}`}
      />
      <View style={styles.text}>
        <View style={styles.mood}>
          <Txt v="serif" color={colors.textOnNightMuted}>
            Noor {verb}
          </Txt>
          <Txt v="h1" color={colors.gold}>
            {look.mood}
          </Txt>
        </View>
        <Txt v="h3" color={colors.textOnNight}>
          {count} of 5 prayers lit
        </Txt>
        <View style={styles.meter} accessible={false}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.segment, { backgroundColor: i < count ? colors.gold : colors.nightRaised }]} />
          ))}
        </View>
        {!!line && (
          <Txt v="small" color={colors.textOnNightMuted}>
            {line}
          </Txt>
        )}
        {footer}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero, flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 6, paddingRight: 20, paddingVertical: 10, overflow: 'hidden' },
  blob: { position: 'absolute', left: 160, top: -130 },
  text: { flex: 1, gap: 6 },
  mood: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  meter: { flexDirection: 'row', gap: 5 },
  segment: { width: 22, height: 8, borderRadius: 4 },
});
