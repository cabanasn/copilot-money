import { memo } from 'react';
import { ScrollView } from 'react-native';
import { View, Text, StyleSheet, Pressable } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { FontSize } from '../../../theme/typography';
import { CategorySpend } from '../../../types';
import { formatCurrency } from '../../categories/utils';
import { PieChart } from 'react-native-gifted-charts';

// ─── Props ────────────────────────────────────────────────────────────────────

interface BudgetScrollProps {
  categorySpends: CategorySpend[];
  onViewAll: () => void;
}

interface BudgetItemProps {
  emoji: string;
  name: string;
  totalSpent: number;
  percentage: number;
  color: string;
  trackColor: string;
  centerColor: string;
  textColor: string;
  textMuted: string;
}

// ─── BudgetItem ───────────────────────────────────────────────────────────────

const BudgetItem = memo(function BudgetItem({
  emoji,
  name,
  totalSpent,
  percentage,
  color,
  trackColor,
  centerColor,
  textColor,
  textMuted,
}: BudgetItemProps) {
  return (
    <View style={styles.item}>
      <PieChart
        data={[
          { value: percentage, color },
          { value: Math.max(0, 100 - percentage), color: trackColor },
        ]}
        donut
        radius={32}
        innerRadius={27}
        innerCircleColor={centerColor}
        centerLabelComponent={() => (
          <Text style={styles.emoji}>{emoji}</Text>
        )}
      />
      <Text style={[styles.amount, { color: textColor }]} numberOfLines={1}>
        {formatCurrency(totalSpent)}
      </Text>
      <Text style={[styles.name, { color: textMuted }]} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
});

// ─── BudgetScroll ─────────────────────────────────────────────────────────────

export const BudgetScroll = memo(function BudgetScroll({ categorySpends, onViewAll }: BudgetScrollProps) {
  const colors = useTheme();

  if (categorySpends.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.header}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
          BUDGETS
        </Text>
        <Pressable onPress={onViewAll}>
          <Text style={[styles.viewAll, { color: colors.textStrong }]}>
            Categories ›
          </Text>
        </Pressable>
      </View>

      {/* Horizontal scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categorySpends.map(spend => (
          <BudgetItem
            key={spend.category.id}
            emoji={spend.category.emoji}
            name={spend.category.name}
            totalSpent={spend.totalSpent}
            percentage={spend.percentage}
            color={spend.category.color}
            trackColor={colors.textMuted + '40'}
            centerColor={colors.background}
            textColor={colors.textStrong}
            textMuted={colors.textMuted}
          />
        ))}
      </ScrollView>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  viewAll: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 8,
    gap: 6,
  },
  item: {
    width: 88,
    alignItems: 'center',
    gap: 4,
  },
  emoji: {
    fontSize: FontSize.md,
  },
  amount: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  name: {
    fontSize: FontSize.xs,
  },
});
