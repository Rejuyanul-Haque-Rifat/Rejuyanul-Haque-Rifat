import crypto from 'crypto';
import { ADMIN_UID, adminAuth, getPaymentSigningSecret } from './firebase-admin';

const HASH_ID_REGEX = /^[a-f0-9]{32}$/;

export function generateUniquePaymentHash(): string {
  const secret = getPaymentSigningSecret();
  const entropy = crypto.randomBytes(12).toString('hex');
  const tag = crypto.createHmac('sha256', secret).update(`pid:${entropy}`).digest('hex').slice(0, 8);
  return `${entropy}${tag}`;
}

export function isValidPaymentHashFormat(id: string): boolean {
  if (!id || !HASH_ID_REGEX.test(id)) return false;
  const entropy = id.slice(0, 24);
  const tag = id.slice(24);
  const secret = getPaymentSigningSecret();
  const expectedTag = crypto.createHmac('sha256', secret).update(`pid:${entropy}`).digest('hex').slice(0, 8);
  return crypto.timingSafeEqual(Buffer.from(tag, 'utf8'), Buffer.from(expectedTag, 'utf8'));
}

export function computeLinkIntegrityHash(link: {
  id: string;
  amount: number;
  headline: string;
  tagline: string;
  clientName?: string;
  createdAt: number;
  expiresAt: number;
}): string {
  const secret = getPaymentSigningSecret();
  const canonical = [
    'v1',
    link.id,
    String(Number(link.amount)),
    String(link.headline || ''),
    String(link.tagline || ''),
    String(link.clientName || ''),
    String(Number(link.createdAt)),
    String(Number(link.expiresAt))
  ].join('|');
  return crypto.createHmac('sha256', secret).update(canonical).digest('hex');
}

export function verifyLinkIntegrityHash(
  link: {
    id: string;
    amount: number;
    headline: string;
    tagline: string;
    clientName?: string;
    createdAt: number;
    expiresAt: number;
  },
  storedIntegrityHash: unknown
): boolean {
  if (typeof storedIntegrityHash !== 'string' || storedIntegrityHash.length !== 64) {
    return false;
  }
  const expected = computeLinkIntegrityHash(link);
  if (storedIntegrityHash.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(storedIntegrityHash, 'utf8'), Buffer.from(expected, 'utf8'));
}

export interface SignedPayload {
  type: 'session' | 'intent';
  iat: number;
  exp: number;
  [key: string]: unknown;
}

export function signPaymentToken(
  type: 'session' | 'intent',
  data: Record<string, unknown>,
  expMs: number
): string {
  const secret = getPaymentSigningSecret();
  const payload: SignedPayload = {
    ...data,
    type,
    iat: Date.now(),
    exp: expMs
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(`tok:${encodedPayload}`).digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyPaymentToken<T extends SignedPayload>(
  token: unknown,
  expectedType: 'session' | 'intent'
): { valid: boolean; payload?: T; reason?: 'invalid' | 'expired' } {
  if (typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, reason: 'invalid' };
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'invalid' };
  }
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return { valid: false, reason: 'invalid' };
  }
  const secret = getPaymentSigningSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(`tok:${encodedPayload}`).digest('base64url');
  if (providedSig.length !== expectedSig.length) {
    return { valid: false, reason: 'invalid' };
  }
  const sigMatches = crypto.timingSafeEqual(Buffer.from(providedSig, 'utf8'), Buffer.from(expectedSig, 'utf8'));
  if (!sigMatches) {
    return { valid: false, reason: 'invalid' };
  }
  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as T;
    if (!parsed || parsed.type !== expectedType || typeof parsed.exp !== 'number') {
      return { valid: false, reason: 'invalid' };
    }
    if (Date.now() > parsed.exp) {
      return { valid: false, reason: 'expired' };
    }
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, reason: 'invalid' };
  }
}

export async function verifyAdminRequest(req: Request): Promise<{ uid: string; email?: string } | null> {
  const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (decoded.uid !== ADMIN_UID) {
      return null;
    }
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    return null;
  }
}
