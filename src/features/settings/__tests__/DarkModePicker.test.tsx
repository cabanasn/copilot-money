import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@gorhom/bottom-sheet', () => {
  const { View } = require('react-native');
  const React = require('react');
  return {
    BottomSheetModal: React.forwardRef(({ children }: any, _ref: any) => (
      <View testID="dark-mode-sheet">{children}</View>
    )),
    BottomSheetView: ({ children }: any) => <View>{children}</View>,
    BottomSheetBackdrop: () => null,
  };
});

import { SettingsProvider, useSettings } from '../../../stores/SettingsContext';
import { ThemeProvider } from '../../../theme/ThemeContext';
import { DarkModePicker } from '../DarkModePicker';

function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SettingsProvider>
  );
}

beforeEach(() => AsyncStorage.clear());

describe('DarkModePicker', () => {
  it('renders Light, Dark, System options', async () => {
    const ref = React.createRef<any>();
    render(<TestWrapper><DarkModePicker ref={ref} /></TestWrapper>);
    expect(await screen.findByText('Light')).toBeTruthy();
    expect(await screen.findByText('Dark')).toBeTruthy();
    expect(await screen.findByText('System')).toBeTruthy();
  });

  it('pressing Dark updates themePreference to dark', async () => {
    const ref = React.createRef<any>();
    let capturedSettings: ReturnType<typeof useSettings>;

    function Inspector() {
      capturedSettings = useSettings();
      return null;
    }

    render(
      <TestWrapper>
        <Inspector />
        <DarkModePicker ref={ref} />
      </TestWrapper>
    );

    await waitFor(() => expect(capturedSettings!.isLoaded).toBe(true));
    fireEvent.press(screen.getByText('Dark'));
    await waitFor(() => expect(capturedSettings!.themePreference).toBe('dark'));
  });

  it('pressing Light updates themePreference to light', async () => {
    const ref = React.createRef<any>();
    let capturedSettings: ReturnType<typeof useSettings>;

    function Inspector() {
      capturedSettings = useSettings();
      return null;
    }

    render(
      <TestWrapper>
        <Inspector />
        <DarkModePicker ref={ref} />
      </TestWrapper>
    );

    await waitFor(() => expect(capturedSettings!.isLoaded).toBe(true));
    fireEvent.press(screen.getByText('Light'));
    await waitFor(() => expect(capturedSettings!.themePreference).toBe('light'));
  });
});
