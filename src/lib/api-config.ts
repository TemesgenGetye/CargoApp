import Constants from 'expo-constants';

/**
 * Resolve API origin: env (Metro inlines `EXPO_PUBLIC_*`) then `app.config` `extra.apiBaseUrl`
 * (useful when env is missing in some runtimes).
 */
export function getApiBaseUrl(): string {
  const fromExtra = Constants.expoConfig?.extra?.apiBaseUrl as string | undefined;
  const raw = process.env.EXPO_PUBLIC_API_BASE_URL ?? fromExtra ?? '';
  if (!String(raw).trim()) {
    console.warn(
      '[api] Set EXPO_PUBLIC_API_BASE_URL in .env or extra.apiBaseUrl in app.config.js — requests will fail'
    );
  }
  return String(raw)
    .trim()
    .replace(/\/$/, '');
}
