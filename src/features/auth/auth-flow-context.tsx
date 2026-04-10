import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type AuthFlowState = {
  phoneNumber: string;
  setPhoneNumber: (value: string) => void;
  otpDigits: string[];
  setOtpAt: (index: number, value: string) => void;
  resetOtp: () => void;
  canSubmitOtp: boolean;
};

const AuthFlowContext = createContext<AuthFlowState | null>(null);

type Props = { children: ReactNode };

export function AuthFlowProvider({ children }: Props) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);

  const setOtpAt = (index: number, value: string) => {
    const oneDigit = value.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = oneDigit;
      return next;
    });
  };

  const resetOtp = () => setOtpDigits(['', '', '', '']);

  const canSubmitOtp = otpDigits.every((d) => d.length === 1);

  const value = useMemo(
    () => ({
      phoneNumber,
      setPhoneNumber,
      otpDigits,
      setOtpAt,
      resetOtp,
      canSubmitOtp,
    }),
    [canSubmitOtp, otpDigits, phoneNumber]
  );

  return <AuthFlowContext.Provider value={value}>{children}</AuthFlowContext.Provider>;
}

export function useAuthFlow() {
  const ctx = useContext(AuthFlowContext);
  if (!ctx) {
    throw new Error('useAuthFlow must be used inside AuthFlowProvider');
  }
  return ctx;
}
