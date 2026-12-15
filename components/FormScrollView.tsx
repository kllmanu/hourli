import { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleProp, ViewStyle } from 'react-native';
import { styles } from '../src/styles';

type FormScrollViewProps = {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

// A ScrollView for forms that moves out of the way of the on-screen keyboard.
// Expo apps are edge-to-edge on Android, so the window does not resize for the keyboard there either:
// "padding" is set on both platforms (https://docs.expo.dev/guides/keyboard-handling/).
export function FormScrollView({ children, contentContainerStyle = styles.formContent }: FormScrollViewProps) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
