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

export function RegisterScreen() {
  const { signUp, status, lastError, clearError } = useAuth();
  const FRIENDLY_ROLE = 'customer';
  const [email, setEmail] = useState('');
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [phone, setPhone] = useState('');
  const busy = status === 'loading';

  const onSubmit = async () => {
    clearError();
    if (!email.trim() || !password1 || !password2) {
      Alert.alert('Missing fields', 'Enter email and both password fields.');
      return;
    }
    try {
      await signUp({
        email: email.trim(),
        password1,
        password2,
        phone: phone.trim() || undefined,
        role: FRIENDLY_ROLE,
      });
      router.replace('/(tabs)');
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Please check your details and try again.';
      Alert.alert('Registration failed', msg);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-16">
      <Pressable onPress={() => router.back()} className="mb-2 flex-row items-center self-start py-2">
        <Ionicons name="chevron-back" size={22} color="#13294B" />
        <Text className="text-base font-semibold text-[#13294B]">Back</Text>
      </Pressable>
      <AuthHero compact />

      <Text className="text-center text-3xl font-black text-[#13294B]">Create account</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">Register with your email</Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
        placeholderTextColor="#94a3b8"
        className="mt-6 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
      />
      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="Phone (optional)"
        placeholderTextColor="#94a3b8"
        className="mt-3 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
      />
      <View className="mt-3 rounded-2xl bg-slate-100 px-4 py-4">
        <TextInput
          value={password1}
          onChangeText={setPassword1}
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          className="text-base text-cargo-ink"
        />
      </View>
      <View className="mt-3 rounded-2xl bg-slate-100 px-4 py-4">
        <TextInput
          value={password2}
          onChangeText={setPassword2}
          placeholder="Confirm password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          className="text-base text-cargo-ink"
        />
      </View>

      {lastError ? <Text className="mt-3 text-center text-sm text-red-600">{lastError}</Text> : null}

      <Pressable
        disabled={busy}
        onPress={onSubmit}
        className={`mt-6 items-center justify-center rounded-2xl py-4 ${busy ? 'bg-slate-300' : 'bg-cargo-red'}`}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-center text-base font-bold text-white">Sign up</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.push('/(auth)/customer-register')} className="mt-4">
        <Text className="text-center text-sm font-semibold text-cargo-red">Customer signup (full profile)</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/(auth)/login')} className="mt-3">
        <Text className="text-center text-sm text-[#94a3b8]">
          Already have an account? <Text className="font-semibold text-cargo-red">Sign in</Text>
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
