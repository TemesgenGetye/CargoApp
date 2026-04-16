/** @type {import('expo/config').ExpoConfig} */
const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    config: {
      ...(config.android?.config ?? {}),
      ...(googleMapsApiKey
        ? {
            googleMaps: {
              apiKey: googleMapsApiKey,
            },
          }
        : {}),
    },
  },
  ios: {
    ...config.ios,
    config: {
      ...(config.ios?.config ?? {}),
      ...(googleMapsApiKey ? { googleMapsApiKey } : {}),
    },
  },
  extra: {
    ...(config.extra ?? {}),
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    googleMapsApiKey,
  },
  plugins: [
    ...(config.plugins ?? []),
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'CargoApp needs your location to set pickup and show routes on the map.',
        locationWhenInUsePermission:
          'CargoApp uses your location for pickup and delivery mapping.',
      },
    ],
  ],
});
