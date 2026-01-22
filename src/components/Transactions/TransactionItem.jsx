import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { formatCurrency, formatTime } from '../../utils/formatters';
import Card from '../common/Card';
import { useStore } from '../../store/useAppStore';

const TransactionItem = ({ transaction, onPress, onLongPress }) => {
  const { theme } = useStore();
  const isIncome = transaction.category_type === 'income';
  const amountColor = isIncome ? theme.income : theme.expense;
  const amountPrefix = isIncome ? '+' : '-';

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      style={styles.touchable}
    >
      <Card style={styles.card}>
        <View style={styles.container}>
          <View style={styles.leftSection}>
            <View style={[styles.iconContainer, { backgroundColor: (transaction.category_color || theme.primary) + '20' }]}>
              <Text style={styles.categoryIcon}>{transaction.category_icon || '💰'}</Text>
            </View>
            <View style={styles.textContainer}>
              <Text style={[styles.categoryName, { color: theme.textPrimary }]} numberOfLines={1}>
                {transaction.category_name || 'Uncategorized'}
              </Text>
              <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={1}>
                {transaction.note || 'Tidak ada deskripsi'}
              </Text>
            </View>
          </View>
          <View style={styles.rightSection}>
            <Text style={[styles.amount, { color: amountColor }]}>
              {amountPrefix}{formatCurrency(transaction.amount)}
            </Text>
            <Text style={[styles.time, { color: theme.textTertiary }]}>{formatTime(transaction.date)}</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    marginBottom: 8,
  },
  card: {
    padding: 12,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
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
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  time: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default memo(TransactionItem);
