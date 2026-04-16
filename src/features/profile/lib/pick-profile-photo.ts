import * as ImagePicker from 'expo-image-picker';

export type PickedProfilePhoto =
  | { ok: true; uri: string; mimeType: string; fileName?: string }
  | { ok: false; reason: 'cancelled' | 'permission' | 'no_uri' };

/**
 * Opens the photo library (square crop). Returns a local file URI for multipart
 * `profile_image` upload (Django ImageField expects a file, not JSON/base64).
 */
export async function pickProfilePhoto(): Promise<PickedProfilePhoto> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    return { ok: false, reason: 'permission' };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled) {
    return { ok: false, reason: 'cancelled' };
  }

  const asset = result.assets[0];
  const uri = asset?.uri;
  if (!uri) {
    return { ok: false, reason: 'no_uri' };
  }

  const mimeType = asset.mimeType ?? 'image/jpeg';
  return {
    ok: true,
    uri,
    mimeType,
    fileName: asset.fileName ?? undefined,
  };
}
