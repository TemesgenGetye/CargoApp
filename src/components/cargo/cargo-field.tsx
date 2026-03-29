import { Ionicons } from '@expo/vector-icons';
import { TextInput, View } from 'react-native';

type Props = {
  placeholder: string;
  value?: string;
  onChangeText?: (t: string) => void;
};

export function CargoField({ placeholder, value, onChangeText }: Props) {
  return (
    <View className="mb-3 flex-row items-center rounded-2xl bg-cargo-surface px-4 py-3.5">
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        value={value}
        onChangeText={onChangeText}
        className="min-h-[24px] flex-1 text-base text-cargo-ink"
      />
      <Ionicons name="checkmark-circle-outline" size={22} color="#cbd5e1" />
    </View>
  );
}
