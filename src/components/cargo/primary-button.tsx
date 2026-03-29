import { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';

type Props = {
  label: string;
  onPress?: () => void;
  children?: ReactNode;
  className?: string;
};

export function PrimaryButton({ label, onPress, children, className = '' }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={`mt-2 items-center rounded-2xl bg-cargo-red py-4 active:opacity-90 ${className}`}>
      {children ?? <Text className="text-base font-semibold text-white">{label}</Text>}
    </Pressable>
  );
}
