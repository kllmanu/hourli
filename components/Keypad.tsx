import { Pressable, Text, View } from 'react-native';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'delete'],
] as const;

export type KeypadKey = (typeof ROWS)[number][number];

export function Keypad({ onPress }: { onPress: (key: KeypadKey) => void }) {
  return (
    <View style={styles.keypad}>
      {ROWS.map((row) => (
        <View key={row.join()} style={styles.keypadRow}>
          {row.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === 'delete' ? 'Delete' : key === '.' ? 'Decimal point' : key}
              onPress={() => onPress(key)}
              style={({ pressed }) => [styles.keypadKey, pressed && styles.keypadKeyPressed]}
            >
              {key === 'delete' ? (
                <LocalIcon source={icons.delete} size={24} />
              ) : (
                <Text style={styles.keypadLabel}>{key}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
