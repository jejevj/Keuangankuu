import React from 'react';
import { View, Text, StyleSheet, ProgressBarAndroid } from 'react-native';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';
import { useStore } from '../../store/useAppStore';

const BudgetProgress = ({ category, spent, budget, color }) => {
  const { theme } = useStore();
  const categoryColor = color || category?.color_code || theme.primary;
  const percentage = Math.min((spent / budget) * 100, 100);
  const isOverBudget = spent > budget;

  const getProgressColor = () => {
    if (percentage >= 100) return theme.expense;
    if (percentage >= 75) return '#FCC778';
    return categoryColor;
  };

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: categoryColor + '20' }]}>
          <Text style={styles.categoryIcon}>{category.icon}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.categoryName, { color: theme.textPrimary }]}>{category.name}</Text>
          <Text style={[styles.dateRange, { color: theme.textSecondary }]}>{category.dateRange}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <ProgressBarAndroid
          styleAttr="Horizontal"
          indeterminate={false}
          progress={percentage / 100}
          color={getProgressColor()}
          style={styles.progressBar}
        />
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>Terpakai</Text>
          <Text style={[styles.amount, { color: isOverBudget ? theme.expense : theme.textPrimary }]}>
            {formatCurrency(spent)}
          </Text>
        </View>
        <View style={styles.budgetContainer}>
          <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>Budget</Text>
          <Text style={[styles.budget, { color: theme.textSecondary }]}>{formatCurrency(budget)}</Text>
        </View>
      </View>

      {isOverBudget && (
        <View style={[styles.warningContainer, { backgroundColor: theme.expense + '20' }]}>
          <Text style={[styles.warningText, { color: theme.expense }]}>⚠️ Budget terlampaui</Text>
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryIcon: {
    fontSize: 22,
  },
  headerText: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  dateRange: {
    fontSize: 12,
    marginTop: 2,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  amountLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  budgetContainer: {
    alignItems: 'flex-end',
  },
  budget: {
    fontSize: 16,
    fontWeight: '600',
  },
  warningContainer: {
    marginTop: 12,
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  warningText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default BudgetProgress;
