import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { useStore } from '../../store/useAppStore';

const QuickAddButton = ({ onPress }) => {
  const { theme } = useStore();

  return (
    <MotiView
      from={{ scale: 1, rotate: '0deg' }}
      animate={{ scale: 1, rotate: '0deg' }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      style={styles.container}
    >
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color={theme.onPrimary} />
      </TouchableOpacity>
      <View style={[styles.shadow, { backgroundColor: theme.primary }]} />
    </MotiView>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 1,
  },
  shadow: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    opacity: 0.3,
    top: 4,
    left: 4,
    zIndex: -1,
  },
});

export default QuickAddButton;
