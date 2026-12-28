// Simple JWT-like session tokens using Web Crypto
// Edge-compatible — no Node.js native modules

function getEffectiveSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET environment variable is required in production",
    );
  }
  return secret || "shodenza-dev-secret-not-for-production-use";
}
const TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

async function hmacSign(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const secret = getEffectiveSecret();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time string comparison to prevent timing attacks */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  let result = 0;
  for (let i = 0; i < bufA.length; i++) {
    result |= bufA[i] ^ bufB[i];
  }
  return result === 0;
}

export async function createSessionToken(
  payload: SessionPayload,
): Promise<string> {
  const data = {
    ...payload,
    exp: Date.now() + TOKEN_EXPIRY,
  };
  const encoded = btoa(JSON.stringify(data));
  const signature = await hmacSign(encoded);
  return `${encoded}.${signature}`;
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature) return null;

    const expectedSig = await hmacSign(encoded);
    if (!timingSafeEqual(signature, expectedSig)) return null;

    const data = JSON.parse(atob(encoded));
    if (data.exp < Date.now()) return null;

    return {
      userId: data.userId,
      email: data.email,
      role: data.role,
      name: data.name,
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: TOKEN_EXPIRY / 1000,
  };
}
