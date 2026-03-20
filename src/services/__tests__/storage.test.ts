import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import {
  getTabOrder,
  setTabOrder,
  getThemePreference,
  setThemePreference,
} from '../storage';

beforeEach(() => AsyncStorage.clear());

describe('getTabOrder', () => {
  it('returns null when nothing is stored', async () => {
    expect(await getTabOrder()).toBeNull();
  });

  it('returns the stored array after setTabOrder', async () => {
    await setTabOrder(['a', 'b', 'c']);
    expect(await getTabOrder()).toEqual(['a', 'b', 'c']);
  });

  it('returns null when stored value is not valid JSON', async () => {
    await AsyncStorage.setItem('@copilot/tabOrder', 'not-json{{{');
    expect(await getTabOrder()).toBeNull();
  });
});

describe('setTabOrder', () => {
  it('does not throw when AsyncStorage.setItem rejects', async () => {
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('disk full'));
    await expect(setTabOrder(['a'])).resolves.toBeUndefined();
  });
});

describe('getThemePreference', () => {
  it('returns null when nothing is stored', async () => {
    expect(await getThemePreference()).toBeNull();
  });

  it('returns the stored value after setThemePreference', async () => {
    await setThemePreference('dark');
    expect(await getThemePreference()).toBe('dark');
  });

  it('returns null for an unrecognized stored value', async () => {
    await AsyncStorage.setItem('@copilot/themePreference', 'invalid');
    expect(await getThemePreference()).toBeNull();
  });
});

describe('setThemePreference', () => {
  it('does not throw when AsyncStorage.setItem rejects', async () => {
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('disk full'));
    await expect(setThemePreference('light')).resolves.toBeUndefined();
  });
});
