import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { OptionCard } from '@/components/ui/OptionCard';
import { Text } from '@/components/ui/Text';
import { useOnboarding, Gender } from '@/store/onboarding';

const OPTIONS: { label: string; value: Gender }[] = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Prefer not to say', value: 'unspecified' },
];

export default function GenderScreen() {
  const router = useRouter();
  const gender = useOnboarding((s) => s.gender);
  const set = useOnboarding((s) => s.set);

  const handleSelect = (value: Gender) => {
    set('gender', value);
    setTimeout(() => router.push('/(onboarding)/frequency'), 350);
  };

  return (
    <ScreenLayout>
      <Text variant="title">How do you identify?</Text>
      <Text variant="subtext" style={styles.subtext}>
        This helps us generate accurate results.
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            selected={gender === opt.value}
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
