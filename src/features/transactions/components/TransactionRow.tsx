import { memo, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatCurrency } from '../../categories/utils';

// ─── Props ────────────────────────────────────────────────────────────────────

interface TransactionRowProps {
  name: string;
  amount: number;           // rendered via Math.abs(amount)
  categoryName: string;     // full name; chip label derived as categoryName.split(' ')[0].toUpperCase()
  categoryEmoji: string;
  categoryColor: string;
}

// ─── TransactionRow ───────────────────────────────────────────────────────────

export const TransactionRow = memo(function TransactionRow({
  name,
  amount,
  categoryName,
  categoryEmoji,
  categoryColor,
}: TransactionRowProps) {
  const colors = useTheme();

  const chipBg = useMemo(() => categoryColor + '22', [categoryColor]);
  const chipLabel = categoryName.split(' ')[0].toUpperCase();
  const borderColor = useMemo(() => colors.textMuted + '26', [colors.textMuted]);

  return (
    <View style={[styles.row, { borderBottomColor: borderColor }]}>
      {/* Merchant name */}
      <Text style={[styles.name, { color: colors.textStrong }]} numberOfLines={1}>
        {name}
      </Text>

      {/* Category chip */}
      <View style={[styles.chip, { backgroundColor: chipBg }]}>
        <Text style={styles.chipEmoji}>{categoryEmoji}</Text>
        <Text style={[styles.chipLabel, { color: categoryColor }]}>{chipLabel}</Text>
      </View>

      {/* Amount */}
      <Text style={[styles.amount, { color: colors.textStrong }]}>
        {formatCurrency(Math.abs(amount))}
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
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: FontSize.base,
    fontFamily: Typography.medium,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: 8,
    flexShrink: 0,
  },
  chipEmoji: {
    fontSize: FontSize.xs,
    lineHeight: 15,
  },
  chipLabel: {
    fontSize: 10,
    fontFamily: Typography.semibold,
  },
  amount: {
    fontSize: FontSize.base,
    fontFamily: Typography.semibold,
    textAlign: 'right',
    flexShrink: 0,
  },
});
