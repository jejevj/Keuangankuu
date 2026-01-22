import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency } from '../../utils/formatters';
import { useStore } from '../../store/useAppStore';

const AmountInput = ({ value, onChangeText, error }) => {
  const { theme } = useStore();
  const inputRef = useRef(null);

  const handleTextChange = (text) => {
    const cleanedText = text.replace(/[^0-9]/g, '');
    onChangeText(cleanedText);
  };

  const handleQuickAmount = (amount) => {
    const currentValue = parseFloat(value) || 0;
    onChangeText((currentValue + amount).toString());
  };

  const quickAmounts = [50000, 100000, 200000, 500000];

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.textPrimary }]}>Nominal</Text>
      <TouchableOpacity
        style={[styles.inputContainer, { backgroundColor: theme.surface, borderColor: theme.border }, error && { borderColor: theme.error }]}
        onPress={() => inputRef.current?.focus()}
        activeOpacity={0.9}
      >
        <Text style={[styles.currencyPrefix, { color: theme.textSecondary }]}>Rp</Text>
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: theme.textPrimary }]}
          value={value}
          onChangeText={handleTextChange}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={theme.textTertiary}
        />
      </TouchableOpacity>
      {error && <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>}
      <View style={styles.quickAmounts}>
        {quickAmounts.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={[styles.quickButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => handleQuickAmount(amount)}
            activeOpacity={0.7}
          >
            <Text style={[styles.quickButtonText, { color: theme.textSecondary }]}>+{amount / 1000}rb</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  currencyPrefix: {
    fontSize: 20,
    fontWeight: '600',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    paddingVertical: 14,
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  quickButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  quickButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default AmountInput;
