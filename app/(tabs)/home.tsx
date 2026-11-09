import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, ScrollView, Text, View } from 'react-native';
import { BottomNav, DeviceStatus } from '../../src/ui';
import { styles } from '../../src/styles';
import { getWorkProfile, WorkProfile } from '../../src/storage';

export default function HomeScreen() {
  const [profile, setProfile] = useState<WorkProfile | null>(null);
  const [displayedSalary, setDisplayedSalary] = useState(0);
  const amountAnimation = useRef(new Animated.Value(0)).current;
  const barAnimation = useRef(new Animated.Value(0)).current;
  const currentMonth = new Date().toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    getWorkProfile()
      .then(setProfile)
      .catch(() => Alert.alert('Could not load your work profile', 'Your saved profile could not be opened.'));
  }, []);

  const salary = profile ? Number(profile.salary) : 0;
  const hours = profile ? Number(profile.hours) : 0;
  const remainingRatio = salary > 0 ? 1 : 0;
  const remainingColor =
    remainingRatio >= 0.5 ? '#1f8a4c' : remainingRatio >= 0.2 ? '#c58a00' : '#c53b3b';

  useEffect(() => {
    if (!profile) return;

    setDisplayedSalary(0);
    amountAnimation.stopAnimation();
    amountAnimation.setValue(0);
    barAnimation.stopAnimation();
    barAnimation.setValue(0);

    let cancelled = false;
    let frame: number | null = null;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (cancelled) return;
        if (reduceMotion) {
          setDisplayedSalary(salary);
          amountAnimation.setValue(salary);
          barAnimation.setValue(1);
          return;
        }

        frame = requestAnimationFrame(() => {
          const amountListener = amountAnimation.addListener(({ value }) => {
            setDisplayedSalary(Math.round(value));
          });
          Animated.parallel([
            Animated.timing(amountAnimation, {
              toValue: salary,
              duration: 1000,
              easing: Easing.out(Easing.sin),
              useNativeDriver: false,
            }),
            Animated.timing(barAnimation, {
              toValue: remainingRatio,
              duration: 1500,
              easing: Easing.out(Easing.sin),
              useNativeDriver: false,
            }),
          ]).start(() => amountAnimation.removeListener(amountListener));
        });

      })
      .catch(() => {
        barAnimation.setValue(remainingRatio);
      });

    return () => {
      cancelled = true;
      if (frame !== null) cancelAnimationFrame(frame);
      amountAnimation.stopAnimation();
      barAnimation.stopAnimation();
    };
  }, [amountAnimation, barAnimation, profile, remainingRatio, salary]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <DeviceStatus />
      <View style={styles.appBar}><Text style={styles.title}>Overview</Text></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.dashboardContent}>
        <Text style={styles.month}>{currentMonth}</Text>
        <Text style={styles.mutedSmall}>Guest · Saved on this device only</Text>
        <View style={styles.profileSummary}>
          <Text style={styles.cardLabel}>Your work profile</Text>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.mutedSmall}>Monthly income</Text>
              <Text style={styles.summaryValue}>EUR {salary.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryRight}>
              <Text style={styles.mutedSmall}>Work hours</Text>
              <Text style={styles.summaryValue}>{hours} h</Text>
            </View>
          </View>
        </View>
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
      </ScrollView>
      <BottomNav />
    </View>
  );
}
