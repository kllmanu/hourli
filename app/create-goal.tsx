import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppBar, Button, Field, goBack } from '../components';
import { FormScrollView } from '../components/FormScrollView';
import { createId } from '../src/data';
import { formatHours, parseAmount, toHours } from '../src/format';
import { useAppData } from '../src/hooks/useAppData';
import { addGoal } from '../src/store/repository';
import { styles } from '../src/styles';

export default function CreateGoalScreen() {
  // Only used for the work-time hint, so the form still works if loading fails.
  const { data } = useAppData();
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const value = parseAmount(target);
  const valid = name.trim() !== '' && value > 0;

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      await addGoal({ id: createId(), name: name.trim(), target: value, saved: 0, note: note.trim() });
      goBack();
    } catch {
      setError('Could not save. Please try again.');
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Create goal" back right={{ label: 'Cancel', onPress: goBack }} />
      <FormScrollView>
        <Field
          label="Goal name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. New laptop"
          keyboardType="default"
          autoCapitalize="sentences"
        />
        <Field
          label="Target amount"
          value={target}
          onChangeText={setTarget}
          suffix="EUR"
          placeholder="0.00"
          hint={data?.hourlyRate ? `≈ ${formatHours(toHours(value, data.hourlyRate))} hours of work` : undefined}
        />
        <Field
          label="Label (optional)"
          value={note}
          onChangeText={setNote}
          placeholder="e.g. Safety net"
          keyboardType="default"
          autoCapitalize="sentences"
        />
        <Button onPress={save} disabled={!valid || saving}>
          Create goal
        </Button>
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}
        {/* Accounts are not available yet: hidden until sign-up works.
        <Text style={styles.centerNote}>Guest mode · Saves only on this device</Text> */}
      </FormScrollView>
    </View>
  );
}
