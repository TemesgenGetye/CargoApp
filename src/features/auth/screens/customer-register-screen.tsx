import { AuthHero } from '@/features/auth/components/auth-hero';
import { useAuthFlow } from '@/features/auth/auth-flow-context';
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

export function CustomerRegisterScreen() {
  const { phoneNumber } = useAuthFlow();
  const { signUpCustomer, lastError, clearError } = useAuth();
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
      const res = await signUpCustomer({
        email: email.trim(),
        password1,
        password2,
        phone: phone.trim(),
        full_name: fullName.trim(),
        address: address.trim() || '—',
        city: city.trim() || '—',
        country: country.trim() || 'Ethiopia',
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

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-12">
      <Pressable onPress={() => router.back()} className="mb-2 flex-row items-center self-start py-2">
        <Ionicons name="chevron-back" size={22} color="#13294B" />
        <Text className="text-base font-semibold text-[#13294B]">Back</Text>
      </Pressable>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AuthHero compact />
        <Text className="text-center text-2xl font-black text-[#13294B]">Customer registration</Text>
        <Text className="mt-2 text-center text-sm text-[#94a3b8]">Create your delivery profile</Text>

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
          className={`mt-6 mb-10 items-center justify-center rounded-2xl py-4 ${busy ? 'bg-slate-300' : 'bg-cargo-red'}`}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-center text-base font-bold text-white">Create account</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
