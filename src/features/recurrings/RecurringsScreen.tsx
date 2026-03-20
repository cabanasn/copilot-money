import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../components/ui';
import { EmptyState } from '../../components/ui/EmptyState';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { useShimmer } from '../../hooks/useShimmer';
import { Typography } from '../../theme/typography';
import { useRecurrings } from './hooks/useRecurrings';
import { calculateRecurringSummary } from './utils';
import { SummaryCard } from './components/SummaryCard';
import { RecurringCard } from './components/RecurringCard';

// ─── RecurringsScreen ─────────────────────────────────────────────────────────

export function RecurringsScreen() {
  const colors = useTheme();

  // ── Data from SQLite ───────────────────────────────────────────────────────
  const { recurrings, isLoading } = useRecurrings();

  // ── Shimmer ────────────────────────────────────────────────────────────────
  const { shimmerStyle } = useShimmer();

  // ── Derived data ───────────────────────────────────────────────────────────
  const summary = useMemo(() => calculateRecurringSummary(recurrings), [recurrings]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Absolute blue strip — behind the summary card */}
      <View style={[styles.blueStrip, { backgroundColor: colors.headerBg }]} />

      {isLoading ? (
        <View style={styles.shimmerContainer}>
          <Animated.View
            style={[styles.shimmerCard, { backgroundColor: colors.textMuted }, shimmerStyle]}
          />
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={styles.shimmerOuter}>
              <Animated.View
                style={[styles.shimmerInner, { backgroundColor: colors.textMuted }, shimmerStyle]}
              />
            </View>
          ))}
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <SummaryCard
            leftToPay={summary.leftToPay}
            totalPaid={summary.totalPaid}
            progressPercent={summary.progressPercent}
          />

          {/* Section header */}
          <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
            THIS MONTH
          </Text>

          {/* 3-column grid — inline map, no FlatList (avoids VirtualizedList nesting) */}
          {recurrings.length === 0 ? (
            <EmptyState message="No recurring payments" />
          ) : (
            <View style={styles.grid}>
              {recurrings.map(r => (
                <RecurringCard
                  key={r.id}
                  id={r.id}
                  name={r.name}
                  emoji={r.emoji}
                  amount={r.amount}
                  expectedDay={r.expectedDay}
                  isPaid={r.isPaid}
                />
              ))}
            </View>
          )}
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
  content: {},
  sectionHeader: {
    fontSize: 10,
    fontFamily: Typography.semibold,
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  // ── Shimmer ────────────────────────────────────────────────────────────────
  shimmerContainer: {
    padding: 12,
    gap: 8,
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  shimmerCard: {
    width: '100%',
    height: 110,
    borderRadius: 10,
    marginBottom: 8,
  },
  shimmerOuter: {
    width: '33.33%',
    padding: 4,
  },
  shimmerInner: {
    height: 110,
    borderRadius: 12,
  },
});
