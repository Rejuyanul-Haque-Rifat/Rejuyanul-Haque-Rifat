import { NextResponse } from 'next/server';
import { adminDb } from '../../../../lib/firebase-admin';
import {
  computeLinkIntegrityHash,
  generateUniquePaymentHash,
  verifyAdminRequest
} from '../../../../lib/paymentCrypto';
import type { PaymentLinkRecord } from '../../../../types/payment';

const DURATION_MULTIPLIERS: Record<string, number> = {
  minutes: 60 * 1000,
  hours: 60 * 60 * 1000,
  days: 24 * 60 * 60 * 1000
};

export async function GET(req: Request) {
  try {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [linksSnap, secretsSnap] = await Promise.all([
      adminDb.ref('payment_links').once('value'),
      adminDb.ref('payment_link_secrets').once('value')
    ]);

    if (!linksSnap.exists()) {
      return NextResponse.json({ links: [] });
    }

    const linksVal = linksSnap.val() || {};
    const secretsVal = secretsSnap.exists() ? secretsSnap.val() || {} : {};
    const links: PaymentLinkRecord[] = [];

    for (const [id, item] of Object.entries<any>(linksVal)) {
      if (!item || item.deleted === true || !secretsVal[id]) continue;
      links.push({
        id,
        headline: String(item.headline || ''),
        tagline: String(item.tagline || ''),
        clientName: String(item.clientName || ''),
        amount: Number(item.amount || 0),
        durationValue: Number(item.durationValue || 0),
        durationUnit: item.durationUnit || 'hours',
        status: item.status || 'pending',
        paymentStatus: item.paymentStatus || item.status || 'pending',
        trxId: item.trxId || '',
        paymentMethod: item.paymentMethod || '',
        paymentCategory: item.paymentCategory || '',
        paymentMethodId: item.paymentMethodId || '',
        paidAmount: item.paidAmount !== undefined ? Number(item.paidAmount) : undefined,
        rejectionReason: item.rejectionReason || '',
        createdAt: Number(item.createdAt || 0),
        expiresAt: Number(item.expiresAt || 0),
        submittedAt: item.submittedAt,
        verifiedAt: item.verifiedAt,
        rejectedAt: item.rejectedAt,
        updatedAt: item.updatedAt
      });
    }

    links.sort((a, b) => b.createdAt - a.createdAt);
    return NextResponse.json({ links });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to load links' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const headline = String(body?.headline || '').trim();
    const tagline = String(body?.tagline || '').trim();
    const clientName = String(body?.clientName || '').trim();
    const amount = Number(body?.amount);
    const durationValue = Number(body?.durationValue);
    const durationUnit = String(body?.durationUnit || 'hours');

    if (headline.length < 2 || headline.length > 120) {
      return NextResponse.json({ error: 'সঠিক হেডলাইন লিখুন (২ থেকে ১২০ অক্ষর)' }, { status: 400 });
    }
    if (tagline.length > 220) {
      return NextResponse.json({ error: 'ট্যাগলাইন ২২০ অক্ষরের বেশি হতে পারবে না' }, { status: 400 });
    }
    if (clientName.length > 80) {
      return NextResponse.json({ error: 'ক্লায়েন্টের নাম ৮০ অক্ষরের বেশি হতে পারবে না' }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount < 1 || amount > 10000000) {
      return NextResponse.json({ error: 'সঠিক টাকার পরিমাণ দিন (সর্বনিম্ন ৳১)' }, { status: 400 });
    }
    const multiplier = DURATION_MULTIPLIERS[durationUnit];
    if (!multiplier) {
      return NextResponse.json({ error: 'অকার্যকর মেয়াদের একক' }, { status: 400 });
    }
    if (!Number.isFinite(durationValue) || durationValue < 1) {
      return NextResponse.json({ error: 'সঠিক মেয়াদ দিন' }, { status: 400 });
    }
    const durationMs = Math.round(durationValue * multiplier);
    const maxDurationMs = 365 * 24 * 60 * 60 * 1000;
    if (durationMs < 60 * 1000 || durationMs > maxDurationMs) {
      return NextResponse.json({ error: 'লিংকের মেয়াদ ১ মিনিট থেকে ৩৬৫ দিনের মধ্যে হতে হবে' }, { status: 400 });
    }

    const now = Date.now();
    const expiresAt = now + durationMs;
    const normalizedAmount = Math.round(amount * 100) / 100;

    let hash = generateUniquePaymentHash();
    const existingSnap = await adminDb.ref(`payment_links/${hash}`).once('value');
    if (existingSnap.exists()) {
      hash = generateUniquePaymentHash();
    }

    const integrityHash = computeLinkIntegrityHash({
      id: hash,
      amount: normalizedAmount,
      headline,
      tagline,
      clientName,
      createdAt: now,
      expiresAt
    });

    const linkData: PaymentLinkRecord = {
      id: hash,
      headline,
      tagline,
      clientName,
      amount: normalizedAmount,
      durationValue,
      durationUnit: durationUnit as 'minutes' | 'hours' | 'days',
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: now,
      expiresAt,
      updatedAt: now
    };

    await adminDb.ref().update({
      [`payment_links/${hash}`]: linkData,
      [`payment_link_secrets/${hash}`]: {
        integrityHash,
        createdBy: admin.uid,
        createdAt: now
      }
    });

    return NextResponse.json({ success: true, hash, link: linkData }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to create payment link' }, { status: 500 });
  }
}
