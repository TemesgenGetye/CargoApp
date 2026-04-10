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
} from 'react-native';

export function ForgotPasswordScreen() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Email required', 'Enter the email for your account.');
      return;
    }
    try {
      setBusy(true);
      await requestPasswordReset(email.trim());
      Alert.alert('Check your email', 'If an account exists, reset instructions were sent.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Request failed';
      Alert.alert('Could not send reset', msg);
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
      <Text className="text-center text-3xl font-black text-[#13294B]">Forgot password</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">
        We will email you a link to reset your password.
      </Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
        placeholderTextColor="#94a3b8"
        className="mt-8 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
      />

      <Pressable
        disabled={busy}
        onPress={onSubmit}
        className={`mt-6 items-center justify-center rounded-2xl py-4 ${busy ? 'bg-slate-300' : 'bg-cargo-red'}`}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-center text-base font-bold text-white">Send reset link</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.push('/(auth)/reset-password-confirm')} className="mt-6">
        <Text className="text-center text-sm font-semibold text-cargo-red">I have a reset code</Text>
      </Pressable>
    </SafeAreaView>
  );
}
