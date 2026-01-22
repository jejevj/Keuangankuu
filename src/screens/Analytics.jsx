import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/common/Header';
import SpendingPieChart from '../components/Charts/SpendingPieChart';
import TrendBarChart from '../components/Charts/TrendBarChart';
import DateRangePicker from '../components/Filter/DateRangePicker';
import { getDateRange } from '../utils/dateHelpers';
import { useStore } from '../store/useAppStore';

const AnalyticsScreen = () => {
  const [selectedRange, setSelectedRange] = useState({
    id: 'month',
    ...getDateRange('month'),
  });
  const [pieChartData, setPieChartData] = useState([]);
  const [trendChartData, setTrendChartData] = useState({ income: [], expense: [] });

  const { transactions, categories, fetchTransactions, theme } = useStore();

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    analyzeData();
  }, [transactions, selectedRange]);

  const analyzeData = () => {
    const filteredTransactions = selectedRange.id === 'all'
      ? transactions
      : transactions.filter((t) => {
          const date = new Date(t.date);
          return date >= selectedRange.startDate && date <= selectedRange.endDate;
        });

    const expenseTransactions = filteredTransactions.filter((t) => t.category_type === 'expense');
    const incomeTransactions = filteredTransactions.filter((t) => t.category_type === 'income');

    const categorySpending = {};
    expenseTransactions.forEach((t) => {
      const categoryId = t.category_id;
      if (!categorySpending[categoryId]) {
        categorySpending[categoryId] = 0;
      }
      categorySpending[categoryId] += t.amount;
    });

    const pieData = Object.entries(categorySpending)
      .map(([categoryId, amount]) => {
        const category = categories.find((c) => c.id === parseInt(categoryId, 10));
        return {
          name: category?.name || 'Lainnya',
          amount,
          color: category?.color_code || theme.textTertiary,
          icon: category?.icon || '📝',
        };
      })
      .sort((a, b) => b.amount - a.amount);

    setPieChartData(pieData);

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);

      const dayIncome = incomeTransactions
        .filter((t) => {
          const tDate = new Date(t.date);
          return tDate >= dayStart && tDate <= dayEnd;
        })
        .reduce((sum, t) => sum + t.amount, 0);

      const dayExpense = expenseTransactions
        .filter((t) => {
          const tDate = new Date(t.date);
          return tDate >= dayStart && tDate <= dayEnd;
        })
        .reduce((sum, t) => sum + t.amount, 0);

      last7Days.push({
        label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
        value: dayIncome + dayExpense,
      });
    }

    setTrendChartData({
      income: last7Days.map((d) => ({ label: d.label, value: d.value })),
      expense: last7Days.map((d) => ({ label: d.label, value: d.value })),
    });
  };

  const totalIncome = transactions
    .filter((t) => t.category_type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.category_type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <Header title="Analitik" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <DateRangePicker
          selectedRange={selectedRange}
          onRangeChange={setSelectedRange}
        />

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Pemasukan</Text>
            <Text style={[styles.summaryValue, { color: theme.income }]}>
              Rp {totalIncome.toLocaleString('id-ID')}
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Pengeluaran</Text>
            <Text style={[styles.summaryValue, { color: theme.expense }]}>
              Rp {totalExpense.toLocaleString('id-ID')}
            </Text>
          </View>
        </View>

        <SpendingPieChart data={pieChartData} />

        <TrendBarChart
          incomeData={trendChartData.income}
          expenseData={trendChartData.expense}
          title="Tren 7 Hari Terakhir"
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  summaryLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default AnalyticsScreen;
