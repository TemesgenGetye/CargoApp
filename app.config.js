/** @type {import('expo/config').ExpoConfig} */
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...(config.extra ?? {}),
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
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
