import { StatusBar } from 'expo-status-bar';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '../components';
import { LoadError } from '../components/LoadError';
import { WorkProfile } from '../src/data';
import { getWorkProfile } from '../src/store/repository';
import { styles } from '../src/styles';

export default function WelcomeScreen() {
  const [profile, setProfile] = useState<WorkProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    getWorkProfile()
      .then((loaded) => {
        setProfile(loaded);
        setFailed(false);
      })
      .catch((reason: unknown) => {
        console.warn('Hourli: could not load the work profile.', reason);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, [attempt]);

  if (failed) {
    return (
      <LoadError
        title="Hourli"
        onRetry={() => {
          setLoading(true);
          setAttempt((count) => count + 1);
        }}
      />
    );
  }

  if (loading) {
    return <View style={styles.container} />;
  }

  if (profile) {
    return <Redirect href="/(tabs)/home" />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.appBar}>
        <Text style={styles.title}>Hourli</Text>
      </View>
      <ScrollView contentContainerStyle={styles.welcomeContent}>
        <View style={styles.introduction}>
          <Text style={styles.eyebrow}>PERSONAL BUDGETING</Text>
          <Text style={styles.hero}>Your money,{'\n'}Your time!</Text>
          <Text style={styles.introCopy}>
            See what spending really costs in hours of work. Plan your month, one day at a time.
          </Text>
        </View>
        <View style={styles.conversionCard}>
          <Text style={styles.mutedSmall}>A different way to see EUR 50</Text>
          <View style={styles.conversionRow}>
            <Text style={styles.conversionValue}>EUR 50</Text>
            <Text style={styles.approx}>≈</Text>
            <Text style={styles.conversionValue}>3.0 h</Text>
          </View>
          <Text style={styles.mutedTiny}>Example: EUR 2,700 salary ÷ 160 h / month</Text>
        </View>
        <View style={styles.entryChoices}>
          <Button onPress={() => router.push('/setup-profile')}>Get started</Button>
          {/* Accounts are not available yet: hidden until sign-up works.
          <Text style={styles.centerNote}>No account needed. Set up in a minute.</Text> */}
        </View>
        {/* <InfoBox title="Your choice, always" icon={icons.smartphone}>Guest data stays on this device.</InfoBox> */}
      </ScrollView>
    </View>
  );
}
