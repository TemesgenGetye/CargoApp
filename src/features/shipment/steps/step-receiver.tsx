import { CargoField } from '@/components/cargo/cargo-field';
import { CargoHeading } from '@/components/cargo/cargo-heading';
import { EstimationBanner } from '@/components/cargo/estimation-banner';
import { PrimaryButton } from '@/components/cargo/primary-button';

type Props = {
  onConfirm: () => void;
  phone: string;
  name: string;
  setPhone: (v: string) => void;
  setName: (v: string) => void;
  submitting?: boolean;
};

export function StepReceiver({ onConfirm, phone, name, setPhone, setName, submitting }: Props) {
  return (
    <>
      <CargoHeading
        title="Who is receiving?"
        subtitle="Enter the contact info for the person receiving this package."
      />
      <CargoField placeholder="Receiver phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <CargoField placeholder="Enter receiver name" value={name} onChangeText={setName} />
      <EstimationBanner amount="—" />
      <PrimaryButton
        label={submitting ? 'Placing order…' : 'Confirm & book shipment'}
        onPress={onConfirm}
        disabled={submitting}
      />
    </>
  );
}
