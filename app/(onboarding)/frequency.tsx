import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { OptionCard } from '@/components/ui/OptionCard';
import { Text } from '@/components/ui/Text';
import { useOnboarding, WorkoutFrequency } from '@/store/onboarding';

const OPTIONS: { label: string; sublabel: string; value: WorkoutFrequency }[] = [
  { label: '0–2 days', sublabel: 'Just getting started', value: '0-2' },
  { label: '3–5 days', sublabel: 'Consistent routine', value: '3-5' },
  { label: '6+ days', sublabel: 'Very active', value: '6+' },
];

export default function FrequencyScreen() {
  const router = useRouter();
  const frequency = useOnboarding((s) => s.workoutFrequency);
  const set = useOnboarding((s) => s.set);

  const handleSelect = (value: WorkoutFrequency) => {
    set('workoutFrequency', value);
    setTimeout(() => router.push('/(onboarding)/proof-1'), 350);
  };

  return (
    <ScreenLayout>
      <Text variant="title">How often do you work out?</Text>
      <Text variant="subtext" style={styles.subtext}>
        Per week — be honest, no judgment.
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            sublabel={opt.sublabel}
            selected={frequency === opt.value}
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
