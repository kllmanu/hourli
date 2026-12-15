import { useState } from 'react';
import { KeyboardTypeOptions, Pressable, Text, TextInput, View } from 'react-native';
import { styles } from '../src/styles';
import { colors } from '../src/theme';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  suffix?: string;
  hint?: string;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  secure?: boolean;
  autoCapitalize?: 'none' | 'sentences';
};

export function Field({
  label,
  value,
  onChangeText,
  suffix,
  hint,
  placeholder,
  keyboardType = 'decimal-pad',
  secure = false,
  autoCapitalize,
}: FieldProps) {
  const [hidden, setHidden] = useState(secure);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputBox}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={hidden}
          autoCapitalize={autoCapitalize}
          accessibilityLabel={label}
          style={styles.input}
        />
        {suffix && <Text style={styles.inputSuffix}>{suffix}</Text>}
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(!hidden)}
            hitSlop={10}
          >
            <LocalIcon source={icons.eye} size={18} />
          </Pressable>
        )}
      </View>
      {hint && <Text style={styles.mutedSmall}>{hint}</Text>}
    </View>
  );
}
