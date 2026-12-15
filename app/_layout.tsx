import { type ErrorBoundaryProps, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components';
import { styles as appStyles } from '../src/styles';

// Any screen that crashes while rendering ends up here instead of a blank screen.
// https://docs.expo.dev/router/error-handling/
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safeArea, styles.errorScreen]}>
        <StatusBar style="dark" />
        <View style={appStyles.formContent} accessibilityLiveRegion="polite">
          <Text style={appStyles.sectionTitleLarge}>Something went wrong</Text>
          <Text style={appStyles.introCopySmall}>
            Hourli hit an unexpected problem on this screen. Your saved data is still on this device.
          </Text>
          {__DEV__ && <Text style={appStyles.mutedTiny}>{error.message}</Text>}
          <Button onPress={retry}>Try again</Button>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  const { width, height } = useWindowDimensions();
  const showPhoneFrame = Platform.OS === 'web' && width >= 760;
  const frameScale = Math.min(1, (width - 64) / 390, (height - 48) / 844);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={[styles.canvas, showPhoneFrame && styles.desktopCanvas]}>
        <View
          style={[
            styles.screen,
            showPhoneFrame && styles.phoneFrame,
            showPhoneFrame && { transform: [{ scale: frameScale }] },
          ]}
        >
          <SafeAreaView edges={['top']} style={[styles.safeArea, showPhoneFrame && styles.phoneSafeArea]}>
            <Stack screenOptions={{ headerShown: false }} />
          </SafeAreaView>
          {showPhoneFrame && (
            <>
              <View pointerEvents="none" style={styles.dynamicIsland}>
                <View style={styles.cameraLens} />
              </View>
              <View pointerEvents="none" style={styles.homeIndicator} />
            </>
          )}
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
  },
  desktopCanvas: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e9eae8',
  },
  screen: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
  },
  phoneFrame: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    width: 390,
    height: 844,
    borderWidth: 8,
    borderColor: '#242424',
    borderRadius: 46,
    overflow: 'hidden',
    shadowColor: '#242424',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 10,
  },
  safeArea: {
    flex: 1,
  },
  errorScreen: {
    backgroundColor: '#fff',
  },
  phoneSafeArea: {
    paddingTop: 30,
  },
  dynamicIsland: {
    position: 'absolute',
    top: 9,
    alignSelf: 'center',
    width: 88,
    height: 16,
    borderRadius: 10,
    backgroundColor: '#111',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 8,
  },
  cameraLens: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#353a43',
  },
  homeIndicator: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    width: 100,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#242424',
  },
});
