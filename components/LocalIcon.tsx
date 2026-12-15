import { Asset } from 'expo-asset';
import { memo } from 'react';
import { View } from 'react-native';
import { SvgUri } from 'react-native-svg';

// Asset URIs never change while the app runs, so each icon is resolved only once.
const uris = new Map<number, string>();

function uriOf(source: number) {
  let uri = uris.get(source);
  if (uri === undefined) {
    uri = Asset.fromModule(source).uri;
    uris.set(source, uri);
  }
  return uri;
}

// Icons are decorative: the control around them carries the label, so screen readers skip the icon itself.
export const LocalIcon = memo(function LocalIcon({ source, size = 20 }: { source: number; size?: number }) {
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgUri uri={uriOf(source)} width={size} height={size} />
    </View>
  );
});
