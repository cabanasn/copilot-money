import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { InvestmentsScreen } from '../InvestmentsScreen';

// ─── Reanimated mock ─────────────────────────────────────────────────────────

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useSharedValue: (init: any) => ({ value: init }),
    useAnimatedStyle: (fn: () => object) => fn(),
    withTiming: (val: any) => val,
    withRepeat: (val: any) => val,
    interpolate: (val: any, _input: any[], output: any[]) => output[0],
  };
});

// ─── Theme mock ──────────────────────────────────────────────────────────────

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

// ─── useHoldings mock ────────────────────────────────────────────────────────

jest.mock('../hooks/useHoldings', () => ({
  useHoldings: () => ({
    holdings: [
      {
        id: 'h_aapl',
        ticker: 'AAPL',
        name: 'Apple',
        type: 'equity',
        quantity: 0.65,
        lastPrice: 120,
        previousClose: 118.5,
        equity: 78,
        priceHistory: Array.from({ length: 180 }, (_, i) => ({
          date: `2026-01-${String(i + 1).padStart(2, '0')}`,
          close: 100 + i,
        })),
        dayChange: 1.5,
        dayChangePercent: 1.27,
        allocationPercent: 100,
      },
    ],
    isLoading: false,
  }),
}));

// ─── HoldingDetailScreen mock — sheet, tested separately ─────────────────────

jest.mock('../HoldingDetailScreen', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    HoldingDetailScreen: React.forwardRef((_: any, ref: any) => {
      React.useImperativeHandle(ref, () => ({ present: jest.fn() }));
      return <View testID="holding-detail-sheet" />;
    }),
  };
});

// ─── @gorhom/bottom-sheet mock ───────────────────────────────────────────────

jest.mock('@gorhom/bottom-sheet', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    BottomSheetModal: React.forwardRef(({ children }: any, ref: any) => {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View>{children}</View>;
    }),
    BottomSheetScrollView: ({ children, contentContainerStyle }: any) => (
      <View style={contentContainerStyle}>{children}</View>
    ),
    BottomSheetView: ({ children }: any) => <View>{children}</View>,
    BottomSheetBackdrop: () => null,
  };
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('InvestmentsScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows shimmer while loading', () => {
    const { getByTestId } = render(<InvestmentsScreen />);
    expect(getByTestId('investments-shimmer')).toBeTruthy();
  });

  it('shows holdings list after loading', () => {
    const { getByText, queryByTestId } = render(<InvestmentsScreen />);

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(queryByTestId('investments-shimmer')).toBeNull();
    expect(getByText('AAPL')).toBeTruthy();
  });

  it('tapping a holding row does not crash', () => {
    const { getByTestId } = render(<InvestmentsScreen />);

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(() => {
      fireEvent.press(getByTestId('holding-row-h_aapl'));
    }).not.toThrow();
  });

  it('sort icon is pressable and does not crash', () => {
    const { getByTestId } = render(<InvestmentsScreen />);

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(() => {
      fireEvent.press(getByTestId('sort-icon-button'));
    }).not.toThrow();
  });
});
