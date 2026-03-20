import { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, Pressable } from '../../../components/ui';
import { LineChart } from 'react-native-gifted-charts';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { filterByTimeframe, Timeframe, TIMEFRAMES } from '../utils';
import type { PricePoint } from '../../../types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PriceChartProps {
  priceHistory: PricePoint[];
  timeframe: Timeframe;
  onTimeframeChange: (t: Timeframe) => void;
  onScrubChange: (index: number | null) => void;
}

// ─── PriceChart ───────────────────────────────────────────────────────────────

export function PriceChart({
  priceHistory,
  timeframe,
  onTimeframeChange,
  onScrubChange,
}: PriceChartProps) {
  const colors = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 32;

  const { lineColor, chartData } = useMemo(() => {
    const filtered = filterByTimeframe(priceHistory, timeframe);

    let lineColor = colors.positiveColor;
    if (filtered.length >= 2) {
      const first = filtered[0].close;
      const last = filtered[filtered.length - 1].close;
      lineColor = last > first ? colors.positiveColor : colors.negativeColor;
    }

    // Normalize to 0–100 so variation fills the chart height.
    // (Same technique as Sparkline — raw prices like $0–$18,000 look flat otherwise.)
    const closes = filtered.map(p => p.close);
    const minVal = closes.length ? Math.min(...closes) : 0;
    const maxVal = closes.length ? Math.max(...closes) : 100;
    const range = maxVal - minVal || 1;

    const chartData = filtered.map(p => ({ value: ((p.close - minVal) / range) * 100 }));

    return { lineColor, chartData };
  }, [priceHistory, timeframe]);
  const activePillStyle = { backgroundColor: colors.headerBg };
  const activePillTextStyle = { color: colors.cardBg };
  const inactivePillTextStyle = { color: colors.text + 'AA' };

  return (
    <View style={styles.container}>
      {/* Chart */}
      <View style={styles.chartWrapper}>
        <LineChart
          areaChart
          gradientDirection="vertical"
          curved
          data={chartData}
          width={chartWidth}
          height={60}
          color={lineColor}
          startFillColor={lineColor}
          endFillColor={lineColor}
          startOpacity={0.2}
          endOpacity={0}
          thickness={2}
          hideDataPoints
          hideYAxisText
          yAxisColor="transparent"
          yAxisWidth={0}
          xAxisColor="transparent"
          hideRules
          initialSpacing={0}
          endSpacing={0}
          pointerConfig={
            {
              pointerStripHeight: 60,
              pointerStripColor: colors.text + '30',
              pointerStripWidth: 1,
              pointerColor: lineColor,
              radius: 5,
              activatePointersOnLongPress: false,
              autoAdjustPointerLabelPosition: false,
              hidePointerDataPointForMissingValues: true,
              // onPointerChange is a runtime-supported callback not yet in gifted-charts-core typedefs
              onPointerChange: (items: Array<{ index?: number }>) => {
                const index = items[0]?.index ?? null;
                onScrubChange(typeof index === 'number' ? index : null);
              },
            } as any
          }
        />
      </View>

      {/* Timeframe pills */}
      <View style={styles.pills}>
        {TIMEFRAMES.map(t => {
          const isActive = t === timeframe;
          return (
            <Pressable
              key={t}
              onPress={() => onTimeframeChange(t)}
              style={[styles.pill, isActive && activePillStyle]}
              testID={`timeframe-pill-${t}`}
            >
              <Text
                style={[
                  styles.pillText,
                  isActive ? activePillTextStyle : inactivePillTextStyle,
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
  container: {
    width: '100%',
  },
  chartWrapper: {
    width: '100%',
  },
  xLabel: {
    fontSize: 10,
    fontFamily: Typography.regular,
  },
  pills: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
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
});
