import React, { useRef } from 'react';
import { Pressable, Animated, StyleSheet, ActivityIndicator, ViewStyle, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { typography } from '@/constants/typography';
import { springs } from '@/constants/animations';

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'text';
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({ label, onPress, disabled, loading, variant = 'primary', style }: ButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      damping: springs.press.damping,
      stiffness: springs.press.stiffness,
      mass: springs.press.mass,
      useNativeDriver: false,
    }).start();
    Animated.timing(bgAnim, {
      toValue: 1,
      duration: 100,
      useNativeDriver: false,
    }).start();
    if (!disabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      damping: springs.press.damping,
      stiffness: springs.press.stiffness,
      mass: springs.press.mass,
      useNativeDriver: false,
    }).start();
    Animated.timing(bgAnim, {
      toValue: 0,
      duration: 100,
      useNativeDriver: false,
    }).start();
  };

  const backgroundColor = disabled
    ? colors.sand
    : bgAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.terracotta, colors.terracottaDark],
      });

  if (variant === 'text') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={{ top: 10, bottom: 10, left: 16, right: 16 }}
      >
        <Text style={[typography.subtext, { color: colors.warmGray }]}>
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <AnimatedPressable
      style={[
        styles.button,
        {
          transform: [{ scale: scaleAnim }],
          backgroundColor,
        },
        style,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={disabled || loading ? undefined : onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={[typography.button, { color: disabled ? colors.warmGray : colors.white }]}>
          {label}
        </Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.terracotta,
  },
});
