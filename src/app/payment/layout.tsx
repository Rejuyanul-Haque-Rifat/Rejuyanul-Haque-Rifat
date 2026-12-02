import React from 'react';
import PaymentShell from '../../components/layout/PaymentShell';

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return <PaymentShell>{children}</PaymentShell>;
}
