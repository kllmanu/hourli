import { Pressable, Text } from 'react-native';
import { styles } from '../src/styles';
import { LocalIcon } from './LocalIcon';

type ButtonProps = {
  children: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: number;
};

export function Button({ children, onPress, secondary = false, disabled = false, icon }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        secondary ? styles.secondaryButton : styles.primaryButton,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon && <LocalIcon source={icon} size={18} />}
      <Text style={secondary ? styles.secondaryButtonText : styles.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}
