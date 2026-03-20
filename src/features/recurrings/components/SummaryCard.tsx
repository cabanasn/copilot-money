import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { ProgressRing } from './ProgressRing';
import { formatCurrencySummary } from '../utils';

interface SummaryCardProps {
  leftToPay: number;
  totalPaid: number;
  progressPercent: number;
}

export function SummaryCard({ leftToPay, totalPaid, progressPercent }: SummaryCardProps) {
  const colors = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBg, shadowColor: colors.shadowColor }]}>
      {/* Left: left to pay */}
      <View style={styles.column}>
        <Text style={[styles.amount, { color: colors.textStrong }]}>
          {formatCurrencySummary(leftToPay)}
        </Text>
        <Text style={[styles.label, { color: colors.textMuted }]}>left to pay</Text>
      </View>

      {/* Center: progress ring */}
      <View style={styles.ringColumn}>
        <ProgressRing progress={progressPercent} size={72} strokeWidth={7} />
      </View>

      {/* Right: paid so far */}
      <View style={[styles.column, styles.rightColumn]}>
        <Text style={[styles.amount, { color: colors.textStrong }]}>
          {formatCurrencySummary(totalPaid)}
        </Text>
        <Text style={[styles.label, { color: colors.textMuted }]}>paid so far</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginHorizontal: 12,
    marginBottom: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 10,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  column: {
    flex: 1,
    alignItems: 'flex-start',
  },
  rightColumn: {
    alignItems: 'flex-end',
  },
  ringColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    fontSize: FontSize.xl,
    fontFamily: Typography.bold,
    marginBottom: 2,
  },
  label: {
    fontSize: FontSize.sm,
    fontFamily: Typography.regular,
  },
});
