import { Stack } from 'expo-router';

import { AuthFlowProvider } from '@/features/auth/auth-flow-context';

export default function AuthLayout() {
  return (
    <AuthFlowProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthFlowProvider>
  );
}
