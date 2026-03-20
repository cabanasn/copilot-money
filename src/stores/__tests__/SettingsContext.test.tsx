import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { SettingsProvider, useSettings } from '../SettingsContext';

const DEFAULT_ORDER = [
  'accounts', 'transactions', 'dashboard',
  'investments', 'categories', 'recurrings',
];

function wrapper({ children }: { children: React.ReactNode }) {
  return <SettingsProvider>{children}</SettingsProvider>;
}

// Capture the original implementation before any test mutates it.
const _originalGetItemImpl = (AsyncStorage.getItem as jest.Mock).getMockImplementation();

beforeEach(() => {
  AsyncStorage.clear();
  // Reset getItem implementation in case a prior test used mockRejectedValue.
  (AsyncStorage.getItem as jest.Mock).mockImplementation(_originalGetItemImpl);
});
afterEach(() => jest.restoreAllMocks());

describe('useSettings — initial load', () => {
  it('becomes isLoaded=true after mount', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
  });

  it('uses default tabOrder on first launch', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.tabOrder).toEqual(DEFAULT_ORDER);
  });

  it('uses default themePreference (system) on first launch', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.themePreference).toBe('system');
  });

  it('loads persisted tabOrder from AsyncStorage', async () => {
    const customOrder = ['dashboard', 'accounts', 'transactions',
      'investments', 'categories', 'recurrings'];
    await AsyncStorage.setItem('@copilot/tabOrder', JSON.stringify(customOrder));
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.tabOrder).toEqual(customOrder);
  });

  it('loads persisted themePreference from AsyncStorage', async () => {
    await AsyncStorage.setItem('@copilot/themePreference', 'dark');
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.themePreference).toBe('dark');
  });

  it('filters stale IDs from persisted tabOrder', async () => {
    const withStale = ['stale-id', 'dashboard', 'accounts',
      'transactions', 'investments', 'categories', 'recurrings'];
    await AsyncStorage.setItem('@copilot/tabOrder', JSON.stringify(withStale));
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.tabOrder).not.toContain('stale-id');
    expect(result.current.tabOrder).toContain('dashboard');
  });

  it('falls back to defaults when AsyncStorage throws', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValue(new Error('fail'));
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.tabOrder).toEqual(DEFAULT_ORDER);
    expect(result.current.themePreference).toBe('system');
  });
});

describe('useSettings — setTabOrder', () => {
  it('updates tabOrder in state', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    const newOrder = [...DEFAULT_ORDER].reverse();
    act(() => result.current.setTabOrder(newOrder));
    expect(result.current.tabOrder).toEqual(newOrder);
  });

  it('persists tabOrder to AsyncStorage', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    const newOrder = [...DEFAULT_ORDER].reverse();
    act(() => result.current.setTabOrder(newOrder));
    await waitFor(async () => {
      const stored = await AsyncStorage.getItem('@copilot/tabOrder');
      expect(JSON.parse(stored!)).toEqual(newOrder);
    });
  });
});

describe('useSettings — setThemePreference', () => {
  it('updates themePreference in state', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    act(() => result.current.setThemePreference('dark'));
    expect(result.current.themePreference).toBe('dark');
  });

  it('persists themePreference to AsyncStorage', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    act(() => result.current.setThemePreference('light'));
    await waitFor(async () => {
      const stored = await AsyncStorage.getItem('@copilot/themePreference');
      expect(stored).toBe('light');
    });
  });
});

describe('useSettings — error guard', () => {
  it('throws when used outside SettingsProvider', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useSettings())).toThrow(
      'useSettings must be used within SettingsProvider'
    );
    consoleError.mockRestore();
  });
});
