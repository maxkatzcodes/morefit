import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { ScrollPicker } from '@/components/ui/ScrollPicker';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { useOnboarding } from '@/store/onboarding';
import { colors } from '@/constants/colors';

type Unit = 'lbs' | 'kg';

export default function WeightScreen() {
  const router = useRouter();
  const weight = useOnboarding((s) => s.weight);
  const set = useOnboarding((s) => s.set);
  const [unit, setUnit] = useState<Unit>(weight?.unit ?? 'lbs');

  const lbsItems = useMemo(
    () => Array.from({ length: 301 }, (_, i) => {
      const v = 80 + i;
      return { label: String(v), value: v };
    }),
    [],
  );

  const kgItems = useMemo(
    () => Array.from({ length: 161 }, (_, i) => {
      const v = 35 + i;
      return { label: String(v), value: v };
    }),
    [],
  );

  const toggleUnit = (newUnit: Unit) => {
    setUnit(newUnit);
    if (weight) {
      if (newUnit === 'kg' && weight.unit === 'lbs') {
        set('weight', { value: Math.round(weight.value * 0.453592), unit: 'kg' });
      } else if (newUnit === 'lbs' && weight.unit === 'kg') {
        set('weight', { value: Math.round(weight.value / 0.453592), unit: 'lbs' });
      }
    }
  };

  const handleChange = (value: number | string) => {
    set('weight', { value: value as number, unit });
  };

  return (
    <ScreenLayout
      scrollable={false}
      footer={
        <Button
          label="Continue"
          onPress={() => router.push('/(onboarding)/affirmation-realistic')}
          disabled={weight === null}
        />
      }
    >
      <Text variant="title">Current weight</Text>
      <Text variant="subtext" style={styles.subtext}>
        We'll use this to model your transformation.
      </Text>

      {/* Unit toggle */}
      <View style={styles.toggle}>
        <Pressable
          style={[styles.toggleBtn, unit === 'lbs' && styles.toggleActive]}
          onPress={() => toggleUnit('lbs')}
        >
          <Text
            variant="bodySemiBold"
            color={unit === 'lbs' ? colors.white : colors.warmGray}
            style={styles.toggleText}
          >
            lbs
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggleBtn, unit === 'kg' && styles.toggleActive]}
          onPress={() => toggleUnit('kg')}
        >
          <Text
            variant="bodySemiBold"
            color={unit === 'kg' ? colors.white : colors.warmGray}
            style={styles.toggleText}
          >
            kg
          </Text>
        </Pressable>
      </View>

      <View style={styles.picker}>
        <ScrollPicker
          items={unit === 'lbs' ? lbsItems : kgItems}
          selectedValue={weight?.value ?? null}
          onValueChange={handleChange}
          width={140}
        />
        <Text variant="title" color={colors.warmGray} style={styles.unitLabel}>
          {unit}
        </Text>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtext: {
    marginTop: 8,
    marginBottom: 24,
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.sand,
    borderRadius: 12,
    padding: 3,
    alignSelf: 'center',
    marginBottom: 28,
  },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  toggleActive: {
    backgroundColor: colors.terracotta,
  },
  toggleText: {
    fontSize: 15,
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  unitLabel: {
    marginTop: 2,
  },
});
