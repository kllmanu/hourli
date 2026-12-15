import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, Button, Field, goBack } from '../components';
import { createId, getGoals, saveGoals, useAppData } from '../src/data';
import { formatHours, parseAmount, toHours } from '../src/format';
import { styles } from '../src/styles';

export default function CreateGoalScreen() {
  const data = useAppData();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const value = parseAmount(target);
  const valid = name.trim() !== '' && value > 0;

  const save = async () => {
    if (!valid) return;
    try {
      const goals = await getGoals();
      await saveGoals([...goals, { id: createId(), name: name.trim(), target: value, saved: 0, note: note.trim() }]);
      goBack();
    } catch {
      setError('Could not save. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Create goal" back right={{ label: 'Cancel', onPress: goBack }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
        <Field label="Goal name" value={name} onChangeText={setName} placeholder="e.g. New laptop" keyboardType="default" autoCapitalize="sentences" />
        <Field
          label="Target amount"
          value={target}
          onChangeText={setTarget}
          suffix="EUR"
          placeholder="0.00"
          hint={data?.hourlyRate ? `≈ ${formatHours(toHours(value, data.hourlyRate))} hours of work` : undefined}
        />
        <Field label="Label (optional)" value={note} onChangeText={setNote} placeholder="e.g. Safety net" keyboardType="default" autoCapitalize="sentences" />
        <Button onPress={save} disabled={!valid}>Create goal</Button>
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}
        {/* Accounts are not available yet: hidden until sign-up works.
        <Text style={styles.centerNote}>Guest mode · Saves only on this device</Text> */}
      </ScrollView>
    </View>
  );
}
