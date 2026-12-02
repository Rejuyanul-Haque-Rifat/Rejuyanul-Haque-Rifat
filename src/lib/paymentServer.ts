import { adminDb } from './firebase-admin';
import { normalizePaymentSettings } from './paymentDefaults';
import { isValidPaymentHashFormat, verifyLinkIntegrityHash } from './paymentCrypto';
import type { BankId, FullPaymentSettings, PaymentLinkRecord } from '../types/payment';

export async function getServerPaymentSettings(): Promise<FullPaymentSettings> {
  const snap = await adminDb.ref('payment_settings').once('value');
  return normalizePaymentSettings(snap.exists() ? snap.val() : {});
}

export function validateActivePaymentChannel(
  settings: FullPaymentSettings,
  category: string,
  methodId: string
): { valid: boolean; channelLabel?: string; isBanglaQr?: boolean; error?: string } {
  if (category === 'bangla-qr') {
    if (!settings.banglaQrUrl) {
      return { valid: false, error: 'বাংলা কিউআর বর্তমানে সক্রিয় নেই' };
    }
    return { valid: true, channelLabel: 'Bangla QR', isBanglaQr: true };
  }

  if (category === 'mobile-banking') {
    const methodCfg = settings.methods?.[methodId];
    if (!methodCfg || methodCfg.isActive !== true || !String(methodCfg.number || '').trim()) {
      return { valid: false, error: 'নির্বাচিত মোবাইল ব্যাংকিং মাধ্যমটি বর্তমানে সক্রিয় নেই' };
    }
    return { valid: true, channelLabel: methodCfg.name || methodId, isBanglaQr: false };
  }

  if (category === 'bank') {
    const bankCfg = settings.banks?.[methodId as BankId];
    if (!bankCfg || bankCfg.isActive !== true || !String(bankCfg.accountNumber || '').trim()) {
      return { valid: false, error: 'নির্বাচিত ব্যাংক একাউন্টটি বর্তমানে সক্রিয় নেই' };
    }
    return { valid: true, channelLabel: bankCfg.name || methodId, isBanglaQr: false };
  }

  return { valid: false, error: 'অকার্যকর পেমেন্ট ক্যাটাগরি' };
}

export async function getVerifiedPaymentLink(
  id: string
): Promise<{ ok: true; link: PaymentLinkRecord } | { ok: false }> {
  if (!isValidPaymentHashFormat(id)) {
    return { ok: false };
  }

  const [linkSnap, secretSnap] = await Promise.all([
    adminDb.ref(`payment_links/${id}`).once('value'),
    adminDb.ref(`payment_link_secrets/${id}`).once('value')
  ]);

  if (!linkSnap.exists() || !secretSnap.exists()) {
    return { ok: false };
  }

  const rawLink = linkSnap.val();
  const rawSecret = secretSnap.val();
  if (!rawLink || rawLink.deleted === true) {
    return { ok: false };
  }

  const link: PaymentLinkRecord = {
    id,
    headline: String(rawLink.headline || ''),
    tagline: String(rawLink.tagline || ''),
    clientName: String(rawLink.clientName || ''),
    amount: Number(rawLink.amount),
    durationValue: Number(rawLink.durationValue || 0),
    durationUnit: rawLink.durationUnit || 'hours',
    status: rawLink.status || 'pending',
    paymentStatus: rawLink.paymentStatus || rawLink.status || 'pending',
    trxId: rawLink.trxId,
    paymentMethod: rawLink.paymentMethod,
    paymentCategory: rawLink.paymentCategory,
    paymentMethodId: rawLink.paymentMethodId,
    paidAmount: rawLink.paidAmount,
    rejectionReason: rawLink.rejectionReason,
    createdAt: Number(rawLink.createdAt),
    expiresAt: Number(rawLink.expiresAt),
    submittedAt: rawLink.submittedAt,
    verifiedAt: rawLink.verifiedAt,
    rejectedAt: rawLink.rejectedAt,
    updatedAt: rawLink.updatedAt
  };

  const integrityValid = verifyLinkIntegrityHash(
    {
      id: link.id,
      amount: link.amount,
      headline: link.headline,
      tagline: link.tagline,
      clientName: link.clientName,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt
    },
    rawSecret?.integrityHash
  );

  if (!integrityValid || !Number.isFinite(link.amount) || link.amount <= 0) {
    return { ok: false };
  }

  return { ok: true, link };
}
