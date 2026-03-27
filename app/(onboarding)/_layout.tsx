import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors } from '@/constants/colors';

// Map each route name to its 1-based step number (out of 14 steps with progress)
export const STEP_MAP: Record<string, number> = {
  index:                    0,  // splash — no progress bar
  age:                      1,
  gender:                   2,
  frequency:                3,
  'proof-1':                4,
  goal:                     5,
  height:                   6,
  weight:                   7,
  'affirmation-realistic':  8,
  timeline:                 9,
  obstacles:               10,
  'affirmation-potential': 11,
  expectations:            12,
  'capture-intro':         13,
  capture:                 14,
};

export const TOTAL_STEPS = 14;

function OnboardingHeader({ step }: { step: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (step === 0) return null;

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
          style={styles.backButton}
        >
          <View style={styles.backChevron}>
            <View style={[styles.chevronLine, styles.chevronTop]} />
            <View style={[styles.chevronLine, styles.chevronBottom]} />
          </View>
        </Pressable>
        <View style={styles.progressWrapper}>
          <ProgressBar current={step} total={TOTAL_STEPS} />
        </View>
        <View style={styles.backButton} />
      </View>
    </View>
  );
}

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={({ route }) => {
        const step = STEP_MAP[route.name] ?? 0;
        return {
          headerShown: true,
          header: () => <OnboardingHeader step={step} />,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.cream },
        };
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.cream,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 44,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressWrapper: {
    flex: 1,
    marginHorizontal: 8,
  },
  backChevron: {
    width: 12,
    height: 20,
    justifyContent: 'center',
  },
  chevronLine: {
    position: 'absolute',
    width: 12,
    height: 1.5,
    backgroundColor: colors.warmGray,
    borderRadius: 1,
  },
  chevronTop: {
    transform: [{ rotate: '-40deg' }, { translateY: -3.5 }],
  },
  chevronBottom: {
    transform: [{ rotate: '40deg' }, { translateY: 3.5 }],
  },
});
