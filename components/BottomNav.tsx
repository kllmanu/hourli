import { Link, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

export function BottomNav() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const navItems = [
    ['Home', icons.house, '/(tabs)/home'],
    ['Budgets', icons.budget, '/(tabs)/budget'],
    ['Savings', icons.savings, '/(tabs)/savings'],
    ['Profile', icons.profile, '/(tabs)/profile'],
    ['Calculator', icons.calculator, '/(tabs)/calculator'],
  ] as const;

  return (
    <View style={[styles.bottomNav, { height: 80 + insets.bottom, paddingBottom: 20 + insets.bottom }]}>
      {navItems.map(([label, source, href]) => {
        const active = pathname.endsWith(href.split('/').pop() ?? '');
        return (
          <Link key={label} href={href} asChild>
            <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} style={styles.navItem}>
              <LocalIcon source={source} />
              <Text style={[styles.navLabel, active && styles.activeNavLabel]}>{label}</Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}
