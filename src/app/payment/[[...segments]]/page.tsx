"use client";

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PaymentGateway from '../../../components/payment/PaymentGateway';
import Button from '../../../components/ui/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
  onFallback: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class PaymentErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('PaymentGateway error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-md mx-auto p-6 text-center space-y-4 font-anek">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center text-2xl">
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
            পেমেন্ট গেটওয়ে লোড হতে সমস্যা হয়েছে
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            অনুগ্রহ করে পুনরায় চেষ্টা করুন অথবা পোর্টফোলিওতে ফিরে যান।
          </p>
          <div className="flex gap-2.5 justify-center pt-2">
            <Button
              variant="secondary"
              size="medium"
              onClick={this.props.onFallback}
              className="flex-1 sm:flex-none sm:min-w-[120px]"
            >
              ফিরে যান
            </Button>
            <Button
              variant="primary"
              size="medium"
              onClick={() => this.setState({ hasError: false })}
              className="flex-1 sm:flex-none sm:min-w-[120px]"
            >
              আবার চেষ্টা করুন
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ParsedPaymentRoute {
  refId: string;
  routeCategory?: string;
  routeMethodId?: string;
  routeStep: 'gateway' | 'pay' | 'trxn' | 'pending';
}

function parsePaymentSegments(segments: string[]): ParsedPaymentRoute {
  if (!segments || segments.length === 0) {
    return { refId: '', routeStep: 'gateway' };
  }

  if (segments.length === 1) {
    return { refId: decodeURIComponent(segments[0]), routeStep: 'gateway' };
  }

  if (segments.length === 3 && segments[1] === 'pay') {
    const category = segments[0];
    return {
      refId: decodeURIComponent(segments[2]),
      routeCategory: category,
      routeMethodId: category === 'bangla-qr' ? 'bangla-qr' : undefined,
      routeStep: 'pay'
    };
  }

  if (segments.length === 4 && segments[1] === 'pay' && (segments[2] === 'trxn' || segments[2] === 'pending')) {
    const category = segments[0];
    return {
      refId: decodeURIComponent(segments[3]),
      routeCategory: category,
      routeMethodId: category === 'bangla-qr' ? 'bangla-qr' : undefined,
      routeStep: segments[2]
    };
  }

  if (segments.length === 4 && segments[2] === 'pay') {
    return {
      refId: decodeURIComponent(segments[3]),
      routeCategory: segments[0],
      routeMethodId: segments[1],
      routeStep: 'pay'
    };
  }

  if (segments.length === 5 && segments[2] === 'pay' && (segments[3] === 'trxn' || segments[3] === 'pending')) {
    return {
      refId: decodeURIComponent(segments[4]),
      routeCategory: segments[0],
      routeMethodId: segments[1],
      routeStep: segments[3]
    };
  }

  return { refId: '', routeStep: 'gateway' };
}

export default function PaymentRoutePage() {
  const params = useParams<{ segments?: string[] }>();
  const router = useRouter();
  const segments = Array.isArray(params?.segments) ? params.segments : [];
  const parsed = parsePaymentSegments(segments);

  return (
    <div className="max-w-md mx-auto w-full min-h-screen pb-12 font-anek px-0">
      <PaymentErrorBoundary onFallback={() => router.replace('/')}>
        <PaymentGateway
          appName="REJUYANUL HAQUE RIFAT"
          appLogo="/icon-192.png"
          refId={parsed.refId}
          routeCategory={parsed.routeCategory}
          routeMethodId={parsed.routeMethodId}
          routeStep={parsed.routeStep}
          showHeader={true}
          onCancel={() => router.replace('/')}
        />
      </PaymentErrorBoundary>
    </div>
  );
}
