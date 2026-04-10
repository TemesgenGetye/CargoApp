import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@cargo/auth_tokens';

export type StoredAuthTokens = {
  access: string;
  refresh: string;
};

export async function loadStoredTokens(): Promise<StoredAuthTokens | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as StoredAuthTokens;
    if (data?.access && data?.refresh) return data;
  } catch {
    /* ignore */
  }
  return null;
}

export async function saveStoredTokens(tokens: StoredAuthTokens): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(tokens));
}

export async function clearStoredTokens(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
