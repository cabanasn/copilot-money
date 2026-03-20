import { memo } from 'react';
import { ScrollView } from 'react-native';
import { View, Text, StyleSheet, Pressable } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { FontSize } from '../../../theme/typography';
import { BorderRadius } from '../../../theme/spacing';
import { Recurring } from '../../../types';
import { formatCurrency } from '../../categories/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UpcomingRecurringsProps {
  recurrings: Recurring[]; // pre-filtered to isPaid === false, sorted ascending by expectedDay
  onViewAll: () => void;
}

interface RecurringItemProps {
  emoji: string;
  name: string;
  amount: number;
  daysUntilDue: number; // expectedDay - today's date; ≤0 → show "Today"
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTodayDay(): number {
  return new Date().getDate();
}

// ─── RecurringItem ────────────────────────────────────────────────────────────

const RecurringItem = memo(function RecurringItem({
  emoji,
  name,
  amount,
  daysUntilDue,
}: RecurringItemProps) {
  const colors = useTheme();

  const daysLabel = daysUntilDue <= 0 ? 'Today' : `In ${daysUntilDue} days`;

  return (
    <View style={[styles.item, { backgroundColor: colors.cardBg }]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text
        style={[styles.name, { color: colors.textStrong }]}
        numberOfLines={1}
      >
        {name}
      </Text>
      <Text style={[styles.amount, { color: colors.textStrong }]}>
        {formatCurrency(amount)}
      </Text>
      <Text style={[styles.daysLabel, { color: colors.textMuted }]}>
        {daysLabel}
      </Text>
    </View>
  );
});

// ─── UpcomingRecurrings ───────────────────────────────────────────────────────

export const UpcomingRecurrings = memo(function UpcomingRecurrings({
  recurrings,
  onViewAll,
}: UpcomingRecurringsProps) {
  const colors = useTheme();

  if (recurrings.length === 0) {
    return null;
  }

  const todayDay = getTodayDay();

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.header}>
        <Text style={[styles.headerLabel, { color: colors.textMuted }]}>
          UPCOMING
        </Text>
        <Pressable onPress={onViewAll}>
          <Text style={[styles.viewAll, { color: colors.textStrong }]}>
            Recurrings ›
          </Text>
        </Pressable>
      </View>

      {/* Horizontal scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {recurrings.map(item => (
          <RecurringItem
            key={item.id}
            emoji={item.emoji}
            name={item.name}
            amount={item.amount}
            daysUntilDue={item.expectedDay - todayDay}
          />
        ))}
      </ScrollView>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  headerLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  viewAll: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  item: {
    width: 100,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.md,
  },
  emoji: {
    fontSize: FontSize.xxl,
    marginBottom: 6,
  },
  name: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
    width: '100%',
  },
  amount: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 2,
  },
  daysLabel: {
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
});
