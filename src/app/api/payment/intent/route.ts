import { NextResponse } from 'next/server';
import { signPaymentToken, verifyPaymentToken, type SignedPayload } from '../../../../lib/paymentCrypto';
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = String(body?.id || '').trim();
    const sessionToken = body?.sessionToken;
    const category = String(body?.category || '').trim();
    const methodId = String(body?.methodId || '').trim();
    const copiedNumber = Boolean(body?.copiedNumber);
    const copiedAmount = Boolean(body?.copiedAmount);

    const sessionCheck = verifyPaymentToken<SessionTokenPayload>(sessionToken, 'session');
    if (!sessionCheck.valid) {
      return NextResponse.json(
        { error: sessionCheck.reason === 'expired' ? 'পেমেন্ট সেশনের সময় শেষ হয়েছে' : 'অবৈধ পেমেন্ট সেশন' },
        { status: sessionCheck.reason === 'expired' ? 410 : 403 }
      );
    }

    if (sessionCheck.payload.id !== id) {
      return NextResponse.json({ error: 'অবৈধ পেমেন্ট রেফারেন্স' }, { status: 403 });
    }

    const [verified, settings] = await Promise.all([
      getVerifiedPaymentLink(id),
      getServerPaymentSettings()
    ]);

    if (!verified.ok) {
      return NextResponse.json({ error: 'অকার্যকর পেমেন্ট লিংক' }, { status: 404 });
    }

    const { link } = verified;
    const now = Date.now();
    if (link.status !== 'pending') {
      return NextResponse.json({ error: 'এই পেমেন্ট লিংকে ইতিমধ্যে তথ্য জমা দেওয়া হয়েছে' }, { status: 409 });
    }
    if (now > link.expiresAt) {
      return NextResponse.json({ error: 'এই পেমেন্ট লিংকের মেয়াদ শেষ হয়ে গেছে' }, { status: 410 });
    }

    const channelCheck = validateActivePaymentChannel(settings, category, methodId);
    if (!channelCheck.valid) {
      return NextResponse.json({ error: channelCheck.error }, { status: 400 });
    }

    if (!copiedAmount || (!channelCheck.isBanglaQr && !copiedNumber)) {
      return NextResponse.json(
        { error: 'পরবর্তী ধাপে যেতে নম্বর ও টাকার পরিমাণ কপি করুন' },
        { status: 400 }
      );
    }

    const intentToken = signPaymentToken(
      'intent',
      {
        id: link.id,
        sid: sessionCheck.payload.sid,
        category,
        methodId
      },
      sessionCheck.payload.exp
    );

    return NextResponse.json({
      success: true,
      intentToken,
      sessionExpiresAt: sessionCheck.payload.exp
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Intent verification failed' }, { status: 500 });
  }
}
