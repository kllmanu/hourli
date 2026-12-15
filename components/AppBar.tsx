import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

type AppBarProps = {
  title: string;
  back?: boolean;
  // With an icon, the label is used as the accessibility label only.
  right?: { label: string; onPress: () => void; icon?: number };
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
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {date && <Text style={styles.date}>{date}</Text>}
      {right && (
        <Pressable accessibilityRole="button" accessibilityLabel={right.label} onPress={right.onPress} hitSlop={10}>
          {right.icon ? (
            <LocalIcon source={right.icon} size={24} />
          ) : (
            <Text style={styles.appBarAction}>{right.label}</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/(tabs)/home');
}
