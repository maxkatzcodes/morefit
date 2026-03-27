import React from 'react';
import { useRouter } from 'expo-router';
import { CameraCapture } from '@/components/camera/CameraCapture';
import { useOnboarding } from '@/store/onboarding';
import { uploadPhoto } from '@/services/photo';
import { submitGeneration, submitGenerationStub } from '@/services/generation';

const USE_STUB = !process.env.EXPO_PUBLIC_SUPABASE_URL;

export default function CaptureScreen() {
  const router = useRouter();
  const set = useOnboarding((s) => s.set);
  const gender = useOnboarding((s) => s.gender);
  const goal = useOnboarding((s) => s.goal);
  const timeline = useOnboarding((s) => s.timeline);

  const handleCapture = async (uri: string) => {
    set('photoUri', uri);

    if (USE_STUB) {
      // MVP mode: skip upload, go straight to processing with stub
      router.replace('/processing');
      return;
    }

    try {
      // Upload photo to Supabase Storage
      const photoPath = await uploadPhoto(uri);
      set('photoUploadPath', photoPath);

      // Submit generation job
      const jobId = await submitGeneration({
        photoPath,
        gender: gender ?? 'unspecified',
        goal: goal ?? 'transformation',
        timeline: timeline ?? '12w',
      });
      set('jobId', jobId);

      router.replace('/processing');
    } catch (err) {
      console.error('[Capture] Generation flow failed:', err);
      // Fallback to processing without jobId (will show original photo)
      router.replace('/processing');
    }
  };

  return <CameraCapture onCapture={handleCapture} />;
}
