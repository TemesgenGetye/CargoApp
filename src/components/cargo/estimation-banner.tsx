import { Text } from 'react-native';

type Props = { amount: string };

export function EstimationBanner({ amount }: Props) {
  return (
    <Text className="my-2 text-center text-base font-bold text-cargo-ink">
      Total Estimation : {amount} ETB
    </Text>
  );
}
