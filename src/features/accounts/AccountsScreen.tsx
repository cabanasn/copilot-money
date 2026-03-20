import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/ui';
import Animated from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';
import { EmptyState } from '../../components/ui/EmptyState';
import type { AnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { useShimmer } from '../../hooks/useShimmer';
import { useAccounts } from './hooks/useAccounts';
import type { AccountType } from '../../types';
import { calculateNetWorth, getSectionLabel, isDebtType, formatCurrency } from './utils';
import { Typography, FontSize } from '../../theme/typography';
import { NetWorthChart, type Timeframe } from './components/NetWorthChart';
import { AccountRow } from './components/AccountRow';

// ─── Constants ────────────────────────────────────────────────────────────────

const TIMEFRAME_DAYS: Record<Timeframe, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '6M': 180,
  '1Y': 365,
};

const SECTION_ORDER: AccountType[] = [
  'credit_card',
  'depository',
  'investment',
  'loan',
  'other',
];

// ─── ListItem ─────────────────────────────────────────────────────────────────

type ListItem =
  | { kind: 'header'; type: AccountType; label: string; displayTotal: number }
  | { kind: 'account'; id: string; institution: string; name: string; mask: string; balance: number; type: AccountType; color: string; creditLimit?: number | null; changePercent: number };

// ─── ShimmerBox ───────────────────────────────────────────────────────────────

function ShimmerBox({ height, shimmerStyle }: { height: number; shimmerStyle: AnimatedStyle }) {
  const colors = useTheme();
  return <Animated.View style={[styles.shimmerBox, { height, backgroundColor: colors.textMuted }, shimmerStyle]} />;
}

// ─── AccountsScreen ───────────────────────────────────────────────────────────

export function AccountsScreen() {
  const colors = useTheme();
  const { accounts, balanceHistory, isLoading: dbLoading } = useAccounts();
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [scrubbedIndex, setScrubbedIndex] = useState<number | null>(null);

  const { shimmerStyle } = useShimmer();

  const handleTimeframeChange = useCallback((t: Timeframe) => setTimeframe(t), []);

  const { netWorthSeries, dates } = useMemo(() => {
    const days = Math.min(TIMEFRAME_DAYS[timeframe], balanceHistory.length);
    const sliced = balanceHistory.slice(-days);
    return {
      netWorthSeries: sliced.map(s => calculateNetWorth(s, accounts)),
      dates: sliced.map(s => s.date),
    };
  }, [timeframe, balanceHistory, accounts]);

  const displayIndex = scrubbedIndex ?? (netWorthSeries.length - 1);
  const displayNetWorth = netWorthSeries[displayIndex] ?? 0;
  const startNetWorth = netWorthSeries[0] ?? 0;
  const changeAmount = displayNetWorth - startNetWorth;
  const changePercent =
    startNetWorth !== 0 ? (changeAmount / Math.abs(startNetWorth)) * 100 : 0;

  const { groupedAccounts, accountChangePercents } = useMemo(() => {
    const thirtyDays = balanceHistory.slice(-30);
    const first = thirtyDays[0];
    const last = thirtyDays[thirtyDays.length - 1];

    const changePercents: Record<string, number> = {};
    for (const account of accounts) {
      const startBal = first?.balancesByAccountId[account.id] ?? account.balance;
      const endBal = last?.balancesByAccountId[account.id] ?? account.balance;
      changePercents[account.id] =
        startBal !== 0 ? ((endBal - startBal) / Math.abs(startBal)) * 100 : 0;
    }

    const grouped: Partial<Record<AccountType, typeof accounts>> = {};
    for (const account of accounts) {
      if (!grouped[account.type]) grouped[account.type] = [];
      grouped[account.type]!.push(account);
    }

    return { groupedAccounts: grouped, accountChangePercents: changePercents };
  }, [balanceHistory, accounts]);

  const listData = useMemo((): ListItem[] => {
    const items: ListItem[] = [];
    for (const type of SECTION_ORDER) {
      const sectionAccounts = groupedAccounts[type];
      if (!sectionAccounts || sectionAccounts.length === 0) continue;
      const sectionTotal = sectionAccounts.reduce((sum, a) => sum + a.balance, 0);
      const displayTotal = isDebtType(type) ? -sectionTotal : sectionTotal;
      items.push({ kind: 'header', type, label: getSectionLabel(type), displayTotal });
      for (const account of sectionAccounts) {
        items.push({
          kind: 'account',
          id: account.id,
          institution: account.institution,
          name: account.name,
          mask: account.mask,
          balance: account.balance,
          type: account.type,
          color: account.color,
          creditLimit: account.creditLimit,
          changePercent: accountChangePercents[account.id] ?? 0,
        });
      }
    }
    return items;
  }, [groupedAccounts, accountChangePercents]);

  const renderItem = useCallback(({ item }: { item: ListItem }) => {
    if (item.kind === 'header') {
      return (
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: colors.textStrong }]}>{item.label}</Text>
          <Text style={[styles.sectionBalance, { color: colors.textMuted }]}>
            {formatCurrency(item.displayTotal)}
          </Text>
        </View>
      );
    }
    return (
      <AccountRow
        id={item.id}
        institution={item.institution}
        name={item.name}
        mask={item.mask}
        balance={item.balance}
        type={item.type}
        color={item.color}
        creditLimit={item.creditLimit}
        changePercent={item.changePercent}
      />
    );
  }, [colors]);

  const keyExtractor = useCallback((item: ListItem) =>
    item.kind === 'header' ? `header-${item.type}` : item.id,
  []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Absolute blue strip — behind the chart card */}
      <View style={[styles.blueStrip, { backgroundColor: colors.headerBg }]} />

      {dbLoading ? (
        <View style={styles.shimmerContainer}>
          <ShimmerBox height={200} shimmerStyle={shimmerStyle} />
          <ShimmerBox height={52} shimmerStyle={shimmerStyle} />
          <ShimmerBox height={52} shimmerStyle={shimmerStyle} />
          <ShimmerBox height={52} shimmerStyle={shimmerStyle} />
        </View>
      ) : (
        <View style={styles.body}>
          {/* Fixed chart card — does not scroll */}
          <NetWorthChart
            netWorth={displayNetWorth}
            changeAmount={changeAmount}
            changePercent={changePercent}
            netWorthSeries={netWorthSeries}
            dates={dates}
            timeframe={timeframe}
            onTimeframeChange={handleTimeframeChange}
            onScrubChange={setScrubbedIndex}
          />

          {/* Scrollable account list */}
          {accounts.length === 0 ? (
            <EmptyState icon="🏦" title="No accounts yet" message="Your financial accounts will appear here" />
          ) : (
            <FlashList<ListItem>
              data={listData}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              getItemType={item => item.kind}
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            />
          )}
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
  blueStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  body: { flex: 1 },
  shimmerContainer: { padding: 12, gap: 10, marginTop: 8 },
  shimmerBox: {
    borderRadius: 8,
  },
  content: { paddingHorizontal: 12, paddingBottom: 32 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 8,
    marginTop: 12,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontFamily: Typography.semibold,
  },
  sectionBalance: {
    fontSize: FontSize.sm,
    fontFamily: Typography.regular,
  },
});
