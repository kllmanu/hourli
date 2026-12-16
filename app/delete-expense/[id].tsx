import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, Button, goBack, InfoBox, LocalIcon, icons } from '../../components';
import { LoadError } from '../../components/LoadError';
import { hoursOf, inMonth, OUTFLOW, sumOf, transactionCategory } from '../../src/data';
import { useAppData } from '../../src/hooks/useAppData';
import { deleteTransaction } from '../../src/store/repository';
import { formatEur, formatEurShort, formatHours, formatLongDate, fromDateKey, toHours } from '../../src/format';
import { styles } from '../../src/styles';

export default function DeleteExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error: loadError, reload } = useAppData();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const transaction = data?.transactions.find((item) => item.id === id);

  if (loadError) return <LoadError title="Confirm deletion" back onRetry={reload} />;
  if (!data || !transaction) {
    return (
      <View style={styles.container}>
        <AppBar title="Confirm deletion" back />
      </View>
    );
  }

  const savings = transaction.type === 'savings';
  const noun = transaction.type === 'income' ? 'income' : savings ? 'savings deposit' : 'expense';
  const category = transactionCategory(data.budget, transaction);
  const goal = savings ? data.goals.find((item) => item.id === transaction.goalId) : undefined;
  const others = inMonth(data.transactions, fromDateKey(transaction.date)).filter((item) => item.id !== transaction.id);
  const monthLeft = data.monthlyBudget + sumOf(others, 'income') - sumOf(others, OUTFLOW);
  const categoryLimit = data.budget.categories.find((item) => item.id === transaction.categoryId)?.limit ?? 0;
  const categoryLeft =
    categoryLimit -
    sumOf(
      others.filter((item) => item.categoryId === transaction.categoryId),
      'expense',
    );
  const hours = (amount: number) => `${formatHours(toHours(amount, data.hourlyRate))} h work`;

  const confirm = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteTransaction(transaction.id);
      // Close this screen and the edit screen underneath it (savings deposits open this screen directly).
      if (router.canDismiss()) router.dismiss(savings ? 1 : 2);
      else router.replace('/(tabs)/home');
    } catch {
      setError('Could not delete. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Confirm deletion" back />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.formContent}>
        <View style={styles.confirmIntro}>
          <View style={styles.deleteSymbol}>
            <LocalIcon source={icons.trash} size={24} />
          </View>
          <Text style={styles.confirmTitle}>Delete this {noun}?</Text>
          <Text style={styles.introCopySmall}>
            This permanently removes the {noun} from your device. This can’t be undone.
          </Text>
        </View>
        <View style={styles.expenseToDelete}>
          <Text style={styles.expenseToDeleteName}>{transaction.note || category}</Text>
          <Text style={styles.mutedSmall}>
            {category} · {formatLongDate(transaction.date)}
          </Text>
          <View style={styles.summaryRow}>
            <Text style={styles.work}>{formatEurShort(transaction.amount)}</Text>
            <Text style={styles.expenseToDeleteHours}>{formatHours(hoursOf(transaction, data.hourlyRate))} h work</Text>
          </View>
        </View>
        <InfoBox title="Your budget will update">
          {`Monthly budget left: ${formatEur(monthLeft)} · ${hours(monthLeft)}.` +
            (transaction.type === 'expense' && categoryLimit > 0
              ? ` ${category} budget left: ${formatEur(categoryLeft)} · ${hours(categoryLeft)}.`
              : '') +
            (goal ? ` ${goal.name} goes down by ${formatEur(transaction.amount)}.` : '')}
        </InfoBox>
        <View style={styles.entryChoices}>
          <Button onPress={confirm} disabled={deleting}>{`Yes, delete ${noun}`}</Button>
          <Button secondary onPress={goBack}>{`Keep ${noun}`}</Button>
        </View>
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>
    </View>
  );
}
