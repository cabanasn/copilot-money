import { memo, useMemo } from 'react';
import { LineChart } from 'react-native-gifted-charts';
import { useTheme } from '../../../hooks/useTheme';
import type { PricePoint } from '../../../types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SparklineProps {
  priceHistory: PricePoint[];
  lineColor?: string; // overrides computed color; pass based on dayChangePercent
  testID?: string;
}

// ─── Sparkline ────────────────────────────────────────────────────────────────

function SparklineComponent({ priceHistory, lineColor: lineColorProp, testID = 'sparkline' }: SparklineProps) {
  const colors = useTheme();
  const { chartData, computedColor } = useMemo(() => {
    if (priceHistory.length === 0) return { chartData: [], lineColor: colors.negativeColor };

    const closes = priceHistory.map(p => p.close);
    const minVal = Math.min(...closes);
    const maxVal = Math.max(...closes);
    const range = maxVal - minVal || 1;

    // Normalize to 0–100 so variation fills the full 30px chart height.
    // gifted-charts starts y-axis at 0 by default, so without normalization
    // prices like $17,500–$18,000 appear as a flat line at the top.
    const data = closes.map(v => ({ value: ((v - minVal) / range) * 100 }));
    const computedColor =
      closes[closes.length - 1] > closes[0] ? colors.positiveColor : colors.negativeColor;

    return { chartData: data, computedColor };
  }, [priceHistory, colors.positiveColor, colors.negativeColor]);

  const lineColor = lineColorProp ?? computedColor;

  if (priceHistory.length === 0) return null;

  return (
    <LineChart
      data={chartData}
      width={80}
      height={30}
      curved
      color={lineColor}
      thickness={1.5}
      hideDataPoints
      hideYAxisText
      yAxisColor="transparent"
      yAxisWidth={0}
      xAxisColor="transparent"
      hideRules
      initialSpacing={0}
      endSpacing={0}
      testID={testID}
    />
  );
}

export const Sparkline = memo(SparklineComponent);
