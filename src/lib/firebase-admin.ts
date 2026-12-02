import crypto from 'crypto';

const DEFAULT_DATABASE_URL = 'https://rejuyanul-haque-rifat-default-rtdb.firebaseio.com';
const DEFAULT_PROJECT_ID = 'rejuyanul-haque-rifat';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SECURE_TOKEN_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const RTDB_SCOPES =
  'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email';

export const ADMIN_UID =
  process.env.ADMIN_UID || process.env.NEXT_PUBLIC_ADMIN_UID || 'JxJ2utUHsve05zs9Kjhmnb1lipl2';

interface ServiceAccountConfig {
  projectId: string;
  clientEmail?: string;
  privateKey?: string;
}

interface DataSnapshotLike {
  exists: () => boolean;
  val: () => any;
}

interface TransactionResultLike {
  committed: boolean;
  snapshot: DataSnapshotLike;
}

let cachedAccessToken: { token: string; expiresAt: number; cacheKey: string } | null = null;
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

function normalizePrivateKey(raw?: string): string | undefined {
  if (!raw) return undefined;
  let key = raw.trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }
  key = key.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n').trim();
  return key || undefined;
}

function tryParseServiceAccountJson(raw?: string): Partial<ServiceAccountConfig> | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(trimmed);
    return {
      projectId: parsed.project_id || parsed.projectId,
      clientEmail: parsed.client_email || parsed.clientEmail,
      privateKey: normalizePrivateKey(parsed.private_key || parsed.privateKey)
    };
  } catch {
    return null;
  }
}

function resolveServiceAccount(): ServiceAccountConfig {
  const defaultProjectId =
    process.env.FIREBASE_ADMIN_PROJECT_ID ||
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    DEFAULT_PROJECT_ID;

  const jsonCandidates = [
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY,
    process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT,
    process.env.FIREBASE_ADMIN_CREDENTIALS,
    process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON,
    process.env.FIREBASE_ADMIN_PRIVATE_KEY
  ];

  for (const candidate of jsonCandidates) {
    const parsed = tryParseServiceAccountJson(candidate);
    if (parsed && parsed.clientEmail && parsed.privateKey) {
      return {
        projectId: parsed.projectId || defaultProjectId,
        clientEmail: parsed.clientEmail,
        privateKey: parsed.privateKey
      };
    }
  }

  return {
    projectId: defaultProjectId,
    clientEmail: (process.env.FIREBASE_ADMIN_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL || '').trim() || undefined,
    privateKey: normalizePrivateKey(
      process.env.FIREBASE_ADMIN_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY
    )
  };
}

function getDatabaseUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
    process.env.FIREBASE_DATABASE_URL ||
    DEFAULT_DATABASE_URL;
  return url.replace(/\/+$/, '');
}

async function getAdminAccessToken(): Promise<string> {
  const { clientEmail, privateKey } = resolveServiceAccount();
  if (!clientEmail || !privateKey) {
    throw new Error(
      'Firebase Admin credentials (FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY) সার্ভারে কনফিগার করা নেই'
    );
  }

  const cacheKey = `${clientEmail}:${privateKey.length}`;
  if (
    cachedAccessToken &&
    cachedAccessToken.cacheKey === cacheKey &&
    cachedAccessToken.expiresAt > Date.now() + 60_000
  ) {
    return cachedAccessToken.token;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' }), 'utf8').toString('base64url');
  const claimB64 = Buffer.from(
    JSON.stringify({
      iss: clientEmail,
      scope: RTDB_SCOPES,
      aud: GOOGLE_TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600
    }),
    'utf8'
  ).toString('base64url');

  const unsignedJwt = `${headerB64}.${claimB64}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedJwt);
  const signatureB64 = signer.sign(privateKey, 'base64url');
  const assertion = `${unsignedJwt}.${signatureB64}`;

  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    }),
    cache: 'no-store'
  });

  const tokenPayload = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenPayload?.access_token) {
    throw new Error(
      tokenPayload?.error_description ||
        tokenPayload?.error ||
        `Failed to obtain Firebase Admin access token (${tokenRes.status})`
    );
  }

  const expiresInSec = Number(tokenPayload.expires_in || 3600);
  cachedAccessToken = {
    token: tokenPayload.access_token,
    expiresAt: Date.now() + expiresInSec * 1000,
    cacheKey
  };

  return cachedAccessToken.token;
}

function buildRtdbUrl(path: string, accessToken: string): string {
  const cleanPath = path.replace(/^\/+|\/+$/g, '');
  const jsonPath = cleanPath ? `/${cleanPath}.json` : '/.json';
  return `${getDatabaseUrl()}${jsonPath}?access_token=${encodeURIComponent(accessToken)}`;
}

async function fetchRtdb(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const accessToken = await getAdminAccessToken();
  const url = buildRtdbUrl(path, accessToken);
  return fetch(url, {
    ...init,
    cache: 'no-store'
  });
}

function makeSnapshot(value: any): DataSnapshotLike {
  return {
    exists: () => value !== null && value !== undefined,
    val: () => value
  };
}

function createRtdbRef(refPath = '') {
  return {
    async once(_eventType: 'value'): Promise<DataSnapshotLike> {
      const res = await fetchRtdb(refPath, { method: 'GET' });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Firebase RTDB read failed (${res.status}): ${text}`);
      }
      const data = await res.json();
      return makeSnapshot(data);
    },

    async set(value: any): Promise<void> {
      const res = await fetchRtdb(refPath, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value ?? null)
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Firebase RTDB write failed (${res.status}): ${text}`);
      }
    },

    async update(updates: Record<string, any>): Promise<void> {
      const res = await fetchRtdb(refPath, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Firebase RTDB update failed (${res.status}): ${text}`);
      }
    },

    async transaction(updateFn: (current: any) => any): Promise<TransactionResultLike> {
      for (let attempt = 0; attempt < 5; attempt++) {
        const readRes = await fetchRtdb(refPath, {
          method: 'GET',
          headers: { 'X-Firebase-ETag': 'true' }
        });
        if (!readRes.ok) {
          const text = await readRes.text().catch(() => '');
          throw new Error(`Firebase RTDB transaction read failed (${readRes.status}): ${text}`);
        }
        const etag = readRes.headers.get('etag') || '';
        const current = await readRes.json();
        const nextValue = updateFn(current);

        if (nextValue === undefined) {
          return { committed: false, snapshot: makeSnapshot(current) };
        }
        if (current === null && nextValue === null) {
          return { committed: false, snapshot: makeSnapshot(null) };
        }

        const writeRes = await fetchRtdb(refPath, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'If-Match': etag
          },
          body: JSON.stringify(nextValue ?? null)
        });

        if (writeRes.status === 412) {
          continue;
        }
        if (!writeRes.ok) {
          const text = await writeRes.text().catch(() => '');
          throw new Error(`Firebase RTDB transaction write failed (${writeRes.status}): ${text}`);
        }

        const saved = await writeRes.json();
        return { committed: true, snapshot: makeSnapshot(saved) };
      }

      return { committed: false, snapshot: makeSnapshot(null) };
    }
  };
}

async function getGooglePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  if (!forceRefresh && cachedCerts && cachedCerts.expiresAt > Date.now() + 30_000) {
    return cachedCerts.certs;
  }

  const res = await fetch(SECURE_TOKEN_CERTS_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase auth certificates (${res.status})`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = {
    certs,
    expiresAt: Date.now() + maxAgeSec * 1000
  };
  return certs;
}

export const adminDb = {
  ref(path = '') {
    return createRtdbRef(path);
  }
};

export const adminAuth = {
  async verifyIdToken(idToken: string): Promise<{ uid: string; email?: string; [key: string]: unknown }> {
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      throw new Error('Malformed Firebase ID token');
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));

    if (header?.alg !== 'RS256' || typeof header?.kid !== 'string' || !header.kid) {
      throw new Error('Invalid Firebase ID token header');
    }

    let certs = await getGooglePublicCerts(false);
    let certPem = certs[header.kid];
    if (!certPem) {
      certs = await getGooglePublicCerts(true);
      certPem = certs[header.kid];
    }
    if (!certPem) {
      throw new Error('Unknown Firebase ID token key ID');
    }

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    const isValidSig = verifier.verify(certPem, Buffer.from(signatureB64, 'base64url'));
    if (!isValidSig) {
      throw new Error('Invalid Firebase ID token signature');
    }

    const { projectId } = resolveServiceAccount();
    const nowSec = Math.floor(Date.now() / 1000);

    if (payload?.aud !== projectId) {
      throw new Error('Firebase ID token audience mismatch');
    }
    if (payload?.iss !== `https://securetoken.google.com/${projectId}`) {
      throw new Error('Firebase ID token issuer mismatch');
    }
    if (typeof payload?.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
      throw new Error('Invalid Firebase ID token subject');
    }
    if (typeof payload?.exp !== 'number' || payload.exp <= nowSec) {
      throw new Error('Firebase ID token expired');
    }
    if (typeof payload?.iat !== 'number' || payload.iat > nowSec + 300) {
      throw new Error('Firebase ID token issued in the future');
    }
    if (
      payload?.auth_time !== undefined &&
      (typeof payload.auth_time !== 'number' || payload.auth_time > nowSec + 300)
    ) {
      throw new Error('Firebase ID token auth_time in the future');
    }

    return {
      ...payload,
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : undefined
    };
  }
};

export function getPaymentSigningSecret(): string {
  if (process.env.PAYMENT_SIGNING_SECRET) {
    return process.env.PAYMENT_SIGNING_SECRET;
  }
  const sa = resolveServiceAccount();
  const keyMaterial =
    process.env.FIREBASE_ADMIN_PRIVATE_KEY ||
    process.env.FIREBASE_PRIVATE_KEY ||
    sa.privateKey ||
    `${ADMIN_UID}:${sa.clientEmail || 'rejuyanul-haque-rifat'}`;
  return crypto.createHash('sha256').update(`rifat_payment_hmac_v1:${keyMaterial}`).digest('hex');
}
