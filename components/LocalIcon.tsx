import { Asset } from 'expo-asset';
import { SvgUri } from 'react-native-svg';

export function LocalIcon({ source, size = 20 }: { source: number; size?: number }) {
  const asset = Asset.fromModule(source);
  return <SvgUri uri={asset.uri} width={size} height={size} />;
}
