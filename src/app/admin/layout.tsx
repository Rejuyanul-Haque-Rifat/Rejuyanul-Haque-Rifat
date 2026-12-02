"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { ShieldCheck, LogOut, Moon, Sun, ArrowLeft } from 'lucide-react';
import { app } from '../../lib/firebase';
import PaymentShell from '../../components/layout/PaymentShell';
import Skeleton from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';
import { hapticFeedback } from '../../utils/haptics';

const ADMIN_UID = process.env.NEXT_PUBLIC_ADMIN_UID || 'JxJ2utUHsve05zs9Kjhmnb1lipl2';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isDark, setIsDark] = useState(false);
  const auth = getAuth(app);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('payment_theme') || 'light';
      setIsDark(saved === 'dark');
    } catch {}

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth]);

  const toggleTheme = useCallback(() => {
    hapticFeedback.light();
    const nextDark = !isDark;
    setIsDark(nextDark);
    try {
      localStorage.setItem('payment_theme', nextDark ? 'dark' : 'light');
    } catch {}
    window.dispatchEvent(new CustomEvent('payment-theme-change', { detail: { isDark: nextDark } }));
  }, [isDark]);

  const handleLogin = async () => {
    hapticFeedback.medium();
    setSigningIn(true);
    setAuthError('');
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      setAuthError(error?.message || 'গুগল দিয়ে লগইন করতে সমস্যা হয়েছে');
    } finally {
      setSigningIn(false);
    }
  };

  if (loading) {
    return (
      <PaymentShell>
        <Skeleton type="adminPage" />
      </PaymentShell>
    );
  }

  if (!user || user.uid !== ADMIN_UID) {
    return (
      <PaymentShell className="flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-[#1C1C1E] rounded-3xl border border-black/[0.05] dark:border-white/[0.08] shadow-sm p-6 sm:p-8 text-center space-y-5 font-anek">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-[#0070E0] dark:text-blue-400 flex items-center justify-center mx-auto border border-blue-100 dark:border-blue-900/40">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-black text-gray-900 dark:text-white">অ্যাডমিন প্যানেল</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
              পেমেন্ট লিংক তৈরি, যাচাই এবং গেটওয়ে সেটিংস নিয়ন্ত্রণ করতে অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।
            </p>
          </div>

          {user && user.uid !== ADMIN_UID && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 space-y-1">
              <p className="font-bold m-0">অননুমোদিত অ্যাকাউন্ট ({user.email})</p>
              <button
                type="button"
                onClick={() => auth.signOut()}
                className="text-[11px] font-bold underline cursor-pointer bg-transparent border-0 text-rose-600 dark:text-rose-400"
              >
                অন্য অ্যাকাউন্ট ব্যবহার করুন
              </button>
            </div>
          )}

          {authError && (
            <p className="text-xs font-bold text-rose-500 m-0">{authError}</p>
          )}

          <div className="space-y-2.5 pt-1">
            <Button
              variant="primary"
              size="large"
              isLoading={signingIn}
              loadingText="লগইন হচ্ছে..."
              onClick={handleLogin}
              className="w-full !bg-[#0070E0] hover:!bg-[#005CA9] text-white font-black text-sm shadow-md cursor-pointer"
            >
              <i className="fa-brands fa-google"></i>
              <span>Google দিয়ে লগইন করুন</span>
            </Button>

            <Link
              href="/"
              className="w-full py-2.5 px-4 rounded-xl bg-gray-100 dark:bg-white/[0.06] text-gray-700 dark:text-gray-300 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-200 dark:hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>পোর্টফোলিওতে ফিরে যান</span>
            </Link>
          </div>
        </div>
      </PaymentShell>
    );
  }

  return (
    <PaymentShell>
      <div className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-md border-b border-black/[0.05] dark:border-white/[0.08]">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                href="/"
                className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/[0.06] text-gray-700 dark:text-gray-200 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-white/10 transition shrink-0"
                title="পোর্টফোলিও"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <img src="/icon-192.png" alt="Logo" className="w-8 h-8 rounded-xl object-contain shrink-0" />
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black text-gray-900 dark:text-white truncate leading-tight">
                  পেমেন্ট অ্যাডমিন হাব
                </h1>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate font-medium">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/[0.06] text-gray-700 dark:text-gray-200 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-white/10 transition cursor-pointer border-0"
                title="থিম পরিবর্তন করুন"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  hapticFeedback.light();
                  auth.signOut();
                }}
                className="px-3 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-900/40 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-100 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">লগআউট</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 pt-4 pb-20">
          {children}
        </main>
      </div>
    </PaymentShell>
  );
}
