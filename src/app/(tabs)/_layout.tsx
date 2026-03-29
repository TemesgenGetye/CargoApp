import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const padBottom = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E60000',
        tabBarInactiveTintColor: '#94a3b8',
        sceneStyle: { flex: 1, backgroundColor: '#ffffff' },
        tabBarStyle: {
          paddingTop: 6,
          paddingBottom: padBottom,
          height: 56 + padBottom,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ship',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube-outline" size={size ?? 26} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Track',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size ?? 26} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard-outline" size={size ?? 26} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size ?? 26} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
