/**
 * Small building blocks from the Figma components page: Icon, Txt, Chip, Check,
 * Button, Switch, Radio, ListRow, IconTile, Card, SectionHead.
 */
import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { radius, shadow, type as T, useTheme } from '../theme';
import { ICONS, IconName } from './iconSet';

// ---- Icon ---------------------------------------------------------------

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color?: string }) {
  const { colors } = useTheme();
  const Art = ICONS[name];
  return <Art width={size} height={size} color={color ?? colors.textPrimary} />;
}

// ---- Text ---------------------------------------------------------------

type Variant = keyof typeof T;
interface TxtProps extends TextProps {
  v?: Variant;
  color?: string;
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
}

/** Text in one of the Figma text styles, primary colour unless told otherwise. */
export function Txt({ v = 'body', color, style, ...rest }: TxtProps) {
  const { colors } = useTheme();
  return <Text {...rest} style={[T[v], { color: color ?? colors.textPrimary }, style]} />;
}

/** "Day 14 *of 30*": a bold word followed by an Instrument Serif italic one. */
export function MixedTitle({
  bold,
  serif,
  boldColor,
  serifColor,
  size = 'h1',
  serifFirst,
}: {
  bold: string;
  serif: string;
  boldColor?: string;
  serifColor?: string;
  size?: 'h1' | 'h2' | 'display';
  serifFirst?: boolean;
}) {
  const { colors } = useTheme();
  const s = size === 'display' ? 'serifLarge' : size === 'h2' ? 'serif' : 'serif';
  const a = <Txt key="b" v={size} color={boldColor}>{bold}</Txt>;
  const b = (
    <Txt key="s" v={s} color={serifColor ?? colors.textMuted}>
      {serif}
    </Txt>
  );
  return <View style={styles.mixed}>{serifFirst ? [b, a] : [a, b]}</View>;
}

// ---- Chip ---------------------------------------------------------------

export type ChipTone = 'now' | 'lit' | 'qaza' | 'muted' | 'gold' | 'night';

export function Chip({ label, tone = 'muted', icon }: { label: string; tone?: ChipTone; icon?: IconName }) {
  const { colors } = useTheme();
  const tones: Record<ChipTone, [string, string]> = {
    now: [colors.lilac, colors.textAccent],
    lit: [colors.mint, colors.textSuccess],
    qaza: [colors.peach, colors.qaza],
    muted: [colors.surfaceMuted, colors.textMuted],
    gold: [colors.gold, colors.textOnGold],
    night: [colors.nightRaised, colors.textOnNightMuted],
  };
  const [bg, fg] = tones[tone];
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      {icon && <Icon name={icon} size={14} color={fg} />}
      <Txt v="caption" color={fg}>
        {label}
      </Txt>
    </View>
  );
}

// ---- Check --------------------------------------------------------------

export type CheckState = 'unchecked' | 'checked' | 'qaza' | 'locked' | 'missed';

export function Check({ state }: { state: CheckState }) {
  const { colors } = useTheme();
  switch (state) {
    case 'checked':
      return (
        <View style={[styles.check, { backgroundColor: colors.gold }, shadow.gold]}>
          <Icon name="check" size={20} color={colors.textOnGold} />
        </View>
      );
    case 'qaza':
      return (
        <View style={[styles.check, { backgroundColor: colors.peach }]}>
          <Icon name="check" size={20} color={colors.qaza} />
        </View>
      );
    case 'locked':
      return (
        <View style={[styles.check, { backgroundColor: colors.surfaceMuted }]}>
          <Icon name="lock" size={16} color={colors.locked} />
        </View>
      );
    case 'missed':
      return <View style={[styles.check, styles.checkBorder, { borderColor: colors.qaza, borderStyle: 'dashed', backgroundColor: colors.surface }]} />;
    default:
      return <View style={[styles.check, styles.checkBorder, { borderColor: colors.borderStrong, backgroundColor: colors.surface }]} />;
  }
}

// ---- Button -------------------------------------------------------------

export type ButtonVariant = 'primary' | 'glow' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  icon?: IconName;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Dark backgrounds: the ghost and secondary buttons switch to light text. */
  onNight?: boolean;
}

export function Button({ label, variant = 'primary', icon, busy, style, onNight, disabled, ...rest }: ButtonProps) {
  const { colors } = useTheme();
  const look: Record<ButtonVariant, { bg?: string; fg: string; border?: string; extra?: ViewStyle }> = {
    primary: { bg: colors.primary, fg: colors.onPrimary },
    glow: {
      bg: colors.gold,
      fg: colors.textOnGold,
      extra: { shadowColor: colors.gold, shadowOpacity: 0.45, shadowRadius: 9, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
    },
    secondary: onNight
      ? { bg: colors.nightRaised, fg: colors.textOnNight }
      : { bg: colors.surface, fg: colors.textPrimary, border: colors.borderStrong },
    ghost: { fg: onNight ? colors.textOnNightMuted : colors.textAccent },
    danger: { bg: colors.danger, fg: '#FFFFFF' },
  };
  const l = look[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: l.bg ?? 'transparent', opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        l.border && { borderWidth: 1.5, borderColor: l.border },
        l.extra,
        style,
      ]}
      {...rest}
    >
      {busy ? (
        <ActivityIndicator color={l.fg} />
      ) : (
        <>
          {icon && <Icon name={icon} size={20} color={l.fg} />}
          <Txt v="button" color={l.fg}>
            {label}
          </Txt>
        </>
      )}
    </Pressable>
  );
}

// ---- Switch & Radio -----------------------------------------------------

export function Switch({ value, onValueChange, label }: { value: boolean; onValueChange: (v: boolean) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={[styles.switch, { backgroundColor: value ? colors.primary : colors.borderStrong }]}
    >
      <View style={[styles.knob, { backgroundColor: value && colors.primary === colors.gold ? colors.night : '#FFFFFF', transform: [{ translateX: value ? 20 : 0 }] }]} />
    </Pressable>
  );
}

export function Radio({ selected }: { selected: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.borderStrong }]}>
      {selected && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
    </View>
  );
}

// ---- Rows, tiles, cards -------------------------------------------------

export function IconTile({ name, bg, color, size = 48, iconSize = 24, round = 16 }: { name: IconName; bg: string; color?: string; size?: number; iconSize?: number; round?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: round, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={iconSize} color={color} />
    </View>
  );
}

interface ListRowProps {
  icon?: IconName;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  chevron?: boolean;
  accessibilityLabel?: string;
}

/** Settings-style row: icon tile, title/subtitle, value or control, chevron. */
export function ListRow({ icon, iconBg, iconColor, title, subtitle, value, right, onPress, danger, chevron = !!onPress && !right, accessibilityLabel }: ListRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {icon && <IconTile name={icon} bg={iconBg ?? colors.surfaceMuted} color={iconColor ?? (danger ? colors.danger : colors.textAccent)} size={40} iconSize={20} round={12} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt v="h3" color={danger ? colors.danger : undefined}>
          {title}
        </Txt>
        {!!subtitle && (
          <Txt v="small" color={colors.textMuted}>
            {subtitle}
          </Txt>
        )}
      </View>
      {!!value && (
        <Txt v="small" color={colors.textMuted} numberOfLines={1} style={{ maxWidth: 140 }}>
          {value}
        </Txt>
      )}
      {right}
      {chevron && <Icon name="chevronRight" size={20} color={colors.textMuted} />}
    </>
  );
  if (!onPress) return <View style={styles.listRow}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      style={({ pressed }) => [styles.listRow, pressed && { backgroundColor: colors.surfaceMuted }]}
    >
      {body}
    </Pressable>
  );
}

export function Card({ children, style, bg }: { children: ReactNode; style?: StyleProp<ViewStyle>; bg?: string }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: bg ?? colors.surface }, shadow.row, style]}>{children}</View>;
}

/** Group of ListRows on one white card with hairline dividers. */
export function RowGroup({ title, children }: { title?: string; children: ReactNode }) {
  const { colors } = useTheme();
  const kids = (Array.isArray(children) ? children : [children]).flat().filter(Boolean);
  return (
    <View style={{ gap: 8 }}>
      {title && (
        <Txt v="overline" color={colors.textAccent} style={{ paddingHorizontal: 4 }}>
          {title}
        </Txt>
      )}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {kids.map((k, i) => (
          <View key={i}>
            {i > 0 && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 68 }} />}
            {k}
          </View>
        ))}
      </Card>
    </View>
  );
}

export function SectionHead({ title, serif, right }: { title: string; serif?: string; right?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHead}>
      <View style={[styles.mixed, { flex: 1 }]}>
        <Txt v="h2">{title}</Txt>
        {serif && (
          <Txt v="serif" color={colors.textAccent}>
            {serif}
          </Txt>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  mixed: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  check: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  checkBorder: { borderWidth: 2 },
  button: { height: 56, borderRadius: radius.pill, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  switch: { width: 52, height: 32, borderRadius: 16, padding: 4, justifyContent: 'center' },
  knob: { width: 24, height: 24, borderRadius: 12 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: 6 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 12, minHeight: 64 },
  card: { borderRadius: radius.row, padding: 16 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
