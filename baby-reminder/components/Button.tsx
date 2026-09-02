import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

const VARIANTS = {
  primary: { bg: '#C77D9A', text: '#FFFFFF' },
  secondary: { bg: '#F3E8EE', text: '#5C3D4E' },
  danger: { bg: '#E57373', text: '#FFFFFF' },
};

export function Button({ title, onPress, variant = 'primary', disabled }: ButtonProps) {
  const colors = VARIANTS[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
      ]}>
      <Text style={[styles.text, { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});
