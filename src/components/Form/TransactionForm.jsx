import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import Button from '../common/Button';
import Input from '../common/Input';
import AmountInput from './AmountInput';
import DatePickerField from './DatePickerField';
import CategorySelector from './CategorySelector';
import { useStore } from '../../store/useAppStore';

const TransactionForm = ({ initialData, categories, onSubmit, onCancel, isLoading }) => {
  const { theme } = useStore();
  const [type, setType] = useState(initialData?.category_type || initialData?.type || 'expense');
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '');
  const [categoryId, setCategoryId] = useState(initialData?.category_id?.toString() || initialData?.categoryId?.toString() || '');
  const [description, setDescription] = useState(initialData?.note || initialData?.description || '');
  const [date, setDate] = useState(initialData?.date ? new Date(initialData.date) : new Date());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setType(initialData.category_type || initialData.type || 'expense');
      setAmount(initialData.amount?.toString() || '');
      setCategoryId(initialData.category_id?.toString() || initialData.categoryId?.toString() || '');
      setDescription(initialData.note || initialData.description || '');
      if (initialData.date) {
        setDate(new Date(initialData.date));
      }
    }
  }, [initialData]);

  const filteredCategories = categories.filter((cat) => cat.type === type);

  const validate = () => {
    const newErrors = {};
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Masukkan nominal yang valid';
    }
    if (!categoryId) {
      newErrors.category = 'Pilih kategori';
    }
    if (!description.trim()) {
      newErrors.description = 'Masukkan deskripsi';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      const formData = {
        type,
        amount: parseFloat(amount),
        category_id: parseInt(categoryId, 10),
        note: description.trim(),
        date: date.toISOString(),
      };
      if (initialData?.id) {
        formData.id = initialData.id;
      }
      onSubmit(formData);
    }
  };

  const toggleType = (newType) => {
    setType(newType);
    setCategoryId('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.typeSelector}>
          <Button
            title="Pengeluaran"
            onPress={() => toggleType('expense')}
            variant={type === 'expense' ? 'primary' : 'outline'}
            style={[styles.typeButton, type === 'expense' && { borderColor: theme.primary }]}
            textStyle={type !== 'expense' && { color: theme.textSecondary }}
          />
          <Button
            title="Pemasukan"
            onPress={() => toggleType('income')}
            variant={type === 'income' ? 'primary' : 'outline'}
            style={[styles.typeButton, type === 'income' && { borderColor: theme.primary }]}
            textStyle={type !== 'income' && { color: theme.textSecondary }}
          />
        </View>

        <AmountInput
          value={amount}
          onChangeText={setAmount}
          error={errors.amount}
        />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Kategori</Text>
          <CategorySelector
            categories={filteredCategories}
            selectedId={categoryId}
            onSelect={setCategoryId}
          />
          {errors.category && <Text style={[styles.errorText, { color: theme.error }]}>{errors.category}</Text>}
        </View>

        <Input
          label="Deskripsi"
          value={description}
          onChangeText={setDescription}
          placeholder="Ex: Kebutuhan ..."
          error={errors.description}
          maxLength={100}
        />

        <DatePickerField
          label="Tanggal"
          value={date}
          onChange={setDate}
        />

        <View style={[styles.summary, { backgroundColor: theme.surface }]}>
          <Text style={[styles.summaryTitle, { color: theme.textSecondary }]}>
            {type === 'expense' ? 'Total Pengeluaran' : 'Total Pemasukan'}
          </Text>
          <Text style={[styles.summaryAmount, { color: type === 'expense' ? theme.expense : theme.income }]}>
            {amount ? `Rp ${parseFloat(amount).toLocaleString('id-ID')}` : 'Rp 0'}
          </Text>
        </View>

        <View style={styles.actions}>
          {onCancel && (
            <Button
              title="Batal"
              onPress={onCancel}
              variant="outline"
              style={styles.actionButton}
            />
          )}
          <Button
            title={initialData?.id ? 'Perbarui' : 'Simpan'}
            onPress={handleSubmit}
            isLoading={isLoading}
            style={[styles.actionButton, styles.submitButton]}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  container: {
    padding: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
  },
  summary: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: 14,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});

export default TransactionForm;
