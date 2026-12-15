import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppBar, Button, Field } from '../components';
import { FormScrollView } from '../components/FormScrollView';
import { LoadError } from '../components/LoadError';
import { hourlyRateOf, WorkProfile } from '../src/data';
import { formatEur } from '../src/format';
import { useAppData } from '../src/hooks/useAppData';
import { saveWorkProfile } from '../src/store/repository';
import { styles } from '../src/styles';

export default function ProfileScreen() {
  const { data, error, reload } = useAppData();

  if (error) return <LoadError title="Profile" back onRetry={reload} />;
  if (!data) return <View style={styles.container} />;

  // Re-created only when the saved profile changed, so the reload on focus keeps unsaved edits.
  return <ProfileEditor key={JSON.stringify(data.profile)} initial={data.profile} />;
}

function ProfileEditor({ initial }: { initial: WorkProfile | null }) {
  const [salary, setSalary] = useState(initial?.salary ?? '');
  const [hours, setHours] = useState(initial?.hours ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const rate = hourlyRateOf({ salary, hours });

  const save = async () => {
    if (rate === null || saving) return;
    setSaving(true);
    setMessage('');
    try {
      await saveWorkProfile({ salary, hours });
      setMessage('Work profile saved.');
    } catch {
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Profile" back />
      <FormScrollView contentContainerStyle={styles.dashboardContent}>
        <Text style={styles.sectionTitleLarge}>Work profile</Text>
        <Field label="Monthly take-home salary" value={salary} onChangeText={setSalary} suffix="EUR" />
        <Field
          label="Work hours per month"
          value={hours}
          onChangeText={setHours}
          suffix="hours"
          hint="Your hours, not a preset. Decimals are welcome."
        />
        <View style={styles.calculatedRate}>
          <View style={styles.rateCalculation}>
            <Text style={styles.rateLabel}>Your hourly rate</Text>
            <Text style={styles.mutedTiny}>
              {rate === null ? 'Enter salary and hours' : `${formatEur(Number(salary))} ÷ ${hours} h`}
            </Text>
          </View>
          <Text style={styles.rateValue}>{rate === null ? '–' : `${formatEur(rate, 2)} / h`}</Text>
        </View>
        <Text style={styles.mutedSmall}>
          Change either value anytime. All work-time equivalents update; euro amounts stay unchanged.
        </Text>
        <Button onPress={save} disabled={rate === null || saving}>
          {saving ? 'Saving…' : 'Save work profile'}
        </Button>
        {message !== '' && (
          <Text style={styles.centerNote} accessibilityLiveRegion="polite">
            {message}
          </Text>
        )}
        {/* Accounts are not available yet: hidden until sign-up works.
        <View style={styles.divider} />
        <Text style={styles.sectionTitleLarge}>Account & backup</Text>
        <InfoBox title="Guest · Device-only storage" icon={icons.smartphone}>
          No cloud backup. Losing this phone or deleting the app can remove your data. Your account is optional.
        </InfoBox>
        <Button secondary onPress={() => router.push('/sign-up')}>Create account & back up</Button>
        <Text accessibilityRole="link" style={styles.linkCenter} onPress={() => router.push('/log-in')}>Already have an account? Log in</Text> */}
      </FormScrollView>
    </View>
  );
}
