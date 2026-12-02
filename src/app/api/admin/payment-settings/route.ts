import { NextResponse } from 'next/server';
import { adminDb } from '../../../../lib/firebase-admin';
import { verifyAdminRequest } from '../../../../lib/paymentCrypto';
import { normalizePaymentSettings } from '../../../../lib/paymentDefaults';
import { getServerPaymentSettings } from '../../../../lib/paymentServer';

export async function GET(req: Request) {
  try {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await getServerPaymentSettings();
    return NextResponse.json({ settings });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const current = await getServerPaymentSettings();
    const merged = normalizePaymentSettings({
      methods: { ...current.methods, ...(body?.methods || {}) },
      banks: { ...current.banks, ...(body?.banks || {}) },
      banglaQrUrl: body?.banglaQrUrl !== undefined ? body.banglaQrUrl : current.banglaQrUrl,
      banglaQrInstruction:
        body?.banglaQrInstruction !== undefined ? body.banglaQrInstruction : current.banglaQrInstruction,
      updatedAt: Date.now()
    });

    await adminDb.ref('payment_settings').set(merged);
    return NextResponse.json({ success: true, settings: merged });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to save settings' }, { status: 500 });
  }
}
