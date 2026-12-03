import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

type AppBarProps = {
  title: string;
  back?: boolean;
  right?: { label: string; onPress: () => void };
  date?: string;
};

export function AppBar({ title, back = false, right, date }: AppBarProps) {
  return (
    <View style={styles.appBar}>
      {back && (
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} hitSlop={10}>
          <LocalIcon source={icons.arrowLeft} size={22} />
        </Pressable>
      )}
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {date && <Text style={styles.date}>{date}</Text>}
      {right && (
        <Pressable accessibilityRole="button" onPress={right.onPress} hitSlop={10}>
          <Text style={styles.appBarAction}>{right.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/(tabs)/home');
}
