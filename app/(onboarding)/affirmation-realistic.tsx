import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { Text } from '@/components/ui/Text';
import { useOnboarding } from '@/store/onboarding';
import { colors } from '@/constants/colors';
import { AFFIRMATION_AUTO_ADVANCE_MS } from '@/constants/animations';

const GOAL_LABELS: Record<string, string> = {
  lose_fat: 'losing fat',
  build_muscle: 'building muscle',
  get_toned: 'getting toned',
  transformation: 'a full transformation',
};

export default function AffirmationRealisticScreen() {
  const router = useRouter();
  const goal = useOnboarding((s) => s.goal);
  const frequency = useOnboarding((s) => s.workoutFrequency);

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/(onboarding)/timeline');
    }, AFFIRMATION_AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, []);

  const goalText = goal ? GOAL_LABELS[goal] : 'your goal';

  return (
    <ScreenLayout scrollable={false} centered>
      <View style={styles.container}>
        <Text variant="hero" center style={styles.headline}>
          Your goals are{'\n'}completely realistic.
        </Text>
        <View>
          <Text variant="body" center color={colors.warmGray} style={styles.body}>
            Based on your profile, {goalText} is absolutely achievable.
            {frequency === '6+' && ' Your dedication already sets you apart.'}
            {frequency === '0-2' && ' Everyone starts somewhere — and you\'re starting now.'}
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
