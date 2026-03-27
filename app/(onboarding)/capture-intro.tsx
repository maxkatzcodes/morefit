import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/colors';

const { width: SCREEN_W } = Dimensions.get('window');

const TIPS = [
  { icon: '☀', text: 'Good, even lighting' },
  { icon: '📐', text: 'Face the camera straight on' },
  { icon: '👤', text: 'Waist up or full body' },
  { icon: '🎯', text: 'Stand against a plain background' },
  { icon: '📁', text: 'Or upload an existing photo' },
];

export default function CaptureIntroScreen() {
  const router = useRouter();

  return (
    <ScreenLayout
      footer={
        <Button
          label="Open Camera"
          onPress={() => router.push('/(onboarding)/capture')}
        />
      }
    >
      <View>
        <Text variant="title">Time for your photo</Text>
        <Text variant="subtext" style={styles.subtext}>
          This is what we'll use to generate your transformation.
        </Text>
      </View>

      {/* Silhouette guide */}
      <View style={styles.guideContainer}>
        <View style={styles.silhouette}>
          <View style={styles.silhouetteHead} />
          <View style={styles.silhouetteBody} />
        </View>
      </View>

      {/* Tips */}
      <View style={styles.tips}>
        {TIPS.map((tip, i) => (
          <View
            key={tip.text}
            style={styles.tip}
          >
            <Text style={styles.tipIcon}>{tip.icon}</Text>
            <Text variant="body">{tip.text}</Text>
          </View>
        ))}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtext: {
    marginTop: 8,
    marginBottom: 28,
  },
  guideContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  silhouette: {
    width: SCREEN_W * 0.35,
    height: SCREEN_W * 0.55,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 8,
  },
  silhouetteHead: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.sand,
    borderStyle: 'dashed',
    marginBottom: 6,
  },
  silhouetteBody: {
    width: 60,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.sand,
    borderStyle: 'dashed',
  },
  tips: {
    gap: 14,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipIcon: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },
});
