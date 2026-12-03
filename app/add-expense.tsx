import { useLocalSearchParams } from 'expo-router';
import { ExpenseForm } from '../components/ExpenseForm';

export default function AddExpenseScreen() {
  const { category } = useLocalSearchParams<{ category?: string }>();
  return <ExpenseForm type="expense" initialCategoryId={category} />;
}
