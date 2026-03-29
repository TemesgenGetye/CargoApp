import { Text, View } from 'react-native';

type Props = { title: string; subtitle: string };

export function CargoHeading({ title, subtitle }: Props) {
  return (
    <View className="mb-4">
      <Text className="mb-1 text-[22px] font-bold text-cargo-ink">{title}</Text>
      <Text className="text-sm leading-5 text-cargo-muted">{subtitle}</Text>
    </View>
  );
}
