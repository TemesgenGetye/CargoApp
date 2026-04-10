import { Image } from 'expo-image';
import { View } from 'react-native';

import { Design } from '@/constants/design-assets';

type Props = {
  compact?: boolean;
};

export function AuthHero({ compact = false }: Props) {
  return (
    <View className={`items-center ${compact ? 'mb-4 mt-2' : 'mb-8 mt-8'}`}>
      <Image
        source={Design.logo}
        className={`${compact ? 'h-36 w-36' : 'h-44 w-44'} rounded-2xl`}
        contentFit="contain"
      />
    </View>
  );
}
