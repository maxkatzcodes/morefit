import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/colors';

const { height: SCREEN_H } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      {/* Hero content */}
      <View style={styles.hero}>
        <View>
          <Text variant="label" center style={styles.tagline}>
            AI-POWERED TRANSFORMATION
          </Text>
        </View>

        <View>
          <Text variant="hero" center style={styles.title}>
            See Your{'\n'}Future Self
          </Text>
        </View>

        <View>
          <Text variant="body" center color={colors.warmGray} style={styles.subtitle}>
            Visualize your body transformation{'\n'}and get a plan to make it real.
          </Text>
        </View>

        <View>
          <View style={styles.socialProof}>
            <Text variant="caption" center color={colors.warmGray}>
              Trusted by 127,000+ people
            </Text>
            <View style={styles.stars}>
              {[...Array(5)].map((_, i) => (
                <Text key={i} style={styles.star}>★</Text>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* CTA */}
      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}
      >
        <Button
          label="Get Started"
          onPress={() => router.push('/(onboarding)/age')}
        />
        <Text variant="caption" center style={styles.disclaimer}>
          2-minute personalization. No account required.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  tagline: {
    letterSpacing: 3,
    marginBottom: 16,
    color: colors.terracotta,
  },
  title: {
    marginBottom: 20,
  },
  subtitle: {
    marginBottom: 32,
  },
  socialProof: {
    alignItems: 'center',
    gap: 6,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    fontSize: 16,
    color: colors.terracotta,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  disclaimer: {
    marginTop: 12,
  },
});
