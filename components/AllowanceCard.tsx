import { Text, View } from 'react-native';
import { formatEur, formatHours, toHours } from '../src/format';
import { styles } from '../src/styles';

type AllowanceCardProps = {
  left: number;
  daysLeft: number;
  hourlyRate: number | null;
  title?: string;
  note: string;
};

// "Safe to spend today": what's left divided over the remaining days of the month.
export function AllowanceCard({ left, daysLeft, hourlyRate, title, note }: AllowanceCardProps) {
  const perDay = Math.max(left, 0) / daysLeft;
  const daily = `${formatEur(perDay, 2)}${title ? ' / day' : ''}  ≈  ${formatHours(toHours(perDay, hourlyRate))} h${title ? ' work' : ''}`;
  return (
    <View style={styles.dailyAllowance}>
      {title === undefined && <Text style={styles.infoTitle}>Safe to spend today</Text>}
      <Text style={title ? styles.allowanceCompact : styles.allowance}>{daily}</Text>
      <Text style={styles.allowanceNote}>
        {formatEur(Math.max(left, 0))} left ÷ {daysLeft} {daysLeft === 1 ? 'day' : 'days'}, including today. {note}
      </Text>
    </View>
  );
}
