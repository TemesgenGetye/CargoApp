import { router } from 'expo-router';
import { Pressable, SafeAreaView, Text, View } from 'react-native';

import { AuthHero } from '@/features/auth/components/auth-hero';

export function OnboardingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white px-6 py-14">
      <View className="flex-1">
        <AuthHero />

        <View className="mt-2 items-center">
          <Text className="text-center text-[36px] font-black leading-[42px] text-[#13294B]">Goods</Text>
          <Text className="text-center text-[36px] font-black leading-[42px] text-[#13294B]">delivery app</Text>
          <Text className="mt-4 text-center text-base text-[#94a3b8]">
            We are delivering anything from any place
          </Text>
        </View>

        <View className="mt-8 flex-row items-center justify-center gap-2">
          <View className="h-1.5 w-6 rounded-full bg-cargo-red" />
          <View className="h-1.5 w-2 rounded-full bg-slate-200" />
          <View className="h-1.5 w-2 rounded-full bg-slate-200" />
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/(auth)/register')}
        className="mb-3 rounded-2xl bg-cargo-red px-5 py-4">
        <Text className="text-center text-base font-bold text-white">Get started</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/(auth)/login')} className="mb-6 py-2">
        <Text className="text-center text-sm font-semibold text-cargo-red">Already have an account? Sign in</Text>
      </Pressable>
    </SafeAreaView>
  );
}
