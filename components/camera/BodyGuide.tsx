import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GUIDE_WIDTH = SCREEN_WIDTH * 0.55;

const BORDER = 'rgba(255,255,255,0.45)';
const FILL = 'rgba(255,255,255,0.04)';
const BORDER_W = 1.5;

export function BodyGuide() {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* Head */}
      <View style={styles.head} />

      {/* Neck */}
      <View style={styles.neck} />

      {/* Shoulders + Torso */}
      <View style={styles.shoulders}>
        {/* Left arm */}
        <View style={styles.armLeft} />

        {/* Torso body */}
        <View style={styles.torso} />

        {/* Right arm */}
        <View style={styles.armRight} />
      </View>

      {/* Waist */}
      <View style={styles.waist} />

      {/* Hips */}
      <View style={styles.hips} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: -40,
  },
  head: {
    width: 52,
    height: 58,
    borderRadius: 26,
    borderWidth: BORDER_W,
    borderColor: BORDER,
    backgroundColor: FILL,
  },
  neck: {
    width: 18,
    height: 14,
    borderLeftWidth: BORDER_W,
    borderRightWidth: BORDER_W,
    borderColor: BORDER,
    backgroundColor: FILL,
    marginTop: -1,
  },
  shoulders: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: -1,
  },
  armLeft: {
    width: 28,
    height: 140,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 8,
    borderWidth: BORDER_W,
    borderRightWidth: 0,
    borderColor: BORDER,
    backgroundColor: FILL,
    marginTop: 6,
  },
  torso: {
    width: GUIDE_WIDTH * 0.55,
    height: 160,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: BORDER_W,
    borderBottomWidth: 0,
    borderColor: BORDER,
    backgroundColor: FILL,
  },
  armRight: {
    width: 28,
    height: 140,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 8,
    borderWidth: BORDER_W,
    borderLeftWidth: 0,
    borderColor: BORDER,
    backgroundColor: FILL,
    marginTop: 6,
  },
  waist: {
    width: GUIDE_WIDTH * 0.48,
    height: 40,
    borderLeftWidth: BORDER_W,
    borderRightWidth: BORDER_W,
    borderColor: BORDER,
    backgroundColor: FILL,
    marginTop: -1,
  },
  hips: {
    width: GUIDE_WIDTH * 0.52,
    height: 60,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderWidth: BORDER_W,
    borderTopWidth: 0,
    borderColor: BORDER,
    backgroundColor: FILL,
    marginTop: -1,
  },
});
