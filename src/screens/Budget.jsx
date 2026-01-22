import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import BudgetProgress from '../components/Dashboard/BudgetProgress';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import { formatCurrency } from '../utils/formatters';
import { useStore } from '../store/useAppStore';

const BudgetScreen = () => {
  const [budgets, setBudgets] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBudget, setNewBudget] = useState({ categoryId: '', amount: '' });
  const [categories, setCategories] = useState([]);

  const { budgets: storeBudgets, categories: storeCategories, fetchBudgets, fetchCategories, addBudget, deleteBudget, theme } = useStore();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setCategories(storeCategories.filter((c) => c.type === 'expense'));
  }, [storeCategories]);

  useEffect(() => {
    calculateBudgetProgress();
  }, [storeBudgets, storeCategories]);

  const loadData = async () => {
    await fetchBudgets();
    await fetchCategories();
  };

  const calculateBudgetProgress = () => {
    const budgetProgress = storeBudgets.map((budget) => {
      const category = storeCategories.find((c) => c.id === budget.categoryId);
      return {
        ...budget,
        category,
        spent: 0,
        percentage: 0,
      };
    });

    setBudgets(budgetProgress);
  };

  const handleAddBudget = async () => {
    if (!newBudget.categoryId || !newBudget.amount) {
      Alert.alert('Error', 'Mohon lengkapi semua data');
      return;
    }

    await addBudget({
      categoryId: parseInt(newBudget.categoryId, 10),
      amount: parseFloat(newBudget.amount),
      month: new Date().toISOString().slice(0, 7),
    });

    setShowAddModal(false);
    setNewBudget({ categoryId: '', amount: '' });
    await fetchBudgets();
  };

  const handleDeleteBudget = async (id) => {
    Alert.alert(
      'Hapus Budget',
      'Apakah Anda yakin ingin menghapus budget ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await deleteBudget(id);
            await fetchBudgets();
          },
        },
      ]
    );
  };

  const availableCategories = categories.filter(
    (c) => !budgets.some((b) => b.categoryId === c.id)
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <Header title="Budget" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Budget Bulanan</Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: theme.primary }]}
            onPress={() => setShowAddModal(true)}
            disabled={availableCategories.length === 0}
          >
            <Ionicons name="add" size={20} color={theme.onPrimary} />
            <Text style={[styles.addButtonText, { color: theme.onPrimary }]}>Tambah</Text>
          </TouchableOpacity>
        </View>

        {budgets.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="wallet-outline" size={48} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>Belum Ada Budget</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Tambahkan budget untuk kategori pengeluaran Anda
            </Text>
            <Button
              title="Tambah Budget"
              onPress={() => setShowAddModal(true)}
              disabled={availableCategories.length === 0}
              style={{ marginTop: 16 }}
            />
          </Card>
        ) : (
          budgets.map((budget) => (
            <TouchableOpacity
              key={budget.id}
              style={styles.budgetItem}
              onLongPress={() => handleDeleteBudget(budget.id)}
            >
              <BudgetProgress
                category={{
                  ...budget.category,
                  dateRange: 'Bulan Ini',
                }}
                spent={budget.spent}
                budget={budget.amount}
                color={budget.category?.color_code}
              />
            </TouchableOpacity>
          ))
        )}

        <View style={[styles.tipsSection, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.tipsTitle, { color: theme.textPrimary }]}>💡 Tips Mengatur Budget</Text>
          <Text style={[styles.tipText, { color: theme.textSecondary }]}>
            1. Gunakan aturan 50/30/20: 50% kebutuhan, 30% keinginan, 20% tabungan
          </Text>
          <Text style={[styles.tipText, { color: theme.textSecondary }]}>
            2. Review budget Anda setiap minggu untuk memastikan tidak melebihi batas
          </Text>
          <Text style={[styles.tipText, { color: theme.textSecondary }]}>
            3. Sesuaikan budget berdasarkan pola pengeluaran sebenarnya
          </Text>
        </View>
      </ScrollView>

      <Modal visible={showAddModal} onClose={() => setShowAddModal(false)}>
        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
          <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Tambah Budget</Text>
        </View>
        <View style={styles.modalContent}>
          <Input
            label="Kategori"
            value={newBudget.categoryId}
            onChangeText={(text) => setNewBudget({ ...newBudget, categoryId: text })}
            placeholder="Pilih kategori"
          />

          <View style={styles.categorySelect}>
            {availableCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryOption,
                  { borderColor: theme.border },
                  newBudget.categoryId === category.id.toString() && [styles.categoryOptionSelected, { backgroundColor: theme.primary + '15', borderColor: theme.primary }],
                ]}
                onPress={() => setNewBudget({ ...newBudget, categoryId: category.id.toString() })}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text
                  style={[
                    styles.categoryName,
                    { color: theme.textPrimary },
                    newBudget.categoryId === category.id.toString() && [styles.categoryNameSelected, { color: theme.primary }],
                  ]}
                  numberOfLines={1}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Jumlah Budget"
            value={newBudget.amount}
            onChangeText={(text) => setNewBudget({ ...newBudget, amount: text.replace(/[^0-9]/g, '') })}
            placeholder="Masukkan jumlah budget"
            keyboardType="numeric"
          />

          {newBudget.amount && (
            <Text style={[styles.budgetPreview, { color: theme.primary }]}>
              Budget: {formatCurrency(parseFloat(newBudget.amount) || 0)}
            </Text>
          )}

          <View style={styles.modalActions}>
            <Button
              title="Batal"
              onPress={() => setShowAddModal(false)}
              variant="outline"
            />
            <Button
              title="Simpan"
              onPress={handleAddBudget}
            />
          </View>
        </View>
      </Modal>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyCard: {
    marginHorizontal: 16,
    padding: 32,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },
  budgetItem: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  tipsSection: {
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalContent: {
    padding: 16,
  },
  categorySelect: {
    marginBottom: 16,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  categoryOptionSelected: {
    borderWidth: 1,
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 15,
    flex: 1,
  },
  categoryNameSelected: {
    fontWeight: '600',
  },
  budgetPreview: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
});

export default BudgetScreen;
