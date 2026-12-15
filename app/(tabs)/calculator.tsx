import { StatusBar } from 'expo-status-bar';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Text, useWindowDimensions, View } from 'react-native';
import { BottomNav } from '../../components';
import { Keypad, KeypadKey } from '../../components/Keypad';
import { styles } from '../../src/styles';
import { getWorkProfile, WorkProfile } from '../../src/storage';

const MAX_WHOLE_DIGITS = 7;
// Below this height the intro copy is hidden and spacing tightens so the keypad fits without scrolling.
const COMPACT_HEIGHT = 750;
// After this pause the current price is shown as selected, and the next key starts a new price.
const OVERWRITE_AFTER_MS = 10_000;

function applyKey(price: string, key: KeypadKey) {
  if (key === 'delete') return price.slice(0, -1);
  if (key === '.') {
    if (price.includes('.')) return price;
    return price === '' ? '0.' : `${price}.`;
  }
  const [whole, decimals] = price.split('.');
  if (decimals !== undefined) return decimals.length < 2 ? price + key : price;
  if (whole === '0') return key;
  return whole.length < MAX_WHOLE_DIGITS ? price + key : price;
}

function formatWorkTime(hours: number) {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const min = totalMinutes % 60;
  if (h === 0) return `${min} min`;
  return min === 0 ? `${h} h` : `${h} h ${min} min`;
}

export default function CalculatorScreen() {
  const [profile, setProfile] = useState<WorkProfile | null>(null);
  const [price, setPrice] = useState('');
  const [selected, setSelected] = useState(false);
  const [keyPresses, setKeyPresses] = useState(0);
  const compact = useWindowDimensions().height < COMPACT_HEIGHT;

  useFocusEffect(
    useCallback(() => {
      getWorkProfile()
        .then(setProfile)
        .catch(() => Alert.alert('Could not load your work profile', 'Your saved profile could not be opened.'));
    }, []),
  );

  useEffect(() => {
    if (!price) return;
    const timer = setTimeout(() => setSelected(true), OVERWRITE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [price, keyPresses]);

  const onKey = (key: KeypadKey) => {
    setPrice((current) => (selected ? applyKey('', key) : applyKey(current, key)));
    setSelected(false);
    setKeyPresses((count) => count + 1);
  };

  const salary = profile ? Number(profile.salary) : 0;
  const hours = profile ? Number(profile.hours) : 0;
  const hourlyRate = salary > 0 && hours > 0 ? salary / hours : null;
  const amount = Number(price) || 0;
  const workHours = hourlyRate && amount > 0 ? amount / hourlyRate : null;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.appBar}><Text style={styles.title}>Calculator</Text></View>
      <View style={[styles.calculatorContent, compact && styles.calculatorContentCompact]}>
        <View style={styles.formIntroduction}>
          <Text style={styles.calculatorHeading}>See the work behind the price</Text>
          {!compact && <Text style={styles.calculatorCopy}>Enter a price to see how much of your working time it represents.</Text>}
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Price of the item</Text>
          <View style={styles.inputBox} accessibilityLabel={`Price of the item, ${price || '0'} euros`}>
            <Text style={[styles.input, !price && styles.inputPlaceholder]}>
              <Text style={selected && styles.selectedText}>{price || '0.00'}</Text>
            </Text>
            <Text style={styles.inputSuffix}>EUR</Text>
          </View>
        </View>
        <View style={[styles.workTimeResult, compact && styles.workTimeResultCompact]}>
          <Text style={styles.resultLabel}>This purchase costs you</Text>
          {hourlyRate === null ? (
            <>
              <Text style={styles.calculatorCopy}>Set up your work profile to see how long you work for this.</Text>
              <Text style={styles.link} onPress={() => router.push('/setup-profile')}>Set up work profile</Text>
            </>
          ) : (
            <>
              <Text style={[styles.resultValue, compact && styles.resultValueCompact]} numberOfLines={1} adjustsFontSizeToFit>
                {workHours === null ? '0 min' : formatWorkTime(workHours)}
              </Text>
              <Text style={styles.calculatorCopy}>of work at your current hourly rate.</Text>
              <Text style={styles.mutedSmall}>
                EUR {amount.toFixed(2)} ÷ EUR {hourlyRate.toFixed(2)} / h ≈ {(workHours ?? 0).toFixed(2)} hours
              </Text>
            </>
          )}
        </View>
        <Keypad onPress={onKey} />
      </View>
      <BottomNav />
    </View>
  );
}
