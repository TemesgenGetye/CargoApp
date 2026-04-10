import { useAuthFlow } from '@/features/auth/auth-flow-context';
import { AuthHero } from '@/features/auth/components/auth-hero';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export function CustomerRegisterScreen() {
  const insets = useSafeAreaInsets();
  const { phoneNumber } = useAuthFlow();
  const { signUp, lastError, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [phone, setPhone] = useState(phoneNumber.replace(/\s/g, '') || '');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    clearError();
    if (!email.trim() || !password1 || !password2 || !phone.trim() || !fullName.trim()) {
      Alert.alert('Missing fields', 'Fill email, phone, full name, and passwords.');
      return;
    }

    try {
      setBusy(true);
      const res = await signUp({
        email: email.trim(),
        password1,
        password2,
        phone: phone.trim(),
        full_name: fullName.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
      });
      Alert.alert('Success', res.message ?? 'Account created. Please sign in.', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Could not create account.';
      Alert.alert('Registration failed', msg);
    } finally {
      setBusy(false);
    }
  };


  const keyboardVerticalOffset = Platform.OS === 'ios' ? insets.top + 8 : 0;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'right', 'left']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={keyboardVerticalOffset}
        enabled>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 12,
            paddingBottom: Math.max(insets.bottom, 12) + 16,
          }}>
        <Pressable
          onPress={() => router.back()}
          className="mb-2 flex-row items-center self-start py-2">
          <Ionicons name="chevron-back" size={22} color="#13294B" />
          <Text className="text-base font-semibold text-[#13294B]">Back</Text>
        </Pressable>
        <AuthHero compact />
        <Text className="text-center text-2xl font-black text-[#13294B]">Create account</Text>
        <Text className="mt-2 text-center text-sm text-[#94a3b8]">Register as a customer for deliveries</Text>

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
          value={fullName}
          onChangeText={setFullName}
          placeholder="Full name"
          placeholderTextColor="#94a3b8"
          className="mt-3 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
        />
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="Phone"
          placeholderTextColor="#94a3b8"
          className="mt-3 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
        />
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="Address"
          placeholderTextColor="#94a3b8"
          className="mt-3 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
        />
        <View className="mt-3 flex-row gap-3">
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor="#94a3b8"
            className="min-w-0 flex-1 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
          />
          <TextInput
            value={country}
            onChangeText={setCountry}
            placeholder="Country"
            placeholderTextColor="#94a3b8"
            className="min-w-0 flex-1 rounded-2xl bg-slate-100 px-4 py-4 text-base text-cargo-ink"
          />
        </View>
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
          className={
            busy
              ? 'mt-6 items-center justify-center rounded-2xl bg-slate-300 py-4'
              : 'mt-6 items-center justify-center rounded-2xl bg-cargo-red py-4'
          }>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-center text-base font-bold text-white">Create account</Text>
          )}
        </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
