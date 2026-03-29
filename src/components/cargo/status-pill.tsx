import { Text, View } from 'react-native';

type Props = { label: string; sub: string };

export function StatusPill({ label, sub }: Props) {
  return (
    <View className="mb-3 flex-row items-center rounded-2xl bg-white px-4 py-3 shadow-sm">
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-red-50">
        <Text className="text-lg">📦</Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-[15px] font-bold text-cargo-ink">{label}</Text>
        <Text className="mt-0.5 text-sm text-cargo-muted">{sub}</Text>
      </View>
    </View>
  );
}
