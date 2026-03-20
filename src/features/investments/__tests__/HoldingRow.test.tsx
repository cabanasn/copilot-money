import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { HoldingRow } from '../components/HoldingRow';
import type { HoldingDisplay } from '../../../types';
import type { SortMode } from '../utils';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

jest.mock('react-native-gifted-charts', () => ({
  LineChart: ({ testID }: any) => {
    const { View } = require('react-native');
    return <View testID={testID ?? 'line-chart'} />;
  },
}));

const mockHolding: HoldingDisplay = {
  id: 'h_aapl',
  ticker: 'AAPL',
  name: 'Apple',
  type: 'equity',
  quantity: 0.65,
  lastPrice: 120,
  previousClose: 118.50,
  equity: 78,
  priceHistory: Array.from({ length: 180 }, (_, i) => ({ date: `2026-01-${i + 1}`, close: 100 + i })),
  dayChange: 1.50,
  dayChangePercent: 1.27,
  allocationPercent: 4.12,
};

describe('HoldingRow', () => {
  const onPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders ticker, name, sparkline area, and formatted value', () => {
    render(<HoldingRow holding={mockHolding} sortMode="lastPrice" onPress={onPress} />);

    expect(screen.getByText('AAPL')).toBeTruthy();
    expect(screen.getByText('Apple')).toBeTruthy();
    expect(screen.getByTestId('sparkline')).toBeTruthy();
    expect(screen.getByText('$120.00')).toBeTruthy();
  });

  it('shows equity value when sortMode is equity', () => {
    render(<HoldingRow holding={mockHolding} sortMode="equity" onPress={onPress} />);
    expect(screen.getByText('$78.00')).toBeTruthy();
  });

  it('shows day change percent when sortMode is dayChangePct', () => {
    render(<HoldingRow holding={mockHolding} sortMode="dayChangePct" onPress={onPress} />);
    expect(screen.getByText('+1.27%')).toBeTruthy();
  });

  it('colors day change % green for positive and red for negative', () => {
    const { Colors } = require('../../../theme/colors');
    const positiveColor = Colors.light.positiveColor;
    const negativeColor = Colors.light.negativeColor;

    // Positive dayChangePercent
    const { unmount } = render(
      <HoldingRow holding={mockHolding} sortMode="dayChangePct" onPress={onPress} />,
    );
    const positiveText = screen.getByText('+1.27%');
    const flatPositive = positiveText.props.style.flat(Infinity);
    expect(flatPositive).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: positiveColor })]),
    );
    unmount();

    // Negative dayChangePercent
    const negativeHolding: HoldingDisplay = {
      ...mockHolding,
      dayChangePercent: -2.5,
      dayChange: -2.5,
    };
    render(<HoldingRow holding={negativeHolding} sortMode="dayChangePct" onPress={onPress} />);
    const negativeText = screen.getByText('-2.50%');
    const flatNegative = negativeText.props.style.flat(Infinity);
    expect(flatNegative).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: negativeColor })]),
    );
  });

  it('truncates long names with numberOfLines and ellipsizeMode', () => {
    const longNameHolding: HoldingDisplay = {
      ...mockHolding,
      name: 'A Very Long Company Name That Should Be Truncated In The UI',
    };
    render(<HoldingRow holding={longNameHolding} sortMode="lastPrice" onPress={onPress} />);
    const nameText = screen.getByText('A Very Long Company Name That Should Be Truncated In The UI');
    expect(nameText.props.numberOfLines).toBe(1);
    expect(nameText.props.ellipsizeMode).toBe('tail');
  });

  it('calls onPress when the row is pressed', () => {
    render(<HoldingRow holding={mockHolding} sortMode="lastPrice" onPress={onPress} />);
    fireEvent.press(screen.getByTestId('holding-row-h_aapl'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
