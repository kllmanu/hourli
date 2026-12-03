import { Text, View } from 'react-native';
import { styles } from '../src/styles';
import { icons } from './icons';
import { LocalIcon } from './LocalIcon';

export function InfoBox({ title, children, icon = icons.info }: { title: string; children: string; icon?: number }) {
  return (
    <View style={styles.infoBox}>
      <LocalIcon source={icon} size={18} />
      <View style={styles.infoCopy}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoBody}>{children}</Text>
      </View>
    </View>
  );
}
