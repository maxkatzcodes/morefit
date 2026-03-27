import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/colors';
import { useOnboarding } from '@/store/onboarding';
import { pollGeneration } from '@/services/generation';

const MESSAGES = [
  'Analyzing your photo...',
  'Mapping your body composition...',
  'Generating your transformation...',
  'Refining the details...',
  'Almost there...',
];

const MIN_DISPLAY_MS = 6000; // minimum time to show processing screen

export default function ProcessingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [messageIndex, setMessageIndex] = useState(0);
  const jobId = useOnboarding((s) => s.jobId);
  const photoUri = useOnboarding((s) => s.photoUri);
  const set = useOnboarding((s) => s.set);
  const navigated = useRef(false);

  // Progress bar animation
  const progress = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(1)).current;

  const navigateToReveal = () => {
    if (navigated.current) return;
    navigated.current = true;
    router.replace('/reveal');
  };

  useEffect(() => {
    // Animate progress to ~90% during processing, finish on complete
    Animated.timing(progress, {
      toValue: 0.9,
      duration: MIN_DISPLAY_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();

    // Pulsing ring
    Animated.loop(
      Animated.sequence([
        Animated.timing(ringScale, {
          toValue: 1.15,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Cycle through messages
    const interval = setInterval(() => {
      setMessageIndex((prev) =>
        prev < MESSAGES.length - 1 ? prev + 1 : prev,
      );
    }, MIN_DISPLAY_MS / MESSAGES.length);

    // Start the generation polling or stub timer
    const startTime = Date.now();

    const finishProcessing = (resultUrl?: string) => {
      if (resultUrl) set('resultImageUrl', resultUrl);
      // Ensure minimum display time for good UX
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
      Animated.timing(progress, {
        toValue: 1,
        duration: remaining,
        useNativeDriver: false,
      }).start();
      setTimeout(navigateToReveal, remaining + 400);
    };

    if (jobId) {
      // Real mode: poll Supabase for job completion
      pollGeneration(jobId, { intervalMs: 3000, timeoutMs: 180_000 })
        .then((resultUrl) => finishProcessing(resultUrl))
        .catch(() => finishProcessing()); // navigate anyway on error
    } else {
      // Stub mode: just show the animation and navigate
      finishProcessing(photoUri ?? undefined);
    }

    return () => clearInterval(interval);
  }, []);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Animated ring */}
      <View style={styles.ringContainer}>
        <Animated.View style={[styles.ringOuter, { transform: [{ scale: ringScale }] }]}>
          <View style={styles.ringMiddle}>
            <View style={styles.ringInner} />
          </View>
        </Animated.View>
      </View>

      {/* Message */}
      <View style={styles.messageContainer}>
        <Text variant="bodySemiBold" center>
          {MESSAGES[messageIndex]}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <Text variant="caption" style={styles.percentText}>
          Creating your transformation
        </Text>
      </View>
    </View>
  );
}

const RING_SIZE = 160;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  ringContainer: {
    marginBottom: 48,
  },
  ringOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 3,
    borderColor: colors.terracotta,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringMiddle: {
    width: RING_SIZE * 0.75,
    height: RING_SIZE * 0.75,
    borderRadius: (RING_SIZE * 0.75) / 2,
    borderWidth: 2,
    borderColor: `${colors.terracotta}40`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringInner: {
    width: RING_SIZE * 0.45,
    height: RING_SIZE * 0.45,
    borderRadius: (RING_SIZE * 0.45) / 2,
    backgroundColor: `${colors.blush}60`,
  },
  messageContainer: {
    minHeight: 30,
    marginBottom: 48,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: colors.sand,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    backgroundColor: colors.terracotta,
    borderRadius: 2,
  },
  percentText: {
    color: colors.warmGray,
  },
});
