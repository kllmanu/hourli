import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { BottomNav, DeviceStatus } from '../../src/ui';
import { styles } from '../../src/styles';

export default function ProfileScreen() {
  return <View style={styles.container}><StatusBar hidden /><DeviceStatus /><View style={styles.appBar}><Text style={styles.title}>Profile</Text></View><View style={styles.formContent}><Text style={styles.hero}>Your work profile</Text><Text style={styles.introCopy}>Update your salary and working hours anytime.</Text></View><BottomNav /></View>;
}
