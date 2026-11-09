import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { BottomNav, DeviceStatus } from '../../src/ui';
import { styles } from '../../src/styles';

export default function ActivityScreen() {
  return <View style={styles.container}><StatusBar hidden /><DeviceStatus /><View style={styles.appBar}><Text style={styles.title}>Activity</Text></View><View style={styles.formContent}><Text style={styles.hero}>Your activity</Text><Text style={styles.introCopy}>Transactions and income will appear here.</Text></View><BottomNav /></View>;
}
