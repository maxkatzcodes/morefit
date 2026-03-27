import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { Text } from '@/components/ui/Text';
import { useOnboarding } from '@/store/onboarding';
import { colors } from '@/constants/colors';
import { AFFIRMATION_AUTO_ADVANCE_MS } from '@/constants/animations';

const TIMELINE_LABELS: Record<string, string> = {
  '4w': '4 weeks',
  '8w': '8 weeks',
  '12w': '12 weeks',
  '6m': '6 months',
};

export default function AffirmationPotentialScreen() {
  const router = useRouter();
  const timeline = useOnboarding((s) => s.timeline);
  const goal = useOnboarding((s) => s.goal);

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/(onboarding)/expectations');
    }, AFFIRMATION_AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, []);

  const timelineText = timeline ? TIMELINE_LABELS[timeline] : 'your timeline';

  return (
    <ScreenLayout scrollable={false} centered>
      <View style={styles.container}>
        <Text variant="hero" center style={styles.headline}>
          You have{'\n'}incredible potential.
        </Text>
        <View>
          <Text variant="body" center color={colors.warmGray} style={styles.body}>
            In {timelineText}, you won't recognize yourself.{'\n'}
            Let's show you what's possible.
          </Text>
        </View>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  headline: {
    marginBottom: 20,
  },
  body: {
    maxWidth: 300,
  },
});
