import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, SafeAreaView } from 'react-native';
import Header from '../components/common/Header';
import SummaryCards from '../components/Dashboard/SummaryCards';
import TransactionList from '../components/Transactions/TransactionList';
import BudgetProgress from '../components/Dashboard/BudgetProgress';
import QuickAddButton from '../components/Dashboard/QuickAddButton';
import Modal from '../components/common/Modal';
import TransactionForm from '../components/Form/TransactionForm';
import { useStore } from '../store/useAppStore';

const DashboardScreen = ({ navigation }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({ balance: 0, income: 0, expense: 0 });
  const [budgetProgress, setBudgetProgress] = useState(null);

  const {
    transactions,
    categories,
    fetchTransactions,
    addTransaction,
    fetchBudgets,
    budgets,
    initializeDatabase,
    fetchCategories,
    theme,
  } = useStore();

  const isDarkMode = theme.background === '#1A1A2E';

  useEffect(() => {
    initializeDatabase();
    fetchCategories();
  }, []);

  useEffect(() => {
    calculateSummary();
  }, [transactions, budgets, categories]);

  const loadDashboardData = async () => {
    await fetchTransactions();
    await fetchBudgets();
  };

  const calculateSummary = () => {
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const monthTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return date >= monthStart && date <= monthEnd;
    });

    const income = monthTransactions
      .filter((t) => t.category_type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = monthTransactions
      .filter((t) => t.category_type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = transactions
      .filter((t) => t.category_type === 'income')
      .reduce((sum, t) => sum + t.amount, 0) -
      transactions
        .filter((t) => t.category_type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    setSummary({ balance, income, expense });

    if (budgets.length > 0) {
      const currentBudget = budgets[0];
      const budgetCategory = currentBudget.categoryId;
      const categoryExpenses = monthTransactions
        .filter((t) => t.category_id === budgetCategory && t.category_type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      const category = categories.find((c) => c.id === budgetCategory);
      if (category) {
        setBudgetProgress({
          category: {
            ...category,
            dateRange: 'Bulan Ini',
          },
          spent: categoryExpenses,
          budget: currentBudget.amount,
        });
      }
    }
  };

  const handleAddTransaction = async (data) => {
    await addTransaction(data);
    setShowAddModal(false);
    await loadDashboardData();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const groupedTransactions = useMemo(() => {
    const groups = {};
    transactions.slice(0, 10).forEach((transaction) => {
      const date = transaction.date.split('T')[0];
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

  const listData = useMemo(() => {
    const items = [];
    items.push({ type: 'summary', key: 'summary' });
    if (budgetProgress) {
      items.push({ type: 'budget', key: 'budget', budgetProgress });
    }
    items.push({ type: 'transactionsHeader', key: 'transactionsHeader' });
    items.push({ type: 'transactions', key: 'transactions', data: groupedTransactions });
    return items;
  }, [budgetProgress, groupedTransactions]);

  const renderItem = ({ item }) => {
    switch (item.type) {
      case 'summary':
        return (
          <View style={styles.section}>
            <SummaryCards
              balance={summary.balance}
              income={summary.income}
              expense={summary.expense}
              period="Bulan Ini"
            />
          </View>
        );
      case 'budget':
        return (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Budget Bulanan</Text>
            <BudgetProgress
              category={item.budgetProgress.category}
              spent={item.budgetProgress.spent}
              budget={item.budgetProgress.budget}
              color={item.budgetProgress.category.color_code}
            />
          </View>
        );
      case 'transactionsHeader':
        return (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Transaksi Terbaru</Text>
              <Text
                style={[styles.seeAll, { color: theme.primary }]}
                onPress={() => navigation.navigate('Transactions')}
              >
                Lihat Semua
              </Text>
            </View>
          </View>
        );
      case 'transactions':
        return (
          <View style={styles.section}>
            <TransactionList
              transactions={transactions.slice(0, 10)}
              onItemPress={(t) => console.log('Transaction pressed:', t)}
              onItemLongPress={(t) => console.log('Transaction long pressed:', t)}
            />
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <Header
        title="Keuanganku"
        subtitle={new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
        leftIcon={<Text style={styles.greetingIcon}>👋</Text>}
        rightIcon={<Text style={styles.notificationIcon}>🔔</Text>}
      />

      <FlatList
        data={listData}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />

      <QuickAddButton onPress={() => setShowAddModal(true)} />

      <Modal visible={showAddModal} onClose={() => setShowAddModal(false)}>
        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
          <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Tambah Transaksi</Text>
        </View>
        <TransactionForm
          categories={categories}
          onSubmit={handleAddTransaction}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
  greetingIcon: {
    fontSize: 24,
  },
  notificationIcon: {
    fontSize: 20,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '500',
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

export default DashboardScreen;
