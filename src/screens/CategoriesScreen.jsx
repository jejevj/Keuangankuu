import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useStore } from '../store/useAppStore';

const CATEGORY_ICONS = ['🍔', '🚗', '💡', '💵', '💰', '🛒', '🎬', '🏥', '📚', '💆', '🎁', '📈', '💳', '📝', '🎯', '🏠', '👕', '💊', '✈️', '🎮', '🍿', '☕', '🥗', '🅿️'];

const CATEGORY_COLORS = ['#D97676', '#5D9CEC', '#FCC778', '#88AB8E', '#AC92EC', '#4FC1E9', '#EC87C0', '#FC6E51', '#48CFAD', '#FFCE54'];

const CategoriesScreen = ({ navigation }) => {
  const { categories, fetchCategories, updateCategory, deleteCategory, addCategory, theme } = useStore();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', icon: '', color_code: '' });
  const [addForm, setAddForm] = useState({ name: '', icon: '🍔', color_code: '#D97676', type: 'expense' });

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setEditForm({
      name: category.name,
      icon: category.icon,
      color_code: category.color_code,
    });
    setShowEditModal(true);
  };

  const handleSaveCategory = async () => {
    if (!editForm.name.trim()) {
      Alert.alert('Error', 'Nama kategori tidak boleh kosong');
      return;
    }

    const result = await updateCategory(selectedCategory.id, editForm);
    if (result.success) {
      setShowEditModal(false);
      Alert.alert('Sukses', 'Kategori berhasil diperbarui');
    } else {
      Alert.alert('Error', result.error || 'Gagal memperbarui kategori');
    }
  };

  const handleAddCategory = async () => {
    if (!addForm.name.trim()) {
      Alert.alert('Error', 'Nama kategori tidak boleh kosong');
      return;
    }

    const result = await addCategory(addForm);
    if (result.success) {
      setShowAddModal(false);
      setAddForm({ name: '', icon: '🍔', color_code: '#D97676', type: 'expense' });
      Alert.alert('Sukses', 'Kategori berhasil ditambahkan');
    } else {
      Alert.alert('Error', result.error || 'Gagal menambahkan kategori');
    }
  };

  const handleDeleteCategory = (category) => {
    setSelectedCategory(category);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteCategory = async () => {
    const result = await deleteCategory(selectedCategory.id);
    setShowDeleteConfirm(false);
    if (result.success) {
      Alert.alert('Sukses', 'Kategori berhasil dihapus');
    } else {
      Alert.alert('Error', result.error || 'Gagal menghapus kategori');
    }
  };

  const renderCategoryItem = ({ item }) => (
    <Card style={styles.categoryCard}>
      <View style={styles.categoryRow}>
        <View style={[styles.categoryIcon, { backgroundColor: item.color_code + '20' }]}>
          <Text style={styles.categoryIconText}>{item.icon}</Text>
        </View>
        <View style={styles.categoryInfo}>
          <Text style={[styles.categoryName, { color: theme.textPrimary }]}>{item.name}</Text>
          <View style={[styles.categoryType, item.type === 'income' && styles.categoryTypeIncome]}>
            <Text style={[styles.categoryTypeText, item.type === 'income' && styles.categoryTypeTextIncome, { color: item.type === 'income' ? theme.income : theme.expense }]}>
              {item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
            </Text>
          </View>
        </View>
        <View style={styles.categoryActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleEditCategory(item)}
          >
            <Ionicons name="create-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteCategory(item)}
          >
            <Ionicons name="trash-outline" size={20} color={theme.expense} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <Header title="Kelola Kategori" />

      <View style={styles.headerRow}>
        <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={() => setShowAddModal(true)}>
          <Ionicons name="add" size={20} color={theme.onPrimary} />
          <Text style={[styles.addButtonText, { color: theme.onPrimary }]}>Tambah Kategori</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={64} color={theme.textTertiary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Belum ada kategori</Text>
          </View>
        }
      />

      <Modal visible={showEditModal} transparent animationType="slide" onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Edit Kategori</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollModalBody} showsVerticalScrollIndicator={false}>
              <Input
                label="Nama Kategori"
                value={editForm.name}
                onChangeText={(text) => setEditForm({ ...editForm, name: text })}
                placeholder="Masukkan nama kategori"
              />

              <Text style={[styles.label, { color: theme.textPrimary }]}>Icon</Text>
              <View style={styles.iconGrid}>
                {CATEGORY_ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[styles.iconOption, { backgroundColor: theme.background }, editForm.icon === icon && [styles.iconOptionSelected, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]]}
                    onPress={() => setEditForm({ ...editForm, icon })}
                  >
                    <Text style={styles.iconOptionText}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.textPrimary }]}>Warna</Text>
              <View style={styles.colorGrid}>
                {CATEGORY_COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorOption, { backgroundColor: color }, editForm.color_code === color && styles.colorOptionSelected]}
                    onPress={() => setEditForm({ ...editForm, color_code: color })}
                  />
                ))}
              </View>

              <View style={styles.modalActions}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setShowEditModal(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Simpan"
                  onPress={handleSaveCategory}
                  style={{ flex: 1, marginLeft: 12 }}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showAddModal} transparent animationType="slide" onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Tambah Kategori</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollModalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[styles.typeButton, { borderColor: theme.border }, addForm.type === 'expense' && [styles.typeButtonActive, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]]}
                  onPress={() => setAddForm({ ...addForm, type: 'expense' })}
                >
                  <Text style={[styles.typeButtonText, { color: theme.textSecondary }, addForm.type === 'expense' && [styles.typeButtonTextActive, { color: theme.primary }]]}>
                    Pengeluaran
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeButton, { borderColor: theme.border }, addForm.type === 'income' && [styles.typeButtonActive, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]]}
                  onPress={() => setAddForm({ ...addForm, type: 'income' })}
                >
                  <Text style={[styles.typeButtonText, { color: theme.textSecondary }, addForm.type === 'income' && [styles.typeButtonTextActive, { color: theme.primary }]]}>
                    Pemasukan
                  </Text>
                </TouchableOpacity>
              </View>

              <Input
                label="Nama Kategori"
                value={addForm.name}
                onChangeText={(text) => setAddForm({ ...addForm, name: text })}
                placeholder="Masukkan nama kategori"
              />

              <Text style={[styles.label, { color: theme.textPrimary }]}>Icon</Text>
              <View style={styles.iconGrid}>
                {CATEGORY_ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[styles.iconOption, { backgroundColor: theme.background }, addForm.icon === icon && [styles.iconOptionSelected, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]]}
                    onPress={() => setAddForm({ ...addForm, icon })}
                  >
                    <Text style={styles.iconOptionText}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.textPrimary }]}>Warna</Text>
              <View style={styles.colorGrid}>
                {CATEGORY_COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorOption, { backgroundColor: color }, addForm.color_code === color && styles.colorOptionSelected]}
                    onPress={() => setAddForm({ ...addForm, color_code: color })}
                  />
                ))}
              </View>

              <View style={styles.modalActions}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setShowAddModal(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Tambah"
                  onPress={handleAddCategory}
                  style={{ flex: 1, marginLeft: 12 }}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteConfirm} transparent animationType="fade" onRequestClose={() => setShowDeleteConfirm(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModalContent, { backgroundColor: theme.surface }]}>
            <Ionicons name="warning" size={48} color={theme.expense} />
            <Text style={[styles.confirmTitle, { color: theme.textPrimary }]}>Hapus Kategori?</Text>
            <Text style={[styles.confirmText, { color: theme.textSecondary }]}>
              Apakah Anda yakin ingin menghapus kategori "{selectedCategory?.name}"?
            </Text>
            <Text style={[styles.confirmWarning, { color: theme.textTertiary }]}>Transaksi dengan kategori ini tidak akan dihapus.</Text>
            <View style={styles.confirmActions}>
              <Button
                title="Batal"
                variant="outline"
                onPress={() => setShowDeleteConfirm(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Hapus"
                onPress={confirmDeleteCategory}
                style={{ flex: 1, marginLeft: 12 }}
              />
            </View>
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
  headerRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 100,
  },
  categoryCard: {
    padding: 12,
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryType: {
    marginTop: 4,
  },
  categoryTypeIncome: {
    alignSelf: 'flex-start',
  },
  categoryTypeText: {
    fontSize: 12,
  },
  categoryTypeTextIncome: {
  },
  categoryActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollModalBody: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 8,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeButtonActive: {
    borderWidth: 1,
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  typeButtonTextActive: {
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  iconOption: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    margin: 4,
  },
  iconOptionSelected: {
    borderWidth: 2,
  },
  iconOptionText: {
    fontSize: 24,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    margin: 4,
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: undefined,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 24,
    marginBottom: 16,
  },
  confirmModalContent: {
    width: '85%',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  confirmText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  confirmWarning: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  confirmActions: {
    flexDirection: 'row',
    width: '100%',
  },
});

export default CategoriesScreen;
