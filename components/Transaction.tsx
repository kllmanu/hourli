import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Budget, hoursOf, Transaction as TransactionData, transactionCategory } from '../src/data';
import { formatDayMonth, formatEurShort, formatHours } from '../src/format';
import { styles } from '../src/styles';
import { categoryIcons, fallbackCategoryIcon, icons } from './icons';
import { LocalIcon } from './LocalIcon';

type TransactionProps = {
  transaction: TransactionData;
  budget: Budget;
  hourlyRate: number | null;
};

export function Transaction({ transaction, budget, hourlyRate }: TransactionProps) {
  const income = transaction.type === 'income';
  const savings = transaction.type === 'savings';
  const category = transactionCategory(budget, transaction);
  const name = transaction.note || (income ? 'Extra income' : category);
  const icon = savings
    ? icons.savings
    : (transaction.categoryId && categoryIcons[transaction.categoryId]) || fallbackCategoryIcon;
  const color = income ? styles.incomeText : styles.expenseText;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${category}, ${income ? 'plus' : 'minus'} ${formatEurShort(transaction.amount)}`}
      // A savings deposit is linked to its goal, so it can be deleted but not edited.
      onPress={() =>
        router.push({
          pathname: savings ? '/delete-expense/[id]' : '/edit-expense/[id]',
          params: { id: transaction.id },
        })
      }
      style={({ pressed }) => [styles.transaction, pressed && styles.pressed]}
    >
      <View style={styles.transactionIcon}>
        <LocalIcon source={icon} size={17} />
      </View>
      <View style={styles.transactionMain}>
        <Text style={styles.transactionName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.mutedTiny}>
          {category} · {formatDayMonth(transaction.date)}
        </Text>
      </View>
      <View style={styles.transactionAmount}>
        <Text style={[styles.transactionHours, color]}>{formatHours(hoursOf(transaction, hourlyRate))}h work</Text>
        <Text style={[styles.transactionEur, color]}>
          {income ? '+' : '-'}
          {formatEurShort(transaction.amount)}
        </Text>
      </View>
      <LocalIcon source={icons.chevronRight} size={16} />
    </Pressable>
  );
}
