import { Animated, Text, View } from 'react-native';
import { styles } from '../src/styles';

type BudgetCardProps = {
  salary: number;
  hours: number;
  displayedSalary: number;
  barAnimation: Animated.Value;
  remainingColor: string;
};

export function BudgetCard({
  salary,
  hours,
  displayedSalary,
  barAnimation,
  remainingColor,
}: BudgetCardProps) {
  return (
    <View style={styles.totalCard}>
      <Text style={styles.cardLabel}>Money left this month</Text>
      <View style={styles.balanceRow}>
        <View style={styles.animatedBalance}>
          <Text style={styles.balancePrefix}>EUR </Text>
          <Text style={styles.balance}>{displayedSalary.toLocaleString()}</Text>
        </View>
        <Text style={styles.work}>{hours} h work</Text>
      </View>
      <View style={styles.budgetTrack}>
        <Animated.View
          style={[
            styles.remainingFull,
            {
              backgroundColor: remainingColor,
              flex: 0,
              width: barAnimation.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            },
          ]}
        />
      </View>
      <View style={styles.legend}>
        <Text style={styles.mutedTiny}>No expenses recorded</Text>
        <View style={styles.legendRight}>
          <Text style={styles.mutedTiny}>Monthly budget</Text>
          <Text style={styles.goalAmount}>EUR {salary.toLocaleString()} · {hours} h</Text>
        </View>
      </View>
    </View>
  );
}
