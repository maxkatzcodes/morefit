import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Pressable, StyleSheet, Dimensions, Animated } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '@/constants/colors';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { BodyGuide } from './BodyGuide';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CameraCaptureProps {
  onCapture: (uri: string) => void;
}

export function CameraCapture({ onCapture }: CameraCaptureProps) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownScale = useRef(new Animated.Value(1)).current;

  // Countdown effect
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      doCapture();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Pulse animation
    countdownScale.setValue(1.3);
    Animated.timing(countdownScale, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const doCapture = useCallback(async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (photo) setPhotoUri(photo.uri);
    } finally {
      setCapturing(false);
    }
  }, [capturing]);

  const handleCapture = () => {
    if (capturing || countdown !== null) return;
    if (facing === 'front') {
      // Start countdown for selfie
      setCountdown(3);
    } else {
      // Immediate capture when friend is taking photo
      doCapture();
    }
  };

  const handleFlip = () => {
    setFacing((f) => (f === 'front' ? 'back' : 'front'));
    Haptics.selectionAsync();
  };

  const handleGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [3, 4],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleRetake = () => {
    setPhotoUri(null);
    setCountdown(null);
  };

  const handleUse = () => {
    if (photoUri) onCapture(photoUri);
  };

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text variant="title" center>
          Camera Access
        </Text>
        <Text variant="body" center style={{ marginTop: 12, marginBottom: 32 }}>
          We need your camera to capture your photo for the transformation.
        </Text>
        <Button label="Allow Camera" onPress={requestPermission} />
      </View>
    );
  }

  // Photo preview + confirm
  if (photoUri) {
    return (
      <View style={styles.root}>
        <Image source={{ uri: photoUri }} style={styles.preview} contentFit="cover" />
        <View style={styles.confirmBar}>
          <Button label="Retake" variant="text" onPress={handleRetake} />
          <Button label="Use Photo" onPress={handleUse} style={{ flex: 1, marginLeft: 16 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
        {/* Body guide overlay */}
        <View style={styles.guideOverlay}>
          <BodyGuide />
        </View>

        {/* Countdown overlay */}
        {countdown !== null && countdown > 0 && (
          <View style={styles.countdownOverlay}>
            <Animated.View
              style={[
                styles.countdownCircle,
                { transform: [{ scale: countdownScale }] },
              ]}
            >
              <Text style={styles.countdownText}>{countdown}</Text>
            </Animated.View>
          </View>
        )}
      </CameraView>

      {/* Bottom bar: Gallery — Capture — Flip */}
      <View style={styles.captureBar}>
        {/* Gallery button */}
        <Pressable onPress={handleGallery} style={styles.sideButton}>
          <View style={styles.galleryIcon}>
            <View style={styles.galleryGrid}>
              <View style={styles.galleryCell} />
              <View style={styles.galleryCell} />
              <View style={styles.galleryCell} />
              <View style={styles.galleryCell} />
            </View>
          </View>
        </Pressable>

        {/* Capture button */}
        <Pressable
          onPress={handleCapture}
          disabled={capturing || countdown !== null}
          style={({ pressed }) => [
            styles.captureButton,
            pressed && styles.captureButtonPressed,
          ]}
        >
          <View style={styles.captureButtonInner} />
        </Pressable>

        {/* Flip button */}
        <Pressable onPress={handleFlip} style={styles.sideButton}>
          <Text style={styles.flipIcon}>⟳</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  guideOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBar: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  sideButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flipIcon: {
    fontSize: 26,
    color: '#fff',
  },
  galleryIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryGrid: {
    width: 20,
    height: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  galleryCell: {
    width: 9,
    height: 9,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonPressed: {
    transform: [{ scale: 0.92 }],
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.white,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  countdownCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  countdownText: {
    fontSize: 64,
    fontWeight: '700',
    color: '#fff',
  },
  preview: {
    flex: 1,
  },
  confirmBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 50,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    backgroundColor: colors.cream,
  },
});
