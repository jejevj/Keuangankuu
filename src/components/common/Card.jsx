import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useStore } from '../../store/useAppStore';

export default function Card({ children, style, variant = 'elevated' }) {
  const { theme } = useStore();

  const backgroundColor = variant === 'elevated'
    ? theme.surface
    : variant === 'outlined'
    ? 'transparent'
    : theme.background;

  return (
    <View style={[
      styles.card,
      { backgroundColor },
      variant === 'outlined' && [styles.outlined, { borderColor: theme.border }],
      style,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  outlined: {
    borderWidth: 1,
    shadowOpacity: 0,
    elevation: 0,
  },
});
