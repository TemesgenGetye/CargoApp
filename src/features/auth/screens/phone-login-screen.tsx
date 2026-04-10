import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, SafeAreaView, Text, TextInput, View } from 'react-native';

import { useAuthFlow } from '@/features/auth/auth-flow-context';
import { AuthHero } from '@/features/auth/components/auth-hero';

export function PhoneLoginScreen() {
  const { phoneNumber, setPhoneNumber, resetOtp } = useAuthFlow();

  const goVerify = () => {
    resetOtp();
    router.push('/(auth)/verify-phone');
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-28">
      <AuthHero compact />

      <Text className="text-center text-4xl font-black text-[#13294B]">Get started with Goods</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">Enter your phone number</Text>

      <View className="mt-8 flex-row items-center rounded-2xl bg-slate-100 px-4 py-4">
        <Text className="mr-3 text-base font-semibold text-[#334155]">+251</Text>
        <TextInput
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          placeholder="202 555 0132"
          placeholderTextColor="#94a3b8"
          className="flex-1 text-base text-cargo-ink"
        />
        <Ionicons name="checkmark-circle" size={20} color="#cbd5e1" />
      </View>

      <Pressable onPress={goVerify} className="mt-5 rounded-2xl bg-cargo-red px-5 py-4">
        <Text className="text-center text-base font-bold text-white">Next</Text>
      </Pressable>
    </SafeAreaView>
  );
}
