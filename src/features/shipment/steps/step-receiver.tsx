import { CargoField } from '@/components/cargo/cargo-field';
import { CargoHeading } from '@/components/cargo/cargo-heading';
import { PrimaryButton } from '@/components/cargo/primary-button';

type Props = {
  onProceedToSummary: () => void;
  phone: string;
  name: string;
  setPhone: (v: string) => void;
  setName: (v: string) => void;
};

export function StepReceiver({ onProceedToSummary, phone, name, setPhone, setName }: Props) {
  return (
    <>
      <CargoHeading
        title="Who is receiving?"
        subtitle="Enter the contact info for the person receiving this package. Next you’ll see the price and full summary."
      />
      <CargoField
        label="Receiver phone"
        placeholder="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <CargoField label="Receiver name" placeholder="Full name" value={name} onChangeText={setName} />
      <PrimaryButton label="Proceed to summary" onPress={onProceedToSummary} />
    </>
  );
}
