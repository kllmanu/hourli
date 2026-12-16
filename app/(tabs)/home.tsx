import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, BottomNav, BudgetCard, Button, icons, Transaction } from '../../components';
import { LoadError } from '../../components/LoadError';
import { AllowanceCard } from '../../components/AllowanceCard';
import { MonthSelector, startOfMonth } from '../../components/MonthSelector';
import { daysLeftInMonth, hoursSum, inMonth, OUTFLOW, sumOf } from '../../src/data';
import { useAppData } from '../../src/hooks/useAppData';
import { formatToday } from '../../src/format';
import { styles } from '../../src/styles';

export default function HomeScreen() {
  const { data, error, reload } = useAppData();
  const [month, setMonth] = useState(startOfMonth);

  const monthTransactions = data ? inMonth(data.transactions, month) : [];
  const income = sumOf(monthTransactions, 'income');
  // Money put into savings goals leaves the budget too.
  const spent = sumOf(monthTransactions, OUTFLOW);
  const spentHours = hoursSum(monthTransactions, OUTFLOW, data?.hourlyRate ?? null);
  const saved = sumOf(monthTransactions, 'savings');
  const limit = (data?.monthlyBudget ?? 0) + income;
  const daysLeft = daysLeftInMonth(month);

  if (error) {
    return (
      <LoadError title="Overview" onRetry={reload}>
        <BottomNav />
      </LoadError>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar
        title="Overview"
        date={formatToday()}
        right={{ label: 'Profile', icon: icons.profile, onPress: () => router.push('/profile') }}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        <MonthSelector month={month} onChange={setMonth} />
        {/* Accounts are not available yet: hidden until sign-up works.
        <View style={styles.storageStatus}>
          <Text style={styles.mutedSmall}>Guest · Saved on this device only</Text>
          <Text accessibilityRole="link" style={styles.linkStrong} onPress={() => router.push('/sign-up')}>Back up</Text>
        </View> */}
        {data && (
          <>
            <BudgetCard
              label="Money left this month"
              limitLabel={income > 0 ? 'Budget + extra income' : 'Monthly budget'}
              limit={limit}
              spent={spent}
              spentHours={spentHours}
              spentLabel={saved > 0 ? 'Spent & saved' : 'Spent'}
              hourlyRate={data.hourlyRate}
            />
            {daysLeft !== null && (
              <AllowanceCard
                left={limit - spent}
                daysLeft={daysLeft}
                hourlyRate={data.hourlyRate}
                note="Assumes no other planned expenses."
              />
            )}
            <Button onPress={() => router.push('/add-expense')}>Add expense</Button>
            <Button secondary onPress={() => router.push('/add-income')}>
              Add extra income
            </Button>
            <View style={styles.transactions}>
              <View style={styles.transactionHeading}>
                <Text style={styles.sectionTitle}>Recent transactions</Text>
                <Text accessibilityRole="link" style={styles.linkStrong} onPress={() => router.push('/transactions')}>
                  View all
                </Text>
              </View>
              {monthTransactions.length === 0 ? (
                <Text style={styles.emptyState}>No transactions this month yet.</Text>
              ) : (
                monthTransactions
                  .slice(0, 3)
                  .map((transaction) => (
                    <Transaction
                      key={transaction.id}
                      transaction={transaction}
                      budget={data.budget}
                      hourlyRate={data.hourlyRate}
                    />
                  ))
              )}
            </View>
          </>
        )}
      </ScrollView>
      <BottomNav />
    </View>
  );
}
