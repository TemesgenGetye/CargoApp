export function getApiBaseUrl(): string {
  const raw = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!raw || !String(raw).trim()) {
    console.warn('[api] EXPO_PUBLIC_API_BASE_URL is not set');
  }
  return String(raw ?? '').replace(/\/$/, '');
}
