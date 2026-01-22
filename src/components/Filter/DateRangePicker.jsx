import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDate, getDateRange } from '../../utils/dateHelpers';
import { useStore } from '../../store/useAppStore';

const DateRangePicker = ({ selectedRange, onRangeChange }) => {
  const { theme } = useStore();

  const ranges = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'week', label: 'Minggu Ini' },
    { id: 'month', label: 'Bulan Ini' },
    { id: 'year', label: 'Tahun Ini' },
    { id: 'all', label: 'Semua' },
  ];

  const handleRangeSelect = (rangeId) => {
    const range = getDateRange(rangeId);
    onRangeChange({
      id: rangeId,
      startDate: range.startDate,
      endDate: range.endDate,
      label: ranges.find((r) => r.id === rangeId)?.label || rangeId,
    });
  };

  const formatDateDisplay = (date) => {
    if (!date) return '';
    return formatDate(date, 'short');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Periode</Text>
        <Text style={[styles.dateRange, { color: theme.textSecondary }]}>
          {selectedRange?.startDate && selectedRange?.endDate
            ? `${formatDateDisplay(selectedRange.startDate)} - ${formatDateDisplay(selectedRange.endDate)}`
            : 'Pilih periode'}
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {ranges.map((rangeItem) => {
          const isItemSelected = selectedRange?.id === rangeItem.id;
          return (
            <TouchableOpacity
              key={rangeItem.id}
              style={[
                styles.chip,
                { backgroundColor: theme.background, borderColor: theme.border },
                isItemSelected && [styles.chipSelected, { backgroundColor: theme.primary, borderColor: theme.primary }],
              ]}
              onPress={() => handleRangeSelect(rangeItem.id)}
              activeOpacity={0.7}
            >
              {isItemSelected && (
                <Ionicons name="checkmark" size={16} color={theme.onPrimary} style={styles.checkIcon} />
              )}
              <Text
                style={[
                  styles.chipText,
                  { color: theme.textSecondary },
                  isItemSelected && [styles.chipTextSelected, { color: theme.onPrimary }],
                ]}
              >
                {rangeItem.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateRange: {
    fontSize: 13,
  },
  scrollContent: {
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  chipSelected: {
    borderWidth: 1,
  },
  checkIcon: {
    marginRight: 4,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextSelected: {
  },
});

export default DateRangePicker;
