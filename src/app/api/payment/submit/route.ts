import { NextResponse } from 'next/server';
import { adminDb } from '../../../../lib/firebase-admin';
import { verifyPaymentToken, type SignedPayload } from '../../../../lib/paymentCrypto';
import {
  getServerPaymentSettings,
  getVerifiedPaymentLink,
  validateActivePaymentChannel
} from '../../../../lib/paymentServer';

interface SessionTokenPayload extends SignedPayload {
  type: 'session';
  id: string;
  sid: string;
}

interface IntentTokenPayload extends SignedPayload {
  type: 'intent';
  id: string;
  sid: string;
  category: string;
  methodId: string;
}

const TRX_ID_REGEX = /^[A-Z0-9._-]{4,64}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = String(body?.id || '').trim();
    const sessionToken = body?.sessionToken;
    const intentToken = body?.intentToken;
    const rawTrx = String(body?.trxId || '').trim().toUpperCase();

    if (!TRX_ID_REGEX.test(rawTrx)) {
      return NextResponse.json(
        { error: 'সঠিক ও পূর্ণাঙ্গ TRXN ID প্রদান করুন (কমপক্ষে ৪ অক্ষর)' },
        { status: 400 }
      );
    }

    const sessionCheck = verifyPaymentToken<SessionTokenPayload>(sessionToken, 'session');
    if (!sessionCheck.valid) {
      return NextResponse.json(
        { error: sessionCheck.reason === 'expired' ? 'পেমেন্ট সেশনের সময়সীমা উত্তীর্ণ হয়েছে' : 'অবৈধ পেমেন্ট সেশন' },
        { status: sessionCheck.reason === 'expired' ? 410 : 403 }
      );
    }

    const intentCheck = verifyPaymentToken<IntentTokenPayload>(intentToken, 'intent');
    if (!intentCheck.valid) {
      return NextResponse.json(
        { error: intentCheck.reason === 'expired' ? 'পেমেন্ট সেশনের সময়সীমা উত্তীর্ণ হয়েছে' : 'ধাপ যাচাই ব্যর্থ হয়েছে' },
        { status: intentCheck.reason === 'expired' ? 410 : 403 }
      );
    }

    if (
      sessionCheck.payload.id !== id ||
      intentCheck.payload.id !== id ||
      intentCheck.payload.sid !== sessionCheck.payload.sid
    ) {
      return NextResponse.json({ error: 'নিরাপত্তা যাচাই ব্যর্থ হয়েছে' }, { status: 403 });
    }

    const [verified, settings, trxIndexSnap] = await Promise.all([
      getVerifiedPaymentLink(id),
      getServerPaymentSettings(),
      adminDb.ref(`payment_trx_index/${rawTrx}`).once('value')
    ]);

    if (!verified.ok) {
      return NextResponse.json({ error: 'অকার্যকর পেমেন্ট লিংক' }, { status: 404 });
    }

    const { link } = verified;
    const now = Date.now();

    if (now > link.expiresAt) {
      return NextResponse.json({ error: 'এই পেমেন্ট লিংকের মেয়াদ উত্তীর্ণ হয়েছে' }, { status: 410 });
    }

    if (link.status !== 'pending') {
      return NextResponse.json(
        { error: 'এই পেমেন্ট লিংকে ইতিমধ্যে ট্রানজেকশন জমা দেওয়া হয়েছে' },
        { status: 409 }
      );
    }

    const channelCheck = validateActivePaymentChannel(
      settings,
      intentCheck.payload.category,
      intentCheck.payload.methodId
    );
    if (!channelCheck.valid) {
      return NextResponse.json({ error: channelCheck.error }, { status: 400 });
    }

    if (trxIndexSnap.exists()) {
      const existingOwner = trxIndexSnap.val()?.linkId;
      if (existingOwner && existingOwner !== id) {
        return NextResponse.json(
          { error: 'এই TRXN ID টি ইতিমধ্যে অন্য একটি পেমেন্টে ব্যবহৃত হয়েছে' },
          { status: 409 }
        );
      }
    }

    const linkRef = adminDb.ref(`payment_links/${id}`);
    const txResult = await linkRef.transaction((current) => {
      if (current === null) return null;
      if (current.deleted === true) return;
      if (current.status !== 'pending') return;
      if (Date.now() > Number(current.expiresAt || 0)) return;
      return {
        ...current,
        status: 'pending_verification',
        paymentStatus: 'pending_verification',
        trxId: rawTrx,
        paymentMethod: channelCheck.channelLabel,
        paymentCategory: intentCheck.payload.category,
        paymentMethodId: intentCheck.payload.methodId,
        paidAmount: link.amount,
        submittedAt: now,
        rejectionReason: null,
        updatedAt: now
      };
    });

    if (!txResult.committed || !txResult.snapshot?.exists()) {
      return NextResponse.json(
        { error: 'পেমেন্টটি আর সাবমিট করা যাচ্ছে না (ইতিমধ্যে জমা হয়েছে অথবা মেয়াদ শেষ)' },
        { status: 409 }
      );
    }

    await adminDb.ref(`payment_trx_index/${rawTrx}`).set({
      linkId: id,
      submittedAt: now
    });

    return NextResponse.json({
      success: true,
      paymentId: id,
      status: 'pending_verification',
      trxId: rawTrx,
      paymentMethod: channelCheck.channelLabel,
      amount: link.amount
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'পেমেন্ট সাবমিট করতে সমস্যা হয়েছে' }, { status: 500 });
  }
}
