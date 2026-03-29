import { ReactNode } from 'react';
import { Text, View } from 'react-native';

type Props = { title?: string; children: ReactNode };

export function SettingsGroup({ title, children }: Props) {
  return (
    <View className="mb-4 px-1">
      {title ? <Text className="mb-2 text-sm font-semibold text-cargo-muted">{title}</Text> : null}
      <View className="overflow-hidden rounded-3xl bg-white">{children}</View>
    </View>
  );
}
