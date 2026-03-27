import React, { useRef, useEffect } from 'react';
import { View, Animated, PanResponder, StyleSheet, Easing } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components/ui/Text';

interface BeforeAfterSliderProps {
  beforeUri: string;
  afterUri: string;
  width: number;
  height: number;
}

export function BeforeAfterSlider({
  beforeUri,
  afterUri,
  width,
  height,
}: BeforeAfterSliderProps) {
  const sliderY = useRef(new Animated.Value(height)).current;
  const currentY = useRef(height);

  // Track current value for PanResponder
  useEffect(() => {
    const id = sliderY.addListener(({ value }) => {
      currentY.current = value;
    });
    return () => sliderY.removeListener(id);
  }, []);

  // Entry animation: slide from full-before to halfway
  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(sliderY, {
        toValue: height / 2,
        duration: 1200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }, 400);
    return () => clearTimeout(timer);
  }, [height]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dy) > 2,
      onPanResponderGrant: () => {
        sliderY.setOffset(currentY.current);
        sliderY.setValue(0);
      },
      onPanResponderMove: (_, gesture) => {
        sliderY.setValue(gesture.dy);
      },
      onPanResponderRelease: () => {
        sliderY.flattenOffset();
        // Clamp to bounds
        const clamped = Math.max(0, Math.min(currentY.current, height));
        if (clamped !== currentY.current) {
          Animated.spring(sliderY, {
            toValue: clamped,
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  const clampedY = sliderY.interpolate({
    inputRange: [0, height],
    outputRange: [0, height],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, { width, height, borderRadius: 20 }]}>
      {/* BEFORE image — full size behind */}
      <Image
        source={{ uri: beforeUri }}
        style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
        contentFit="cover"
      />

      {/* AFTER image — clipped from top */}
      <Animated.View
        style={[
          styles.afterClip,
          { height: clampedY, width },
        ]}
      >
        <Image
          source={{ uri: afterUri }}
          style={{ width, height, borderRadius: 20 }}
          contentFit="cover"
        />
      </Animated.View>

      {/* Labels */}
      <View style={styles.afterLabel}>
        <View style={styles.labelBg}>
          <Text style={styles.labelText}>AFTER</Text>
        </View>
      </View>
      <View style={styles.beforeLabel}>
        <View style={styles.labelBg}>
          <Text style={styles.labelText}>BEFORE</Text>
        </View>
      </View>

      {/* Divider line + handle */}
      <Animated.View
        style={[
          styles.dividerContainer,
          { transform: [{ translateY: Animated.subtract(clampedY, 22) }] },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.dividerTouchArea}>
          <View style={styles.dividerLine} />
          <View style={styles.handle}>
            <View style={styles.handleGrip} />
            <View style={[styles.handleGrip, { marginTop: 4 }]} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  afterClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  afterLabel: {
    position: 'absolute',
    top: 14,
    left: 14,
  },
  beforeLabel: {
    position: 'absolute',
    bottom: 14,
    left: 14,
  },
  labelBg: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  labelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  dividerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 44,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dividerTouchArea: {
    width: '100%',
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dividerLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
  },
  handle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  handleGrip: {
    width: 18,
    height: 2.5,
    borderRadius: 1.5,
    backgroundColor: '#aaa',
  },
});
