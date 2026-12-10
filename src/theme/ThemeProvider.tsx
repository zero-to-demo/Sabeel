import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSabeel } from '../hooks/SabeelProvider';
import { Colors, darkColors, lightColors } from './tokens';

interface Theme {
  colors: Colors;
  dark: boolean;
}

const ThemeContext = createContext<Theme>({ colors: lightColors, dark: false });

/** Picks light or dark from Settings › Appearance ('system' follows the phone). */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useSabeel();
  const system = useColorScheme();
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && system === 'dark');
  const value = useMemo(() => ({ colors: dark ? darkColors : lightColors, dark }), [dark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
