import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { BottomNav, DeviceStatus } from '../../src/ui';
import { styles } from '../../src/styles';
import { getWorkProfile, WorkProfile } from '../../src/storage';

export default function HomeScreen() {
  const [profile, setProfile] = useState<WorkProfile | null>(null);

  useEffect(() => {
    getWorkProfile()
      .then(setProfile)
      .catch(() => Alert.alert('Could not load your work profile', 'Your saved profile could not be opened.'));
  }, []);

  const salary = profile ? Number(profile.salary) : 0;
  const hours = profile ? Number(profile.hours) : 0;
  const remainingRatio = salary > 0 ? 1 : 0;
  const remainingColor =
    remainingRatio >= 0.5 ? '#1f8a4c' : remainingRatio >= 0.2 ? '#c58a00' : '#c53b3b';

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <DeviceStatus />
      <View style={styles.appBar}><Text style={styles.title}>Overview</Text><Text style={styles.date}>15 Nov 2026</Text></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        <Text style={styles.month}>November 2026</Text>
        <Text style={styles.mutedSmall}>Guest · Saved on this device only</Text>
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
        <View style={styles.totalCard}>
          <Text style={styles.cardLabel}>Money left this month</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balance}>EUR {salary.toLocaleString()}</Text>
            <Text style={styles.work}>{hours} h work</Text>
          </View>
          <View style={styles.budgetTrack}>
            <View style={[styles.remainingFull, { backgroundColor: remainingColor }]} />
          </View>
          <View style={styles.legend}>
            <Text style={styles.mutedTiny}>No expenses recorded</Text>
            <View style={styles.legendRight}>
              <Text style={styles.mutedTiny}>Monthly budget</Text>
              <Text style={styles.goalAmount}>EUR {salary.toLocaleString()} · {hours} h</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
