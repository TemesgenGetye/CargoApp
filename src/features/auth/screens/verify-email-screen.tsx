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

export function VerifyEmailScreen() {
  const { verifyEmailKey, resendVerificationEmail } = useAuth();
  const [key, setKey] = useState('');
  const [email, setEmail] = useState('');
  const [busyKey, setBusyKey] = useState(false);
  const [busyResend, setBusyResend] = useState(false);

  const onVerify = async () => {
    if (!key.trim()) {
      Alert.alert('Key required', 'Paste the confirmation key from your email.');
      return;
    }
    try {
      setBusyKey(true);
      await verifyEmailKey(key.trim());
      Alert.alert('Verified', 'Your email has been confirmed.', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Verification failed';
      Alert.alert('Error', msg);
    } finally {
      setBusyKey(false);
    }
  };

  const onResend = async () => {
    if (!email.trim()) {
      Alert.alert('Email required', 'Enter the email you registered with.');
      return;
    }
    try {
      setBusyResend(true);
      await resendVerificationEmail(email.trim());
      Alert.alert('Sent', 'Check your inbox for a new verification message.');
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Could not resend';
      Alert.alert('Error', msg);
    } finally {
      setBusyResend(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-16">
      <Pressable onPress={() => router.back()} className="mb-2 flex-row items-center self-start py-2">
        <Ionicons name="chevron-back" size={22} color="#13294B" />
        <Text className="text-base font-semibold text-[#13294B]">Back</Text>
      </Pressable>
      <AuthHero compact />
      <Text className="text-center text-2xl font-black text-[#13294B]">Verify email</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">Enter the key from your confirmation email</Text>

      <TextInput
        value={key}
        onChangeText={setKey}
        autoCapitalize="none"
        placeholder="Confirmation key"
        placeholderTextColor="#94a3b8"
        className="mt-8 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
      />

      <Pressable
        disabled={busyKey}
        onPress={onVerify}
        className={`mt-4 items-center justify-center rounded-2xl py-4 ${busyKey ? 'bg-slate-300' : 'bg-cargo-red'}`}>
        {busyKey ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-center text-base font-bold text-white">Verify</Text>
        )}
      </Pressable>

      <Text className="mt-8 text-center text-sm font-semibold text-[#64748b]">Did not receive it?</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Your email"
        placeholderTextColor="#94a3b8"
        className="mt-3 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
      />
      <Pressable
        disabled={busyResend}
        onPress={onResend}
        className={`mt-3 items-center justify-center rounded-2xl bg-slate-100 py-4 ${busyResend ? 'opacity-60' : ''}`}>
        {busyResend ? (
          <ActivityIndicator color="#64748b" />
        ) : (
          <Text className="text-center text-base font-semibold text-cargo-ink">Resend verification email</Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
}
