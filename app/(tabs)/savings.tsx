import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { AppBar, BottomNav, Button } from '../../components';
import { LoadError } from '../../components/LoadError';
import { goalProgress } from '../../src/data';
import { useAppData } from '../../src/hooks/useAppData';
import { formatEur, formatHours, formatToday } from '../../src/format';
import { styles } from '../../src/styles';
import { colors } from '../../src/theme';

function progressColor(ratio: number) {
  if (ratio >= 0.75) return colors.success;
  if (ratio >= 0.4) return colors.warning;
  return colors.danger;
}

export default function SavingsScreen() {
  const { data, error, reload } = useAppData();
  const goals = data?.goals ?? [];
  const rate = data?.hourlyRate ?? null;
  const progress = new Map(goals.map((goal) => [goal.id, goalProgress(goal, data?.transactions ?? [], rate)]));
  const saved = goals.reduce((sum, goal) => sum + goal.saved, 0);
  const savedHours = goals.reduce((sum, goal) => sum + (progress.get(goal.id)?.savedHours ?? 0), 0);
  const leftHours = goals.reduce((sum, goal) => sum + (progress.get(goal.id)?.leftHours ?? 0), 0);

  if (error) {
    return (
      <LoadError title="Savings" onRetry={reload}>
        <BottomNav />
      </LoadError>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppBar title="Savings" date={formatToday()} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        {/* Accounts are not available yet: hidden until sign-up works.
        <View style={styles.storageStatus}>
          <Text style={styles.mutedSmall}>Guest · Saved on this device only</Text>
          <Text accessibilityRole="link" style={styles.linkStrong} onPress={() => router.push('/sign-up')}>Back up</Text>
        </View> */}
        <View style={styles.totalCard}>
          <Text style={styles.cardLabel}>Total saved</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balance} adjustsFontSizeToFit numberOfLines={1}>
              {formatHours(savedHours)} h work
            </Text>
            <Text style={styles.work}>{formatEur(saved)}</Text>
          </View>
          <Text style={styles.mutedSmall}>
            Across {goals.length} {goals.length === 1 ? 'goal' : 'goals'} · {formatHours(leftHours)} hours left to save
          </Text>
        </View>
        <Button onPress={() => router.push('/add-savings')} disabled={goals.length === 0}>
          Add savings
        </Button>
        <View style={styles.transactionHeading}>
          <Text style={styles.sectionTitle}>Your goals</Text>
          <Text style={styles.mutedSmall}>{goals.length} active</Text>
        </View>
        {goals.length === 0 ? (
          <Text style={styles.emptyState}>No goals yet. Create one to start saving towards it.</Text>
        ) : (
          <View>
            {goals.map((goal) => {
              const ratio = goal.target > 0 ? Math.min(goal.saved / goal.target, 1) : 0;
              const percent = Math.round(ratio * 100);
              const hours = progress.get(goal.id);
              // Status in words as well as colour, so it does not rely on colour alone.
              const status =
                ratio >= 1 ? 'Reached' : ratio >= 0.75 ? 'Almost there' : ratio >= 0.4 ? 'On the way' : 'Just started';
              return (
                <View
                  key={goal.id}
                  style={styles.goal}
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityLabel={`${goal.name}, ${percent} percent saved, ${status.toLowerCase()}`}
                  accessibilityValue={{ min: 0, max: 100, now: percent }}
                >
                  <View style={styles.impactRow}>
                    <Text style={styles.goalName}>{goal.name}</Text>
                    <Text style={styles.goalPercent}>
                      {status} · {percent}%
                    </Text>
                  </View>
                  <View style={styles.budgetTrack}>
                    <View style={{ width: `${ratio * 100}%`, backgroundColor: progressColor(ratio) }} />
                  </View>
                  <View style={styles.impactRow}>
                    <Text style={styles.goalAmount}>
                      Hours {formatHours(hours?.savedHours ?? 0)} saved · {formatHours(hours?.leftHours ?? 0)} to go
                    </Text>
                    <Text style={styles.mutedTiny}>{goal.note}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <Button onPress={() => router.push('/create-goal')}>Create goal</Button>
        <Text style={styles.mutedSmall}>Money you add to a goal is taken from your monthly budget.</Text>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
