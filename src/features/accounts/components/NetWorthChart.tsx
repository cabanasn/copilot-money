import { useCallback, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, Pressable } from '../../../components/ui';
import { LineChart } from 'react-native-gifted-charts';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatCurrency } from '../utils';

// ─── Constants ────────────────────────────────────────────────────────────────

// Chart color is always the semantic positive color — not theme-structural
const CHART_GREEN = '#27AE60';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Timeframe = '1W' | '1M' | '3M' | '6M' | '1Y';

export const TIMEFRAMES: Timeframe[] = ['1W', '1M', '3M', '6M', '1Y'];

interface NetWorthChartProps {
  netWorth: number;
  changeAmount: number;
  changePercent: number;
  netWorthSeries: number[];
  dates: string[];
  timeframe: Timeframe;
  onTimeframeChange: (t: Timeframe) => void;
  onScrubChange: (index: number | null) => void;
}

// ─── NetWorthChart ────────────────────────────────────────────────────────────

export function NetWorthChart({
  netWorth,
  changeAmount,
  changePercent,
  netWorthSeries,
  timeframe,
  onTimeframeChange,
  onScrubChange,
}: NetWorthChartProps) {
  const colors = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 24; // 12px card margin each side

  const isPositive = changePercent >= 0;
  const changeArrow = isPositive ? '↗' : '↘';
  const changePillBg = isPositive ? colors.positiveBg : colors.negativeBg;
  const changePillText = isPositive ? colors.positiveColor : colors.negativeColor;

  const chartData = useMemo(
    () => netWorthSeries.map(value => ({ value })),
    [netWorthSeries]
  );

  const handleTimeframePress = useCallback(
    (t: Timeframe) => onTimeframeChange(t),
    [onTimeframeChange]
  );

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBg, shadowColor: colors.shadowColor }]}>
      {/* Header: centered net worth + change pill */}
      <Text style={[styles.label, { color: colors.textMuted }]}>Net worth</Text>
      <Text style={[styles.value, { color: colors.textStrong }]}>
        {formatCurrency(netWorth)}
      </Text>
      <View style={[styles.changePill, { backgroundColor: changePillBg }]}>
        <Text style={[styles.changeText, { color: changePillText }]}>
          {changeArrow} {Math.abs(changePercent).toFixed(2)}%
        </Text>
      </View>

      {/* Chart — full card width, yAxisWidth 0 so no reserved space on left */}
      <View style={styles.chartWrapper}>
        <LineChart
          areaChart
          gradientDirection="vertical"
          curved
          data={chartData}
          width={chartWidth}
          height={80}
          yAxisWidth={0}
          color={CHART_GREEN}
          startFillColor={CHART_GREEN}
          endFillColor={CHART_GREEN}
          startOpacity={0.2}
          endOpacity={0}
          hideDataPoints
          hideYAxisText
          yAxisColor="transparent"
          xAxisColor="transparent"
          hideRules
          noOfSections={4}
          initialSpacing={0}
          endSpacing={0}
          pointerConfig={{
            pointerStripHeight: 160,
            pointerStripColor: colors.text + '30',
            pointerStripWidth: 1,
            pointerColor: CHART_GREEN,
            radius: 5,
            activatePointersOnLongPress: false,
            autoAdjustPointerLabelPosition: false,
            hidePointerDataPointForMissingValues: true,
            onPointerChange: (items: Array<{ index?: number }>) => {
              const index = items[0]?.index ?? null;
              onScrubChange(typeof index === 'number' ? index : null);
            },
          }}
          testID="net-worth-chart"
        />
      </View>

      {/* Timeframe pills */}
      <View style={styles.pills}>
        {TIMEFRAMES.map(t => {
          const isActive = t === timeframe;
          return (
            <Pressable
              key={t}
              onPress={() => handleTimeframePress(t)}
              style={[
                styles.pill,
                isActive && { backgroundColor: colors.headerBg },
              ]}
              testID={`timeframe-pill-${t}`}
            >
              <Text
                style={[
                  styles.pillText,
                  isActive ? { color: colors.cardBg } : { color: colors.text + 'AA' },
                ]}
              >
                {t}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 20,
    paddingTop: 16,
    paddingBottom: 10,
    borderRadius: 10,
    alignItems: 'center',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  label: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    marginBottom: 2,
  },
  value: {
    fontSize: 20,
    fontFamily: Typography.bold,
    marginBottom: 6,
  },
  changePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  changeText: {
    fontSize: FontSize.sm,
    fontFamily: Typography.semibold,
  },
  chartWrapper: {
    width: '100%',
  },
  pills: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginTop: 4,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  pillText: {
    fontSize: FontSize.sm,
    fontFamily: Typography.semibold,
  },
  pillTextActive: {},
});
