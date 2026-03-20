import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatCurrency, formatChangeAmount } from '../utils';

// ─── Props ────────────────────────────────────────────────────────────────────

interface NetWorthHeaderProps {
  netWorth: number;
  changeAmount: number;
  changePercent: number;
}

// ─── NetWorthHeader ───────────────────────────────────────────────────────────

export function NetWorthHeader({ netWorth, changeAmount, changePercent }: NetWorthHeaderProps) {
  const colors = useTheme();
  const isPositive = changeAmount >= 0;
  const changeColor = isPositive ? colors.positiveColor : colors.negativeColor;
  // Format: "▲ +$2,340.00 (+6.03%)" or "▼ −$1,200.00 (−2.83%)"
  const arrow = isPositive ? '▲' : '▼';
  const percentStr = `${isPositive ? '+' : '−'}${Math.abs(changePercent).toFixed(2)}%`;

  return (
    <View style={styles.container} testID="net-worth-header">
      <Text style={[styles.label, { color: colors.text + '80' }]}>Net Worth</Text>
      <Text style={[styles.value, { color: colors.text }]}>
        {formatCurrency(netWorth)}
      </Text>
      <Text style={[styles.change, { color: changeColor }]}>
        {arrow} {formatChangeAmount(changeAmount)} ({percentStr})
      </Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  label: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    marginBottom: 4,
  },
  value: {
    fontSize: 32,
    fontFamily: Typography.bold,
    marginBottom: 4,
  },
  change: {
    fontSize: FontSize.base,
    fontFamily: Typography.medium,
  },
});
