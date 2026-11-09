import { Image } from 'react-native';
import { SvgUri } from 'react-native-svg';

export function LocalIcon({ source, size = 20 }: { source: number; size?: number }) {
  const asset = Image.resolveAssetSource(source);
  return asset ? <SvgUri uri={asset.uri} width={size} height={size} /> : null;
}
