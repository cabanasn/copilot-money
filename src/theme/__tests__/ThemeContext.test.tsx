import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  default: () => 'dark', // simulate device in dark mode
}));

import { SettingsProvider } from '../../stores/SettingsContext';
import { ThemeProvider } from '../ThemeContext';
import { useTheme } from '../../hooks/useTheme';
import { Colors } from '../colors';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SettingsProvider>
  );
}

beforeEach(() => AsyncStorage.clear());

describe('ThemeContext respects themePreference', () => {
  it('returns light colors when preference is light (overrides dark system)', async () => {
    await AsyncStorage.setItem('@copilot/themePreference', 'light');
    const { result } = renderHook(() => useTheme(), { wrapper });
    await waitFor(() =>
      expect(result.current.headerBg).toBe(Colors.light.headerBg)
    );
  });

  it('returns dark colors when preference is dark', async () => {
    await AsyncStorage.setItem('@copilot/themePreference', 'dark');
    const { result } = renderHook(() => useTheme(), { wrapper });
    await waitFor(() =>
      expect(result.current.headerBg).toBe(Colors.dark.headerBg)
    );
  });

  it('follows system scheme when preference is system', async () => {
    // device mocked as dark, preference is system (default)
    const { result } = renderHook(() => useTheme(), { wrapper });
    await waitFor(() =>
      expect(result.current.headerBg).toBe(Colors.dark.headerBg)
    );
  });
});
