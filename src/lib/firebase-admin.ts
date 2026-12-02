import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getDatabase } from 'firebase-admin/database';
import { getAuth } from 'firebase-admin/auth';
import crypto from 'crypto';

const DEFAULT_DATABASE_URL = 'https://rejuyanul-haque-rifat-default-rtdb.firebaseio.com';
export const ADMIN_UID = process.env.ADMIN_UID || process.env.NEXT_PUBLIC_ADMIN_UID || 'JxJ2utUHsve05zs9Kjhmnb1lipl2';

function getAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'rejuyanul-haque-rifat';
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
  const rawPrivateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY;
  const privateKey = rawPrivateKey
    ? rawPrivateKey.replace(/^"|"$/g, '').replace(/\\n/g, '\n').trim()
    : undefined;
  const databaseURL = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || process.env.FIREBASE_DATABASE_URL || DEFAULT_DATABASE_URL;

  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      databaseURL,
    });
  }

  return initializeApp({
    projectId,
    databaseURL,
  });
}

const adminApp = getAdminApp();
const adminDb = getDatabase(adminApp);
const adminAuth = getAuth(adminApp);

export function getPaymentSigningSecret(): string {
  if (process.env.PAYMENT_SIGNING_SECRET) {
    return process.env.PAYMENT_SIGNING_SECRET;
  }
  const keyMaterial =
    process.env.FIREBASE_ADMIN_PRIVATE_KEY ||
    process.env.FIREBASE_PRIVATE_KEY ||
    `${ADMIN_UID}:${process.env.FIREBASE_ADMIN_CLIENT_EMAIL || 'rejuyanul-haque-rifat'}`;
  return crypto.createHash('sha256').update(`rifat_payment_hmac_v1:${keyMaterial}`).digest('hex');
}

export { adminApp, adminDb, adminAuth };
