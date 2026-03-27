import React, { useRef } from 'react';
import { Pressable, Animated, StyleSheet, View, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { typography } from '@/constants/typography';
import { springs } from '@/constants/animations';

interface OptionCardProps {
  label: string;
  sublabel?: string;
  selected?: boolean;
  onPress: () => void;
  multiSelect?: boolean;
  badge?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function OptionCard({
  label,
  sublabel,
  selected = false,
  onPress,
  multiSelect = false,
  badge,
}: OptionCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      damping: springs.press.damping,
      stiffness: springs.press.stiffness,
      mass: springs.press.mass,
      useNativeDriver: true,
    }).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      damping: springs.press.damping,
      stiffness: springs.press.stiffness,
      mass: springs.press.mass,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressable
      style={[
        styles.card,
        {
          transform: [{ scale: scaleAnim }],
          borderColor: selected ? colors.terracotta : colors.border,
          backgroundColor: selected ? `${colors.blush}40` : colors.surface,
          borderWidth: selected ? 2 : 1.5,
        },
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
    >
      <View style={styles.content}>
        <View style={styles.textGroup}>
          <Text
            style={[
              typography.body,
              selected ? typography.bodySemiBold : typography.body,
              { color: colors.deepCharcoal },
            ]}
          >
            {label}
          </Text>
          {sublabel && (
            <Text style={[typography.caption, { marginTop: 2 }]}>
              {sublabel}
            </Text>
          )}
        </View>

        {multiSelect && (
          <View
            style={[
              styles.checkbox,
              selected && styles.checkboxSelected,
            ]}
          >
            {selected && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </View>
        )}
      </View>

      {badge && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    paddingVertical: 16,
    minHeight: 60,
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textGroup: {
    flex: 1,
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  checkboxSelected: {
    backgroundColor: colors.terracotta,
    borderColor: colors.terracotta,
  },
  checkmark: {
    color: colors.white,
    fontSize: 12,
    lineHeight: 14,
  },
  badge: {
    position: 'absolute',
    top: -1,
    right: 12,
    backgroundColor: colors.terracotta,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
    fontSize: 11,
    textTransform: 'uppercase',
  },
});
