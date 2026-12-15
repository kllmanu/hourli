import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { AppBar } from '../../components';
import { ExpenseForm } from '../../components/ExpenseForm';
import { LoadError } from '../../components/LoadError';
import { useAppData } from '../../src/hooks/useAppData';
import { styles } from '../../src/styles';

export default function EditExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useAppData();
  if (error) return <LoadError title="Edit transaction" back onRetry={reload} />;
  if (!data) return <View style={styles.container} />;

  const transaction = data.transactions.find((item) => item.id === id);
  if (!transaction) {
    return (
      <View style={styles.container}>
        <AppBar title="Not found" back />
        <View style={styles.formContent}>
          <Text style={styles.introCopy}>This transaction no longer exists.</Text>
        </View>
      </View>
    );
  }

  return <ExpenseForm key={transaction.id} type={transaction.type} existing={transaction} />;
}
