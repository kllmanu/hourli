import { Text, TextInput, View } from 'react-native';
import { styles } from '../src/styles';

export function Field({ label, value, onChangeText, suffix }: { label: string; value: string; onChangeText: (value: string) => void; suffix: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputBox}>
        <TextInput value={value} onChangeText={onChangeText} keyboardType="decimal-pad" style={styles.input} />
        <Text style={styles.inputSuffix}>{suffix}</Text>
      </View>
    </View>
  );
}
