import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';
import { useStore } from '../../store/useAppStore';

const TrendBarChart = ({ incomeData, expenseData, title, showGrid = true }) => {
  const { theme } = useStore();

  const chartData = useMemo(() => {
    if (!incomeData || !expenseData) return [];

    return incomeData.map((income, index) => ({
      label: income.label,
      income: income.value,
      expense: expenseData[index]?.value || 0,
      incomeBar: { value: income.value, color: theme.income, frontColor: theme.income },
      expenseBar: { value: expenseData[index]?.value || 0, color: theme.expense, frontColor: theme.expense },
    }));
  }, [incomeData, expenseData, theme]);

  const maxVal = useMemo(() => {
    if (chartData.length === 0) return 100;
    return Math.max(
      ...chartData.map((item) => Math.max(item.income, item.expense))
    ) * 1.2;
  }, [chartData]);

  if (chartData.length === 0) {
    return (
      <Card style={styles.container}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{title || 'Tren Pemasukan & Pengeluaran'}</Text>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Tidak ada data untuk ditampilkan</Text>
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.container}>
      <Text style={[styles.title, { color: theme.textPrimary }]}>{title || 'Tren Pemasukan & Pengeluaran'}</Text>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.income }]} />
          <Text style={[styles.legendText, { color: theme.textSecondary }]}>Pemasukan</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.expense }]} />
          <Text style={[styles.legendText, { color: theme.textSecondary }]}>Pengeluaran</Text>
        </View>
      </View>
      <BarChart
        data={chartData}
        barWidth={28}
        spacing={24}
        roundedTopLeft
        roundedTopRight
        roundedBottomLeft
        roundedBottomRight
        yAxisThickness={1}
        xAxisThickness={1}
        yAxisColor={theme.border}
        xAxisColor={theme.border}
        yAxisTextStyle={[styles.yAxisText, { color: theme.textTertiary }]}
        xAxisLabelTextStyle={[styles.xAxisText, { color: theme.textSecondary }]}
        showGradient
        gradientColor={theme.primary}
        isThreeD
        showYAxisIndices={showGrid}
        showXAxisIndices={showGrid}
        maxValue={maxVal}
        noOfSections={4}
        renderTooltip={(item) => (
          <View style={[styles.tooltip, { backgroundColor: theme.surface }]}>
            <Text style={[styles.tooltipText, { color: theme.textPrimary }]}>
              P: {formatCurrency(item.income)} | X: {formatCurrency(item.expense)}
            </Text>
          </View>
        )}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
  },
  yAxisText: {
    fontSize: 11,
  },
  xAxisText: {
    fontSize: 12,
    marginTop: 8,
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  tooltip: {
    padding: 8,
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  tooltipText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default TrendBarChart;
