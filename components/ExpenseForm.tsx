import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { createId, inMonth, OUTFLOW, sumOf, Transaction } from '../src/data';
import { formatEur, formatHours, fromDateKey, parseAmount, toDateKey, toHours } from '../src/format';
import { useAppData } from '../src/hooks/useAppData';
import { saveTransaction } from '../src/store/repository';
import { styles } from '../src/styles';
import { colors } from '../src/theme';
import { AppBar, goBack } from './AppBar';
import { Button } from './Button';
import { DateField } from './DateField';
import { Field } from './Field';
import { FormScrollView } from './FormScrollView';
import { icons } from './icons';
import { LoadError } from './LoadError';
import { SelectField } from './SelectField';

type ExpenseFormProps = {
  type: 'expense' | 'income';
  existing?: Transaction;
  initialCategoryId?: string;
};

export function ExpenseForm({ type, existing, initialCategoryId }: ExpenseFormProps) {
  const { data, error: loadError, reload } = useAppData();
  const income = type === 'income';
  const [amount, setAmount] = useState(existing ? existing.amount.toFixed(2) : '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? initialCategoryId ?? 'food');
  const [date, setDate] = useState(existing?.date ?? toDateKey(new Date()));
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const value = parseAmount(amount);
  // A saved transaction keeps the rate it was recorded with; a new one uses the current rate.
  const currentRate = data?.hourlyRate ?? null;
  const hourlyRate = existing ? (existing.hourlyRate ?? currentRate) : currentRate;
  const hours = toHours(value, hourlyRate);
  const noun = income ? 'income' : 'expense';
  const title = existing ? `Edit ${noun}` : income ? 'Add extra income' : 'Add expense';

  // Budget impact for the month of the chosen date, leaving out the transaction being edited.
  const others = data ? inMonth(data.transactions, fromDateKey(date)).filter((item) => item.id !== existing?.id) : [];
  const monthLeft =
    (data?.monthlyBudget ?? 0) + sumOf(others, 'income') - sumOf(others, OUTFLOW) + (income ? value : -value);
  const category = data?.budget.categories.find((item) => item.id === categoryId);
  const categorySpent = sumOf(
    others.filter((item) => item.categoryId === categoryId),
    'expense',
  );
  const categoryLeft = (category?.limit ?? 0) - categorySpent - value;

  const save = async () => {
    if (!value || saving) return;
    setSaving(true);
    try {
      await saveTransaction({
        id: existing?.id ?? createId(),
        type,
        amount: value,
        categoryId: income ? null : categoryId,
        date,
        note: note.trim(),
        hourlyRate: existing ? existing.hourlyRate : currentRate,
      });
      goBack();
    } catch {
      setError('Could not save. Please try again.');
      setSaving(false);
    }
  };

  if (loadError) return <LoadError title={title} back onRetry={reload} />;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title={title} back right={{ label: 'Cancel', onPress: goBack }} />
      <FormScrollView>
        <Field label="Amount" value={amount} onChangeText={setAmount} suffix="EUR" placeholder="0.00" />
        <View style={styles.workCostPreview}>
          <View style={styles.conversion}>
            <Text style={styles.conversionLabel}>
              {existing ? 'Time you worked' : income ? 'This income equals' : 'This expense costs'}
            </Text>
            <Text style={styles.conversionHours}>
              ≈ {formatHours(hours)} h{existing ? '' : ' work'}
            </Text>
          </View>
          {existing && hourlyRate !== null && hourlyRate !== currentRate && (
            <Text style={styles.mutedSmall}>At your rate when this was added: {formatEur(hourlyRate, 2)} / h.</Text>
          )}
          {hourlyRate === null && (
            <Text style={styles.mutedSmall}>
              Set up your work profile (icon at the top of Overview) to see work time.
            </Text>
          )}
        </View>
        {!income && data && (
          <SelectField
            label="Category"
            value={categoryId}
            options={data.budget.categories.map((item) => ({ value: item.id, label: item.name }))}
            onChange={setCategoryId}
          />
        )}
        <DateField label="Date" value={date} onChange={setDate} />
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>{income ? 'Source or note (optional)' : 'Merchant or note (optional)'}</Text>
          <View style={styles.inputBox}>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={income ? 'e.g. Side job' : 'e.g. Weekly groceries'}
              placeholderTextColor={colors.placeholder}
              style={styles.input}
              accessibilityLabel="Note"
            />
          </View>
        </View>
        {data && (
          <View style={styles.budgetImpact}>
            <Text style={styles.fieldLabel}>After this {noun}</Text>
            {!income && category && category.limit > 0 && (
              <View style={styles.impactRow}>
                <Text style={styles.mutedSmall}>{category.name} left</Text>
                <Text style={styles.impactValue}>
                  Hours {formatHours(toHours(categoryLeft, currentRate))} · {formatEur(categoryLeft)}
                </Text>
              </View>
            )}
            <View style={styles.impactRow}>
              <Text style={styles.mutedSmall}>Month left</Text>
              <Text style={styles.impactValue}>
                Hours {formatHours(toHours(monthLeft, currentRate))} · {formatEur(monthLeft)}
              </Text>
            </View>
            {currentRate !== null && (
              <Text style={styles.mutedTiny}>Time left uses your current rate of {formatEur(currentRate, 2)} / h.</Text>
            )}
          </View>
        )}
        <Button onPress={save} disabled={!value || saving}>
          {existing ? 'Save changes' : `Save ${noun}`}
        </Button>
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}
        {existing && (
          <>
            <View style={styles.divider} />
            <Button
              secondary
              icon={icons.trash}
              onPress={() => router.push({ pathname: '/delete-expense/[id]', params: { id: existing.id } })}
            >
              {`Delete ${noun}`}
            </Button>
            <Text style={styles.centerNote}>You’ll be asked to confirm before deleting.</Text>
          </>
        )}
        {/* Accounts are not available yet: hidden until sign-up works.
        {!existing && <Text style={styles.centerNote}>Guest mode · Saves only on this device</Text>} */}
      </FormScrollView>
    </View>
  );
}
