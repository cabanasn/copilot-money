import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { SpendingDonut } from '../components/SpendingDonut';
import type { CategorySpend, DonutDataItem } from '../../../types';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

jest.mock('react-native-gifted-charts', () => ({
  PieChart: ({ data, onPress, centerLabelComponent }: any) => {
    const { View, TouchableOpacity } = require('react-native');
    return (
      <View testID="pie-chart">
        {(data ?? []).map((item: any) => (
          <TouchableOpacity
            key={item.categoryId}
            testID={`pie-slice-${item.categoryId}`}
            onPress={() => onPress?.(item)}
          />
        ))}
        {centerLabelComponent?.()}
      </View>
    );
  },
}));

const mockCategory = { id: 'cat_food', name: 'Food & Drink', emoji: '🍔', color: '#FF6B6B' };
const mockOtherCategory = { id: 'cat_housing', name: 'Housing', emoji: '🏠', color: '#96CEB4' };

const mockCategorySpends: CategorySpend[] = [
  { category: mockCategory, totalSpent: 350, transactionCount: 15, percentage: 70 },
  { category: mockOtherCategory, totalSpent: 150, transactionCount: 2, percentage: 30 },
];

const mockData: DonutDataItem[] = [
  { value: 350, color: '#FF6B6B', categoryId: 'cat_food' },
  { value: 150, color: '#96CEB4', categoryId: 'cat_housing' },
];

describe('SpendingDonut', () => {
  const baseProps = {
    data: mockData,
    selectedSliceId: null,
    totalSpent: 500,
    categorySpends: mockCategorySpends,
    onSlicePress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the donut chart', () => {
    render(<SpendingDonut {...baseProps} />);
    expect(screen.getByTestId('pie-chart')).toBeTruthy();
  });

  it('calls onSlicePress with categoryId when a slice is pressed', () => {
    render(<SpendingDonut {...baseProps} />);
    fireEvent.press(screen.getByTestId('pie-slice-cat_food'));
    expect(baseProps.onSlicePress).toHaveBeenCalledWith('cat_food');
  });

  it('does not call onSlicePress when totalSpent is 0', () => {
    render(<SpendingDonut {...baseProps} totalSpent={0} />);
    // no slices to press in empty state
    expect(screen.queryByTestId('pie-slice-cat_food')).toBeNull();
  });

  it('shows center label with selected category when a slice is selected', () => {
    render(<SpendingDonut {...baseProps} selectedSliceId="cat_food" />);
    expect(screen.getByText('🍔')).toBeTruthy();
    expect(screen.getByText('Food & Drink')).toBeTruthy();
    expect(screen.getByText('$350.00')).toBeTruthy();
    expect(screen.getByText('70.0%')).toBeTruthy();
  });

  it('shows no center label when no slice is selected', () => {
    render(<SpendingDonut {...baseProps} selectedSliceId={null} />);
    expect(screen.queryByText('Food & Drink')).toBeNull();
  });

  it('dismisses selected slice when center label is pressed', () => {
    render(<SpendingDonut {...baseProps} selectedSliceId="cat_food" />);
    fireEvent.press(screen.getByTestId('center-label-dismiss'));
    expect(baseProps.onSlicePress).toHaveBeenCalledWith(null);
  });
});
