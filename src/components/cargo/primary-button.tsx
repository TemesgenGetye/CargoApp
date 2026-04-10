import { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';

type Props = {
  label: string;
  onPress?: () => void;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
};

export function PrimaryButton({ label, onPress, children, className = '', disabled }: Props) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      className={`mt-2 items-center rounded-2xl py-4 active:opacity-90 ${disabled ? 'bg-slate-300' : 'bg-cargo-red'} ${className}`}>
      {children ?? <Text className="text-base font-semibold text-white">{label}</Text>}
    </Pressable>
  );
}
