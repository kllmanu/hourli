import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { AppBar, BottomNav, Button } from '../../components';
import { FormScrollView } from '../../components/FormScrollView';
import { LoadError } from '../../components/LoadError';
import { MonthSelector, startOfMonth } from '../../components/MonthSelector';
import { AppData, createId, hoursSum, inMonth, sumOf } from '../../src/data';
import { formatEur, formatHours, parseAmount, toHours } from '../../src/format';
import { useAppData } from '../../src/hooks/useAppData';
import { addCategory as storeCategory, saveBudget } from '../../src/store/repository';
import { styles } from '../../src/styles';
import { colors } from '../../src/theme';

// Limits are entered in hours of work and stored in EUR, so they stay correct if the hourly rate changes.
const toHoursInput = (amount: number, rate: number) => (amount > 0 ? formatHours(amount / rate) : '');

export default function BudgetScreen() {
  const { data, error, reload } = useAppData();

  if (error) {
    return (
      <LoadError title="Monthly budget" onRetry={reload}>
        <BottomNav />
      </LoadError>
    );
  }
  if (!data) return <View style={styles.container} />;

  if (data.hourlyRate === null) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <AppBar title="Monthly budget" />
        <View style={styles.formContent}>
          <Text style={styles.introCopy}>Set up your work profile first so budgets can be shown in hours of work.</Text>
          <Button onPress={() => router.push('/setup-profile')}>Set up work profile</Button>
        </View>
        <BottomNav />
      </View>
    );
  }

  // The editor keeps its own form state. It is only re-created when the saved budget or the rate really changed,
  // so the reload on every focus does not throw away limits the user is still typing.
  const key = `${data.hourlyRate}|${data.profile?.salary}|${JSON.stringify(data.budget)}`;
  return <BudgetEditor key={key} data={data} rate={data.hourlyRate} />;
}

function BudgetEditor({ data, rate }: { data: AppData; rate: number }) {
  const salary = Number(data.profile?.salary) || 0;
  const [month, setMonth] = useState(startOfMonth);
  // null budget total means "follow the monthly salary"; that choice is kept until the user enters their own total.
  const [followsSalary, setFollowsSalary] = useState(data.budget.total === null);
  const [totalHours, setTotalHours] = useState(() => toHoursInput(data.monthlyBudget, rate));
  // Category limits are read-only here; they are changed on each category's own screen.
  const categories = data.budget.categories;
  // Only a typed total is converted back from hours, so an untouched total keeps its exact EUR value.
  const [totalEdited, setTotalEdited] = useState(false);
  const [newCategory, setNewCategory] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const toEur = (hours: string) => parseAmount(hours) * rate;
  const total = followsSalary ? salary : totalEdited ? toEur(totalHours) : data.monthlyBudget;
  const allocated = categories.reduce((sum, item) => sum + item.limit, 0);
  const unallocated = total - allocated;
  const monthTransactions = inMonth(data.transactions, month);
  // Same total as the Overview card: base budget plus this month's extra income.
  const income = sumOf(monthTransactions, 'income');

  const changeTotal = (value: string) => {
    setTotalHours(value);
    setFollowsSalary(false);
    setTotalEdited(true);
  };

  const followSalary = () => {
    setFollowsSalary(true);
    setTotalHours(toHoursInput(salary, rate));
    setTotalEdited(false);
  };

  // A new category is saved right away and its screen opens, where the user sets its limit.
  const addCategory = async () => {
    const name = newCategory?.trim();
    if (!name) return setNewCategory(null);
    const category = { id: createId(), name, limit: 0 };
    try {
      await storeCategory(category);
      setNewCategory(null);
      router.push({ pathname: '/category/[id]', params: { id: category.id } });
    } catch {
      setMessage('Could not add the category. Please try again.');
    }
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setMessage('');
    try {
      await saveBudget({ ...data.budget, total: followsSalary ? null : total });
      setMessage('Budget saved.');
    } catch {
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Monthly budget" />
      <FormScrollView contentContainerStyle={styles.dashboardContent}>
        <MonthSelector month={month} onChange={setMonth} />
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Total monthly budget</Text>
          <View style={styles.inputBox}>
            <TextInput
              value={totalHours}
              onChangeText={changeTotal}
              keyboardType="decimal-pad"
              style={styles.input}
              accessibilityLabel="Total monthly budget in hours"
            />
            <Text style={styles.inputSuffix}>Hours</Text>
          </View>
          {followsSalary ? (
            <Text style={styles.mutedSmall}>
              {formatEur(total)} · Follows your monthly salary. Enter hours to set your own limit.
            </Text>
          ) : (
            <Text style={styles.mutedSmall}>
              {formatEur(total)} · Your own spending limit.{' '}
              <Text accessibilityRole="button" style={styles.linkStrong} onPress={followSalary}>
                Use monthly salary
              </Text>
            </Text>
          )}
        </View>
        {income > 0 && (
          <View style={styles.allocationSummary}>
            <View style={styles.impactRow}>
              <Text style={styles.mutedSmall}>Extra income this month</Text>
              <Text style={styles.goalAmount}>
                + {formatEur(income)} · {formatHours(hoursSum(monthTransactions, 'income', rate))} h
              </Text>
            </View>
            <View style={styles.impactRow}>
              <Text style={styles.goalAmount}>Budget + extra income</Text>
              <Text style={styles.impactValueStrong}>
                {formatEur(total + income)} · {formatHours(toHours(total + income, rate))} h
              </Text>
            </View>
          </View>
        )}
        <View style={styles.transactionHeading}>
          <Text style={styles.sectionTitle}>Category allocations</Text>
          <Text accessibilityRole="button" style={styles.linkStrong} onPress={() => setNewCategory('')}>
            + Add category
          </Text>
        </View>
        <Text style={styles.mutedSmall}>Tap a category to see its spending and to change its limit.</Text>
        <View>
          {categories.map((item) => {
            const left =
              item.limit -
              sumOf(
                monthTransactions.filter((transaction) => transaction.categoryId === item.id),
                'expense',
              );
            return (
              <View key={item.id} style={styles.allocationRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} details`}
                  onPress={() => router.push({ pathname: '/category/[id]', params: { id: item.id } })}
                  style={styles.allocationMain}
                >
                  <Text style={styles.allocationName}>{item.name} ›</Text>
                  <Text style={styles.mutedTiny}>
                    {formatEur(left)} · {formatHours(toHours(left, rate))} h left
                  </Text>
                </Pressable>
                <View style={styles.allocationLimit}>
                  <Text style={styles.allocationValue}>
                    {item.limit > 0 ? `${formatHours(toHours(item.limit, rate))} h` : 'No limit'}
                  </Text>
                  <Text style={styles.mutedTiny}>{formatEur(item.limit)}</Text>
                </View>
              </View>
            );
          })}
          {newCategory !== null && (
            <View style={styles.allocationRow}>
              <View style={[styles.inputBox, styles.flex]}>
                <TextInput
                  value={newCategory}
                  onChangeText={setNewCategory}
                  onSubmitEditing={addCategory}
                  placeholder="Category name"
                  placeholderTextColor={colors.placeholder}
                  autoFocus
                  style={styles.input}
                  accessibilityLabel="New category name"
                />
              </View>
              <Text accessibilityRole="button" style={styles.linkStrong} onPress={addCategory}>
                Add
              </Text>
            </View>
          )}
        </View>
        <View style={styles.allocationSummary}>
          <View style={styles.impactRow}>
            <Text style={styles.goalAmount}>Allocated</Text>
            <Text style={styles.impactValueStrong}>
              {formatEur(allocated)} · {formatHours(toHours(allocated, rate))} h
            </Text>
          </View>
          <View style={styles.impactRow}>
            <Text style={styles.mutedSmall}>Still to allocate</Text>
            <Text style={[styles.goalAmount, unallocated < 0 && styles.expenseText]}>
              {formatEur(unallocated)} · {formatHours(toHours(unallocated, rate))} h
            </Text>
          </View>
        </View>
        <Button onPress={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save budget'}
        </Button>
        <Text style={styles.centerNote} accessibilityLiveRegion="polite">
          {message || 'Category limits are set on each category screen.'}
        </Text>
      </FormScrollView>
      <BottomNav />
    </View>
  );
}
