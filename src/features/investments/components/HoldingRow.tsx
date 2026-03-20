import { memo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatPrice, formatDayChangePct, SortMode } from '../utils';
import type { HoldingDisplay } from '../../../types';
import { Sparkline } from './Sparkline';

// ─── Types ────────────────────────────────────────────────────────────────────

interface HoldingRowProps {
  holding: HoldingDisplay;
  sortMode: SortMode;
  onPress: () => void;
}

// ─── HoldingRow ───────────────────────────────────────────────────────────────

function HoldingRowComponent({ holding, sortMode, onPress }: HoldingRowProps) {
  const colors = useTheme();

  const isPositive = holding.dayChangePercent >= 0;
  const dynamicValueColor =
    sortMode === 'dayChangePct'
      ? isPositive
        ? colors.positiveColor
        : colors.negativeColor
      : colors.textStrong;

  let dynamicValue: string;
  switch (sortMode) {
    case 'equity':
      dynamicValue = formatPrice(holding.equity);
      break;
    case 'dayChangePct':
      dynamicValue = formatDayChangePct(holding.dayChangePercent);
      break;
    case 'lastPrice':
    case 'name':
    default:
      dynamicValue = formatPrice(holding.lastPrice);
  }

  const recentHistory = holding.priceHistory.slice(-30);
  const sparklineColor = isPositive ? colors.positiveColor : colors.negativeColor;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.cardBg }]}
      onPress={onPress}
      testID={`holding-row-${holding.id}`}
    >
      {/* Ticker badge */}
      <View style={[styles.tickerBadge, { backgroundColor: colors.background }]}>
        <Text style={[styles.tickerText, { color: colors.textStrong }]}>{holding.ticker}</Text>
      </View>

      {/* Name */}
      <Text
        style={[styles.name, { color: colors.textStrong }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {holding.name}
      </Text>

      {/* Sparkline — constrained View prevents LineChart from expanding in flex row */}
      <View style={styles.sparklineWrapper}>
        <Sparkline priceHistory={recentHistory} lineColor={sparklineColor} />
      </View>

      {/* Dynamic value */}
      <Text style={[styles.dynamicValue, { color: dynamicValueColor }]}>
        {dynamicValue}
      </Text>
    </TouchableOpacity>
  );
}

export const HoldingRow = memo(HoldingRowComponent);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  tickerBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 10,
    minWidth: 46,
    alignItems: 'center',
  },
  tickerText: {
    fontFamily: Typography.medium,
    fontSize: FontSize.sm,
  },
  name: {
    flex: 1,
    fontFamily: Typography.medium,
    fontSize: FontSize.base,
    marginRight: 8,
  },
  sparklineWrapper: {
    width: 80,
    height: 30,
    overflow: 'hidden',
  },
  dynamicValue: {
    fontFamily: Typography.bold,
    fontSize: FontSize.base,
    textAlign: 'right',
    minWidth: 80,
    marginLeft: 8,
  },
});
