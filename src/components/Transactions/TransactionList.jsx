import React, { memo } from 'react';
import { View, Text, StyleSheet, SectionList } from 'react-native';
import TransactionItem from './TransactionItem';
import EmptyState from './EmptyState';
import { useStore } from '../../store/useAppStore';

const TransactionList = ({ transactions, onItemPress, onItemLongPress, ListHeaderComponent }) => {
  const { theme } = useStore();

  const groupedTransactions = React.useMemo(() => {
    const groups = {};
    transactions.forEach((transaction) => {
      const date = transaction.date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(transaction);
    });
    return Object.keys(groups)
      .sort((a, b) => new Date(b) - new Date(a))
      .map((date) => ({
        title: date,
        data: groups[date],
      }));
  }, [transactions]);

  const renderSectionHeader = ({ section }) => {
    const dateObj = new Date(section.title);
    const formattedDate = dateObj.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return (
      <View style={[styles.sectionHeader, { backgroundColor: theme.background }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{formattedDate}</Text>
      </View>
    );
  };

  const renderItem = ({ item }) => (
    <TransactionItem
      transaction={item}
      onPress={() => onItemPress?.(item)}
      onLongPress={() => onItemLongPress?.(item)}
    />
  );

  const keyExtractor = (item) => item.id.toString();

  if (transactions.length === 0) {
    return <EmptyState />;
  }

  return (
    <SectionList
      sections={groupedTransactions}
      renderSectionHeader={renderSectionHeader}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      stickySectionHeadersEnabled={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default memo(TransactionList);
