import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize, LineHeight } from '../../../theme/typography';
import { formatCurrency, formatPercentage } from '../utils';

// ─── Props ────────────────────────────────────────────────────────────────────

interface CategoryRowProps {
  name: string;
  amount: number;
  percentage: number;
  emoji: string;
  color: string;
}

// ─── CategoryRow ──────────────────────────────────────────────────────────────

export const CategoryRow = memo(function CategoryRow({ name, amount, percentage, emoji, color }: CategoryRowProps) {
  const colors = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: colors.textMuted + '26' }]}>
      {/* Color dot */}
      <View style={[styles.dot, { backgroundColor: color }]} />

      {/* Emoji */}
      <Text style={styles.emoji}>{emoji}</Text>

      {/* Name */}
      <Text
        style={[styles.name, { color: colors.textStrong }]}
        numberOfLines={1}
      >
        {name}
      </Text>

      {/* Amount */}
      <Text style={[styles.amount, { color: colors.textStrong }]}>
        {formatCurrency(amount)}
      </Text>

      {/* Progress bar */}
      <View style={[styles.barTrack, { backgroundColor: colors.textMuted + '33' }]}>
        <View
          testID="category-bar-fill"
          style={[styles.barFill, { width: `${percentage}%`, backgroundColor: color }]}
        />
      </View>

      {/* Percentage */}
      <Text style={[styles.percentage, { color: colors.textMuted }]}>
        {formatPercentage(percentage)}
      </Text>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  emoji: {
    fontSize: FontSize.md,
    lineHeight: LineHeight.base,
    flexShrink: 0,
  },
  name: {
    flex: 1,
    fontSize: FontSize.base,
    fontFamily: Typography.medium,
  },
  amount: {
    fontSize: FontSize.base,
    fontFamily: Typography.semibold,
    textAlign: 'right',
    minWidth: 72,
    flexShrink: 0,
  },
  barTrack: {
    width: 64,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    flexShrink: 0,
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  percentage: {
    fontSize: FontSize.sm,
    fontFamily: Typography.regular,
    textAlign: 'right',
    width: 40,
    flexShrink: 0,
  },
});
