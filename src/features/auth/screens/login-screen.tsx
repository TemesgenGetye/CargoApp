import { AuthHero } from '@/features/auth/components/auth-hero';
import { useAuth } from '@/features/auth/hooks/use-auth';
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

export function LoginScreen() {
  const { signIn, status, lastError, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const busy = status === 'loading';

  const onSubmit = async () => {
    clearError();
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Enter your email and password.');
      return;
    }
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Sign in failed';
      Alert.alert('Sign in failed', msg);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-20">
      <AuthHero compact />

      <Text className="text-center text-4xl font-black text-[#13294B]">Welcome Back</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">Sign in to continue</Text>
      <Pressable onPress={() => router.push('/(auth)/register')}>
        <Text className="mt-1 text-center text-sm font-semibold text-cargo-red">Or create a new account</Text>
      </Pressable>

      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
        placeholderTextColor="#94a3b8"
        className="mt-6 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
      />
      <View className="mt-3 rounded-2xl bg-slate-100 px-4 py-4">
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          className="text-base text-cargo-ink"
        />
      </View>

      {lastError ? <Text className="mt-3 text-center text-sm text-red-600">{lastError}</Text> : null}

      <Pressable
        disabled={busy}
        onPress={onSubmit}
        className={`mt-4 items-center justify-center rounded-2xl py-4 ${busy ? 'bg-slate-300' : 'bg-cargo-red'}`}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-center text-base font-bold text-white">Sign in</Text>
        )}
      </Pressable>
      <Pressable onPress={() => router.push('/(auth)/forgot-password')}>
        <Text className="mt-4 text-center text-sm font-semibold text-cargo-red">Forgot Password?</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/(auth)/phone-login')} className="mt-3">
        <Text className="text-center text-xs text-[#94a3b8]">Sign up with phone (full customer profile)</Text>
      </Pressable>
    </SafeAreaView>
  );
}
