import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { OptionCard } from '@/components/ui/OptionCard';
import { Text } from '@/components/ui/Text';
import { useOnboarding, Timeline } from '@/store/onboarding';

const OPTIONS: { label: string; sublabel: string; value: Timeline; badge?: string }[] = [
  { label: '4 Weeks', sublabel: 'Noticeable changes', value: '4w' },
  { label: '8 Weeks', sublabel: 'Visible transformation', value: '8w' },
  { label: '12 Weeks', sublabel: 'Major results', value: '12w', badge: 'Most popular' },
  { label: '6 Months', sublabel: 'Life-changing transformation', value: '6m' },
];

export default function TimelineScreen() {
  const router = useRouter();
  const timeline = useOnboarding((s) => s.timeline);
  const set = useOnboarding((s) => s.set);

  const handleSelect = (value: Timeline) => {
    set('timeline', value);
    setTimeout(() => router.push('/(onboarding)/obstacles'), 350);
  };

  return (
    <ScreenLayout>
      <Text variant="title">Choose your timeline</Text>
      <Text variant="subtext" style={styles.subtext}>
        How quickly do you want to see results?
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            sublabel={opt.sublabel}
            selected={timeline === opt.value}
            onPress={() => handleSelect(opt.value)}
            badge={opt.badge}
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
