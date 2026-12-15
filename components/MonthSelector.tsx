import { Pressable, Text, View } from 'react-native';
import { formatMonth } from '../src/format';
import { styles } from '../src/styles';

type MonthSelectorProps = {
  month: Date;
  onChange: (month: Date) => void;
  action?: { label: string; onPress: () => void };
};

export function MonthSelector({ month, onChange, action }: MonthSelectorProps) {
  const shift = (offset: number) => onChange(new Date(month.getFullYear(), month.getMonth() + offset, 1));
  return (
    <View style={styles.monthSelector}>
      <View style={styles.monthStepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          onPress={() => shift(-1)}
          hitSlop={12}
        >
          <Text style={styles.month}>‹</Text>
        </Pressable>
        <Text style={styles.month}>{formatMonth(month)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => shift(1)} hitSlop={12}>
          <Text style={styles.month}>›</Text>
        </Pressable>
      </View>
      {action && (
        <Text accessibilityRole="link" style={styles.link} onPress={action.onPress}>
          {action.label}
        </Text>
      )}
    </View>
  );
}

export function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
