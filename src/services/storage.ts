import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  tabOrder: '@copilot/tabOrder',
  themePreference: '@copilot/themePreference',
} as const;

export async function getTabOrder(): Promise<string[] | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.tabOrder);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setTabOrder(order: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.tabOrder, JSON.stringify(order));
  } catch {
    // silent — in-memory state is authoritative
  }
}

export async function getThemePreference(): Promise<'light' | 'dark' | 'system' | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.themePreference);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
    return null;
  } catch {
    return null;
  }
}

export async function setThemePreference(
  pref: 'light' | 'dark' | 'system'
): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.themePreference, pref);
  } catch {
    // silent
  }
}
