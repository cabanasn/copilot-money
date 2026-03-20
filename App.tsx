import 'react-native-gesture-handler'; // MUST be the first import
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { DatabaseProvider } from './src/db/DatabaseProvider';
import { ThemeProvider } from './src/theme/ThemeContext';
import { SettingsProvider, useSettings } from './src/stores/SettingsContext';
import { ErrorBoundary } from './src/components/ui/ErrorBoundary';
import { SettingsSheet } from './src/features/settings/SettingsSheet';
import { useTheme } from './src/hooks/useTheme';
import { TABS } from './src/types';
import { Header } from './src/components/ui/Header';
import { TabBar } from './src/components/ui/TabBar';
import { TabScreen } from './src/components/ui/TabScreen';
import { AccountsScreen } from './src/features/accounts/AccountsScreen';
import { TransactionsScreen } from './src/features/transactions/TransactionsScreen';
import { DashboardScreen } from './src/features/dashboard/DashboardScreen';
import { InvestmentsScreen } from './src/features/investments/InvestmentsScreen';
import { CategoriesScreen } from './src/features/categories/CategoriesScreen';
import { RecurringsScreen } from './src/features/recurrings/RecurringsScreen';
import { MessagesScreen } from './src/features/messages/MessagesScreen';

SplashScreen.preventAutoHideAsync();

// Module-level constant — must be outside AppContent to avoid recreating
// ReactElement instances on every tab switch render.
// DashboardScreen is excluded here because it requires the onNavigate prop,
// which depends on setActiveTabId from AppContent state.
const STATIC_SCREEN_MAP: Record<string, ReactElement> = {
  'accounts':     <AccountsScreen />,
  'transactions': <TransactionsScreen />,
  'investments':  <InvestmentsScreen />,
  'categories':   <CategoriesScreen />,
  'recurrings':   <RecurringsScreen />,
};

function AppContent() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const { tabOrder, isLoaded: settingsLoaded } = useSettings();
  const colors = useTheme();

  // Dashboard is the home tab — default active tab on every launch.
  // Intentional change from previous behavior (was Cash Flow at index 0).
  const [activeTabId, setActiveTabId] = useState<string>('dashboard');

  const settingsSheetRef = useRef<BottomSheetModal>(null);
  const [showMessages, setShowMessages] = useState(false);

  // useCallback: prevents Header re-rendering on every tab switch
  const handleSettingsPress = useCallback(
    () => settingsSheetRef.current?.present(),
    []
  );
  const handleChatPress = useCallback(() => setShowMessages(true), []);

  // onNavigate: passed to DashboardScreen for cross-tab navigation links
  const handleNavigate = useCallback((tabId: string) => setActiveTabId(tabId), []);

  // dashboardScreen: memoized so the element is stable across renders.
  // Cannot be in the module-level STATIC_SCREEN_MAP because it needs onNavigate.
  const dashboardScreen = useMemo(
    () => <DashboardScreen onNavigate={handleNavigate} />,
    [handleNavigate]
  );

  // screenMap: merges the stable static screens with the dashboard element
  const screenMap = useMemo<Record<string, ReactElement>>(
    () => ({ ...STATIC_SCREEN_MAP, dashboard: dashboardScreen }),
    [dashboardScreen]
  );

  // orderedTabs: drives TabBar render order — NOT used for screen mounting.
  // Non-null assertion safe: SettingsContext filters stale IDs on mount.
  // Must be before the early return to satisfy Rules of Hooks.
  const orderedTabs = useMemo(
    () => tabOrder.map(id => TABS.find(t => t.id === id)!),
    [tabOrder]
  );

  useEffect(() => {
    if (fontsLoaded && settingsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, settingsLoaded]);

  if (!fontsLoaded || !settingsLoaded) return null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <View style={styles.nav}>
        <Header
          onSettingsPress={handleSettingsPress}
          onChatPress={handleChatPress}
        />
        <TabBar
          tabs={orderedTabs}
          activeTabId={activeTabId}
          onTabPress={setActiveTabId}
        />
      </View>

      <View style={styles.content}>
        {/* Screens always mounted in fixed TABS order; visibility keyed by ID */}
        {TABS.map(tab => (
          <TabScreen key={tab.id} isActive={tab.id === activeTabId}>
            {screenMap[tab.id]}
          </TabScreen>
        ))}
      </View>

      {/* ErrorBoundary: a crash inside SettingsSheet won't take down AppContent */}
      <ErrorBoundary>
        <SettingsSheet ref={settingsSheetRef} />
      </ErrorBoundary>

      {showMessages && (
        <MessagesScreen
          visible={showMessages}
          onClose={() => setShowMessages(false)}
        />
      )}
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <DatabaseProvider>
        <SafeAreaProvider>
          <SettingsProvider>
            <ThemeProvider>
              <BottomSheetModalProvider>
                <AppContent />
              </BottomSheetModalProvider>
            </ThemeProvider>
          </SettingsProvider>
        </SafeAreaProvider>
      </DatabaseProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1 },
  nav: { zIndex: 1, elevation: 1 },
  content: { flex: 1, marginTop: -8 },
});
