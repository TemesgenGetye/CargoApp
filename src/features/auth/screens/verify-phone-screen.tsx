import { AuthHero } from '@/features/auth/components/auth-hero';
import { useAuthFlow } from '@/features/auth/auth-flow-context';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Pressable, SafeAreaView, Text, TextInput, View } from 'react-native';

export function VerifyPhoneScreen() {
  const { phoneNumber, otpDigits, setOtpAt, canSubmitOtp } = useAuthFlow();
  const refs = useRef<(TextInput | null)[]>([]);

  const onChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setOtpAt(index, digit);

    if (digit && index < 3) {
      refs.current[index + 1]?.focus();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 pt-28">
      <AuthHero compact />

      <Text className="text-center text-4xl font-black text-[#13294B]">Verify phone number</Text>
      <Text className="mt-2 text-center text-sm text-[#94a3b8]">
        We have sent a code to +251{phoneNumber || '2025550132'}
      </Text>

      <View className="mt-8 flex-row justify-between gap-3">
        {otpDigits.map((digit, index) => (
          <TextInput
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            value={digit}
            onChangeText={(value) => onChange(index, value)}
            keyboardType="number-pad"
            maxLength={1}
            className="h-16 w-16 rounded-2xl bg-slate-100 text-center text-2xl font-bold text-[#13294B]"
          />
        ))}
      </View>

      <Pressable
        disabled={!canSubmitOtp}
        onPress={() => router.push('/(auth)/customer-register')}
        className={`mt-8 rounded-2xl px-5 py-4 ${canSubmitOtp ? 'bg-cargo-red' : 'bg-slate-300'}`}>
        <Text className="text-center text-base font-bold text-white">Next</Text>
      </Pressable>

      <Pressable onPress={() => router.push('/(auth)/verify-email')} className="mt-3 rounded-2xl bg-slate-100 px-5 py-4">
        <Text className="text-center text-base font-semibold text-[#475569]">
          Resend code / verify email instead
        </Text>
      </Pressable>

      <Text className="mt-5 text-center text-xs text-[#94a3b8]">By signing up you agree to</Text>
      <Text className="text-center text-xs font-semibold text-cargo-red">
        our terms of service and privacy policy.
      </Text>
    </SafeAreaView>
  );
}
