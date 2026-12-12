/**
 * Shared pieces of the Quran and Hadith screens (Figma section 11–13): header with back and
 * search, the eight-point number badge, segmented control, filter chips and search field.
 */
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Khatam from '../assets/art/library/khatam.svg';
import KhatamDark from '../assets/art/library/khatamDark.svg';
import KhatamFilled from '../assets/art/library/khatamFilled.svg';
import KhatamMint from '../assets/art/library/khatamMint.svg';
import KhatamMintDark from '../assets/art/library/khatamMintDark.svg';
import KhatamPeach from '../assets/art/library/khatamPeach.svg';
import KhatamPeachDark from '../assets/art/library/khatamPeachDark.svg';
import { fonts, radius, shadow, type as T, useTheme } from '../theme';
import { Icon, Txt } from './ui';

const halo = require('../assets/art/library/halo.png');

export function RoundButton({ icon, label, onPress, active, children }: { icon?: Parameters<typeof Icon>[0]['name']; label: string; onPress: () => void; active?: boolean; children?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={active === undefined ? undefined : { selected: active }}
      onPress={onPress}
      hitSlop={4}
      style={[styles.round, { backgroundColor: active ? colors.lilac : colors.surface, borderColor: colors.border }, shadow.row]}
    >
      {children ?? (icon && <Icon name={icon} size={20} color={active ? colors.textAccent : colors.textPrimary} />)}
    </Pressable>
  );
}

/** Back button, title with an Arabic or serif word, subtitle and an optional right button. */
export function LibraryHeader({ title, arabic, subtitle, right }: { title: string; arabic?: string; subtitle?: string; right?: ReactNode }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={styles.header}>
      <RoundButton icon="chevronLeft" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.titleRow}>
          <Txt v="h1" numberOfLines={1} style={{ flexShrink: 1 }}>
            {title}
          </Txt>
          {arabic ? <Txt style={[styles.arabicTitle, { color: colors.textAccent }]}>{arabic}</Txt> : null}
        </View>
        {subtitle ? (
          <Txt v="caption" color={colors.textMuted} numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const TINTS = [Khatam, KhatamPeach, KhatamMint];
const TINTS_DARK = [KhatamDark, KhatamPeachDark, KhatamMintDark];

/** Numbered eight-point star (surah, para and book lists). `tint` cycles lilac, peach, mint. */
export function NumberBadge({ n, tint = 0, filled }: { n: number; tint?: number; filled?: boolean }) {
  const { colors, dark } = useTheme();
  const Shape = (dark ? TINTS_DARK : TINTS)[tint % 3];
  return (
    <View style={styles.badge}>
      {!dark && <Image source={halo} style={styles.halo} resizeMode="contain" />}
      <View style={styles.badgeShape}>
        {filled ? <KhatamFilled width={38.5} height={38.5} /> : <Shape width={38.5} height={38.5} />}
      </View>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Txt style={[styles.badgeNum, { color: filled ? colors.onPrimary : colors.textAccent }]}>{n}</Txt>
      </View>
    </View>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.segment, { backgroundColor: colors.lilac }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.segBtn, on && { backgroundColor: colors.surface }]}
          >
            <Txt v="caption" style={{ fontSize: 13 }} color={on ? colors.textAccent : colors.textMuted}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FilterChips<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.chip, on ? { backgroundColor: colors.primary } : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
          >
            <Txt v="caption" style={{ fontSize: 13 }} color={on ? colors.onPrimary : colors.textPrimary}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Icon name="search" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        style={[T.small, { flex: 1, color: colors.textPrimary, paddingVertical: 12 }]}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChange('')} hitSlop={8}>
          <Icon name="x" size={16} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Small rounded label, e.g. "2:255" or "Bukhari 8". */
export function Tag({ label, tone = 'muted' }: { label: string; tone?: 'muted' | 'gold' | 'mint' }) {
  const { colors, dark } = useTheme();
  const bg = tone === 'gold' ? colors.goldSoft : tone === 'mint' ? colors.mint : colors.surfaceMuted;
  const fg = tone === 'gold' ? colors.textOnGold : tone === 'mint' && !dark ? colors.textSuccess : colors.textPrimary;
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Txt style={{ fontFamily: tone === 'muted' ? fonts.heading : fonts.semibold, fontSize: tone === 'muted' ? 12 : 11, color: fg }}>{label}</Txt>
    </View>
  );
}

/** Centered loading / error message for the online lists. */
export function LoadState({ error, onRetry, what }: { error: boolean; onRetry: () => void; what: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.state, { backgroundColor: colors.surfaceMuted }]}>
      <Icon name={error ? 'globe' : 'refresh'} size={20} color={colors.textAccent} />
      <Txt v="small" color={colors.textMuted} style={{ flex: 1 }}>
        {error ? `Could not load ${what}. Check your internet, then try again. Once loaded, it reads offline.` : `Loading ${what}…`}
      </Txt>
      {error && (
        <Pressable accessibilityRole="button" onPress={onRetry} style={[styles.retry, { backgroundColor: colors.primary }]}>
          <Txt v="caption" color={colors.onPrimary}>
            Try again
          </Txt>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  round: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arabicTitle: { fontFamily: fonts.arabicBold, fontSize: 26, lineHeight: 40, writingDirection: 'rtl' },
  badge: { width: 48, height: 48 },
  halo: { position: 'absolute', left: 0, top: 0, width: 48, height: 48 },
  badgeShape: { position: 'absolute', left: 4.75, top: 4.75 },
  center: { alignItems: 'center', justifyContent: 'center' },
  badgeNum: { fontFamily: fonts.heading, fontSize: 15 },
  segment: { flexDirection: 'row', borderRadius: 21, padding: 4, height: 42 },
  segBtn: { flex: 1, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 32, borderRadius: 16, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 16, height: 46 },
  tag: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  state: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14 },
  retry: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
});
