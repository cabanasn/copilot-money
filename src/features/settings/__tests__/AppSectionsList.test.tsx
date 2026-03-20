import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@gorhom/bottom-sheet', () => {
  const { View } = require('react-native');
  const React = require('react');
  return {
    BottomSheetModal: React.forwardRef(({ children }: any, _ref: any) => (
      <View testID="app-sections-sheet">{children}</View>
    )),
    BottomSheetView: ({ children }: any) => <View>{children}</View>,
    BottomSheetBackdrop: () => null,
  };
});

jest.mock('react-native-draggable-flatlist', () => {
  const { FlatList } = require('react-native');
  return {
    __esModule: true,
    default: ({ data, renderItem }: any) => (
      <FlatList
        data={data}
        renderItem={({ item }: any) =>
          renderItem({ item, drag: jest.fn(), isActive: false })
        }
        keyExtractor={(item: any) => item.id}
      />
    ),
  };
});

import { SettingsProvider } from '../../../stores/SettingsContext';
import { ThemeProvider } from '../../../theme/ThemeContext';
import { AppSectionsList } from '../AppSectionsList';
import { TABS } from '../../../types';

function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SettingsProvider>
  );
}

beforeEach(() => AsyncStorage.clear());

describe('AppSectionsList', () => {
  it('renders all 8 tab labels', async () => {
    const ref = React.createRef<any>();
    render(<TestWrapper><AppSectionsList ref={ref} /></TestWrapper>);
    for (const tab of TABS) {
      expect(await screen.findByText(tab.label)).toBeTruthy();
    }
  });

  it('renders the home icon only on the Dashboard row', async () => {
    const ref = React.createRef<any>();
    render(<TestWrapper><AppSectionsList ref={ref} /></TestWrapper>);
    await waitFor(() => screen.getByText('Dashboard'));
    const homeIcons = screen.queryAllByText('🏠');
    expect(homeIcons).toHaveLength(1);
  });
});
