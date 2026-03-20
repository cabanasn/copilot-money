import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, Pressable } from '../../components/ui';
import { EmptyState } from '../../components/ui/EmptyState';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { useShimmer } from '../../hooks/useShimmer';
import { Typography, FontSize } from '../../theme/typography';
import type { HoldingDisplay } from '../../types';
import { useHoldings } from './hooks/useHoldings';
import { sortHoldings, DEFAULT_DIRS } from './utils';
import type { SortMode, SortDir } from './utils';
import { HoldingRow } from './components/HoldingRow';
import { HoldingDetailScreen } from './HoldingDetailScreen';
import type { HoldingDetailSheetRef } from './HoldingDetailScreen';
import { SortPicker } from './components/SortPicker';
import type { SortPickerRef } from './components/SortPicker';

// ─── Sort label map ───────────────────────────────────────────────────────────

const SORT_LABELS: Record<SortMode, string> = {
  lastPrice: 'LAST PRICE',
  equity: 'YOUR EQUITY',
  dayChangePct: 'DAY CHANGE %',
  name: 'NAME',
};

// ─── InvestmentsScreen ────────────────────────────────────────────────────────

export function InvestmentsScreen() {
  const colors = useTheme();

  // ── State ──────────────────────────────────────────────────────────────────
  const [shimmerDone, setShimmerDone] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('lastPrice');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // ── DB data ────────────────────────────────────────────────────────────────
  const { holdings, isLoading: dbLoading } = useHoldings();

  // ── Loading: show shimmer for at least 300ms AND until DB is ready ─────────
  const isLoading = !shimmerDone || dbLoading;
  useEffect(() => {
    const id = setTimeout(() => setShimmerDone(true), 300);
    return () => clearTimeout(id);
  }, []);

  // ── Shimmer ────────────────────────────────────────────────────────────────
  const { shimmerStyle } = useShimmer();

  // ── Derived data ───────────────────────────────────────────────────────────
  const sortedHoldings = useMemo(
    () => sortHoldings(holdings, sortMode, sortDir),
    [holdings, sortMode, sortDir],
  );

  // ── Refs ───────────────────────────────────────────────────────────────────
  const sortPickerRef = useRef<SortPickerRef>(null);
  const detailSheetRef = useRef<HoldingDetailSheetRef>(null);

  // ── Render callbacks ───────────────────────────────────────────────────────
  const renderItem = useCallback(
    (item: HoldingDisplay) => (
      <HoldingRow
        key={item.id}
        holding={item}
        sortMode={sortMode}
        onPress={() => detailSheetRef.current?.present(item)}
      />
    ),
    [sortMode],
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {isLoading ? (
        // ── Shimmer ──────────────────────────────────────────────────────────
        <View style={styles.shimmerContainer} testID="investments-shimmer">
          {/* Section header placeholder */}
          <Animated.View
            style={[styles.shimmerHeader, { backgroundColor: colors.textMuted }, shimmerStyle]}
          />
          {/* 6 skeleton rows */}
          {Array.from({ length: 6 }).map((_, i) => (
            <Animated.View
              key={i}
              style={[styles.shimmerRow, { backgroundColor: colors.textMuted }, shimmerStyle]}
            />
          ))}
        </View>
      ) : holdings.length === 0 ? (
        // ── Empty state ──────────────────────────────────────────────────────
        <EmptyState
          title="No holdings yet"
          message="Your investment portfolio will appear here"
        />
      ) : (
        // ── List view ────────────────────────────────────────────────────────
        <View style={styles.listContainer}>
          {/* Section header */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionHeaderLabel, { color: colors.textStrong }]}>
              Holdings
            </Text>
            <View style={styles.sectionHeaderRight}>
              <Text style={[styles.sortLabel, { color: colors.textMuted }]}>
                {SORT_LABELS[sortMode]}
              </Text>
              <Pressable
                testID="sort-icon-button"
                onPress={() => sortPickerRef.current?.present()}
                hitSlop={8}
              >
                <Text style={[styles.sortIcon, { color: colors.textStrong }]}>≡</Text>
              </Pressable>
            </View>
          </View>

          {/* Holdings list */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {sortedHoldings.map(renderItem)}
          </ScrollView>

          {/* Sort picker (bottom sheet) */}
          <SortPicker
            ref={sortPickerRef}
            activeMode={sortMode}
            activeDir={sortDir}
            onSelect={(mode, dir) => {
              setSortMode(mode);
              setSortDir(dir);
            }}
          />

          {/* Holding detail (bottom sheet) */}
          <HoldingDetailScreen ref={detailSheetRef} />
        </View>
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

  // ── Shimmer ─────────────────────────────────────────────────────────────────
  shimmerContainer: {
    flex: 1,
    padding: 16,
    gap: 10,
  },
  shimmerHeader: {
    height: 20,
    width: '50%',
    borderRadius: 6,
    marginBottom: 8,
  },
  shimmerRow: {
    height: 56,
    borderRadius: 10,
  },

  // ── List view ────────────────────────────────────────────────────────────────
  listContainer: {
    flex: 1,
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 4,
  },
  sectionHeaderLabel: {
    fontSize: FontSize.sm,
    fontFamily: Typography.semibold,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortLabel: {
    fontSize: FontSize.xs,
    fontFamily: Typography.medium,
    letterSpacing: 0.5,
  },
  sortIcon: {
    fontSize: 20,
    fontFamily: Typography.regular,
  },
});
