import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { formatDate, isToday, isYesterday } from '../../utils/dateHelpers';
import { useStore } from '../../store/useAppStore';

const DatePickerField = ({ label, value, onChange, error }) => {
  const { theme } = useStore();
  const [showPicker, setShowPicker] = React.useState(false);

  const handleDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      onChange(selectedDate);
    }
  };

  const getDateLabel = () => {
    if (isToday(value)) return 'Hari ini';
    if (isYesterday(value)) return 'Kemarin';
    return formatDate(value, 'long');
  };

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: theme.textPrimary }]}>{label}</Text>}
      <TouchableOpacity
        style={[styles.field, { backgroundColor: theme.surface, borderColor: theme.border }, error && { borderColor: theme.error }]}
        onPress={() => setShowPicker(true)}
        activeOpacity={0.7}
      >
        <View style={styles.leftSection}>
          <Ionicons name="calendar-outline" size={20} color={theme.textSecondary} />
          <Text style={[styles.dateText, { color: theme.textPrimary }]}>{getDateLabel()}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
      </TouchableOpacity>
      {error && <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>}
      {showPicker && (
        <DateTimePicker
          value={value}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dateText: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
});

export default DatePickerField;
