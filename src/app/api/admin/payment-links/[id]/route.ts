import { NextResponse } from 'next/server';
import { adminDb } from '../../../../../lib/firebase-admin';
import { isValidPaymentHashFormat, verifyAdminRequest } from '../../../../../lib/paymentCrypto';
import { getVerifiedPaymentLink } from '../../../../../lib/paymentServer';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    if (!isValidPaymentHashFormat(id)) {
      return NextResponse.json({ error: 'Invalid payment link ID' }, { status: 400 });
    }

    const verified = await getVerifiedPaymentLink(id);
    if (!verified.ok) {
      return NextResponse.json({ error: 'Payment link not found' }, { status: 404 });
    }

    const body = await req.json();
    const action = String(body?.action || '');
    const now = Date.now();
    const linkRef = adminDb.ref(`payment_links/${id}`);

    if (action === 'verify') {
      await linkRef.update({
        status: 'verified',
        paymentStatus: 'verified',
        verifiedAt: now,
        rejectionReason: null,
        updatedAt: now
      });
      return NextResponse.json({ success: true, status: 'verified' });
    }

    if (action === 'reject') {
      const reason = String(body?.reason || '').trim() || 'প্রদত্ত TrxID অনুযায়ী টাকা পাওয়া যায়নি';
      await linkRef.update({
        status: 'rejected',
        paymentStatus: 'rejected',
        rejectionReason: reason,
        rejectedAt: now,
        verifiedAt: null,
        updatedAt: now
      });
      return NextResponse.json({ success: true, status: 'rejected', rejectionReason: reason });
    }

    if (action === 'revert') {
      const nextStatus = verified.link.trxId ? 'pending_verification' : 'pending';
      await linkRef.update({
        status: nextStatus,
        paymentStatus: nextStatus,
        rejectionReason: null,
        verifiedAt: null,
        updatedAt: now
      });
      return NextResponse.json({ success: true, status: nextStatus });
    }

    if (action === 'reopen') {
      const updates: Record<string, any> = {
        [`payment_links/${id}/status`]: 'pending',
        [`payment_links/${id}/paymentStatus`]: 'pending',
        [`payment_links/${id}/trxId`]: null,
        [`payment_links/${id}/paymentMethod`]: null,
        [`payment_links/${id}/paymentCategory`]: null,
        [`payment_links/${id}/paymentMethodId`]: null,
        [`payment_links/${id}/paidAmount`]: null,
        [`payment_links/${id}/submittedAt`]: null,
        [`payment_links/${id}/rejectionReason`]: null,
        [`payment_links/${id}/verifiedAt`]: null,
        [`payment_links/${id}/rejectedAt`]: null,
        [`payment_links/${id}/updatedAt`]: now
      };
      if (verified.link.trxId) {
        updates[`payment_trx_index/${verified.link.trxId}`] = null;
      }
      await adminDb.ref().update(updates);
      return NextResponse.json({ success: true, status: 'pending' });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to update link' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    if (!isValidPaymentHashFormat(id)) {
      return NextResponse.json({ error: 'Invalid payment link ID' }, { status: 400 });
    }

    const snap = await adminDb.ref(`payment_links/${id}`).once('value');
    const trxId = snap.exists() ? snap.val()?.trxId : null;

    const updates: Record<string, null> = {
      [`payment_links/${id}`]: null,
      [`payment_link_secrets/${id}`]: null
    };
    if (trxId) {
      updates[`payment_trx_index/${String(trxId).trim().toUpperCase()}`] = null;
    }

    await adminDb.ref().update(updates);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to delete payment link' }, { status: 500 });
  }
}
