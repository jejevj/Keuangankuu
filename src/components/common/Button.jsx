import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useStore } from '../../store/useAppStore';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  style,
  textStyle,
  icon,
}) {
  const { theme } = useStore();

  const backgroundColor = variant === 'primary'
    ? theme.primary
    : variant === 'secondary'
    ? theme.surface
    : variant === 'danger'
    ? theme.error
    : theme.expense;

  const textColor = variant === 'primary' || variant === 'danger'
    ? '#FFFFFF'
    : theme.onSurface;

  const paddingVertical = size === 'small' ? 8 : size === 'large' ? 16 : 12;
  const fontSize = size === 'small' ? 14 : size === 'large' ? 18 : 16;

  return (
    <Pressable
      onPress={disabled ? null : onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: pressed && !disabled ? 0.8 : 1, paddingVertical },
        style,
      ]}
      disabled={disabled}
      android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
    >
      <Text style={[
        styles.text,
        { color: textColor, fontSize },
        textStyle
      ]}>
        {icon}{title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    minHeight: 48,
  },
  text: {
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
