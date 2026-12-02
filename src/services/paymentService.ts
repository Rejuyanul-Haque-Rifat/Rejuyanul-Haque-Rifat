import { ref, get, onValue, off } from 'firebase/database';
import { db } from '../lib/firebase';
import {
  DEFAULT_BANK_ACCOUNTS,
  DEFAULT_PAYMENT_METHODS,
  PAYMENT_REJECTION_REASONS,
  normalizePaymentSettings
} from '../lib/paymentDefaults';
import type { FullPaymentSettings, PaymentLinkRecord } from '../types/payment';

export {
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_BANK_ACCOUNTS,
  PAYMENT_REJECTION_REASONS,
  normalizePaymentSettings
};
export type { FullPaymentSettings, PaymentLinkRecord };

const STORAGE_KEY = 'portfolio_payment_settings';
let cachedSettings: FullPaymentSettings | null = null;

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as any)?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const paymentService = {
  getCachedSettings(): FullPaymentSettings {
    if (cachedSettings) return cachedSettings;
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          cachedSettings = normalizePaymentSettings(JSON.parse(stored));
          return cachedSettings;
        }
      } catch {}
    }
    return normalizePaymentSettings({});
  },

  async getSettings(): Promise<FullPaymentSettings> {
    try {
      const snap = await get(ref(db, 'payment_settings'));
      if (snap.exists()) {
        const normalized = normalizePaymentSettings(snap.val());
        cachedSettings = normalized;
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
          } catch {}
        }
        return normalized;
      }
    } catch {}
    return this.getCachedSettings();
  },

  subscribeSettings(callback: (settings: FullPaymentSettings) => void): () => void {
    const sRef = ref(db, 'payment_settings');
    const listener = (snap: any) => {
      const normalized = normalizePaymentSettings(snap.exists() ? snap.val() : {});
      cachedSettings = normalized;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        } catch {}
      }
      callback(normalized);
    };
    onValue(sRef, listener, () => {
      callback(this.getCachedSettings());
    });
    return () => off(sRef, 'value', listener);
  },

  async fetchPaymentLink(id: string): Promise<{
    validity: 'valid' | 'invalid' | 'expired' | 'verified' | 'pending_verification';
    expiredReason?: string;
    link?: PaymentLinkRecord;
    settings?: FullPaymentSettings;
    sessionToken?: string;
    sessionExpiresAt?: number;
    serverNow?: number;
  }> {
    const res = await fetch(`/api/payment/links/${encodeURIComponent(id)}`, {
      cache: 'no-store'
    });
    const data = await res.json().catch(() => ({ validity: 'invalid' }));
    if (data?.settings) {
      cachedSettings = normalizePaymentSettings(data.settings);
    }
    return data;
  },

  async createPaymentIntent(payload: {
    id: string;
    sessionToken: string;
    category: string;
    methodId: string;
    copiedNumber: boolean;
    copiedAmount: boolean;
  }): Promise<{ intentToken: string; sessionExpiresAt: number }> {
    const res = await fetch('/api/payment/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return parseJsonResponse(res);
  },

  async submitPayment(payload: {
    id: string;
    sessionToken: string;
    intentToken: string;
    trxId: string;
  }): Promise<{
    success: boolean;
    paymentId: string;
    status: string;
    trxId: string;
    paymentMethod: string;
    amount: number;
  }> {
    const res = await fetch('/api/payment/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return parseJsonResponse(res);
  },

  subscribePaymentLink(id: string, callback: (link: PaymentLinkRecord | null) => void): () => void {
    const lRef = ref(db, `payment_links/${id}`);
    const listener = (snap: any) => {
      if (snap.exists()) {
        callback({ id, ...snap.val() });
      } else {
        callback(null);
      }
    };
    onValue(lRef, listener);
    return () => off(lRef, 'value', listener);
  },

  async getAdminPaymentLinks(token: string): Promise<PaymentLinkRecord[]> {
    const res = await fetch('/api/admin/payment-links', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    });
    const data = await parseJsonResponse<{ links: PaymentLinkRecord[] }>(res);
    return data.links || [];
  },

  async createAdminPaymentLink(
    token: string,
    payload: {
      headline: string;
      tagline: string;
      clientName?: string;
      amount: number;
      durationValue: number;
      durationUnit: 'minutes' | 'hours' | 'days';
    }
  ): Promise<{ hash: string; link: PaymentLinkRecord }> {
    const res = await fetch('/api/admin/payment-links', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    return parseJsonResponse(res);
  },

  async updateAdminPaymentLink(
    token: string,
    id: string,
    payload: { action: 'verify' | 'reject' | 'revert' | 'reopen'; reason?: string }
  ): Promise<{ success: boolean; status: string }> {
    const res = await fetch(`/api/admin/payment-links/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    return parseJsonResponse(res);
  },

  async deleteAdminPaymentLink(token: string, id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/admin/payment-links/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    return parseJsonResponse(res);
  },

  async getAdminPaymentSettings(token: string): Promise<FullPaymentSettings> {
    const res = await fetch('/api/admin/payment-settings', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    });
    const data = await parseJsonResponse<{ settings: FullPaymentSettings }>(res);
    return normalizePaymentSettings(data.settings);
  },

  async saveAdminPaymentSettings(
    token: string,
    settings: Partial<FullPaymentSettings>
  ): Promise<FullPaymentSettings> {
    const res = await fetch('/api/admin/payment-settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(settings)
    });
    const data = await parseJsonResponse<{ settings: FullPaymentSettings }>(res);
    const normalized = normalizePaymentSettings(data.settings);
    cachedSettings = normalized;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch {}
    }
    return normalized;
  }
};
