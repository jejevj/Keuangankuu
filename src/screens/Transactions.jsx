import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/common/Header';
import TransactionList from '../components/Transactions/TransactionList';
import DateRangePicker from '../components/Filter/DateRangePicker';
import Modal from '../components/common/Modal';
import TransactionForm from '../components/Form/TransactionForm';
import { getDateRange } from '../utils/dateHelpers';
import { useStore } from '../store/useAppStore';

const TransactionsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRange, setSelectedRange] = useState({
    id: 'month',
    ...getDateRange('month'),
  });
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const { transactions, categories, fetchTransactions, addTransaction, updateTransaction, deleteTransaction, theme } = useStore();

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, selectedRange]);

  const filterTransactions = () => {
    if (selectedRange.id === 'all') {
      setFilteredTransactions(transactions);
      return;
    }

    const filtered = transactions.filter((t) => {
      const date = new Date(t.date);
      return date >= selectedRange.startDate && date <= selectedRange.endDate;
    });

    setFilteredTransactions(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTransactions();
    setRefreshing(false);
  };

  const handleAddTransaction = async (data) => {
    await addTransaction(data);
    setShowAddModal(false);
  };

  const handleUpdateTransaction = async (data) => {
    await updateTransaction(data);
    setEditingTransaction(null);
    setShowAddModal(false);
  };

  const handleDeleteTransaction = async (id) => {
    await deleteTransaction(id);
  };

  const handleItemPress = (transaction) => {
    setEditingTransaction(transaction);
    setShowAddModal(true);
  };

  const handleItemLongPress = (transaction) => {
    handleDeleteTransaction(transaction.id);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <Header
        title="Transaksi"
        rightIcon={<Text style={styles.filterIcon}>🔍</Text>}
      />

      <View style={styles.content}>
        <DateRangePicker
          selectedRange={selectedRange}
          onRangeChange={setSelectedRange}
        />

        <TransactionList
          transactions={filteredTransactions}
          onItemPress={handleItemPress}
          onItemLongPress={handleItemLongPress}
          ListHeaderComponent={
            <Text style={[styles.resultCount, { color: theme.textSecondary }]}>
              {filteredTransactions.length} transaksi
            </Text>
          }
        />
      </View>

      <Modal visible={showAddModal} onClose={() => {
        setShowAddModal(false);
        setEditingTransaction(null);
      }}>
        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
          <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
            {editingTransaction ? 'Edit Transaksi' : 'Tambah Transaksi'}
          </Text>
        </View>
        <TransactionForm
          initialData={editingTransaction}
          categories={categories}
          onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
          onCancel={() => {
            setShowAddModal(false);
            setEditingTransaction(null);
          }}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 8,
  },
  filterIcon: {
    fontSize: 20,
  },
  resultCount: {
    fontSize: 13,
    marginBottom: 8,
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default TransactionsScreen;
