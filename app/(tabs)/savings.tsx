import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { BottomNav, DeviceStatus } from '../../src/ui';
import { styles } from '../../src/styles';

export default function SavingsScreen() {
  return <View style={styles.container}><StatusBar hidden /><DeviceStatus /><View style={styles.appBar}><Text style={styles.title}>Savings</Text></View><View style={styles.formContent}><Text style={styles.hero}>Savings goals</Text><Text style={styles.introCopy}>Track what you are putting aside for later.</Text></View><BottomNav /></View>;
}
