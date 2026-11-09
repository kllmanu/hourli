import { StatusBar } from 'expo-status-bar';
import { ScrollView, Text, View } from 'react-native';
import { BottomNav, Button, DeviceStatus } from '../../src/ui';
import { styles } from '../../src/styles';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <DeviceStatus />
      <View style={styles.appBar}><Text style={styles.title}>Overview</Text><Text style={styles.date}>15 Nov 2026</Text></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        <Text style={styles.month}>November 2026</Text>
        <Text style={styles.mutedSmall}>Guest · Saved on this device only</Text>
        <Button onPress={() => undefined}>＋  Add expense</Button>
        <Button onPress={() => undefined}>Add extra income</Button>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
