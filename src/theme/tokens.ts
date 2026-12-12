/**
 * Design tokens from the Figma file "Sabeel Mobile App" (Developer handoff page).
 * Colours are Figma variables with Light and Dark modes; spacing and radii are dp.
 */
export const lightColors = {
  canvas: '#FFFAF2',
  surface: '#FFFFFF',
  surfaceMuted: '#F6F5FF',
  night: '#17154A',
  nightRaised: '#221F63',
  textPrimary: '#1C1A33',
  textMuted: '#5D5A78',
  textAccent: '#514BD9',
  textOnNight: '#FFFAF2',
  textOnNightMuted: '#A9A6FF',
  textOnGold: '#7A4E00',
  textSuccess: '#16734F',
  primary: '#514BD9',
  onPrimary: '#FFFFFF',
  gold: '#FFD15C',
  goldSoft: '#FFF1C7',
  lilac: '#ECEBFF',
  mint: '#DDF6EA',
  peach: '#FFE8E0',
  border: '#EEEAF6',
  borderStrong: '#DEDAEE',
  locked: '#9895B0',
  qaza: '#B23E17',
  danger: '#B42318',
  scrim: 'rgba(16,14,51,0.58)',
  shadow: '#17144A',
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  ...lightColors,
  canvas: '#100E33',
  surface: '#17154A',
  surfaceMuted: '#221F63',
  night: '#17154A',
  nightRaised: '#221F63',
  textPrimary: '#FFFAF2',
  textMuted: '#A9A6FF',
  textAccent: '#A9A6FF',
  primary: '#FFD15C',
  onPrimary: '#1C1A33',
  goldSoft: '#3A2F1A',
  lilac: '#2A2775',
  mint: '#163D33',
  peach: '#40242A',
  border: '#2A2770',
  borderStrong: '#3A3685',
};

/** Icon-tile colour per prayer (Figma: Fajr lilac, Zuhr butter, Asr mint, Maghrib peach, Isha indigo). */
export const prayerTile = (c: Colors) => ({
  fajr: c.lilac,
  zuhr: c.goldSoft,
  asr: c.mint,
  maghrib: c.peach,
  isha: c.lilac,
});

export const space = { side: 16, section: 20, gap: 10 };
export const radius = { row: 24, card: 28, hero: 32, tile: 16, pill: 999, sheet: 32 };
export const layout = {
  frameWidth: 360,
  rowHeight: 72,
  buttonHeight: 56,
  touch: 44,
  tabBarHeight: 56,
  tabBarInset: 12,
  /** Scroll content leaves room for the floating tab bar. */
  scrollBottom: 112,
};

export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  heading: 'BricolageGrotesque_700Bold',
  bold: 'PlusJakartaSans_700Bold',
  semibold: 'PlusJakartaSans_600SemiBold',
  medium: 'PlusJakartaSans_500Medium',
  regular: 'PlusJakartaSans_400Regular',
  serif: 'InstrumentSerif_400Regular_Italic',
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  urdu: 'NotoNastaliqUrdu_400Regular',
};

/** Figma text styles. */
export const type = {
  display: { fontFamily: fonts.display, fontSize: 38, lineHeight: 40, letterSpacing: -1 },
  count: { fontFamily: fonts.display, fontSize: 64, lineHeight: 64, letterSpacing: -1.5 },
  h1: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 32, letterSpacing: -0.6 },
  h2: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 26, letterSpacing: -0.3 },
  h3: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.8 },
  serif: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 28, letterSpacing: -0.2 },
  serifLarge: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 42, letterSpacing: -0.4 },
  arabic: { fontFamily: fonts.arabic, fontSize: 20, lineHeight: 36 },
  urdu: { fontFamily: fonts.urdu, fontSize: 15, lineHeight: 33 },
} as const;

export const shadow = {
  row: { shadowColor: '#17144A', shadowOpacity: 0.06, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  pill: { shadowColor: '#17144A', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  float: { shadowColor: '#17144A', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  gold: { shadowColor: '#FFD15C', shadowOpacity: 0.6, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
};
