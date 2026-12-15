import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

type SelectFieldProps = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

export function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? 'none'}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.inputBox}
      >
        <Text style={styles.input}>{selected?.label ?? 'Choose'}</Text>
        <LocalIcon source={icons.chevronDown} size={18} />
      </Pressable>
      {open && (
        <View style={styles.dropdown}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: option.value === value }}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
              style={({ pressed }) => [styles.dropdownItem, pressed && styles.keypadKeyPressed]}
            >
              <Text style={[styles.dropdownLabel, option.value === value && styles.dropdownLabelSelected]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
