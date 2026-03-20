import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import Animated from 'react-native-reanimated';
import type { AnimatedStyle } from 'react-native-reanimated';
import { View, StyleSheet } from '../../components/ui';
import { useTheme } from '../../hooks/useTheme';
import { useShimmer } from '../../hooks/useShimmer';
import { useTransactions } from '../transactions/hooks/useTransactions';
import { useCategories } from '../categories/hooks/useCategories';
import { useRecurrings } from '../recurrings/hooks/useRecurrings';
import { calculateCategorySpending, currentMonthString } from '../categories/utils';
import { Recurring } from '../../types';
import { SpendingChart } from './components/SpendingChart';
import { ReviewCard } from './components/ReviewCard';
import { UpcomingRecurrings } from './components/UpcomingRecurrings';
import { BudgetScroll } from './components/BudgetScroll';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DashboardScreenProps {
  onNavigate: (tabId: string) => void;
}

// ─── ShimmerPlaceholder ───────────────────────────────────────────────────────

function ShimmerPlaceholder({ shimmerStyle }: { shimmerStyle: AnimatedStyle }) {
  const colors = useTheme();
  return (
    <View style={styles.shimmerContainer}>
      <Animated.View style={[styles.shimmerBlock, { backgroundColor: colors.textMuted }, shimmerStyle]} />
      <Animated.View style={[styles.shimmerBlock, { backgroundColor: colors.textMuted }, shimmerStyle]} />
      <Animated.View style={[styles.shimmerBlock, { backgroundColor: colors.textMuted }, shimmerStyle]} />
    </View>
  );
}

// ─── DashboardScreen ──────────────────────────────────────────────────────────

export function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const colors = useTheme();
  const { shimmerStyle } = useShimmer();

  const { transactions, isLoading: txLoading } = useTransactions();
  const { categories, isLoading: catLoading } = useCategories();
  const { recurrings, isLoading: recLoading } = useRecurrings();
  const isLoading = txLoading || catLoading || recLoading;

  const currentMonth = useMemo(() => currentMonthString(), []);

  const lastMonth = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    return m === 1
      ? `${y - 1}-12`
      : `${y}-${String(m - 1).padStart(2, '0')}`;
  }, [currentMonth]);

  const thisMonthTxns = useMemo(() =>
    transactions.filter(t => t.type === 'regular' && !t.isExcluded && t.date.startsWith(currentMonth)),
    [transactions, currentMonth]
  );

  const lastMonthTxns = useMemo(() =>
    transactions.filter(t => t.type === 'regular' && !t.isExcluded && t.date.startsWith(lastMonth)),
    [transactions, lastMonth]
  );

  const last3DayGroups = useMemo(() => {
    const today = new Date();
    const dates = [0, 1, 2].map(offset => {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      return d.toISOString().slice(0, 10); // "YYYY-MM-DD"
    });
    return dates
      .map(date => ({
        date,
        transactions: transactions.filter(
          t => t.date === date && t.type === 'regular' && !t.isExcluded
        ),
        categories,
      }))
      .filter(g => g.transactions.length > 0);
  }, [transactions, categories]);

  const categorySpends = useMemo(() =>
    calculateCategorySpending(transactions, categories, currentMonth),
    [transactions, categories, currentMonth]
  );

  const unpaidRecurrings = useMemo(() =>
    (recurrings.filter(r => !r.isPaid) as Recurring[]).sort((a, b) => a.expectedDay - b.expectedDay),
    [recurrings]
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Blue strip behind the spending card — same pattern as CategoriesScreen */}
      <View style={[styles.blueStrip, { backgroundColor: colors.headerBg }]} />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {isLoading ? <ShimmerPlaceholder shimmerStyle={shimmerStyle} /> : (
          <>
            <SpendingChart thisMonthTransactions={thisMonthTxns} lastMonthTransactions={lastMonthTxns} />
            <ReviewCard dayGroups={last3DayGroups} onViewAll={() => onNavigate('transactions')} />
            <BudgetScroll categorySpends={categorySpends} onViewAll={() => onNavigate('categories')} />
            <UpcomingRecurrings recurrings={unpaidRecurrings} onViewAll={() => onNavigate('recurrings')} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  blueStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  shimmerContainer: {
    padding: 16,
    gap: 12,
    marginTop: 8,
  },
  shimmerBlock: {
    borderRadius: 12,
    height: 120,
  },
});
