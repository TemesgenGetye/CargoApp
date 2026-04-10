import { AuthHero } from '@/features/auth/components/auth-hero';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  View,
} from 'react-native';

export function ChangePasswordScreen() {
  const { changePassword, isAuthenticated } = useAuth();
  const [new1, setNew1] = useState('');
  const [new2, setNew2] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-center text-base text-cargo-muted">Sign in to change your password.</Text>
        <Pressable onPress={() => router.replace('/(auth)/login')} className="mt-4 rounded-2xl bg-cargo-red px-6 py-3">
          <Text className="font-bold text-white">Go to sign in</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const onSubmit = async () => {
    if (!new1 || !new2) {
      Alert.alert('Missing passwords', 'Enter and confirm your new password.');
      return;
    }
    if (new1 !== new2) {
      Alert.alert('Mismatch', 'New passwords do not match.');
      return;
    }
    try {
      setBusy(true);
      await changePassword({ new_password1: new1, new_password2: new2 });
      Alert.alert('Updated', 'Your password was changed.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Could not update password';
      Alert.alert('Error', msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-16">
      <Pressable onPress={() => router.back()} className="mb-2 flex-row items-center self-start py-2">
        <Ionicons name="chevron-back" size={22} color="#13294B" />
        <Text className="text-base font-semibold text-[#13294B]">Back</Text>
      </Pressable>
      <AuthHero compact />
      <Text className="text-center text-3xl font-black text-[#13294B]">Change password</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">Enter a strong new password</Text>

      <View className="mt-8 rounded-2xl bg-slate-100 px-4 py-4">
        <TextInput
          value={new1}
          onChangeText={setNew1}
          placeholder="New password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          className="text-base text-cargo-ink"
        />
      </View>
      <View className="mt-3 rounded-2xl bg-slate-100 px-4 py-4">
        <TextInput
          value={new2}
          onChangeText={setNew2}
          placeholder="Confirm new password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          className="text-base text-cargo-ink"
        />
      </View>

      <Pressable
        disabled={busy}
        onPress={onSubmit}
        className={`mt-6 items-center justify-center rounded-2xl py-4 ${busy ? 'bg-slate-300' : 'bg-cargo-red'}`}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-center text-base font-bold text-white">Save password</Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
}
