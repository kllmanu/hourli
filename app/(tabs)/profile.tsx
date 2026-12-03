import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, BottomNav, Button, Field, icons, InfoBox } from '../../components';
import { useAppData } from '../../src/data';
import { formatEur } from '../../src/format';
import { saveWorkProfile } from '../../src/storage';
import { styles } from '../../src/styles';

export default function ProfileScreen() {
  const data = useAppData();
  const [salary, setSalary] = useState('');
  const [hours, setHours] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!data?.profile) return;
    setSalary(data.profile.salary);
    setHours(data.profile.hours);
  }, [data]);

  const salaryValue = Number(salary);
  const hoursValue = Number(hours);
  const rate = salaryValue > 0 && hoursValue > 0 ? salaryValue / hoursValue : null;

  const save = async () => {
    if (rate === null) return;
    try {
      await saveWorkProfile({ salary, hours });
      setMessage('Work profile saved.');
    } catch {
      setMessage('Could not save. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Profile" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitleLarge}>Work profile</Text>
        <Field label="Monthly take-home salary" value={salary} onChangeText={setSalary} suffix="EUR" />
        <Field label="Work hours per month" value={hours} onChangeText={setHours} suffix="hours" hint="Your hours, not a preset. Decimals are welcome." />
        <View style={styles.calculatedRate}>
          <View style={styles.rateCalculation}>
            <Text style={styles.rateLabel}>Your hourly rate</Text>
            <Text style={styles.mutedTiny}>{rate === null ? 'Enter salary and hours' : `${formatEur(salaryValue)} ÷ ${hours} h`}</Text>
          </View>
          <Text style={styles.rateValue}>{rate === null ? '–' : `${formatEur(rate, 2)} / h`}</Text>
        </View>
        <Text style={styles.mutedSmall}>Change either value anytime. All work-time equivalents update; euro amounts stay unchanged.</Text>
        <Button onPress={save} disabled={rate === null}>Save work profile</Button>
        {message !== '' && <Text style={styles.centerNote}>{message}</Text>}
        <View style={styles.divider} />
        <Text style={styles.sectionTitleLarge}>Account & backup</Text>
        <InfoBox title="Guest · Device-only storage" icon={icons.smartphone}>
          No cloud backup. Losing this phone or deleting the app can remove your data. Your account is optional.
        </InfoBox>
        <Button secondary onPress={() => router.push('/sign-up')}>Create account & back up</Button>
        <Text accessibilityRole="link" style={styles.linkCenter} onPress={() => router.push('/log-in')}>Already have an account? Log in</Text>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
