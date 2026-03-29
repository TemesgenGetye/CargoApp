import { Platform, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
  className?: string;
};

function typeClassName(type: NonNullable<ThemedTextProps['type']>): string {
  switch (type) {
    case 'title':
      return 'text-[48px] font-semibold leading-[52px]';
    case 'small':
      return 'text-sm font-medium leading-5';
    case 'smallBold':
      return 'text-sm font-bold leading-5';
    case 'subtitle':
      return 'text-[32px] font-semibold leading-[44px]';
    case 'link':
      return 'text-sm leading-[30px]';
    case 'linkPrimary':
      return 'text-sm leading-[30px]';
    case 'code':
      return 'text-xs';
    default:
      return 'text-base font-medium leading-6';
  }
}

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  className = '',
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();

  const codeStyle =
    type === 'code'
      ? {
          fontFamily: Fonts?.mono,
          fontWeight: (Platform.select({ android: '700' as const }) ?? '500') as '500' | '700',
        }
      : undefined;

  const colorStyle =
    type === 'linkPrimary'
      ? { color: '#3c87f7' }
      : { color: theme[themeColor ?? 'text'] };

  return (
    <Text
      className={`${typeClassName(type)} ${className}`}
      style={[colorStyle, codeStyle, style]}
      {...rest}
    />
  );
}
