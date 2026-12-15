import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, Button, Field, goBack, HourBlocks, SelectField } from '../components';
import { saveGoals, useAppData } from '../src/data';
import { formatEur, formatHours, parseAmount, toHours } from '../src/format';
import { styles } from '../src/styles';

export default function AddSavingsScreen() {
  const data = useAppData();
  const [goalId, setGoalId] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (data && !goalId && data.goals[0]) setGoalId(data.goals[0].id);
  }, [data, goalId]);

  if (!data) return <View style={styles.container} />;

  const value = parseAmount(amount);
  const goal = data.goals.find((item) => item.id === goalId);
  const rate = data.hourlyRate;

  const save = async () => {
    if (!value || !goal) return;
    try {
      await saveGoals(data.goals.map((item) => (item.id === goal.id ? { ...item, saved: item.saved + value } : item)));
      goBack();
    } catch {
      setError('Could not save. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Add savings" back right={{ label: 'Cancel', onPress: goBack }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
        <Field label="Amount" value={amount} onChangeText={setAmount} suffix="EUR" placeholder="0.00" />
        <View style={styles.workCostPreview}>
          <View style={styles.conversion}>
            <Text style={styles.conversionLabel}>You’re putting aside</Text>
            <Text style={styles.conversionHours}>≈ {formatHours(toHours(value, rate))} h work</Text>
          </View>
          {rate !== null && <HourBlocks hours={toHours(value, rate)} />}
        </View>
        <SelectField label="Goal" value={goalId} options={data.goals.map((item) => ({ value: item.id, label: item.name }))} onChange={setGoalId} />
        {goal && (
          <View style={styles.budgetImpact}>
            <Text style={styles.fieldLabel}>After this deposit</Text>
            <View style={styles.impactRow}>
              <Text style={styles.mutedSmall}>{goal.name}</Text>
              <Text style={styles.impactValue}>{formatEur(goal.saved + value)} of {formatEur(goal.target)}</Text>
            </View>
          </View>
        )}
        <Button onPress={save} disabled={!value || !goal}>Save savings</Button>
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}
        {/* Accounts are not available yet: hidden until sign-up works.
        <Text style={styles.centerNote}>Guest mode · Saves only on this device</Text> */}
      </ScrollView>
    </View>
  );
}
