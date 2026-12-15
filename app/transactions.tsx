import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { AppBar, Transaction } from '../components';
import { MonthSelector, startOfMonth } from '../components/MonthSelector';
import { LoadError } from '../components/LoadError';
import { inMonth, sumOf } from '../src/data';
import { useAppData } from '../src/hooks/useAppData';
import { formatEur, formatHours, toHours } from '../src/format';
import { styles } from '../src/styles';

const ALL = 'all';

export default function TransactionsScreen() {
  const { data, error, reload } = useAppData();
  const [month, setMonth] = useState(startOfMonth);
  const [category, setCategory] = useState(ALL);
  const [showCategories, setShowCategories] = useState(false);

  const monthTransactions = data ? inMonth(data.transactions, month) : [];
  const visible =
    category === ALL ? monthTransactions : monthTransactions.filter((item) => item.categoryId === category);
  const expenses = visible.filter((item) => item.type === 'expense');
  const spent = sumOf(visible, 'expense');
  const categories = [{ id: ALL, name: 'All categories' }, ...(data?.budget.categories ?? [])];
  const selectedName = categories.find((item) => item.id === category)?.name ?? 'All categories';

  if (error) return <LoadError title="Transactions" back onRetry={reload} />;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Transactions" back right={{ label: '+ Add', onPress: () => router.push('/add-expense') }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        <MonthSelector month={month} onChange={setMonth} />
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showCategories }}
            onPress={() => setShowCategories(!showCategories)}
            style={styles.filter}
          >
            <Text style={styles.filterLabel}>{selectedName} ⌄</Text>
          </Pressable>
          {showCategories && (
            <View style={styles.dropdown}>
              {categories.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.id === category }}
                  onPress={() => {
                    setCategory(item.id);
                    setShowCategories(false);
                  }}
                  style={({ pressed }) => [styles.dropdownItem, pressed && styles.keypadKeyPressed]}
                >
                  <Text style={[styles.dropdownLabel, item.id === category && styles.dropdownLabelSelected]}>
                    {item.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        {data && (
          <>
            <View style={styles.monthlySpending}>
              <View style={styles.spendingSummary}>
                <Text style={styles.mutedSmall}>
                  Total spent · {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
                </Text>
                <Text style={styles.allowance}>Hours {formatHours(toHours(spent, data.hourlyRate))}</Text>
              </View>
              <Text style={styles.spendingEur}>{formatEur(spent)}</Text>
            </View>
            <View>
              {visible.length === 0 ? (
                <Text style={styles.emptyState}>No transactions for this month.</Text>
              ) : (
                <>
                  <Text style={styles.mutedSmall}>Tap an expense to edit or delete.</Text>
                  {visible.map((item) => (
                    <Transaction key={item.id} transaction={item} budget={data.budget} hourlyRate={data.hourlyRate} />
                  ))}
                </>
              )}
            </View>
            {data.hourlyRate !== null && (
              <Text style={styles.mutedTiny}>
                Work time uses your current rate: {formatEur(data.hourlyRate, 2)} / h.
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
