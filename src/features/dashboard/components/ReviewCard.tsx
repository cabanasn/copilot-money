import { memo, useMemo, useState } from 'react';
import { LayoutChangeEvent } from 'react-native';
import { View, Text, StyleSheet, Pressable } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { FontSize } from '../../../theme/typography';
import { BorderRadius } from '../../../theme/spacing';
import { Transaction, Category } from '../../../types';
import { TransactionRow } from '../../transactions/components/TransactionRow';

// ─── Types ────────────────────────────────────────────────────────────────────

interface DayGroup {
  date: string; // "YYYY-MM-DD"
  transactions: Transaction[];
  categories: Category[];
}

interface ReviewCardProps {
  dayGroups: DayGroup[]; // sorted descending (today first), max 3, only days with ≥1 transaction
  onViewAll: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayISO(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateLabel(date: string): string {
  const today = getTodayISO();
  const yesterday = getYesterdayISO();
  if (date === today) return 'So far today';
  if (date === yesterday) return 'Yesterday';
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

// ─── DayCard ──────────────────────────────────────────────────────────────────

interface DayCardProps {
  group: DayGroup;
  onDismiss: (date: string) => void;
  onLayout: (e: LayoutChangeEvent) => void;
}

const DayCard = memo(function DayCard({ group, onDismiss, onLayout }: DayCardProps) {
  const colors = useTheme();

  const categoryMap = useMemo(
    () => Object.fromEntries(group.categories.map(c => [c.id, c])),
    [group.categories],
  );

  return (
    <View
      onLayout={onLayout}
      style={[styles.card, { backgroundColor: colors.cardBg, shadowColor: colors.textStrong }]}
    >
      {/* Date label */}
      <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
        {formatDateLabel(group.date)}
      </Text>

      {/* Transaction rows */}
      <View style={styles.transactionList}>
        {group.transactions.map(transaction => {
          const cat = categoryMap[transaction.categoryId ?? ''];
          return (
            <TransactionRow
              key={transaction.id}
              name={transaction.name}
              amount={transaction.amount}
              categoryName={cat?.name ?? 'Other'}
              categoryEmoji={cat?.emoji ?? '🗂️'}
              categoryColor={cat?.color ?? '#888888'}
            />
          );
        })}
      </View>

      {/* Mark as reviewed button */}
      <Pressable
        style={[styles.reviewButton, { borderColor: colors.textMuted + '44' }]}
        onPress={() => onDismiss(group.date)}
      >
        <Text style={[styles.reviewButtonText, { color: colors.textMuted }]}>
          MARK AS REVIEWED
        </Text>
      </Pressable>
    </View>
  );
});

// ─── ReviewCard ───────────────────────────────────────────────────────────────

// How many pixels of each behind card peek below the top card
const PEEK = 14;

export const ReviewCard = memo(function ReviewCard({ dayGroups, onViewAll }: ReviewCardProps) {
  const colors = useTheme();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [topCardHeight, setTopCardHeight] = useState(0);

  const visibleGroups = useMemo(
    () => dayGroups.filter(g => !dismissed.has(g.date)),
    [dayGroups, dismissed],
  );

  const handleDismiss = (date: string) => {
    setTopCardHeight(0); // reset so behind cards hide until new top card measures
    setDismissed(prev => new Set([...prev, date]));
  };

  if (visibleGroups.length === 0) {
    return null;
  }

  const behindCount = Math.min(visibleGroups.length - 1, 2);

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.header}>
        <Text style={[styles.headerLabel, { color: colors.textMuted }]}>TO REVIEW</Text>
        <Pressable onPress={onViewAll}>
          <Text style={[styles.viewAll, { color: colors.textStrong }]}>View all ›</Text>
        </Pressable>
      </View>

      {/* Card stack — top card in flow; behind cards peek below it absolutely */}
      <View style={[styles.stack, { paddingBottom: behindCount * PEEK }]}>

        {/* Behind card 2 (deepest) — narrower, peeks below behind1 */}
        {behindCount >= 2 && topCardHeight > 0 ? (
          <View
            style={[
              styles.peekCard,
              {
                backgroundColor: colors.cardBg,
                top: topCardHeight + PEEK,
                left: 12,
                right: 12,
              },
            ]}
          />
        ) : null}

        {/* Behind card 1 — slightly narrower, peeks right below top card */}
        {behindCount >= 1 && topCardHeight > 0 ? (
          <View
            style={[
              styles.peekCard,
              {
                backgroundColor: colors.cardBg,
                top: topCardHeight,
                left: 5,
                right: 5,
              },
            ]}
          />
        ) : null}

        {/* Top card — in flow, determines stack height */}
        <DayCard
          group={visibleGroups[0]}
          onDismiss={handleDismiss}
          onLayout={(e) => setTopCardHeight(e.nativeEvent.layout.height)}
        />
      </View>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  viewAll: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  stack: {
    position: 'relative',
  },
  card: {
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    padding: 16,
    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
  },
  peekCard: {
    position: 'absolute',
    height: PEEK,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  dateLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionList: {
    marginHorizontal: -16,
  },
  reviewButton: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  reviewButtonText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
});
