"use client";

import React, { useLayoutEffect, useRef } from 'react';
import '../../app/payment-ui.css';

interface PaymentShellProps {
  children: React.ReactNode;
  className?: string;
}

export default function PaymentShell({ children, className = '' }: PaymentShellProps) {
  const prevDarkRef = useRef<boolean | null>(null);

  useLayoutEffect(() => {
    const html = document.documentElement;
    if (prevDarkRef.current === null) {
      prevDarkRef.current = html.classList.contains('dark');
    }
    let storedTheme = 'light';
    try {
      storedTheme = localStorage.getItem('payment_theme') || 'light';
    } catch {}
    const shouldBeDark = storedTheme === 'dark';
    html.classList.toggle('dark', shouldBeDark);
    html.classList.toggle('light', !shouldBeDark);

    const handleThemeSync = (e: Event) => {
      const detail = (e as CustomEvent<{ isDark: boolean }>).detail;
      if (detail && typeof detail.isDark === 'boolean') {
        html.classList.toggle('dark', detail.isDark);
        html.classList.toggle('light', !detail.isDark);
      }
    };

    window.addEventListener('payment-theme-change', handleThemeSync);
    return () => {
      window.removeEventListener('payment-theme-change', handleThemeSync);
      if (prevDarkRef.current !== null) {
        html.classList.toggle('dark', prevDarkRef.current);
        html.classList.toggle('light', !prevDarkRef.current);
      }
    };
  }, []);

  return (
    <div className={`campus-payment-scope min-h-screen w-full bg-[#F8FAFC] dark:bg-[#0B0F19] text-[#1E293B] dark:text-[#F1F5F9] transition-colors duration-200 ${className}`}>
      {children}
    </div>
  );
}
