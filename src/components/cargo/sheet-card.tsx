import { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';

type Props = { children: ReactNode; className?: string } & Pick<ViewProps, 'style'>;

export function SheetCard({ children, className = '', style }: Props) {
  return (
    <View
      className={`flex-1 rounded-t-3xl bg-white px-5 pt-5 shadow-sm ${className}`}
      style={style}>
      {children}
    </View>
  );
}
