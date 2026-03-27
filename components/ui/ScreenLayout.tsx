import React from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';

interface ScreenLayoutProps {
  children: React.ReactNode;
  /** Content pinned to the bottom (CTA button area) */
  footer?: React.ReactNode;
  /** Disable scroll (for full-screen moments like affirmations) */
  scrollable?: boolean;
  /** Center content vertically (for affirmation screens) */
  centered?: boolean;
  /** Extra style on the content container */
  contentStyle?: ViewStyle;
}

export function ScreenLayout({
  children,
  footer,
  scrollable = true,
  centered = false,
  contentStyle,
}: ScreenLayoutProps) {
  const insets = useSafeAreaInsets();

  const content = (
    <View
      style={[
        styles.content,
        centered && styles.centered,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {scrollable ? (
        <ScrollView
          style={styles.root}
          contentContainerStyle={[
            styles.scrollContent,
            centered && styles.centered,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={[styles.root, centered && styles.centered]}>
          {content}
        </View>
      )}

      {footer && (
        <View
          style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}
        >
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    backgroundColor: colors.cream,
  },
});
