import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppBar, BottomNav, BudgetCard, Button, Field, Transaction } from '../../components';
import { AllowanceCard } from '../../components/AllowanceCard';
import { FormScrollView } from '../../components/FormScrollView';
import { LoadError } from '../../components/LoadError';
import { startOfMonth } from '../../components/MonthSelector';
import { AppData, Category, daysLeftInMonth, hoursSum, inMonth, sumOf } from '../../src/data';
import { formatEur, formatHours, formatMonth, parseAmount } from '../../src/format';
import { useAppData } from '../../src/hooks/useAppData';
import { setCategoryLimit } from '../../src/store/repository';
import { styles } from '../../src/styles';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useAppData();
  const category = data?.budget.categories.find((item) => item.id === id);

  if (error) return <LoadError title="Category" back onRetry={reload} />;
  if (!data || !category) {
    return (
      <View style={styles.container}>
        <AppBar title="Category" back />
      </View>
    );
  }

  // Re-created only when the saved limit changed, so the reload on focus keeps an unsaved limit.
  return <CategoryDetail key={`${category.id}|${category.limit}`} data={data} category={category} />;
}

function CategoryDetail({ data, category }: { data: AppData; category: Category }) {
  const id = category.id;
  const rate = data.hourlyRate;
  // Like the Budget screen, the limit is entered in hours of work when a rate is set, and stored in EUR.
  const [limit, setLimit] = useState(() =>
    category.limit <= 0 ? '' : rate ? formatHours(category.limit / rate) : category.limit.toFixed(2),
  );
  const [edited, setEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const month = startOfMonth();
  const transactions = inMonth(data.transactions, month).filter((item) => item.categoryId === id);
  const spent = sumOf(transactions, 'expense');
  const daysLeft = daysLeftInMonth(month) ?? 1;
  const recordedDays = new Date().getDate();
  const name = category.name;
  // An untouched field keeps the exact stored EUR value instead of a rounded hours conversion.
  const limitEur = !edited ? category.limit : rate ? parseAmount(limit) * rate : parseAmount(limit);
  const otherLimits = data.budget.categories.reduce((sum, item) => (item.id === id ? sum : sum + item.limit), 0);
  const unallocated = data.monthlyBudget - otherLimits - limitEur;

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setMessage('');
    try {
      await setCategoryLimit(id, limitEur);
      setMessage('Category budget saved.');
    } catch {
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title={name} back />
      <FormScrollView contentContainerStyle={styles.dashboardContent}>
        <Text style={styles.mutedSmallLarge}>
          {formatMonth(month)} · {recordedDays} {recordedDays === 1 ? 'day' : 'days'} recorded
        </Text>
        <BudgetCard
          label={`${name} budget left`}
          limitLabel="Category limit"
          limit={category.limit}
          spent={spent}
          spentHours={hoursSum(transactions, 'expense', data.hourlyRate)}
          hourlyRate={data.hourlyRate}
        />
        <AllowanceCard
          title={name}
          left={category.limit - spent}
          daysLeft={daysLeft}
          hourlyRate={data.hourlyRate}
          note="This is part of your overall daily allowance."
        />
        <Field
          label={`Monthly ${name.toLowerCase()} limit`}
          value={limit}
          onChangeText={(value) => {
            setLimit(value);
            setEdited(true);
          }}
          suffix={rate ? 'Hours' : 'EUR'}
          placeholder={rate ? '0' : '0.00'}
          hint={`${rate ? `${formatEur(limitEur)} · ` : ''}Still to allocate in your budget: ${formatEur(unallocated)}`}
        />
        <Button secondary onPress={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save category budget'}
        </Button>
        {message !== '' && (
          <Text style={styles.centerNote} accessibilityLiveRegion="polite">
            {message}
          </Text>
        )}
        <View style={styles.transactions}>
          <View style={styles.transactionHeading}>
            <Text style={styles.sectionTitle}>{name} transactions</Text>
            <Text
              accessibilityRole="link"
              style={styles.linkStrong}
              onPress={() => router.push({ pathname: '/add-expense', params: { category: id } })}
            >
              Add expense
            </Text>
          </View>
          {transactions.length === 0 ? (
            <Text style={styles.emptyState}>No {name.toLowerCase()} expenses this month.</Text>
          ) : (
            transactions.map((item) => (
              <Transaction key={item.id} transaction={item} budget={data.budget} hourlyRate={data.hourlyRate} />
            ))
          )}
        </View>
      </FormScrollView>
      <BottomNav />
    </View>
  );
}
