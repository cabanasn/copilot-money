import { useMemo } from 'react';
import { Dimensions } from 'react-native';
import Svg, { Path, Line, Circle } from 'react-native-svg';
import { View, Text, StyleSheet } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { FontSize } from '../../../theme/typography';
import { BorderRadius } from '../../../theme/spacing';
import { formatCurrency } from '../../categories/utils';
import { Transaction } from '../../../types';

interface SpendingChartProps {
  thisMonthTransactions: Transaction[];
  lastMonthTransactions: Transaction[];
}

const formatWhole = (value: number) =>
  '$' + Math.round(value).toLocaleString('en-US');

const { width: screenWidth } = Dimensions.get('window');
// card: marginHorizontal 16 + paddingHorizontal 16 each side = 64
const W = screenWidth - 64;
const H = 80;
const VPAD = 8; // vertical padding so lines don't clip at top/bottom

export function SpendingChart({ thisMonthTransactions, lastMonthTransactions }: SpendingChartProps) {
  const colors = useTheme();

  const now = new Date();
  const today = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  const thisMonthTotal = useMemo(
    () => thisMonthTransactions.reduce((s, t) => s + t.amount, 0),
    [thisMonthTransactions],
  );

  const lastMonthTotal = useMemo(
    () => lastMonthTransactions.reduce((s, t) => s + t.amount, 0),
    [lastMonthTransactions],
  );

  // Y-axis: both lines share the same scale
  const maxValue = Math.max(thisMonthTotal, lastMonthTotal, 1);

  // Convert a (day index 0-based, value) pair to SVG coordinates
  // Day 0 → x=0, day daysInMonth-1 → x=W
  // Value 0 → y=H, value maxValue → y=0
  const toX = (dayIdx: number) => (dayIdx / (daysInMonth - 1)) * W;
  const toY = (value: number) => VPAD + (1 - value / maxValue) * (H - VPAD * 2);

  // Actual spending: cumulative by day, only up to today
  const actualPoints = useMemo(() => {
    const byDay: Record<number, number> = {};
    for (const t of thisMonthTransactions) {
      const day = parseInt(t.date.slice(8, 10), 10);
      byDay[day] = (byDay[day] ?? 0) + t.amount;
    }
    let cumulative = 0;
    return Array.from({ length: today }, (_, i) => {
      cumulative += byDay[i + 1] ?? 0;
      return { x: toX(i), y: toY(cumulative) };
    });
    // toX/toY are stable (closures over module-level constants and maxValue)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thisMonthTransactions, today, maxValue]);

  // SVG polyline path string: M x0,y0 L x1,y1 L x2,y2 ...
  const actualPath = useMemo(() => {
    if (actualPoints.length === 0) return '';
    const [first, ...rest] = actualPoints;
    return `M ${first.x} ${first.y}` + rest.map(p => ` L ${p.x} ${p.y}`).join('');
  }, [actualPoints]);

  const lastPoint = actualPoints[actualPoints.length - 1];

  // Baseline: straight line from (0, $0) to (W, lastMonthTotal)
  const baselineX1 = 0;
  const baselineY1 = toY(0); // $0 at start of month
  const baselineX2 = W;
  const baselineY2 = toY(lastMonthTotal);

  const expectedToday = lastMonthTotal * (today / daysInMonth);
  const diff = expectedToday - thisMonthTotal;
  const isUnder = diff >= 0;
  const accentColor = isUnder ? '#22C55E' : '#EF4444';
  const pillLabel = `${formatCurrency(Math.abs(diff))} ${isUnder ? 'under' : 'over'}`;

  // Pill: just above and to the right of the endpoint dot, clamped to chart bounds
  const pillLeft = lastPoint ? Math.min(lastPoint.x + 4, W - 92) : 0;
  const pillTop = lastPoint ? Math.max(0, lastPoint.y - 24) : 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBg }]}>
      <Text style={[styles.amountLabel, { color: colors.textStrong }]}>
        {formatWhole(thisMonthTotal)} spent
      </Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        {formatWhole(lastMonthTotal)} spent last month
      </Text>

      <View style={styles.chartContainer}>
        <Svg width={W} height={H}>
          {/* Baseline: dotted diagonal from $0 to lastMonthTotal */}
          <Line
            x1={baselineX1}
            y1={baselineY1}
            x2={baselineX2}
            y2={baselineY2}
            stroke={colors.textMuted}
            strokeWidth={1.5}
            strokeDasharray="5,4"
          />

          {/* Actual spending path — only up to today */}
          {actualPath ? (
            <Path
              d={actualPath}
              stroke={accentColor}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}

          {/* Dot at today's endpoint */}
          {lastPoint ? (
            <Circle
              cx={lastPoint.x}
              cy={lastPoint.y}
              r={4}
              fill={accentColor}
            />
          ) : null}
        </Svg>

        {/* Pill near the endpoint dot */}
        {lastPoint ? (
          <View style={[styles.pill, { backgroundColor: accentColor, left: pillLeft, top: pillTop }]}>
            <Text style={styles.pillText}>{pillLabel}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 24,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
  },
  amountLabel: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    marginBottom: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginBottom: 12,
    textAlign: 'center',
  },
  chartContainer: {
    height: H,
    position: 'relative',
  },
  pill: {
    position: 'absolute',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
