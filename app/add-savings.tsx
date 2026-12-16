import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppBar, Button, Field, goBack, SelectField } from '../components';
import { FormScrollView } from '../components/FormScrollView';
import { LoadError } from '../components/LoadError';
import { createId, inMonth, OUTFLOW, sumOf } from '../src/data';
import { formatEur, formatHours, parseAmount, toDateKey, toHours } from '../src/format';
import { useAppData } from '../src/hooks/useAppData';
import { addSavings } from '../src/store/repository';
import { styles } from '../src/styles';

export default function AddSavingsScreen() {
  const { data, error: loadError, reload } = useAppData();
  // Empty until the user picks a goal; the first goal is used until then.
  const [pickedGoalId, setPickedGoalId] = useState('');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (loadError) return <LoadError title="Add savings" back onRetry={reload} />;
  if (!data) return <View style={styles.container} />;

  const value = parseAmount(amount);
  const goal = data.goals.find((item) => item.id === pickedGoalId) ?? data.goals[0];
  const goalId = goal?.id ?? '';
  const rate = data.hourlyRate;
  // The deposit is booked today and leaves this month's budget like an expense.
  const today = new Date();
  const thisMonth = inMonth(data.transactions, today);
  const monthLeft = data.monthlyBudget + sumOf(thisMonth, 'income') - sumOf(thisMonth, OUTFLOW) - value;

  const save = async () => {
    if (!value || !goal || saving) return;
    setSaving(true);
    try {
      await addSavings({
        id: createId(),
        type: 'savings',
        amount: value,
        categoryId: null,
        date: toDateKey(today),
        note: goal.name,
        hourlyRate: rate,
        goalId: goal.id,
      });
      goBack();
    } catch {
      setError('Could not save. Please try again.');
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Add savings" back right={{ label: 'Cancel', onPress: goBack }} />
      <FormScrollView>
        <Field label="Amount" value={amount} onChangeText={setAmount} suffix="EUR" placeholder="0.00" />
        <View style={styles.workCostPreview}>
          <View style={styles.conversion}>
            <Text style={styles.conversionLabel}>You’re putting aside</Text>
            <Text style={styles.conversionHours}>≈ {formatHours(toHours(value, rate))} h work</Text>
          </View>
        </View>
        <SelectField
          label="Goal"
          value={goalId}
          options={data.goals.map((item) => ({ value: item.id, label: item.name }))}
          onChange={setPickedGoalId}
        />
        {goal && (
          <View style={styles.budgetImpact}>
            <Text style={styles.fieldLabel}>After this deposit</Text>
            <View style={styles.impactRow}>
              <Text style={styles.mutedSmall}>{goal.name}</Text>
              <Text style={styles.impactValue}>
                {formatEur(goal.saved + value)} of {formatEur(goal.target)}
              </Text>
            </View>
            <View style={styles.impactRow}>
              <Text style={styles.mutedSmall}>Month left</Text>
              <Text style={styles.impactValue}>
                Hours {formatHours(toHours(monthLeft, rate))} · {formatEur(monthLeft)}
              </Text>
            </View>
            <Text style={styles.mutedTiny}>Savings are taken from your monthly budget.</Text>
          </View>
        )}
        <Button onPress={save} disabled={!value || !goal || saving}>
          Save savings
        </Button>
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}
        {/* Accounts are not available yet: hidden until sign-up works.
        <Text style={styles.centerNote}>Guest mode · Saves only on this device</Text> */}
      </FormScrollView>
    </View>
  );
}
