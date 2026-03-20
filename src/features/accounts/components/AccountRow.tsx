import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatCurrency, formatChangePercent, getUtilizationColor } from '../utils';
import type { AccountType } from '../../../types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface AccountRowProps {
  id: string;
  institution: string;
  name: string;
  mask: string;
  balance: number;
  type: AccountType;
  color: string;
  creditLimit?: number | null;
  changePercent: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getBalanceLabel(type: AccountType): string {
  return type === 'depository' || type === 'investment' ? 'AVAILABLE' : 'BALANCE';
}

// ─── AccountRow ───────────────────────────────────────────────────────────────

export const AccountRow = memo(function AccountRow({
  id,
  institution,
  name,
  mask,
  balance,
  type,
  color,
  creditLimit,
  changePercent,
}: AccountRowProps) {
  const colors = useTheme();
  const isCreditCard = type === 'credit_card';
  const utilization =
    isCreditCard && creditLimit != null
      ? (balance / creditLimit) * 100
      : 0;
  const utilizationColor = getUtilizationColor(utilization, colors);
  const isPositiveChange = changePercent >= 0;

  return (
    <View style={styles.row} testID={`account-row-${id}`}>
      {/* Credit-card-shaped badge */}
      <View style={[styles.badge, { backgroundColor: color }]}>
        <Text style={[styles.badgeInstitution, { color: colors.textOnColor }]} numberOfLines={1}>
          {institution}
        </Text>
        <View style={styles.badgeBottom}>
          <Text style={[styles.badgeName, { color: colors.textOnColor, opacity: 0.80 }]} numberOfLines={1} ellipsizeMode="tail">
            {name}
          </Text>
          <Text style={[styles.badgeMask, { color: colors.textOnColor, opacity: 0.90 }]}>{mask}</Text>
        </View>
      </View>

      {/* Two info columns */}
      <View style={styles.columns}>
        {/* Column 1: balance */}
        <View style={styles.column}>
          <Text style={[styles.colLabel, { color: colors.textMuted }]}>
            {getBalanceLabel(type)}
          </Text>
          <Text style={[styles.colValue, { color: colors.textStrong }]} numberOfLines={1}>
            {formatCurrency(balance)}
          </Text>
        </View>

        {/* Column 2: utilized (credit cards) or change (everything else) */}
        <View style={styles.column}>
          {isCreditCard ? (
            <>
              <Text style={[styles.colLabel, { color: colors.textMuted }]}>UTILIZED</Text>
              <Text
                style={[styles.colValue, { color: utilizationColor }]}
                testID={`utilization-dot-${id}`}
              >
                {utilization.toFixed(2)}%
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.colLabel, { color: colors.textMuted }]}>CHANGE</Text>
              <Text
                style={[
                  styles.colValue,
                  { color: isPositiveChange ? colors.positiveColor : colors.negativeColor },
                ]}
              >
                {formatChangePercent(changePercent)}
              </Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  badge: {
    flex: 3,
    height: 64,
    borderRadius: 6,
    padding: 7,
    justifyContent: 'space-between',
  },
  badgeInstitution: {
    fontSize: 10,
    fontFamily: Typography.bold,
  },
  badgeBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  badgeName: {
    fontSize: 8,
    flex: 1,
    fontFamily: Typography.regular,
  },
  badgeMask: {
    fontSize: 8,
    fontFamily: Typography.semibold,
  },
  columns: {
    flex: 7,
    flexDirection: 'row',
    gap: 8,
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  colLabel: {
    fontSize: 9,
    fontFamily: Typography.regular,
    letterSpacing: 0.4,
    marginBottom: 3,
  },
  colValue: {
    fontSize: FontSize.sm,
    fontFamily: Typography.semibold,
  },
});
