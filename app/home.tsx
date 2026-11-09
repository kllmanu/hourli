import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BottomNav, Button, DeviceStatus, Transaction } from '../src/ui';
import { styles } from '../src/styles';

export default function HomeScreen() {
  const params = useLocalSearchParams<{ salary?: string; hours?: string }>();
  const [activeTab, setActiveTab] = useState('Home');
  const salary = Number(params.salary) || 2700;
  const hours = Number(params.hours) || 160;
  const hourlyRate = salary / hours;

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <DeviceStatus />
      <View style={styles.appBar}><Text style={styles.title}>Overview</Text><Text style={styles.date}>15 Nov 2026</Text></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        <View style={styles.monthSelector}><Text style={styles.month}>‹   November 2026   ›</Text><Text style={styles.link}>Edit budget</Text></View>
        <View style={styles.storageStatus}><Text style={styles.mutedSmall}>Guest · Saved on this device only</Text><Text style={styles.link}>Back up</Text></View>
        <View style={styles.totalCard}><Text style={styles.cardLabel}>Money left this month</Text><View style={styles.balanceRow}><Text style={styles.balance}>EUR 800</Text><Text style={styles.work}>47.4 h work</Text></View><View style={styles.budgetTrack}><View style={styles.spent} /><View style={styles.remaining} /></View><View style={styles.legend}><View><Text style={styles.mutedTiny}>■ Spent · 60%</Text><Text style={styles.goalAmount}>EUR 1,200 · 71.1 h</Text></View><View style={styles.legendRight}><Text style={styles.mutedTiny}>Monthly budget</Text><Text style={styles.goalAmount}>EUR 2,000 · {(2000 / hourlyRate).toFixed(1)} h</Text></View></View></View>
        <View style={styles.dailyAllowance}><Text style={styles.infoTitle}>Safe to spend today</Text><Text style={styles.allowance}>EUR 50.00  ≈  3.0 h</Text><Text style={styles.mutedSmall}>EUR 800 left ÷ 16 days, including today. Assumes no other planned expenses.</Text></View>
        <Button onPress={() => setActiveTab('Activity')}>＋  Add expense</Button>
        <Button onPress={() => setActiveTab('Budget')}>Add extra income</Button>
        <View style={styles.transactions}><View style={styles.transactionHeading}><Text style={styles.sectionTitle}>Recent transactions</Text><Text style={styles.link}>View all</Text></View><Transaction name="Riverside café" detail="Fun · Today" amount="− EUR 50" hours="3.0 h work" /><Transaction name="Fresh Market" detail="Food · 14 Nov" amount="− EUR 42" hours="2.5 h work" /></View>
      </ScrollView>
      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </View>
  );
}
