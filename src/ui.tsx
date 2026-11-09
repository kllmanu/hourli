import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { Link, usePathname } from 'expo-router';
import { SvgUri } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';

export const icons = {
  cellular: require('../assets/icons/cellular.svg'),
  wifi: require('../assets/icons/wifi.svg'),
  battery: require('../assets/icons/battery.svg'),
  house: require('../assets/icons/house.svg'),
  budget: require('../assets/icons/chart-pie.svg'),
  activity: require('../assets/icons/list.svg'),
  savings: require('../assets/icons/piggy-bank.svg'),
  profile: require('../assets/icons/user-round.svg'),
};

export function LocalIcon({ source, size = 20 }: { source: number; size?: number }) {
  const asset = Image.resolveAssetSource(source);
  return asset ? <SvgUri uri={asset.uri} width={size} height={size} /> : null;
}

export function DeviceStatus() {
  return (
    <View style={styles.deviceStatus}>
      <Text style={styles.time}>9:41</Text>
      <View style={styles.deviceIcons}>
        <LocalIcon source={icons.cellular} size={17} />
        <LocalIcon source={icons.wifi} size={17} />
        <LocalIcon source={icons.battery} size={25} />
      </View>
    </View>
  );
}

export function Button({ children, onPress, secondary = false }: { children: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [secondary ? styles.secondaryButton : styles.primaryButton, pressed && styles.pressed]}
    >
      <Text style={secondary ? styles.secondaryButtonText : styles.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function InfoBox({ title, children }: { title: string; children: string }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoIcon}>ⓘ</Text>
      <View style={styles.infoCopy}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.mutedSmall}>{children}</Text>
      </View>
    </View>
  );
}

export function Field({ label, value, onChangeText, suffix }: { label: string; value: string; onChangeText: (value: string) => void; suffix: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputBox}>
        <TextInput value={value} onChangeText={onChangeText} keyboardType="decimal-pad" style={styles.input} />
        <Text style={styles.inputSuffix}>{suffix}</Text>
      </View>
    </View>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const navItems = [
    ['Home', icons.house, '/(tabs)/home'],
    ['Budgets', icons.budget, '/(tabs)/budget'],
    ['Activity', icons.activity, '/(tabs)/activity'],
    ['Savings', icons.savings, '/(tabs)/savings'],
    ['Profile', icons.profile, '/(tabs)/profile'],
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

export function Transaction({ name, detail, amount, hours }: { name: string; detail: string; amount: string; hours: string }) {
  return (
    <View style={styles.transaction}>
      <View style={styles.transactionIcon}><Text>▣</Text></View>
      <View style={styles.transactionMain}><Text style={styles.transactionName}>{name}</Text><Text style={styles.mutedTiny}>{detail}</Text></View>
      <View style={styles.transactionAmount}><Text style={styles.transactionName}>{amount}</Text><Text style={styles.mutedTiny}>{hours}</Text></View>
    </View>
  );
}
