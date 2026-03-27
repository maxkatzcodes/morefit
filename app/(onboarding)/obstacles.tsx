import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { OptionCard } from '@/components/ui/OptionCard';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { useOnboarding, Obstacle } from '@/store/onboarding';

const OPTIONS: { label: string; value: Obstacle }[] = [
  { label: 'Staying motivated', value: 'motivation' },
  { label: "Don't know where to start", value: 'no_start' },
  { label: 'Being consistent', value: 'inconsistent' },
  { label: 'Not seeing results', value: 'no_results' },
  { label: "I'm too busy", value: 'busy' },
];

export default function ObstaclesScreen() {
  const router = useRouter();
  const obstacles = useOnboarding((s) => s.obstacles);
  const toggleObstacle = useOnboarding((s) => s.toggleObstacle);

  return (
    <ScreenLayout
      footer={
        <Button
          label="Continue"
          onPress={() => router.push('/(onboarding)/affirmation-potential')}
          disabled={obstacles.length === 0}
        />
      }
    >
      <Text variant="title">What's held you back?</Text>
      <Text variant="subtext" style={styles.subtext}>
        Select all that apply — we'll address each one.
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            selected={obstacles.includes(opt.value)}
            onPress={() => toggleObstacle(opt.value)}
            multiSelect
          />
        ))}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtext: {
    marginTop: 8,
    marginBottom: 32,
  },
  options: {
    gap: 12,
  },
});
