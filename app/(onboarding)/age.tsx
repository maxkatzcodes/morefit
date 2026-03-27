import React, { useMemo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { ScrollPicker } from '@/components/ui/ScrollPicker';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { useOnboarding } from '@/store/onboarding';
import { colors } from '@/constants/colors';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AgeScreen() {
  const router = useRouter();
  const birthDate = useOnboarding((s) => s.birthDate);
  const set = useOnboarding((s) => s.set);

  const monthItems = useMemo(
    () => MONTHS.map((m, i) => ({ label: m.slice(0, 3), value: i + 1 })),
    [],
  );

  const dayItems = useMemo(
    () => Array.from({ length: 31 }, (_, i) => ({ label: String(i + 1), value: i + 1 })),
    [],
  );

  const yearItems = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 80 }, (_, i) => {
      const y = currentYear - 16 - i;
      return { label: String(y), value: y };
    });
  }, []);

  const handleChange = useCallback(
    (field: 'month' | 'day' | 'year', value: number | string) => {
      const current = birthDate ?? { month: 1, day: 1, year: 2000 };
      set('birthDate', { ...current, [field]: value as number });
    },
    [birthDate, set],
  );

  const isValid = birthDate !== null;

  return (
    <ScreenLayout
      scrollable={false}
      footer={
        <Button
          label="Continue"
          onPress={() => router.push('/(onboarding)/gender')}
          disabled={!isValid}
        />
      }
    >
      <Text variant="title">When were you born?</Text>
      <Text variant="subtext" style={styles.subtext}>
        This helps us personalize your transformation.
      </Text>

      <View style={styles.pickers}>
        <ScrollPicker
          items={monthItems}
          selectedValue={birthDate?.month ?? null}
          onValueChange={(v) => handleChange('month', v)}
          width={100}
        />
        <ScrollPicker
          items={dayItems}
          selectedValue={birthDate?.day ?? null}
          onValueChange={(v) => handleChange('day', v)}
          width={70}
        />
        <ScrollPicker
          items={yearItems}
          selectedValue={birthDate?.year ?? null}
          onValueChange={(v) => handleChange('year', v)}
          width={100}
        />
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtext: {
    marginTop: 8,
    marginBottom: 32,
  },
  pickers: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
});
