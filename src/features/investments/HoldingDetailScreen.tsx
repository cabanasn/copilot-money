// src/features/investments/HoldingDetailScreen.tsx

import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/ui';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useTheme } from '../../hooks/useTheme';
import { Typography, FontSize } from '../../theme/typography';
import {
  filterByTimeframe,
  formatAllocation,
  formatPrice,
  formatQuantity,
  holdingTypeLabel,
  type Timeframe,
} from './utils';
import type { HoldingDisplay } from '../../types';
import { PriceChart } from './components/PriceChart';

// ─── Ref Type ─────────────────────────────────────────────────────────────────

export type HoldingDetailSheetRef = {
  present: (holding: HoldingDisplay) => void;
};

// ─── HoldingDetailScreen ──────────────────────────────────────────────────────

export const HoldingDetailScreen = forwardRef<HoldingDetailSheetRef>(
  function HoldingDetailSheet(_, ref) {
    const colors = useTheme();
    const bottomSheetRef = useRef<BottomSheetModal>(null);

    const [holding, setHolding] = useState<HoldingDisplay | null>(null);
    const [timeframe, setTimeframe] = useState<Timeframe>('3M');
    const [scrubbedIndex, setScrubbedIndex] = useState<number | null>(null);

    useImperativeHandle(ref, () => ({
      present: (h: HoldingDisplay) => {
        setHolding(h);
        setTimeframe('3M');
        setScrubbedIndex(null);
        bottomSheetRef.current?.present();
      },
    }));

    const filteredHistory = useMemo(
      () => (holding ? filterByTimeframe(holding.priceHistory, timeframe) : []),
      [holding, timeframe],
    );

    const isScrubbing = scrubbedIndex !== null && filteredHistory.length > 0;

    const displayPrice = isScrubbing
      ? filteredHistory[scrubbedIndex!].close
      : (holding?.lastPrice ?? 0);

    const displayDayChangePct = isScrubbing
      ? filteredHistory[0].close !== 0
        ? ((filteredHistory[scrubbedIndex!].close - filteredHistory[0].close) /
            filteredHistory[0].close) *
          100
        : 0
      : (holding?.dayChangePercent ?? 0);

    const changeIsPositive = displayDayChangePct >= 0;
    const changeColor = changeIsPositive ? colors.positiveColor : colors.negativeColor;
    const changeArrow = changeIsPositive ? '↗' : '↘';

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
      ),
      [],
    );

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        snapPoints={['90%']}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: colors.cardBg }}
        handleIndicatorStyle={{ backgroundColor: colors.textMuted }}
      >
        <BottomSheetScrollView
          contentContainerStyle={[styles.container, { backgroundColor: colors.cardBg }]}
          showsVerticalScrollIndicator={false}
        >
          {holding && (
            <>
              {/* ── Header ── */}
              <View style={styles.headerSection}>
                <Text style={[styles.ticker, { color: colors.textMuted }]}>
                  {holding.ticker}
                </Text>

                <Text style={[styles.name, { color: colors.textStrong }]}>
                  {holding.name}
                </Text>

                <View
                  style={[
                    styles.typeBadge,
                    { borderColor: colors.textMuted + '50', backgroundColor: colors.background },
                  ]}
                >
                  <Text style={[styles.typeBadgeText, { color: colors.textMuted }]}>
                    {holdingTypeLabel(holding.type)}
                  </Text>
                </View>

                <Text style={[styles.changePercent, { color: changeColor }]}>
                  {changeArrow} {Math.abs(displayDayChangePct).toFixed(2)}%
                </Text>

                <Text style={[styles.price, { color: colors.textStrong }]}>
                  {formatPrice(displayPrice)}
                </Text>

                <Text style={[styles.priceSubtitle, { color: colors.textMuted }]}>
                  Last price
                </Text>
              </View>

              {/* ── Chart ── */}
              <PriceChart
                priceHistory={holding.priceHistory}
                timeframe={timeframe}
                onTimeframeChange={setTimeframe}
                onScrubChange={setScrubbedIndex}
              />

              {/* ── Positions ── */}
              <View
                style={[styles.positionsSection, { borderTopColor: colors.textMuted + '25' }]}
              >
                <Text style={[styles.positionsHeader, { color: colors.textMuted }]}>
                  POSITIONS
                </Text>

                <View style={styles.positionRow}>
                  <Text style={[styles.positionLabel, { color: colors.textMuted }]}>
                    Quantity
                  </Text>
                  <Text style={[styles.positionValue, { color: colors.textStrong }]}>
                    {formatQuantity(holding.quantity)}
                  </Text>
                </View>

                <View style={styles.positionRow}>
                  <Text style={[styles.positionLabel, { color: colors.textMuted }]}>
                    Your Equity
                  </Text>
                  <Text style={[styles.positionValue, { color: colors.textStrong }]}>
                    {formatPrice(holding.equity)}
                  </Text>
                </View>

                <View style={styles.positionRow}>
                  <Text style={[styles.positionLabel, { color: colors.textMuted }]}>
                    Allocation
                  </Text>
                  <Text style={[styles.positionValue, { color: colors.textStrong }]}>
                    {formatAllocation(holding.allocationPercent)}
                  </Text>
                </View>
              </View>
            </>
          )}
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  },
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    paddingBottom: 48,
  },

  // Header
  headerSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 20,
  },
  ticker: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  name: {
    fontSize: 26,
    fontFamily: Typography.bold,
    textAlign: 'center',
    marginBottom: 4,
  },
  typeBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 3,
    marginBottom: 24, // gap between identity group and price group
  },
  typeBadgeText: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
  },
  changePercent: {
    fontSize: FontSize.base,
    fontFamily: Typography.semibold,
    marginBottom: 2,
  },
  price: {
    fontSize: 36,
    fontFamily: Typography.bold,
    marginBottom: 2,
  },
  priceSubtitle: {
    fontSize: FontSize.sm,
    fontFamily: Typography.regular,
  },

  // Positions
  positionsSection: {
    marginTop: 24,
    paddingHorizontal: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 20,
  },
  positionsHeader: {
    fontSize: FontSize.xs,
    fontFamily: Typography.semibold,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 16,
  },
  positionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  positionLabel: {
    fontSize: FontSize.base,
    fontFamily: Typography.regular,
  },
  positionValue: {
    fontSize: FontSize.base,
    fontFamily: Typography.semibold,
  },
});
