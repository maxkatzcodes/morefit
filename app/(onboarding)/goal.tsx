import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { OptionCard } from '@/components/ui/OptionCard';
import { Text } from '@/components/ui/Text';
import { useOnboarding, Goal } from '@/store/onboarding';

const OPTIONS: { label: string; sublabel: string; value: Goal }[] = [
  { label: 'Lose Fat', sublabel: 'Lean down and reveal definition', value: 'lose_fat' },
  { label: 'Build Muscle', sublabel: 'Pack on size and strength', value: 'build_muscle' },
  { label: 'Get Toned', sublabel: 'Sculpt and tighten everything', value: 'get_toned' },
  { label: 'Full Transformation', sublabel: 'Complete body recomposition', value: 'transformation' },
];

export default function GoalScreen() {
  const router = useRouter();
  const goal = useOnboarding((s) => s.goal);
  const set = useOnboarding((s) => s.set);

  const handleSelect = (value: Goal) => {
    set('goal', value);
    setTimeout(() => router.push('/(onboarding)/height'), 350);
  };

  return (
    <ScreenLayout>
      <Text variant="title">What's your goal?</Text>
      <Text variant="subtext" style={styles.subtext}>
        We'll tailor your visualization to match.
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            sublabel={opt.sublabel}
            selected={goal === opt.value}
            onPress={() => handleSelect(opt.value)}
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
