import { Text, View } from 'react-native';
import { formatHours } from '../src/format';
import { styles } from '../src/styles';

const MAX_BLOCKS = 8;

// One block per hour of work; the last block shows the leftover fraction, extra hours collapse into "+N h".
export function HourBlocks({ hours }: { hours: number }) {
  if (hours <= 0) return null;
  const rounded = Math.round(hours * 10) / 10;
  const whole = Math.floor(rounded);
  const remainder = Math.round((rounded - whole) * 10) / 10;
  const labels: string[] = Array(whole).fill('1 h');
  if (remainder > 0) labels.push(`${formatHours(remainder)} h`);
  const visible = labels.length > MAX_BLOCKS ? [...labels.slice(0, MAX_BLOCKS - 1), `+${formatHours(rounded - (MAX_BLOCKS - 1))} h`] : labels;

  return (
    <View style={styles.hourBlocksGroup}>
      <View style={styles.hourBlocks}>
        {visible.map((label, index) => (
          <View key={index} style={styles.hourBlock}><Text style={styles.hourBlockLabel}>{label}</Text></View>
        ))}
      </View>
      <Text style={styles.mutedSmall}>Each block ≈ 1 hour of your work</Text>
    </View>
  );
}
