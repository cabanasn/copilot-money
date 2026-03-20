// src/features/recurrings/components/RecurringCard.tsx
import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import { formatCurrencyCard, formatOrdinalDay } from '../utils';

interface RecurringCardProps {
  id: string;
  name: string;
  emoji: string;
  amount: number;
  expectedDay: number;
  isPaid: boolean;
}

export const RecurringCard = memo(function RecurringCard({
  name,
  emoji,
  amount,
  expectedDay,
  isPaid,
}: RecurringCardProps) {
  const colors = useTheme();

  return (
    <View style={styles.outer}>
      {/* Shadow wrapper — cannot have overflow:hidden or shadow gets clipped on iOS */}
      <View style={[styles.card, { backgroundColor: colors.cardBg, shadowColor: colors.shadowColor }]}>
        {/* Inner clip — clips badge triangle at the rounded corner */}
        <View style={styles.cardClip}>
          {isPaid ? (
            <View style={styles.badgeContainer}>
              <View style={[styles.badgeTriangle, { borderTopColor: colors.positiveColor }]} />
              <Text style={[styles.badgeTick, { color: colors.textOnColor }]}>✓</Text>
            </View>
          ) : null}

          <Text style={[styles.emoji, { color: colors.textStrong }]}>{emoji}</Text>
          <Text
            style={[styles.name, { color: colors.textStrong }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {name}
          </Text>
          <Text style={[styles.amount, { color: colors.textStrong }]}>
            {formatCurrencyCard(amount)}
          </Text>
          <Text style={[styles.day, { color: colors.textMuted }]}>
            {formatOrdinalDay(expectedDay)}
          </Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  // outer wrapper carries the 33.33% width + padding=4 gap strategy
  outer: {
    width: '33.33%',
    padding: 4,
  },
  card: {
    borderRadius: 12,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  // Inner clip: same radius + overflow:hidden so the badge triangle is clipped at the corner.
  // Padding and alignment live here (not on card) to keep content inside the clipped area.
  cardClip: {
    borderRadius: 12,
    overflow: 'hidden',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  badgeContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 28,
    height: 28,
  },
  // Border trick: width:0 height:0 + borderTop + borderLeft(transparent) = top-right triangle
  badgeTriangle: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderTopWidth: 28,
    // borderTopColor set inline (dynamic positiveColor)
    borderLeftWidth: 28,
    borderLeftColor: 'transparent',
  },
  badgeTick: {
    position: 'absolute',
    top: 2,
    right: 3,
    fontSize: 10,
    fontFamily: Typography.bold,
  },
  emoji: {
    fontSize: FontSize.xxl,
    marginBottom: 6,
  },
  name: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    textAlign: 'center',
    marginBottom: 2,
  },
  amount: {
    fontSize: FontSize.sm,
    fontFamily: Typography.bold,
    textAlign: 'center',
    marginBottom: 2,
  },
  day: {
    fontSize: FontSize.xs,
    fontFamily: Typography.regular,
    textAlign: 'center',
  },
});
