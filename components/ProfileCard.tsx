import { Text, View } from 'react-native';
import { styles } from '../src/styles';

export function ProfileCard({ salary, hours }: { salary: number; hours: number }) {
  return (
    <View style={styles.profileSummary}>
      <Text style={styles.cardLabel}>Your work profile</Text>
      <View style={styles.summaryRow}>
        <View>
          <Text style={styles.mutedSmall}>Monthly income</Text>
          <Text style={styles.summaryValue}>EUR {salary.toLocaleString()}</Text>
        </View>
        <View style={styles.summaryRight}>
          <Text style={styles.mutedSmall}>Work hours</Text>
          <Text style={styles.summaryValue}>{hours} h</Text>
        </View>
      </View>
    </View>
  );
}
