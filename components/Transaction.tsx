import { Text, View } from 'react-native';
import { styles } from '../src/styles';

export function Transaction({ name, detail, amount, hours }: { name: string; detail: string; amount: string; hours: string }) {
  return (
    <View style={styles.transaction}>
      <View style={styles.transactionIcon}><Text>▣</Text></View>
      <View style={styles.transactionMain}><Text style={styles.transactionName}>{name}</Text><Text style={styles.mutedTiny}>{detail}</Text></View>
      <View style={styles.transactionAmount}><Text style={styles.transactionName}>{amount}</Text><Text style={styles.mutedTiny}>{hours}</Text></View>
    </View>
  );
}
