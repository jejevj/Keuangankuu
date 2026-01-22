import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';
import { useStore } from '../../store/useAppStore';

const SummaryCards = ({ balance, income, expense, period }) => {
  const { theme } = useStore();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <Card style={styles.card}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Saldo Saat Ini</Text>
        <Text style={[styles.amount, { color: theme.primary }]}>
          {formatCurrency(balance)}
        </Text>
        <Text style={[styles.period, { color: theme.textTertiary }]}>{period}</Text>
      </Card>

      <Card style={[styles.card, { borderLeftWidth: 4, borderLeftColor: theme.income }]}>
        <View style={[styles.iconContainer, { backgroundColor: theme.background }]}>
          <Text style={styles.icon}>📈</Text>
        </View>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Pemasukan</Text>
        <Text style={[styles.amount, { color: theme.income }]}>
          {formatCurrency(income)}
        </Text>
      </Card>

      <Card style={[styles.card, { borderLeftWidth: 4, borderLeftColor: theme.expense }]}>
        <View style={[styles.iconContainer, { backgroundColor: theme.background }]}>
          <Text style={styles.icon}>📉</Text>
        </View>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Pengeluaran</Text>
        <Text style={[styles.amount, { color: theme.expense }]}>
          {formatCurrency(expense)}
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    width: 160,
    padding: 16,
  },
  label: {
    fontSize: 13,
    marginBottom: 4,
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  period: {
    fontSize: 11,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 16,
  },
});

export default SummaryCards;
