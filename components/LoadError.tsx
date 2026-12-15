import { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { styles } from '../src/styles';
import { AppBar } from './AppBar';
import { Button } from './Button';

type LoadErrorProps = {
  title: string;
  onRetry: () => void;
  back?: boolean;
  children?: ReactNode;
};

// Shown when saved data could not be loaded, so the screen does not look like it is loading forever.
export function LoadError({ title, onRetry, back = false, children }: LoadErrorProps) {
  return (
    <View style={styles.container}>
      <AppBar title={title} back={back} />
      <View style={styles.formContent} accessibilityLiveRegion="polite">
        <Text style={styles.sectionTitleLarge}>Your data could not be loaded</Text>
        <Text style={styles.introCopySmall}>Nothing was deleted. Please try again.</Text>
        <Button onPress={onRetry}>Try again</Button>
      </View>
      {children}
    </View>
  );
}
