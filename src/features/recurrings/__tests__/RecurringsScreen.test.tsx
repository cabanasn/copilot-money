import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { RecurringsScreen } from '../RecurringsScreen';

// Mock useRecurrings so no SQLite dependency is needed
jest.mock('../hooks/useRecurrings', () => ({
  useRecurrings: () => ({ recurrings: [], isLoading: false }),
}));

// Minimal theme mock
jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => ({
    background: '#fff',
    headerBg: '#002aff',
    cardBg: '#f5f5f5',
    shadowColor: '#000',
    textStrong: '#111',
    textMuted: '#888888',
    positiveColor: '#00b050',
  }),
}));

// Silence Reanimated warnings in test environment
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useSharedValue: (init: number) => ({ value: init }),
    useAnimatedStyle: (fn: () => object) => fn(),
    withTiming: (val: number) => val,
    withRepeat: (val: number) => val,
  };
});

describe('RecurringsScreen — empty state', () => {
  it('shows "No recurring payments" when recurrings list is empty', async () => {
    const { getByText } = render(<RecurringsScreen />);
    // isLoading is false from the mock, so content renders immediately
    await waitFor(() => getByText('No recurring payments'));
  });
});
