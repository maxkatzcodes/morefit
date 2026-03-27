import * as ImageManipulator from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import { supabase } from './supabase';

const BUCKET = 'photos';
const MAX_WIDTH = 1024;

/**
 * Resize and upload a photo to Supabase Storage.
 * Returns the storage path (not a public URL).
 */
export async function uploadPhoto(localUri: string): Promise<string> {
  // Resize to limit upload size
  const manipulated = await ImageManipulator.manipulateAsync(
    localUri,
    [{ resize: { width: MAX_WIDTH } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
  );

  // Read file as ArrayBuffer using expo-file-system's new File API
  const file = new File(manipulated.uri);
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  // Generate unique path
  const filename = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
  const storagePath = `uploads/${filename}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, bytes, {
      contentType: 'image/jpeg',
      upsert: false,
    });

  if (error) throw new Error(`Photo upload failed: ${error.message}`);

  return storagePath;
}

/**
 * Get a signed URL for a stored photo (valid for 1 hour).
 */
export async function getPhotoUrl(storagePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, 3600);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to get photo URL: ${error?.message}`);
  }

  return data.signedUrl;
}
