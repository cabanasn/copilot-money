import React from 'react';
import { render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@gorhom/bottom-sheet', () => {
  const { View } = require('react-native');
  const React = require('react');
  return {
    BottomSheetModal: React.forwardRef(({ children }: any, _ref: any) => (
      <View testID="bottom-sheet-modal">{children}</View>
    )),
    BottomSheetView: ({ children }: any) => <View>{children}</View>,
    BottomSheetBackdrop: () => null,
    BottomSheetModalProvider: ({ children }: any) => <View>{children}</View>,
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

// DarkModePicker and AppSectionsList render their own BottomSheetModals;
// the mock above covers them all.

import { SettingsProvider } from '../../../stores/SettingsContext';
import { ThemeProvider } from '../../../theme/ThemeContext';
import { SettingsSheet } from '../SettingsSheet';

function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SettingsProvider>
  );
}

beforeEach(() => AsyncStorage.clear());

describe('SettingsSheet', () => {
  it('renders the APPEARANCE section header', async () => {
    const ref = React.createRef<any>();
    render(<TestWrapper><SettingsSheet ref={ref} /></TestWrapper>);
    expect(await screen.findByText('APPEARANCE')).toBeTruthy();
  });

  it('renders Dark mode and App sections rows', async () => {
    const ref = React.createRef<any>();
    render(<TestWrapper><SettingsSheet ref={ref} /></TestWrapper>);
    expect(await screen.findByText('Dark mode')).toBeTruthy();
    expect(await screen.findByText('App sections')).toBeTruthy();
  });
});
