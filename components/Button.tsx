import { Pressable, Text } from 'react-native';
import { styles } from '../src/styles';

export function Button({ children, onPress, secondary = false }: { children: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [secondary ? styles.secondaryButton : styles.primaryButton, pressed && styles.pressed]}
    >
      <Text style={secondary ? styles.secondaryButtonText : styles.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}
