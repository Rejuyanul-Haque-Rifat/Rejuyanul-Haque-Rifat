import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { signPaymentToken } from '../../../../../lib/paymentCrypto';
import { getServerPaymentSettings, getVerifiedPaymentLink } from '../../../../../lib/paymentServer';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const [verified, settings] = await Promise.all([
      getVerifiedPaymentLink(id),
      getServerPaymentSettings()
    ]);

    if (!verified.ok) {
      return NextResponse.json({ validity: 'invalid' }, { status: 404 });
    }

    const { link } = verified;
    const now = Date.now();
    const publicLink = {
      id: link.id,
      headline: link.headline,
      tagline: link.tagline,
      clientName: link.clientName,
      amount: link.amount,
      status: link.status,
      paymentStatus: link.paymentStatus,
      trxId: link.trxId,
      paymentMethod: link.paymentMethod,
      paymentCategory: link.paymentCategory,
      paymentMethodId: link.paymentMethodId,
      paidAmount: link.paidAmount,
      rejectionReason: link.rejectionReason,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt,
      submittedAt: link.submittedAt,
      verifiedAt: link.verifiedAt,
      rejectedAt: link.rejectedAt
    };

    if (link.status === 'verified') {
      return NextResponse.json({
        validity: 'verified',
        link: publicLink,
        settings,
        serverNow: now
      });
    }

    if (link.status === 'pending_verification' || link.status === 'rejected') {
      return NextResponse.json({
        validity: 'pending_verification',
        link: publicLink,
        settings,
        serverNow: now
      });
    }

    if (now > link.expiresAt) {
      return NextResponse.json({
        validity: 'expired',
        expiredReason: 'link_expired',
        link: publicLink,
        settings,
        serverNow: now
      });
    }

    const sessionExpiresAt = Math.min(link.expiresAt, now + 10 * 60 * 1000);
    const sid = crypto.randomBytes(8).toString('hex');
    const sessionToken = signPaymentToken(
      'session',
      { id: link.id, sid },
      sessionExpiresAt
    );

    return NextResponse.json({
      validity: 'valid',
      link: publicLink,
      settings,
      sessionToken,
      sessionExpiresAt,
      serverNow: now
    });
  } catch (error: any) {
    return NextResponse.json(
      { validity: 'invalid', error: error?.message || 'Verification failed' },
      { status: 500 }
    );
  }
}
