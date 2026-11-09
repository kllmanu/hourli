import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { BottomNav } from '../../components';
import { styles } from '../../src/styles';

export default function BudgetScreen() {
  return <View style={styles.container}><StatusBar style="dark" /><View style={styles.appBar}><Text style={styles.title}>Budgets</Text></View><View style={styles.formContent}><Text style={styles.hero}>Monthly budget</Text><Text style={styles.introCopy}>Plan your spending by category.</Text></View><BottomNav /></View>;
}
