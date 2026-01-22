import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../common/Button';
import { useStore } from '../../store/useAppStore';

const EmptyState = ({ title, message, icon, actionLabel, onAction }) => {
  const { theme } = useStore();

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, { backgroundColor: theme.surface }]}>
        <Ionicons
          name={icon || 'receipt-outline'}
          size={64}
          color={theme.textTertiary}
        />
      </View>
      <Text style={[styles.title, { color: theme.textPrimary }]}>{title || 'Belum Ada Transaksi'}</Text>
      <Text style={[styles.message, { color: theme.textSecondary }]}>
        {message || 'Mulai catat keuanganmu dengan menambahkan transaksi pertama'}
      </Text>
      {actionLabel && onAction && (
        <View style={styles.buttonContainer}>
          <Button
            title={actionLabel}
            onPress={onAction}
            icon={<Ionicons name="add" size={20} color={theme.onPrimary} />}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonContainer: {
    marginTop: 8,
  },
});

export default EmptyState;
