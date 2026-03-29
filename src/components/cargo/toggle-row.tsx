import { Ionicons } from '@expo/vector-icons';
import { Switch, Text, View } from 'react-native';

import { C } from '@/constants/cargo-styles';

type Props = {
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  isLast?: boolean;
};

export function ToggleRow({ title, subtitle, value, onValueChange, isLast }: Props) {
  return (
    <View
      className={`flex-row items-center px-4 py-3.5 ${!isLast ? 'border-b border-cargo-surface' : ''}`}>
      <Ionicons name="notifications-outline" size={22} color="#64748b" style={{ marginRight: 12 }} />
      <View className="min-w-0 flex-1">
        <Text className="text-[15px] font-semibold text-cargo-ink">{title}</Text>
        <Text className="mt-0.5 text-xs text-cargo-muted">{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#e2e8f0', true: '#fecaca' }}
        thumbColor={value ? C.red : '#f4f4f5'}
      />
    </View>
  );
}
