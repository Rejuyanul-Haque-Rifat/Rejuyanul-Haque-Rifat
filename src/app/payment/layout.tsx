import React from 'react';
import type { Metadata } from 'next';
import PaymentShell from '../../components/layout/PaymentShell';

export const metadata: Metadata = {
  title: 'Payment',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return <PaymentShell>{children}</PaymentShell>;
}
