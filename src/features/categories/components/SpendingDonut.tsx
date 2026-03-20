// src/features/categories/components/SpendingDonut.tsx
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { PieChart } from 'react-native-gifted-charts';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatCurrency, formatPercentage } from '../utils';
import type { CategorySpend, DonutDataItem } from '../../../types';

// ─── Constants ────────────────────────────────────────────────────────────────

const RADIUS = 60;
const INNER_RADIUS = 38;
const CENTER_WIDTH = INNER_RADIUS * 2 - 8; // 68dp

// ─── Types ────────────────────────────────────────────────────────────────────

interface SpendingDonutProps {
  data: DonutDataItem[];
  selectedSliceId: string | null;
  totalSpent: number;
  categorySpends: CategorySpend[];
  onSlicePress: (id: string | null) => void;
}

interface CenterLabelProps {
  selectedSpend: CategorySpend;
  onPress: () => void;
}

// ─── CenterLabel — only rendered when a slice is selected ─────────────────────

function CenterLabel({ selectedSpend, onPress }: CenterLabelProps) {
  const colors = useTheme();

  return (
    <TouchableOpacity
      testID="center-label-dismiss"
      onPress={onPress}
      style={[styles.centerLabel, { width: CENTER_WIDTH }]}
    >
      <Text style={styles.centerEmoji}>{selectedSpend.category.emoji}</Text>
      <Text
        style={[styles.centerCatName, { color: colors.textStrong }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {selectedSpend.category.name}
      </Text>
      <Text style={[styles.centerAmount, { color: colors.textStrong }]}>
        {formatCurrency(selectedSpend.totalSpent)}
      </Text>
      <Text style={[styles.centerSub, { color: colors.textMuted }]}>
        {formatPercentage(selectedSpend.percentage)}
      </Text>
    </TouchableOpacity>
  );
}

// ─── SpendingDonut ────────────────────────────────────────────────────────────

export function SpendingDonut({
  data,
  selectedSliceId,
  totalSpent,
  categorySpends,
  onSlicePress,
}: SpendingDonutProps) {
  const colors = useTheme();

  const isEmpty = totalSpent === 0;

  const chartData: DonutDataItem[] = isEmpty
    ? [{ value: 1, color: '#AEB6BF', categoryId: 'empty' }]
    : data;

  const lookupId = selectedSliceId === 'cat_other_merged' ? 'cat_other' : selectedSliceId;
  const selectedSpend = lookupId
    ? (categorySpends.find(s => s.category.id === lookupId) ?? null)
    : null;

  return (
    <View style={styles.wrapper}>
      <PieChart
        data={chartData}
        donut
        radius={RADIUS}
        innerRadius={INNER_RADIUS}
        strokeWidth={1}
        strokeColor={colors.cardBg}
        innerCircleColor={colors.cardBg}
        centerLabelComponent={
          selectedSpend
            ? () => <CenterLabel selectedSpend={selectedSpend} onPress={() => onSlicePress(null)} />
            : undefined
        }
        {...(!isEmpty && {
          onPress: (item: DonutDataItem) => {
            onSlicePress(item.categoryId ?? null);
          },
        })}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerEmoji: {
    fontSize: FontSize.base,
    marginBottom: 1,
  },
  centerCatName: {
    fontSize: 9,
    fontFamily: Typography.medium,
    textAlign: 'center',
  },
  centerAmount: {
    fontSize: FontSize.sm,
    fontFamily: Typography.bold,
    textAlign: 'center',
  },
  centerSub: {
    fontSize: 9,
    fontFamily: Typography.regular,
    textAlign: 'center',
  },
});
