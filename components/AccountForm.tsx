import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAppData } from '../src/hooks/useAppData';
import { styles } from '../src/styles';
import { AppBar, goBack } from './AppBar';
import { Button } from './Button';
import { Field } from './Field';
import { icons } from './icons';
import { InfoBox } from './InfoBox';

// Cloud accounts are not built yet. The screens are not linked from the app; if they are opened anyway,
// they say so before anything is entered and the primary action stays disabled.
const COMING_SOON = 'Accounts and cloud backup are coming soon. Your data stays saved on this device.';

export function AccountForm({ mode }: { mode: 'sign-up' | 'log-in' }) {
  const { data } = useAppData();
  const signUp = mode === 'sign-up';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [backup, setBackup] = useState(true);
  const expenses = data?.transactions.filter((item) => item.type === 'expense').length ?? 0;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title={signUp ? 'Create account' : 'Log in'} back right={{ label: 'Not now', onPress: goBack }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
        <View style={styles.accountIntro}>
          <Text style={styles.accountHeading}>
            {signUp ? 'Keep your budget, even on a new phone.' : 'Welcome back.'}
          </Text>
          <Text style={styles.introCopySmall}>
            {signUp
              ? 'An account is optional. Create one to back up your data and sync across devices.'
              : 'Log in to restore your backup and keep your devices in sync.'}
          </Text>
        </View>
        <Text style={styles.noticeText} accessibilityLiveRegion="polite">
          {COMING_SOON}
        </Text>
        <Field
          label="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@example.com"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          keyboardType="default"
          autoCapitalize="none"
          secure
          hint={signUp ? 'Use at least 8 characters.' : undefined}
        />
        {signUp && (
          <>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: backup }}
              onPress={() => setBackup(!backup)}
              style={styles.checkboxRow}
            >
              <View style={[styles.checkbox, backup && styles.checkboxChecked]}>
                {backup && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoTitleLarge}>Enable cloud backup & sync</Text>
                <Text style={styles.mutedSmall}>Keep this phone and your account up to date.</Text>
              </View>
            </Pressable>
            <InfoBox title="Your guest data comes with you" icon={icons.cloudUpload}>
              {`Your ${expenses} ${expenses === 1 ? 'expense' : 'expenses'}, budgets and work profile will be backed up. You won’t need to enter them again.`}
            </InfoBox>
          </>
        )}
        <View style={styles.accountActions}>
          <Button onPress={() => {}} disabled>
            {signUp ? 'Create account & back up' : 'Log in'}
          </Button>
          {signUp && (
            <Text style={styles.legalNote}>By creating an account, you agree to our Terms and Privacy Policy.</Text>
          )}
          <Text
            accessibilityRole="link"
            style={styles.linkCenter}
            onPress={() => router.replace(signUp ? '/log-in' : '/sign-up')}
          >
            {signUp ? 'Already have an account? Log in' : 'New here? Create an account'}
          </Text>
          <Button secondary onPress={goBack}>
            Continue without an account
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
