import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';
import { useStore } from '../../store/useAppStore';
import { chartColors } from '../../theme/colors';

const SpendingPieChart = ({ data, title, showLegend = true }) => {
  const { theme } = useStore();

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const total = data.reduce((sum, item) => sum + item.amount, 0);
    return data.map((item, index) => ({
      value: item.amount,
      color: item.color || chartColors[index % chartColors.length],
      label: item.name,
      percentage: ((item.amount / total) * 100).toFixed(1),
      icon: item.icon,
    }));
  }, [data]);

  const total = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData]);

  if (chartData.length === 0) {
    return (
      <Card style={styles.container}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Tidak ada data untuk ditampilkan</Text>
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.container}>
      <Text style={[styles.title, { color: theme.textPrimary }]}>{title || 'Pengeluaran per Kategori'}</Text>
      <View style={styles.chartContainer}>
        <PieChart
          data={chartData}
          donut
          showGradient
          sectionAutoFocus
          focusOnPress
          toggleFocusOnPress={false}
          innerRadius={60}
          radius={90}
          centerLabelComponent={() => (
            <View style={styles.centerLabel}>
              <Text style={[styles.centerLabelValue, { color: theme.textPrimary }]}>{formatCurrency(total)}</Text>
              <Text style={[styles.centerLabelText, { color: theme.textSecondary }]}>Total</Text>
            </View>
          )}
        />
      </View>
      {showLegend && (
        <ScrollView style={styles.legendContainer} showsVerticalScrollIndicator={false}>
          {chartData.map((item, index) => (
            <View key={index} style={[styles.legendItem, { borderBottomColor: theme.border }]}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <Text style={styles.legendIcon}>{item.icon}</Text>
              <Text style={[styles.legendLabel, { color: theme.textPrimary }]} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={[styles.legendValue, { color: theme.textPrimary }]}>{formatCurrency(item.value)}</Text>
              <Text style={[styles.legendPercentage, { color: theme.textSecondary }]}>{item.percentage}%</Text>
            </View>
          ))}
        </ScrollView>
      )}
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
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  centerLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabelValue: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  centerLabelText: {
    fontSize: 12,
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  legendContainer: {
    maxHeight: 200,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  legendLabel: {
    flex: 1,
    fontSize: 14,
  },
  legendValue: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
  },
  legendPercentage: {
    fontSize: 13,
    width: 45,
    textAlign: 'right',
  },
});

export default SpendingPieChart;
