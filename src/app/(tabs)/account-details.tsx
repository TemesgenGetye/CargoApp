import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { ApiError } from '@/features/auth/api/client';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CargoField } from '@/components/cargo/cargo-field';
import { ProfileHomeMap } from '@/features/profile/components/profile-home-map';
import { pickProfilePhoto } from '@/features/profile/lib/pick-profile-photo';
import {
  fetchUserProfile,
  updateUserProfileDetails,
  updateUserProfileMultipart,
} from '@/features/user/api/user-profile-api';
import type { UserProfile, UserProfilePatchPayload } from '@/features/user/api/types';
import { useAppSelector } from '@/store/hooks';

const DEFAULT_LAT = 9.032;
const DEFAULT_LNG = 38.748;

function parseServerCoord(s: string | undefined, fallback: number): number {
  if (s == null || s === '') return fallback;
  const n = parseFloat(String(s).replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
}

function isRenderableImageRef(s: string): boolean {
  const t = s.trim();
  return (
    t.startsWith('http') ||
    t.startsWith('data:') ||
    t.startsWith('file') ||
    t.startsWith('content:') ||
    t.startsWith('ph://')
  );
}

function getErrorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error) return e.message;
  if (typeof e === 'string') return e;
  return 'Something went wrong. Try again.';
}

export default function AccountDetailsScreen() {
  const insets = useSafeAreaInsets();
  const accessToken = useAppSelector((s) => s.auth.accessToken);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [homeLat, setHomeLat] = useState(DEFAULT_LAT);
  const [homeLng, setHomeLng] = useState(DEFAULT_LNG);

  /** Set when user picks a new local file; cleared after save or when profile loads from server. */
  const [pendingPhoto, setPendingPhoto] = useState<{
    uri: string;
    mimeType: string;
    fileName?: string;
  } | null>(null);

  const loadProfile = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      setProfile(null);
      return;
    }
    setLoading(true);
    try {
      const p = await fetchUserProfile(accessToken);
      setProfile(p);
      setFullName(p.full_name ?? '');
      setProfileImage(p.profile_image ?? '');
      setAddress(p.address ?? '');
      setCity(p.city ?? '');
      setCountry(p.country ?? '');
      setHomeLat(parseServerCoord(p.latitude, DEFAULT_LAT));
      setHomeLng(parseServerCoord(p.longitude, DEFAULT_LNG));
      setPendingPhoto(null);
    } catch (e) {
      Alert.alert('Profile', typeof e === 'string' ? e : 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const onPickPhoto = async () => {
    const picked = await pickProfilePhoto();
    if (!picked.ok) {
      if (picked.reason === 'permission') {
        Alert.alert('Photos', 'Allow photo access in Settings to choose a profile picture.');
      }
      return;
    }
    setProfileImage(picked.uri);
    setPendingPhoto({
      uri: picked.uri,
      mimeType: picked.mimeType,
      fileName: picked.fileName,
    });
  };

  const onClearPhoto = () => {
    setProfileImage('');
    setPendingPhoto(null);
  };

  const savePayload = async (includePhoto: boolean) => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const img = profileImage.trim();
      const fields = {
        full_name: fullName.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
        latitude_input: homeLat,
        longitude_input: homeLng,
      };

      // Django ImageField: new picture must be multipart file upload, not JSON.
      if (includePhoto && pendingPhoto && img === pendingPhoto.uri) {
        const updated = await updateUserProfileMultipart(accessToken, fields, pendingPhoto);
        setProfile(updated);
        setProfileImage(updated.profile_image ?? '');
        setPendingPhoto(null);
        Alert.alert('Saved', 'Your profile was updated.');
        return;
      }

      if (includePhoto && img.startsWith('data:')) {
        Alert.alert('Photo', 'Please choose your profile picture again.');
        return;
      }

      const payload: UserProfilePatchPayload = { ...fields };
      if (includePhoto) {
        if (img.startsWith('http')) {
          // Keep existing server image — only send text + map fields.
        } else if (img === '') {
          payload.profile_image = '';
        }
      }

      const updated = await updateUserProfileDetails(accessToken, payload);
      setProfile(updated);
      setProfileImage(updated.profile_image ?? '');
      setPendingPhoto(null);
      Alert.alert('Saved', 'Your profile was updated.');
    } catch (e) {
      const msg = getErrorMessage(e);
      if (
        e instanceof ApiError &&
        includePhoto &&
        pendingPhoto &&
        (e.status === 400 || e.status === 413 || e.status === 502)
      ) {
        Alert.alert(
          'Could not save photo',
          `${msg}\n\nYou can save your details without the new photo.`,
          [
            { text: 'OK' },
            {
              text: 'Save without photo',
              onPress: () => {
                void savePayload(false);
              },
            },
          ]
        );
      } else {
        Alert.alert('Could not save', msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const onSaveProfile = async () => {
    Keyboard.dismiss();
    if (!accessToken) {
      Alert.alert('Sign in', 'Sign in to save your profile.');
      return;
    }
    if (!fullName.trim()) {
      Alert.alert('Name', 'Please enter your full name.');
      return;
    }

    await savePayload(true);
  };

  const avatarSource =
    profileImage.trim() && isRenderableImageRef(profileImage) ? { uri: profileImage.trim() } : null;

  if (!accessToken) {
    return (
      <View className="flex-1 bg-cargo-slateBg" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-4 pb-2 pt-2">
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            className="py-2 pr-3"
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </Pressable>
          <Text className="text-xl font-medium text-cargo-ink">Your profile</Text>
        </View>
        <View className="mx-4 mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4">
          <Text className="text-center text-sm text-amber-900">Sign in to view and edit your account.</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-cargo-slateBg" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-4 pb-3 pt-2">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="py-2 pr-3"
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={24} color="#0f172a" />
        </Pressable>
        <Text className="text-xl font-medium text-cargo-ink">Your profile</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center py-16">
          <ActivityIndicator color="#dc2626" size="large" />
          <Text className="mt-4 text-sm text-cargo-muted">Loading…</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
          keyboardShouldPersistTaps="handled">
          <View className="items-center px-4 pb-6 pt-2">
            <Pressable
              onPress={onPickPhoto}
              className="overflow-hidden rounded-full border-2 border-cargo-border bg-cargo-surface active:opacity-90">
              {avatarSource ? (
                <Image source={avatarSource} className="h-28 w-28" contentFit="cover" />
              ) : (
                <View className="h-28 w-28 items-center justify-center bg-slate-200">
                  <Ionicons name="person" size={52} color="#94a3b8" />
                </View>
              )}
            </Pressable>
            <Pressable onPress={onPickPhoto} className="mt-3">
              <Text className="text-base font-semibold text-cargo-red">Choose photo</Text>
            </Pressable>
            {profileImage.trim() ? (
              <Pressable onPress={onClearPhoto} className="mt-2">
                <Text className="text-sm text-cargo-muted">Remove photo</Text>
              </Pressable>
            ) : null}
            {profile?.email ? (
              <Text className="mt-4 text-center text-sm text-cargo-muted">{profile.email}</Text>
            ) : null}
          </View>

          <View className="px-4">
            <View className="overflow-hidden rounded-2xl border border-cargo-border bg-white px-4 pb-2 pt-4">
              <CargoField
                label="Full name"
                placeholder="Full name"
                value={fullName}
                onChangeText={setFullName}
              />
              <CargoField label="Address" placeholder="Street, building" value={address} onChangeText={setAddress} />
              <CargoField label="City" placeholder="City" value={city} onChangeText={setCity} />
              <CargoField label="Country" placeholder="Country" value={country} onChangeText={setCountry} />
            </View>
          </View>

          <View className="mx-4 mt-4 rounded-2xl border border-cargo-border bg-white px-4 py-4">
            <Text className="mb-3 text-base font-semibold text-cargo-ink">Home on the map</Text>
            <Text className="mb-3 text-sm leading-5 text-cargo-muted">
              Tap the map, drag the pin, or use current location.
            </Text>
            <ProfileHomeMap
              latitude={homeLat}
              longitude={homeLng}
              onCoordinateChange={(lat, lng) => {
                setHomeLat(lat);
                setHomeLng(lng);
              }}
            />
            <Text className="mt-2 text-center text-xs text-cargo-muted">
              {homeLat.toFixed(5)} · {homeLng.toFixed(5)}
            </Text>
          </View>

          <Pressable
            onPress={onSaveProfile}
            disabled={saving}
            className={`mx-4 mt-5 items-center justify-center rounded-2xl py-4 ${saving ? 'bg-slate-300' : 'bg-cargo-red'}`}>
            <Text className="text-center text-base font-bold text-white">
              {saving ? 'Saving…' : 'Save changes'}
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}
