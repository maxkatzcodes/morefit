import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { useOnboarding } from '@/store/onboarding';
import { colors } from '@/constants/colors';
import { BeforeAfterSlider } from '@/components/reveal/BeforeAfterSlider';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const SLIDER_WIDTH = SCREEN_W - 48;
const SLIDER_HEIGHT = SCREEN_H * 0.52;

const GOAL_STATS: Record<string, { label: string; value: string }[]> = {
  lose_fat: [
    { label: 'Body Fat', value: '-12%' },
    { label: 'Weight', value: '-18 lbs' },
  ],
  build_muscle: [
    { label: 'Muscle', value: '+14 lbs' },
    { label: 'Strength', value: '+40%' },
  ],
  get_toned: [
    { label: 'Body Fat', value: '-8%' },
    { label: 'Muscle', value: '+6 lbs' },
  ],
  transformation: [
    { label: 'Body Fat', value: '-10%' },
    { label: 'Muscle', value: '+12 lbs' },
  ],
};

const TIMELINE_LABELS: Record<string, string> = {
  '4w': '4 weeks',
  '8w': '8 weeks',
  '12w': '12 weeks',
  '6m': '6 months',
};

export default function RevealScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const photoUri = useOnboarding((s) => s.photoUri);
  const resultImageUrl = useOnboarding((s) => s.resultImageUrl);
  const goal = useOnboarding((s) => s.goal);
  const timeline = useOnboarding((s) => s.timeline);

  const beforeImage = photoUri ?? '';
  const afterImage = resultImageUrl ?? photoUri ?? '';

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]}>
      {/* Before/After Slider */}
      <View style={styles.sliderContainer}>
        {beforeImage ? (
          <BeforeAfterSlider
            beforeUri={beforeImage}
            afterUri={afterImage}
            width={SLIDER_WIDTH}
            height={SLIDER_HEIGHT}
          />
        ) : (
          <View style={[styles.placeholder, { width: SLIDER_WIDTH, height: SLIDER_HEIGHT }]}>
            <Text variant="body" color={colors.warmGray}>Preview</Text>
          </View>
        )}
      </View>

      {/* Stats chips */}
      <View style={styles.stats}>
        {[
          ...(GOAL_STATS[goal ?? 'transformation'] ?? GOAL_STATS.transformation),
          { label: 'Timeline', value: TIMELINE_LABELS[timeline ?? '12w'] ?? '12 weeks' },
        ].map((stat) => (
          <View key={stat.label} style={styles.statChip}>
            <Text variant="caption" color={colors.warmGray}>{stat.label}</Text>
            <Text variant="bodySemiBold" color={colors.deepCharcoal}>{stat.value}</Text>
          </View>
        ))}
      </View>

      {/* Lock message */}
      <View style={styles.lockMessage}>
        <Text variant="subtext" center color={colors.warmGray}>
          Full HD result + workout plan locked
        </Text>
      </View>

      {/* CTA */}
      <View style={styles.footer}>
        <Button
          label="Unlock Full Results"
          onPress={() => router.push('/paywall')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  sliderContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  placeholder: {
    backgroundColor: colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 20,
    paddingHorizontal: 24,
  },
  statChip: {
    flex: 1,
    backgroundColor: colors.warmWhite,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.sand,
    gap: 4,
  },
  lockMessage: {
    marginTop: 20,
    paddingHorizontal: 24,
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
});
