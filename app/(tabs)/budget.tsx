import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AppBar, BottomNav, Button } from '../../components';
import { MonthSelector, startOfMonth } from '../../components/MonthSelector';
import { Category, createId, inMonth, saveBudget, sumOf, useAppData } from '../../src/data';
import { formatEur, formatHours, parseAmount, toHours } from '../../src/format';
import { styles } from '../../src/styles';

// Limits are entered in hours of work and stored in EUR, so they stay correct if the hourly rate changes.
const toHoursInput = (amount: number, rate: number | null) => (amount > 0 && rate ? formatHours(amount / rate) : '');

export default function BudgetScreen() {
  const data = useAppData();
  const [month, setMonth] = useState(startOfMonth);
  const [totalHours, setTotalHours] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [limitHours, setLimitHours] = useState<Record<string, string>>({});
  // Only fields the user typed in are converted back from hours, so untouched limits keep their exact EUR value.
  const [edited, setEdited] = useState<Record<string, boolean>>({});
  const [newCategory, setNewCategory] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const rate = data?.hourlyRate ?? null;

  useEffect(() => {
    if (!data) return;
    setTotalHours(toHoursInput(data.monthlyBudget, data.hourlyRate));
    setCategories(data.budget.categories);
    setLimitHours(Object.fromEntries(data.budget.categories.map((item) => [item.id, toHoursInput(item.limit, data.hourlyRate)])));
    setEdited({});
  }, [data]);

  if (!data) return <View style={styles.container} />;

  const toEur = (hours: string) => (rate ? parseAmount(hours) * rate : 0);
  const total = edited.total ? toEur(totalHours) : data.monthlyBudget;
  const limitOf = (item: Category) => (edited[item.id] ? toEur(limitHours[item.id] ?? '') : item.limit);
  const allocated = categories.reduce((sum, item) => sum + limitOf(item), 0);
  const unallocated = total - allocated;
  const monthTransactions = inMonth(data.transactions, month);
  // Same total as the Overview card: base budget plus this month's extra income.
  const income = sumOf(monthTransactions, 'income');

  const addCategory = () => {
    const name = newCategory?.trim();
    if (!name) return setNewCategory(null);
    const category = { id: createId(), name, limit: 0 };
    setCategories([...categories, category]);
    setLimitHours({ ...limitHours, [category.id]: '' });
    setNewCategory(null);
  };

  const save = async () => {
    try {
      await saveBudget({ total, categories: categories.map((item) => ({ ...item, limit: limitOf(item) })) });
      setMessage('Budget saved.');
    } catch {
      setMessage('Could not save. Please try again.');
    }
  };

  if (rate === null) {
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

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Monthly budget" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent} keyboardShouldPersistTaps="handled">
        <MonthSelector month={month} onChange={setMonth} />
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Total monthly budget</Text>
          <View style={styles.inputBox}>
            <TextInput value={totalHours} onChangeText={(value) => { setTotalHours(value); setEdited({ ...edited, total: true }); }} keyboardType="decimal-pad" style={styles.input} accessibilityLabel="Total monthly budget in hours" />
            <Text style={styles.inputSuffix}>Hours</Text>
          </View>
          <Text style={styles.mutedSmall}>{formatEur(total)} · This is your spending limit.</Text>
        </View>
        {income > 0 && (
          <View style={styles.allocationSummary}>
            <View style={styles.impactRow}>
              <Text style={styles.mutedSmall}>Extra income this month</Text>
              <Text style={styles.goalAmount}>+ {formatEur(income)} · {formatHours(toHours(income, rate))} h</Text>
            </View>
            <View style={styles.impactRow}>
              <Text style={styles.goalAmount}>Budget + extra income</Text>
              <Text style={styles.impactValueStrong}>{formatEur(total + income)} · {formatHours(toHours(total + income, rate))} h</Text>
            </View>
          </View>
        )}
        <View style={styles.transactionHeading}>
          <Text style={styles.sectionTitle}>Category allocations</Text>
          <Text accessibilityRole="button" style={styles.linkStrong} onPress={() => setNewCategory('')}>+ Add category</Text>
        </View>
        <Text style={styles.mutedSmall}>Edit an amount to set a limit. Tap a category to see its spending and work time.</Text>
        <View>
          {categories.map((item) => {
            const limit = limitOf(item);
            const left = limit - sumOf(monthTransactions.filter((transaction) => transaction.categoryId === item.id), 'expense');
            return (
              <View key={item.id} style={styles.allocationRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} details`}
                  onPress={() => router.push({ pathname: '/category/[id]', params: { id: item.id } })}
                  style={styles.allocationMain}
                >
                  <Text style={styles.allocationName}>{item.name}  ›</Text>
                  <Text style={styles.mutedTiny}>{formatEur(left)} · {formatHours(toHours(left, rate))} h left</Text>
                </Pressable>
                <View style={styles.allocationLimit}>
                  <View style={styles.allocationInput}>
                    <Text style={styles.mutedSmall}>work</Text>
                    <TextInput
                      value={limitHours[item.id] ?? ''}
                      onChangeText={(value) => {
                        setLimitHours({ ...limitHours, [item.id]: value });
                        setEdited({ ...edited, [item.id]: true });
                      }}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor="#b8b8b8"
                      style={styles.allocationValueInput}
                      accessibilityLabel={`${item.name} limit in hours`}
                    />
                    <Text style={styles.allocationValue}>h</Text>
                  </View>
                  <Text style={styles.mutedTiny}>{formatEur(limit)}</Text>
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
                  placeholderTextColor="#b8b8b8"
                  autoFocus
                  style={styles.input}
                  accessibilityLabel="New category name"
                />
              </View>
              <Text accessibilityRole="button" style={styles.linkStrong} onPress={addCategory}>Add</Text>
            </View>
          )}
        </View>
        <View style={styles.allocationSummary}>
          <View style={styles.impactRow}>
            <Text style={styles.goalAmount}>Allocated</Text>
            <Text style={styles.impactValueStrong}>{formatEur(allocated)} · {formatHours(toHours(allocated, rate))} h</Text>
          </View>
          <View style={styles.impactRow}>
            <Text style={styles.mutedSmall}>Still to allocate</Text>
            <Text style={[styles.goalAmount, unallocated < 0 && styles.expenseText]}>{formatEur(unallocated)} · {formatHours(toHours(unallocated, rate))} h</Text>
          </View>
        </View>
        <Button onPress={save}>Save budget</Button>
        <Text style={styles.centerNote}>{message || 'Monthly limits can be changed at any time.'}</Text>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
