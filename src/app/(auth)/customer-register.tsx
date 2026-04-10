import { Redirect } from 'expo-router';

export default function CustomerRegisterRedirect() {
  return <Redirect href="/(auth)/register" />;
}
