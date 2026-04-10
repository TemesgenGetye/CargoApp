import { Ionicons } from '@expo/vector-icons';
import type { TextInputProps } from 'react-native';
import { TextInput, View } from 'react-native';

type Props = {
  placeholder: string;
  value?: string;
  onChangeText?: (t: string) => void;
  keyboardType?: TextInputProps['keyboardType'];
  multiline?: boolean;
};

export function CargoField({ placeholder, value, onChangeText, keyboardType, multiline }: Props) {
  return (
    <View
      className={`mb-3 flex-row items-center rounded-2xl bg-cargo-surface px-4 py-3.5 ${multiline ? 'items-start' : ''}`}>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={`min-h-[24px] flex-1 text-base text-cargo-ink ${multiline ? 'min-h-[88px] py-1' : ''}`}
      />
      <Ionicons name="checkmark-circle-outline" size={22} color="#cbd5e1" />
    </View>
  );
}
