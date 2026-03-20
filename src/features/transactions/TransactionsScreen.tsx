// src/features/transactions/TransactionsScreen.tsx
import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { EmptyState } from '../../components/ui/EmptyState';
import { FlashList } from '@shopify/flash-list';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useTheme } from '../../hooks/useTheme';
import { useCategories } from '../categories/hooks/useCategories';
import { useTransactions } from './hooks/useTransactions';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';
import {
  filterTransactions,
  buildFlatList,
  type ListItem,
} from './utils';
import { SearchBar } from './components/SearchBar';
import { SectionHeader } from './components/SectionHeader';
import { TransactionRow } from './components/TransactionRow';
import { CategoryFilterSheet } from './components/CategoryFilterSheet';

// ─── TransactionsScreen ───────────────────────────────────────────────────────

export function TransactionsScreen() {
  const colors = useTheme();
  const { categories } = useCategories();
  const { transactions } = useTransactions();

  // ── State ──────────────────────────────────────────────────────────────────

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const filterSheetRef = useRef<InstanceType<typeof BottomSheetModal>>(null);

  const deferredQuery = useDeferredValue(searchQuery);

  // ── Callbacks ──────────────────────────────────────────────────────────────

  const handleQueryChange = useCallback((q: string) => setSearchQuery(q), []);

  const handleFilterPress = useCallback(() => {
    filterSheetRef.current?.present();
  }, []);

  const handleToggleCategory = useCallback((categoryId: string) => {
    setSelectedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  }, []);

  const handleClearCategories = useCallback(() => {
    setSelectedCategories(new Set());
  }, []);

  // ── Data pipeline ──────────────────────────────────────────────────────────

  const catMap = useMemo(
    () => new Map(categories.map(c => [c.id, c])),
    [categories],
  );

  const listData = useMemo(() => {
    const filtered = filterTransactions(transactions, deferredQuery, selectedCategories);
    return buildFlatList(filtered, catMap);
  }, [transactions, deferredQuery, selectedCategories, catMap]);

  // ── Empty state message ────────────────────────────────────────────────────

  const emptyMessage = useMemo(() => {
    const hasSearch = deferredQuery.length > 0;
    const hasCat = selectedCategories.size > 0;
    if (hasSearch && hasCat) return 'No transactions match your search and filters';
    if (hasSearch) return `No transactions matching "${deferredQuery}"`;
    if (hasCat) return 'No transactions in selected categories';
    return 'No transactions yet';
  }, [deferredQuery, selectedCategories]);

  // ── Render helpers ─────────────────────────────────────────────────────────

  const renderItem = useCallback(({ item }: { item: ListItem }) => {
    if (item.type === 'header') {
      return <SectionHeader label={item.label} />;
    }
    return (
      <TransactionRow
        name={item.name}
        amount={item.amount}
        categoryName={item.categoryName}
        categoryEmoji={item.categoryEmoji}
        categoryColor={item.categoryColor}
      />
    );
  }, []);

  const keyExtractor = useCallback((item: ListItem) => {
    return item.type === 'header' ? `header-${item.date}` : `${item.name}-${item.amount}`;
  }, []);

  const getItemType = useCallback((item: ListItem) => item.type, []);

  const ListEmpty = useMemo(() => (
    <EmptyState message={emptyMessage} />
  ), [emptyMessage]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SearchBar
        onQueryChange={handleQueryChange}
        activeFilterCount={selectedCategories.size}
        onFilterPress={handleFilterPress}
      />

      <ErrorBoundary>
        <FlashList
          data={listData}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemType={getItemType}
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={styles.listContent}
        />
      </ErrorBoundary>

      <CategoryFilterSheet
        ref={filterSheetRef}
        categories={categories}
        selectedCategories={selectedCategories}
        onToggle={handleToggleCategory}
        onClear={handleClearCategories}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 16,
  },
  listContent: {
    paddingBottom: 32,
  },
});
