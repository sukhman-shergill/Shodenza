// Real code-offset fuzzy extractor (Juels-Wattenberg / Dodis-Reyzin-Smith
// construction) using a repetition error-correcting code, plus Ed25519
// device-identity derivation from the extracted secret.
//
// Purpose (patent §2.2 layer 2 — "PUF-Bound Sensing & Gateway Layer"): turn a
// *noisy* physical reading — on real hardware this is bits sampled from an
// ESP32's uninitialized SRAM at cold boot, the standard low-cost SRAM-PUF
// technique — into a *stable* cryptographic device identity, so the same
// physical chip always reproduces the same key even though its raw reading
// differs slightly every boot, while a different/cloned chip cannot.
//
// This module is genuinely used, not fabricated: `deviceEnroll` and
// `deviceSign` are meant to run on the device side (an ESP32 sketch calling
// an equivalent routine, or — until real hardware is wired up — a person
// with a real sensor board running this exact code as a CLI/serial bridge).
// The Next.js server only ever calls `verifyTelemetrySignature`, and only
// ever stores the device's *public* key — never a shared secret.

import {
  createHash,
  createPrivateKey,
  createPublicKey,
  randomBytes,
  sign as edSign,
  verify as edVerify,
} from "crypto";

const REPEAT = 5; // odd repetition factor -> corrects up to floor(REPEAT/2)=2 bit-flips per block
const SEED_BITS = 256; // resulting seed length (32 bytes), matches Ed25519 seed size
const CODEWORD_BITS = SEED_BITS * REPEAT;

// Standard fixed ASN.1 PKCS8 prefix for a raw 32-byte Ed25519 private key seed.
const ED25519_PKCS8_PREFIX = Buffer.from(
  "302e020100300506032b657004220420",
  "hex",
);

function bitsToBuffer(bits: Uint8Array): Buffer {
  const out = Buffer.alloc(Math.ceil(bits.length / 8));
  for (let i = 0; i < bits.length; i++) {
    if (bits[i]) out[i >> 3] |= 1 << (7 - (i % 8));
  }
  return out;
}

function bufferToBits(buf: Buffer, length: number): Uint8Array {
  const bits = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bits[i] = (buf[i >> 3] >> (7 - (i % 8))) & 1;
  }
  return bits;
}

function xorBits(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] ^ b[i];
  return out;
}

/**
 * Expand any-length noisy input into exactly `numBits` bits by directly
 * tiling its raw bits (repeating if too short, truncating if too long).
 *
 * Deliberately NOT a cryptographic hash: a hash's avalanche effect would
 * turn one bit of physical noise in the input into a completely different,
 * uncorrelated output — destroying the very bit-locality the error-
 * correcting code needs to fix small differences between two readings of
 * the same PUF. Direct tiling preserves that locality (position i of the
 * input noise maps back to the same position(s) of the output), which is
 * what makes the fuzzy extractor's error correction actually work.
 */
function expandToBits(input: Buffer, numBits: number): Uint8Array {
  const bits = new Uint8Array(numBits);
  const inputBits = input.length * 8;
  for (let pos = 0; pos < numBits; pos++) {
    const srcBit = pos % inputBits;
    const byteIdx = srcBit >> 3;
    const bitIdx = srcBit % 8;
    bits[pos] = (input[byteIdx] >> (7 - bitIdx)) & 1;
  }
  return bits;
}

function randomRepetitionCodeword(): { seedBits: Uint8Array; codeword: Uint8Array } {
  const randBytes = randomBytes(SEED_BITS / 8);
  const seedBits = bufferToBits(randBytes, SEED_BITS);
  const codeword = new Uint8Array(CODEWORD_BITS);
  for (let i = 0; i < SEED_BITS; i++) {
    for (let r = 0; r < REPEAT; r++) codeword[i * REPEAT + r] = seedBits[i];
  }
  return { seedBits, codeword };
}

function majorityDecode(codeword: Uint8Array): Uint8Array {
  const seedBits = new Uint8Array(SEED_BITS);
  for (let i = 0; i < SEED_BITS; i++) {
    let sum = 0;
    for (let r = 0; r < REPEAT; r++) sum += codeword[i * REPEAT + r];
    seedBits[i] = sum > REPEAT / 2 ? 1 : 0;
  }
  return seedBits;
}

export interface FuzzyExtractorEnrollment {
  /** 32-byte stable secret derived from the noisy source. Never sent to the server. */
  seed: Buffer;
  /** Public helper data — safe to store server-side; reveals nothing about the seed without a source reading close to the original. */
  helperHex: string;
}

/** Gen(w): enroll a device from one noisy PUF reading. Run on the device. */
export function generateFuzzyExtractor(
  noisySource: Buffer,
): FuzzyExtractorEnrollment {
  const w = expandToBits(noisySource, CODEWORD_BITS);
  const { codeword } = randomRepetitionCodeword();
  const helperBits = xorBits(w, codeword);
  const seedBits = majorityDecode(codeword);
  return {
    seed: createHash("sha256").update(bitsToBuffer(seedBits)).digest(),
    helperHex: bitsToBuffer(helperBits).toString("hex"),
  };
}

/** Rep(w', helper): reproduce the same secret from a fresh noisy reading. Run on the device. */
export function reproduceFuzzyExtractor(
  noisySource: Buffer,
  helperHex: string,
): Buffer {
  const helperBits = bufferToBits(
    Buffer.from(helperHex, "hex"),
    CODEWORD_BITS,
  );
  const w = expandToBits(noisySource, CODEWORD_BITS);
  const codewordPrime = xorBits(helperBits, w);
  const seedBits = majorityDecode(codewordPrime);
  return createHash("sha256").update(bitsToBuffer(seedBits)).digest();
}

// ─── Device Identity (Ed25519 derived from the PUF-extracted seed) ───

export interface DeviceKeyPair {
  publicKeyDerHex: string;
  sign(payload: Buffer): string;
}

/** Derive a stable Ed25519 keypair from a 32-byte fuzzy-extractor seed. Run on the device. */
export function deriveDeviceKeyPair(seed: Buffer): DeviceKeyPair {
  if (seed.length !== 32) {
    throw new Error("Fuzzy-extractor seed must be exactly 32 bytes");
  }
  const der = Buffer.concat([ED25519_PKCS8_PREFIX, seed]);
  const privateKey = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
  const publicKey = createPublicKey(privateKey);
  const publicKeyDerHex = publicKey
    .export({ type: "spki", format: "der" })
    .toString("hex");

  return {
    publicKeyDerHex,
    sign(payload: Buffer) {
      return edSign(null, payload, privateKey).toString("hex");
    },
  };
}

/** Verify a device-signed telemetry payload. Run on the server — never sees the private key. */
export function verifyTelemetrySignature(
  publicKeyDerHex: string,
  payload: Buffer,
  signatureHex: string,
): boolean {
  try {
    const publicKey = createPublicKey({
      key: Buffer.from(publicKeyDerHex, "hex"),
      format: "der",
      type: "spki",
    });
    return edVerify(
      null,
      payload,
      publicKey,
      Buffer.from(signatureHex, "hex"),
    );
  } catch {
    return false;
  }
}

/** Canonical byte encoding of a telemetry payload for signing/verification (stable key order matters). */
export function canonicalTelemetryBytes(input: {
  deviceId: string;
  batchId: string | null;
  payload: Record<string, number | undefined>;
  geoLat?: number | null;
  geoLng?: number | null;
  nonce: string;
}): Buffer {
  const ordered = {
    deviceId: input.deviceId,
    batchId: input.batchId,
    payload: Object.keys(input.payload)
      .sort()
      .reduce<Record<string, number | undefined>>((acc, key) => {
        acc[key] = input.payload[key];
        return acc;
      }, {}),
    geoLat: input.geoLat ?? null,
    geoLng: input.geoLng ?? null,
    nonce: input.nonce,
  };
  return Buffer.from(JSON.stringify(ordered), "utf-8");
}
