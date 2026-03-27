import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
import { timings } from '@/constants/animations';

interface ProgressBarProps {
  current: number; // 1-based step
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: current / total,
      duration: timings.progressFill.duration,
      easing: timings.progressFill.easing,
      useNativeDriver: false,
    }).start();
  }, [current, total]);

  const fillStyle = {
    width: progress.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    }),
  };

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 3,
    width: '100%',
    backgroundColor: colors.sand,
  },
  fill: {
    height: 3,
    backgroundColor: colors.terracotta,
    borderRadius: 2,
  },
});
