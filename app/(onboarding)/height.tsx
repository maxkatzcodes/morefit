import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { ScrollPicker } from '@/components/ui/ScrollPicker';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { useOnboarding } from '@/store/onboarding';
import { colors } from '@/constants/colors';

type Unit = 'imperial' | 'metric';

export default function HeightScreen() {
  const router = useRouter();
  const height = useOnboarding((s) => s.height);
  const set = useOnboarding((s) => s.set);
  const [unit, setUnit] = useState<Unit>(height?.unit ?? 'imperial');

  // Imperial: show feet and inches as separate pickers
  const feetItems = useMemo(
    () => Array.from({ length: 4 }, (_, i) => ({ label: `${i + 4}'`, value: i + 4 })),
    [],
  );

  const inchItems = useMemo(
    () => Array.from({ length: 12 }, (_, i) => ({ label: `${i}"`, value: i })),
    [],
  );

  // Metric: cm from 120 to 220
  const cmItems = useMemo(
    () => Array.from({ length: 101 }, (_, i) => ({ label: `${120 + i}`, value: 120 + i })),
    [],
  );

  // Convert stored value to feet/inches for display
  const totalInches = height?.unit === 'imperial' ? height.value : null;
  const currentFeet = totalInches != null ? Math.floor(totalInches / 12) : null;
  const currentInches = totalInches != null ? totalInches % 12 : null;

  const handleImperial = (field: 'feet' | 'inches', value: number | string) => {
    const ft = field === 'feet' ? (value as number) : (currentFeet ?? 5);
    const inches = field === 'inches' ? (value as number) : (currentInches ?? 8);
    set('height', { value: ft * 12 + inches, unit: 'imperial' });
  };

  const handleMetric = (value: number | string) => {
    set('height', { value: value as number, unit: 'metric' });
  };

  const toggleUnit = (newUnit: Unit) => {
    setUnit(newUnit);
    if (height) {
      if (newUnit === 'metric' && height.unit === 'imperial') {
        set('height', { value: Math.round(height.value * 2.54), unit: 'metric' });
      } else if (newUnit === 'imperial' && height.unit === 'metric') {
        set('height', { value: Math.round(height.value / 2.54), unit: 'imperial' });
      }
    }
  };

  return (
    <ScreenLayout
      scrollable={false}
      footer={
        <Button
          label="Continue"
          onPress={() => router.push('/(onboarding)/weight')}
          disabled={height === null}
        />
      }
    >
      <Text variant="title">How tall are you?</Text>
      <Text variant="subtext" style={styles.subtext}>
        Used for accurate body modeling.
      </Text>

      {/* Unit toggle */}
      <View style={styles.toggle}>
        <Pressable
          style={[styles.toggleBtn, unit === 'imperial' && styles.toggleActive]}
          onPress={() => toggleUnit('imperial')}
        >
          <Text
            variant="bodySemiBold"
            color={unit === 'imperial' ? colors.white : colors.warmGray}
            style={styles.toggleText}
          >
            ft / in
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggleBtn, unit === 'metric' && styles.toggleActive]}
          onPress={() => toggleUnit('metric')}
        >
          <Text
            variant="bodySemiBold"
            color={unit === 'metric' ? colors.white : colors.warmGray}
            style={styles.toggleText}
          >
            cm
          </Text>
        </Pressable>
      </View>

      <View style={styles.pickers}>
        {unit === 'imperial' ? (
          <>
            <ScrollPicker
              items={feetItems}
              selectedValue={currentFeet}
              onValueChange={(v) => handleImperial('feet', v)}
              width={100}
            />
            <ScrollPicker
              items={inchItems}
              selectedValue={currentInches}
              onValueChange={(v) => handleImperial('inches', v)}
              width={100}
            />
          </>
        ) : (
          <ScrollPicker
            items={cmItems}
            selectedValue={height?.unit === 'metric' ? height.value : null}
            onValueChange={handleMetric}
            width={120}
          />
        )}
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
  pickers: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
});
