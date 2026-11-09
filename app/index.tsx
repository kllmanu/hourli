import { StatusBar } from 'expo-status-bar';
import { Link, Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, DeviceStatus, InfoBox } from '../src/ui';
import { styles } from '../src/styles';
import { getWorkProfile, WorkProfile } from '../src/storage';

export default function WelcomeScreen() {
  const [profile, setProfile] = useState<WorkProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWorkProfile()
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <View style={styles.container} />;
  }

  if (profile) {
    return <Redirect href={{ pathname: '/(tabs)/home', params: profile }} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <DeviceStatus />
      <View style={styles.appBar}><Text style={styles.title}>Hourli</Text></View>
      <ScrollView contentContainerStyle={styles.welcomeContent}>
        <View style={styles.introduction}>
          <Text style={styles.eyebrow}>PERSONAL BUDGETING</Text>
          <Text style={styles.hero}>Your money,{'\n'}Your time!</Text>
          <Text style={styles.introCopy}>See what spending really costs in hours of work. Plan your month, one day at a time.</Text>
        </View>
        <View style={styles.conversionCard}>
          <Text style={styles.mutedSmall}>A different way to see EUR 50</Text>
          <View style={styles.conversionRow}><Text style={styles.conversionValue}>EUR 50</Text><Text style={styles.approx}>≈</Text><Text style={styles.conversionValue}>3.0 h</Text></View>
          <Text style={styles.mutedTiny}>Example: EUR 2,700 salary ÷ 160 h / month</Text>
        </View>
        <View style={styles.entryChoices}>
          <Link href="/setup-profile" asChild><Button onPress={() => undefined} secondary>Start as guest</Button></Link>
          <InfoBox title="Your choice, always">Guest data stays on this device. No account or registration needed.</InfoBox>
        </View>
      </ScrollView>
    </View>
  );
}
