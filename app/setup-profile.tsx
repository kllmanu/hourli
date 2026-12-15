import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button, Field, InfoBox } from '../components';
import { FormScrollView } from '../components/FormScrollView';
import { getWorkProfile, saveWorkProfile } from '../src/store/repository';
import { styles } from '../src/styles';

export default function ProfileScreen() {
  const [salary, setSalary] = useState('');
  const [hours, setHours] = useState('');
  const [saving, setSaving] = useState(false);
  const hourlyRate = useMemo(() => {
    const salaryValue = Number(salary);
    const hoursValue = Number(hours);
    return salaryValue > 0 && hoursValue > 0 ? salaryValue / hoursValue : null;
  }, [salary, hours]);

  useEffect(() => {
    getWorkProfile()
      .then((profile) => {
        if (!profile) return;
        setSalary(profile.salary);
        setHours(profile.hours);
      })
      .catch(() => {
        Alert.alert('Could not load your work profile', 'Your saved profile could not be opened.');
      });
  }, []);

  const continueToBudget = async () => {
    if (hourlyRate === null || saving) return;

    setSaving(true);
    try {
      await saveWorkProfile({ salary, hours });
      router.replace('/(tabs)/home');
    } catch {
      Alert.alert('Could not save your work profile', 'Please try again.');
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.appBar}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Your work profile</Text>
      </View>
      <FormScrollView>
        <View style={styles.formIntroduction}>
          <Text style={styles.eyebrow}>GET STARTED</Text>
          <Text style={styles.introCopy}>
            Turn euros into work hours. Use your monthly take-home pay and your own working hours.
          </Text>
        </View>
        <Text style={styles.mutedSmall}>Fields marked * are required.</Text>
        <Field
          label="Monthly take-home salary *"
          value={salary}
          onChangeText={setSalary}
          suffix="EUR"
          placeholder="e.g. 2700"
        />
        <Field
          label="Work hours per month *"
          value={hours}
          onChangeText={setHours}
          suffix="hours"
          placeholder="e.g. 160"
          hint="Enter your own hours, e.g. 160 or 173.3."
        />
        <View style={styles.rateCard}>
          <Text style={styles.fieldLabel}>Your hourly rate</Text>
          {hourlyRate === null ? (
            <Text style={styles.mutedSmall}>Enter your salary and working hours to calculate your rate.</Text>
          ) : (
            <>
              <View style={styles.rateRow}>
                <Text style={styles.rate}>EUR {hourlyRate.toFixed(2)}</Text>
                <Text style={styles.inputSuffix}>/ hour</Text>
              </View>
              <Text style={styles.mutedSmall}>
                EUR {Number(salary).toLocaleString()} ÷ {hours} h = EUR {hourlyRate.toFixed(3)} / h
              </Text>
              <Text style={styles.mutedSmall}>
                We use the exact rate for calculations and round work time to one decimal.
              </Text>
            </>
          )}
        </View>
        <InfoBox title="You can change this anytime">
          Edit salary or hours anytime in your profile (icon at the top of Overview). Your euro amounts stay the same;
          work-time values recalculate.
        </InfoBox>
        <Button onPress={continueToBudget} disabled={hourlyRate === null || saving}>
          Continue
        </Button>
        {hourlyRate === null && <Text style={styles.centerNote}>Enter your salary and work hours to continue.</Text>}
        {/* Accounts are not available yet: hidden until sign-up works.
        <Text style={styles.centerNote}>Saved on this device. No account required.</Text> */}
      </FormScrollView>
    </View>
  );
}
