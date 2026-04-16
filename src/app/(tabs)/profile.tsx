import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { SettingsGroup } from '@/components/cargo/settings-group';
import { SettingsRow } from '@/components/cargo/settings-row';
import { ToggleRow } from '@/components/cargo/toggle-row';
import { ApiError } from '@/features/auth/api/client';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { pickProfilePhoto } from '@/features/profile/lib/pick-profile-photo';
import type { UserProfile } from '@/features/user/api/types';
import { fetchUserProfile, patchProfileImageFile } from '@/features/user/api/user-profile-api';
import { useAppSelector } from '@/store/hooks';

function getErrorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error) return e.message;
  if (typeof e === 'string') return e;
  return 'Something went wrong. Try again.';
}

export default function ProfileTab() {
  const tabBarHeight = useBottomTabBarHeight();
  const { user, signOut } = useAuth();
  const accessToken = useAppSelector((s) => s.auth.accessToken);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [summaryName, setSummaryName] = useState('');
  const [summaryAvatar, setSummaryAvatar] = useState('');

  const loadProfileSummary = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      setProfile(null);
      setSummaryName('');
      setSummaryAvatar('');
      return;
    }
    setLoading(true);
    try {
      const p = await fetchUserProfile(accessToken);
      setProfile(p);
      setSummaryName(p.full_name ?? '');
      setSummaryAvatar(p.profile_image ?? '');
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useFocusEffect(
    useCallback(() => {
      loadProfileSummary();
    }, [loadProfileSummary])
  );

  const [notify, setNotify] = useState(true);
  const [promo, setPromo] = useState(false);

  const onLogout = async () => {
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch {
      Alert.alert('Sign out', 'Could not reach the server. You were signed out locally.');
      router.replace('/(auth)/login');
    }
  };

  const displayEmail = profile?.email ?? user?.email ?? '';
  const avatarUri = profile?.profile_image||summaryAvatar.trim() ? summaryAvatar.trim() : null;
  console.log(avatarUri);
  const displayName =
    summaryName.trim() ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() ||
    (accessToken ? 'Your name' : 'Guest');

  const onAvatarPress = async () => {
    if (!accessToken) {
      router.push('/(auth)/login');
      return;
    }
    const picked = await pickProfilePhoto();
    if (!picked.ok) {
      if (picked.reason === 'permission') {
        Alert.alert('Photos', 'Allow photo access in Settings to update your picture.');
      }
      return;
    }
    try {
      const updated = await patchProfileImageFile(accessToken, {
        uri: picked.uri,
        mimeType: picked.mimeType,
        fileName: picked.fileName,
      });
      setProfile(updated);
      setSummaryAvatar(updated.profile_image ?? '');
    } catch (e) {
      Alert.alert('Profile photo', getErrorMessage(e));
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-cargo-slateBg"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 28 }}
      keyboardShouldPersistTaps="handled">
      <View className="bg-white px-5 pb-5 pt-12">
        <Text className="mb-5 text-center text-xl font-bold text-cargo-ink">Profile</Text>

        {loading ? (
          <View className="items-center py-8">
            <ActivityIndicator color="#dc2626" />
            <Text className="mt-3 text-sm text-cargo-muted">Loading…</Text>
          </View>
        ) : (
          <>
            <View className="flex-row items-center">
              <Pressable
                onPress={onAvatarPress}
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
                className="h-[72px] w-[72px] overflow-hidden rounded-full border-2 border-cargo-border bg-cargo-surface active:opacity-90">
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} className="h-full w-full" contentFit="cover" />
                ) : (
                  <View className="h-full w-full items-center justify-center bg-slate-200">
                    <Ionicons name="person" size={36} color="#94a3b8" />
                  </View>
                )}
              </Pressable>
              <View className="ml-4 min-w-0 flex-1 justify-center">
                <Text className="text-lg font-bold text-cargo-ink" numberOfLines={2}>
                  {displayName}
                </Text>
                {displayEmail ? (
                  <Text className="mt-1 text-sm text-cargo-muted" numberOfLines={2}>
                    {displayEmail}
                  </Text>
                ) : null}
                {profile?.role ? (
                  <View className="mt-2 self-start rounded-full bg-cargo-red/10 px-2.5 py-0.5">
                    <Text className="text-xs font-semibold capitalize text-cargo-red">{profile.role}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </>
        )}
      </View>

      {!accessToken && !loading ? (
        <View className="mx-4 mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <Text className="text-center text-sm text-amber-900">
            Sign in to sync your profile from the server.
          </Text>
        </View>
      ) : null}

      <View className="mt-4 px-4">
        <SettingsGroup title="Account">
          <SettingsRow
            icon="person-outline"
            title="Your profile"
            subtitle="Name, address, photo, and home on the map"
            onPress={() => router.push('/(tabs)/account-details')}
          />
          <SettingsRow
            icon="lock-closed-outline"
            title="Password"
            subtitle="Change your password"
            onPress={() => router.push('/(auth)/change-password')}
          />
          <SettingsRow
            icon="card-outline"
            title="Payment methods"
            subtitle="Add your credit & debit cards"
          />
          <SettingsRow
            icon="people-outline"
            title="Invite your friends"
            subtitle="Get rewards for each invitation"
            isLast
          />
        </SettingsGroup>

        <SettingsGroup title="Notifications">
          <ToggleRow
            title="Notifications"
            subtitle="You will receive daily updates"
            value={notify}
            onValueChange={setNotify}
          />
          <ToggleRow
            title="Promotional notifications"
            subtitle="Get notified when promotions go live"
            value={promo}
            onValueChange={setPromo}
            isLast
          />
        </SettingsGroup>

        <SettingsGroup title="More">
          <SettingsRow icon="star-outline" title="Rate us" subtitle="Love CargoApp? Leave a review" />
          <SettingsRow icon="document-text-outline" title="FAQ" subtitle="Help center" isLast />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow icon="log-out-outline" title="Log out" isLast onPress={onLogout} />
        </SettingsGroup>
      </View>
    </ScrollView>
  );
}
