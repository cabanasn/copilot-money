import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { getMonthLabel } from '../utils';

// ─── Props ────────────────────────────────────────────────────────────────────

interface MonthSelectorProps {
  month: string;      // "YYYY-MM"
  onPrev: () => void;
  onNext: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
}

// ─── MonthSelector ────────────────────────────────────────────────────────────

export function MonthSelector({ month, onPrev, onNext, canGoPrev, canGoNext }: MonthSelectorProps) {
  const colors = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPrev}
        disabled={!canGoPrev}
        style={{ opacity: canGoPrev ? 1 : 0.3 }}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        testID="month-prev-button"
      >
        <Text style={[styles.arrow, { color: colors.text }]}>◄</Text>
      </TouchableOpacity>

      <Text style={[styles.label, { color: colors.textStrong }]}>
        {getMonthLabel(month)}
      </Text>

      <TouchableOpacity
        onPress={onNext}
        disabled={!canGoNext}
        style={{ opacity: canGoNext ? 1 : 0.3 }}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        testID="month-next-button"
      >
        <Text style={[styles.arrow, { color: colors.text }]}>►</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    gap: 10,
  },
  arrow: {
    fontSize: FontSize.sm,
    fontFamily: Typography.semibold,
  },
  label: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    minWidth: 110,
    textAlign: 'center',
  },
});
