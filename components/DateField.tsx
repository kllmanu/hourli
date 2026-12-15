import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatLongDate, formatMonth, fromDateKey, toDateKey } from '../src/format';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = fromDateKey(value);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (visibleMonth.getDay() + 6) % 7; // weeks start on Monday
  const cells = [...Array(leadingBlanks).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const today = toDateKey(new Date());

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatLongDate(value)}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.inputBox}
      >
        <Text style={styles.input}>{formatLongDate(value)}</Text>
        <LocalIcon source={icons.calendar} size={18} />
      </Pressable>
      {open && (
        <View style={styles.calendar}>
          <View style={styles.calendarHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              onPress={() => setVisibleMonth(new Date(year, month - 1, 1))}
              hitSlop={10}
            >
              <Text style={styles.month}>‹</Text>
            </Pressable>
            <Text style={styles.calendarTitle}>{formatMonth(visibleMonth)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next month"
              onPress={() => setVisibleMonth(new Date(year, month + 1, 1))}
              hitSlop={10}
            >
              <Text style={styles.month}>›</Text>
            </Pressable>
          </View>
          <View style={styles.calendarGrid}>
            {WEEKDAYS.map((day) => (
              <Text key={day} style={styles.calendarWeekday}>
                {day}
              </Text>
            ))}
            {cells.map((day, index) => {
              if (day === null) return <View key={`blank-${index}`} style={styles.calendarCell} />;
              const key = toDateKey(new Date(year, month, day));
              const selected = key === value;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={formatLongDate(key)}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  style={[styles.calendarCell, selected && styles.calendarCellSelected]}
                >
                  <Text
                    style={[
                      styles.calendarDay,
                      key === today && styles.calendarToday,
                      selected && styles.calendarDaySelected,
                    ]}
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}
