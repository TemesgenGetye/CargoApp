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
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

export function ResetPasswordConfirmScreen() {
  const { confirmPasswordReset } = useAuth();
  const [uid, setUid] = useState('');
  const [token, setToken] = useState('');
  const [new1, setNew1] = useState('');
  const [new2, setNew2] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!uid.trim() || !token.trim() || !new1 || !new2) {
      Alert.alert('Missing fields', 'Fill uid, token, and both password fields from the email.');
      return;
    }
    if (new1 !== new2) {
      Alert.alert('Mismatch', 'Passwords do not match.');
      return;
    }
    try {
      setBusy(true);
      await confirmPasswordReset({
        uid: uid.trim(),
        token: token.trim(),
        new_password1: new1,
        new_password2: new2,
      });
      Alert.alert('Success', 'Your password was reset. You can sign in now.', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Reset failed';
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
      <ScrollView keyboardShouldPersistTaps="handled">
        <AuthHero compact />
        <Text className="text-center text-2xl font-black text-[#13294B]">Confirm reset</Text>
        <Text className="mt-2 text-center text-sm text-[#94a3b8]">
          Paste values from the password reset email
        </Text>

        <TextInput
          value={uid}
          onChangeText={setUid}
          autoCapitalize="none"
          placeholder="uid"
          placeholderTextColor="#94a3b8"
          className="mt-8 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
        />
        <TextInput
          value={token}
          onChangeText={setToken}
          autoCapitalize="none"
          placeholder="token"
          placeholderTextColor="#94a3b8"
          className="mt-3 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
        />
        <View className="mt-3 rounded-2xl bg-slate-100 px-4 py-4">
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
            placeholder="Confirm password"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            className="text-base text-cargo-ink"
          />
        </View>

        <Pressable
          disabled={busy}
          onPress={onSubmit}
          className={`mt-6 mb-10 items-center justify-center rounded-2xl py-4 ${busy ? 'bg-slate-300' : 'bg-cargo-red'}`}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-center text-base font-bold text-white">Reset password</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
