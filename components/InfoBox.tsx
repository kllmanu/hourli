import { Text, View } from 'react-native';
import { styles } from '../src/styles';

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
