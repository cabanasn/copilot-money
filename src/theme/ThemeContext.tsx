import { createContext } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, ColorScheme } from './colors';
import { useSettings } from '../stores/SettingsContext';

const ThemeContext = createContext<ColorScheme>(Colors.light);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { themePreference } = useSettings();
  const systemScheme = useColorScheme();

  const resolvedSystem: 'light' | 'dark' =
    systemScheme === 'dark' ? 'dark' : 'light';

  const scheme: 'light' | 'dark' =
    themePreference === 'system' ? resolvedSystem : themePreference;

  const colors = Colors[scheme];

  return (
    <ThemeContext.Provider value={colors}>{children}</ThemeContext.Provider>
  );
}

export { ThemeContext };
