/** @type {import('expo/config').ExpoConfig} */
module.exports = ({ config }) => ({
  ...config,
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
