import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, BottomNav, BudgetCard, Button, Field, Transaction } from '../../components';
import { AllowanceCard } from '../../components/AllowanceCard';
import { startOfMonth } from '../../components/MonthSelector';
import { daysLeftInMonth, inMonth, saveBudget, sumOf, useAppData } from '../../src/data';
import { formatMonth, parseAmount } from '../../src/format';
import { styles } from '../../src/styles';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useAppData();
  const [limit, setLimit] = useState('');
  const [message, setMessage] = useState('');
  const category = data?.budget.categories.find((item) => item.id === id);

  useEffect(() => {
    if (category) setLimit(category.limit > 0 ? category.limit.toFixed(2) : '');
  }, [category]);

  if (!data || !category) return <View style={styles.container}><AppBar title="Category" back /></View>;

  const month = startOfMonth();
  const transactions = inMonth(data.transactions, month).filter((item) => item.categoryId === id);
  const spent = sumOf(transactions, 'expense');
  const daysLeft = daysLeftInMonth(month) ?? 1;
  const recordedDays = new Date().getDate();
  const name = category.name;

  const save = async () => {
    try {
      const categories = data.budget.categories.map((item) => (item.id === id ? { ...item, limit: parseAmount(limit) } : item));
      await saveBudget({ ...data.budget, categories });
      setMessage('Category budget saved.');
    } catch {
      setMessage('Could not save. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title={name} back />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.mutedSmallLarge}>{formatMonth(month)} · {recordedDays} {recordedDays === 1 ? 'day' : 'days'} recorded</Text>
        <BudgetCard label={`${name} budget left`} limitLabel="Category limit" limit={category.limit} spent={spent} hourlyRate={data.hourlyRate} />
        <AllowanceCard
          title={name}
          left={category.limit - spent}
          daysLeft={daysLeft}
          hourlyRate={data.hourlyRate}
          note="This is part of your overall daily allowance."
        />
        <Field label={`Monthly ${name.toLowerCase()} limit`} value={limit} onChangeText={setLimit} suffix="EUR" placeholder="0.00" />
        <Button secondary onPress={save}>Save category budget</Button>
        {message !== '' && <Text style={styles.centerNote}>{message}</Text>}
        <View style={styles.transactions}>
          <View style={styles.transactionHeading}>
            <Text style={styles.sectionTitle}>{name} transactions</Text>
            <Text accessibilityRole="link" style={styles.linkStrong} onPress={() => router.push({ pathname: '/add-expense', params: { category: id } })}>Add expense</Text>
          </View>
          {transactions.length === 0 ? (
            <Text style={styles.emptyState}>No {name.toLowerCase()} expenses this month.</Text>
          ) : (
            transactions.map((item) => <Transaction key={item.id} transaction={item} budget={data.budget} hourlyRate={data.hourlyRate} />)
          )}
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
