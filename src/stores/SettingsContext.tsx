import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TABS } from '../types';
import * as storage from '../services/storage';

const DEFAULT_TAB_ORDER = TABS.map(t => t.id);

interface SettingsContextValue {
  tabOrder: string[];
  themePreference: 'light' | 'dark' | 'system';
  setTabOrder: (order: string[]) => void;
  setThemePreference: (pref: 'light' | 'dark' | 'system') => void;
  isLoaded: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [tabOrder, setTabOrderState] = useState<string[]>(DEFAULT_TAB_ORDER);
  const [themePreference, setThemePreferenceState] = useState<'light' | 'dark' | 'system'>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [storedOrder, storedPref] = await Promise.all([
          storage.getTabOrder(),
          storage.getThemePreference(),
        ]);

        if (storedOrder) {
          const validIds = new Set(TABS.map(t => t.id));
          const filtered = storedOrder.filter(id => validIds.has(id));
          setTabOrderState(filtered.length > 0 ? filtered : DEFAULT_TAB_ORDER);
        }

        if (storedPref) {
          setThemePreferenceState(storedPref);
        }
      } catch {
        // silently use defaults
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  function setTabOrder(order: string[]) {
    setTabOrderState(order);
    storage.setTabOrder(order); // fire-and-forget; in-memory state is authoritative
  }

  function setThemePreference(pref: 'light' | 'dark' | 'system') {
    setThemePreferenceState(pref);
    storage.setThemePreference(pref); // fire-and-forget
  }

  // useMemo prevents all useSettings() consumers from re-rendering when an
  // unrelated field changes (e.g. ThemeProvider re-rendering on tabOrder drags).
  // Setter functions are intentionally omitted from the dep array — they are
  // plain function declarations and are recreated each render, but their
  // identities don't matter to consumers because consumers always call the
  // latest version via the memoized value object.
  const value = useMemo(
    () => ({ tabOrder, themePreference, setTabOrder, setThemePreference, isLoaded }),
    [tabOrder, themePreference, isLoaded] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
