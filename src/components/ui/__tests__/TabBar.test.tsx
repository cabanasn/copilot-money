import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { TabBar } from '../TabBar';
import { ThemeProvider } from '../../../theme/ThemeContext';
import { SettingsProvider } from '../../../stores/SettingsContext';
import { TABS } from '../../../types';
import { Colors } from '../../../theme/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useSharedValue: (init: number) => ({ value: init }),
    useAnimatedStyle: (fn: () => object) => fn(),
    withTiming: (val: number) => val,
  };
});

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  default: () => ({ width: 390, height: 844 }),
}));

beforeEach(() => AsyncStorage.clear());

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <SettingsProvider>
      <ThemeProvider>{ui}</ThemeProvider>
    </SettingsProvider>
  );
}

describe('TabBar', () => {
  it('renders all tab labels from the tabs prop', async () => {
    renderWithProviders(
      <TabBar tabs={TABS} activeTabId="cash-flow" onTabPress={jest.fn()} />
    );
    for (const tab of TABS) {
      expect(await screen.findByText(tab.label)).toBeTruthy();
    }
  });

  it('calls onTabPress with the tab ID when a tab is pressed', async () => {
    const onTabPress = jest.fn();
    renderWithProviders(
      <TabBar tabs={TABS} activeTabId="cash-flow" onTabPress={onTabPress} />
    );
    fireEvent.press(await screen.findByTestId('tab-accounts'));
    expect(onTabPress).toHaveBeenCalledWith('accounts');
  });

  it('applies activeTabText color to the active tab label', async () => {
    renderWithProviders(
      <TabBar tabs={TABS} activeTabId="transactions" onTabPress={jest.fn()} />
    );
    const activeLabel = await screen.findByText('Transactions');
    expect(activeLabel.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: Colors.light.activeTabText }),
      ])
    );
  });

  it('applies overflowTabText color to non-neighbor tabs', async () => {
    renderWithProviders(
      <TabBar tabs={TABS} activeTabId="cash-flow" onTabPress={jest.fn()} />
    );
    // Dashboard is index 3, distance > 1 from index 0 (cash-flow) → overflow
    const overflowLabel = await screen.findByText('Dashboard');
    expect(overflowLabel.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: Colors.light.overflowTabText }),
      ])
    );
  });
});
