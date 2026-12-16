import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View } from 'react-native';
import { formatEur, formatHours, toHours } from '../src/format';
import { styles } from '../src/styles';
import { colors } from '../src/theme';

type BudgetCardProps = {
  label: string;
  limitLabel: string;
  limit: number;
  spent: number;
  // Work time of what was spent, at the rate each transaction was recorded with.
  spentHours: number;
  spentLabel?: string;
  hourlyRate: number | null;
};

export function BudgetCard({
  label,
  limitLabel,
  limit,
  spent,
  spentHours,
  spentLabel = 'Spent',
  hourlyRate,
}: BudgetCardProps) {
  const left = limit - spent;
  const spentRatio = limit > 0 ? Math.min(spent / limit, 1) : spent > 0 ? 1 : 0;
  const barColor = left < 0 ? colors.danger : colors.warning;
  const percent = Math.round(spentRatio * 100);
  // Created once per card; state (not a ref) because the value is read while rendering.
  const [barAnimation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => true)
      .then((reduceMotion) => {
        if (cancelled) return;
        if (reduceMotion) {
          barAnimation.setValue(spentRatio);
          return;
        }
        Animated.timing(barAnimation, {
          toValue: spentRatio,
          duration: 900,
          easing: Easing.out(Easing.sin),
          useNativeDriver: false,
        }).start();
      });
    return () => {
      cancelled = true;
      barAnimation.stopAnimation();
    };
  }, [barAnimation, spentRatio]);

  return (
    <View style={styles.totalCard}>
      <Text style={styles.cardLabel}>{label}</Text>
      <View style={styles.balanceRow}>
        <Text style={[styles.balance, left < 0 && styles.expenseText]} adjustsFontSizeToFit numberOfLines={1}>
          {formatHours(toHours(left, hourlyRate))} h work
        </Text>
        <Text style={styles.work}>{formatEur(left)}</Text>
      </View>
      <View
        style={styles.budgetTrack}
        accessibilityRole="progressbar"
        accessibilityLabel={`${percent} percent of ${limitLabel.toLowerCase()} spent`}
        accessibilityValue={{ min: 0, max: 100, now: percent }}
      >
        <Animated.View
          style={{
            backgroundColor: barColor,
            width: barAnimation.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          }}
        />
      </View>
      <View style={styles.legend}>
        <View style={styles.legendLeft}>
          <Text style={[styles.mutedTiny, left < 0 && styles.expenseText]}>
            {left < 0 ? `Over budget by ${formatEur(-left)}` : `${spentLabel} · ${percent}%`}
          </Text>
          <Text style={styles.goalAmount}>
            Hours {formatHours(spentHours)} · {formatEur(spent)}
          </Text>
        </View>
        <View style={styles.legendRight}>
          <Text style={styles.mutedTiny}>{limitLabel}</Text>
          <Text style={styles.goalAmount}>
            Hours {formatHours(toHours(limit, hourlyRate))} · {formatEur(limit)}
          </Text>
        </View>
      </View>
    </View>
  );
}
