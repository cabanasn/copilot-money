import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../components/ui';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { useShimmer } from '../../hooks/useShimmer';
import { useCategories } from './hooks/useCategories';
import { useTransactions } from '../transactions/hooks/useTransactions';
import { Typography, FontSize } from '../../theme/typography';
import { BorderRadius } from '../../theme/spacing';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';
import { calculateCategorySpending, currentMonthString, formatCurrency } from './utils';
import { MonthSelector } from './components/MonthSelector';
import { SpendingDonut } from './components/SpendingDonut';
import { CategoryRow } from './components/CategoryRow';

// ─── Helpers ──────────────────────────────────────────────────────────────────

// toMonthString uses local Date parts — NOT toISOString() which returns UTC
// and shifts the month in negative-offset timezones
function toMonthString(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${d.getFullYear()}-${mm}`;
}

// ─── CategoriesScreen ─────────────────────────────────────────────────────────

export function CategoriesScreen() {
  const colors = useTheme();
  const { categories, isLoading: catsLoading } = useCategories();
  const { transactions, isLoading: txLoading } = useTransactions();

  // ── State ──────────────────────────────────────────────────────────────────

  const [selectedMonth, setSelectedMonth] = useState<string>(() => currentMonthString());
  const [selectedSliceId, setSelectedSliceId] = useState<string | null>(null);

  const isLoading = catsLoading || txLoading;

  // ── Shimmer ────────────────────────────────────────────────────────────────

  const { shimmerStyle } = useShimmer();

  // ── Derived values ─────────────────────────────────────────────────────────

  // deps: [transactions]
  const earliestMonth = useMemo(() => {
    const dates = transactions.map(t => t.date.slice(0, 7));
    return dates.reduce((min, d) => (d < min ? d : min), dates[0] ?? currentMonthString());
  }, [transactions]);

  // deps: [transactions, categories, selectedMonth]
  const categorySpends = useMemo(
    () => calculateCategorySpending(transactions, categories, selectedMonth),
    [transactions, categories, selectedMonth],
  );

  // deps: [categorySpends]
  const totalSpent = useMemo(
    () => categorySpends.reduce((sum, s) => sum + s.totalSpent, 0),
    [categorySpends],
  );

  // Donut data with small-slice merging (< 3% → absorbed into Other)
  const donutData = useMemo(() => {
    const large = categorySpends.filter(s => s.percentage >= 3);
    const small = categorySpends.filter(s => s.percentage < 3);

    if (small.length === 0) {
      return large.map(s => ({
        value: s.totalSpent,
        color: s.category.color,
        categoryId: s.category.id,
      }));
    }

    const smallTotal = small.reduce((sum, s) => sum + s.totalSpent, 0);
    const existingOther = large.find(s => s.category.id === 'cat_other');

    const mergedItems = large.map(s => {
      if (s.category.id === 'cat_other') {
        return { value: s.totalSpent + smallTotal, color: s.category.color, categoryId: s.category.id };
      }
      return { value: s.totalSpent, color: s.category.color, categoryId: s.category.id };
    });

    if (!existingOther) {
      mergedItems.push({ value: smallTotal, color: '#AEB6BF', categoryId: 'cat_other_merged' });
    }

    return mergedItems;
  }, [categorySpends]);

  // String comparison valid — "YYYY-MM" is lexicographically chronological
  const canGoPrev = selectedMonth > earliestMonth;
  const canGoNext = selectedMonth < currentMonthString();

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handlePrev = useCallback(() => {
    setSelectedMonth(prev => {
      const [y, m] = prev.split('-').map(Number);
      return toMonthString(new Date(y, m - 2, 1)); // m-2: 1-indexed month → 0-indexed Date
    });
    setSelectedSliceId(null);
  }, []);

  const handleNext = useCallback(() => {
    setSelectedMonth(prev => {
      const [y, m] = prev.split('-').map(Number);
      return toMonthString(new Date(y, m, 1)); // m: 1-indexed + 0-indexed offset = next month
    });
    setSelectedSliceId(null);
  }, []);

  // Toggle: tapping active slice deselects it; empty state guard
  const handleSlicePress = useCallback((id: string | null) => {
    if (totalSpent === 0) return;
    setSelectedSliceId(prev => (prev === id ? null : id));
  }, [totalSpent]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Absolute blue strip — behind the chart card */}
      <View style={[styles.blueStrip, { backgroundColor: colors.headerBg }]} />

      {isLoading ? (
        <View style={styles.shimmerContainer}>
          <Animated.View
            style={[styles.shimmerCard, { backgroundColor: colors.textMuted }, shimmerStyle]}
          />
          {Array.from({ length: 5 }).map((_, i) => (
            <Animated.View
              key={i}
              style={[styles.shimmerRow, { backgroundColor: colors.textMuted }, shimmerStyle]}
            />
          ))}
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Chart card — overlaps blue strip */}
          <View style={[styles.card, { backgroundColor: colors.cardBg, shadowColor: colors.shadowColor }]}>
            {/* Top row: donut (left) + total spent (right) */}
            <View style={styles.cardRow}>
              <View style={styles.donutColumn}>
                <ErrorBoundary>
                  <SpendingDonut
                    data={donutData}
                    selectedSliceId={selectedSliceId}
                    totalSpent={totalSpent}
                    categorySpends={categorySpends}
                    onSlicePress={handleSlicePress}
                  />
                </ErrorBoundary>
              </View>

              {/* Right column: total spent */}
              <View style={styles.totalColumn}>
                {totalSpent === 0 ? (
                  <Text style={[styles.emptyLabel, { color: colors.textMuted }]}>
                    No spending{'\n'}this month
                  </Text>
                ) : (
                  <>
                    <Text style={[styles.totalAmount, { color: colors.textStrong }]}>
                      {formatCurrency(totalSpent)}
                    </Text>
                    <Text style={[styles.totalLabel, { color: colors.textMuted }]}>
                      Total spent
                    </Text>
                  </>
                )}
              </View>
            </View>

            {/* Month selector — inside card, below chart row */}
            <MonthSelector
              month={selectedMonth}
              onPrev={handlePrev}
              onNext={handleNext}
              canGoPrev={canGoPrev}
              canGoNext={canGoNext}
            />
          </View>

          {categorySpends.map(spend => (
            <CategoryRow
              key={spend.category.id}
              name={spend.category.name}
              amount={spend.totalSpent}
              percentage={spend.percentage}
              emoji={spend.category.emoji}
              color={spend.category.color}
            />
          ))}
        </ScrollView>
      )}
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
  content: { paddingHorizontal: 12, paddingBottom: 32 },
  // ── Chart card ─────────────────────────────────────────────────────────────
  card: {
    marginTop: 8,
    marginBottom: 20,
    borderRadius: BorderRadius.md,
    paddingTop: 16,
    paddingBottom: 10,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  donutColumn: {
    flex: 1,
    alignItems: 'center',
  },
  totalColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalAmount: {
    fontSize: 20,
    fontFamily: Typography.bold,
    textAlign: 'center',
    marginBottom: 4,
  },
  totalLabel: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    textAlign: 'center',
  },
  emptyLabel: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    textAlign: 'center',
    lineHeight: 18,
  },
  // ── Shimmer ────────────────────────────────────────────────────────────────
  shimmerContainer: { padding: 12, gap: 10, marginTop: 8 },
  shimmerCard: {
    height: 160,
    borderRadius: BorderRadius.md,
    marginBottom: 8,
  },
  shimmerRow: {
    height: 72,
    borderRadius: BorderRadius.sm,
  },
});
