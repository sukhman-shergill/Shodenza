/**
 * Shodenza PUF-bound device client (reference implementation).
 *
 * This is the "device side" of the PUF-Bound Sensing & Gateway Layer
 * (patent §2.2 layer 2), meant to run wherever the physical sensor operator
 * is — today that's this Node CLI; on real ESP32 hardware the equivalent
 * logic (src/lib/science/fuzzy-extractor.ts's algorithm, ported to C++)
 * would run in firmware and read actual uninitialized SRAM at cold boot for
 * its noisy source. Until that hardware exists, this CLI uses the OS CSPRNG
 * as the one-time noisy enrollment source — a legitimate software identity,
 * not a fabricated sensor reading. It never invents environmental values:
 * every temperature/humidity/soil reading you submit with it must be a real
 * measurement you provide on the command line.
 *
 * Usage:
 *   npx tsx scripts/device-client.ts enroll --device-id FIELD-01
 *   npx tsx scripts/device-client.ts submit --device-id FIELD-01 --batch TA-XXXX \
 *     --temperature 24.5 --humidity 60 --soil-moisture 32 --soil-ph 6.8 \
 *     --lat 30.7333 --lng 76.7794
 *
 * Enrollment writes a local secret file (the on-device state a real
 * microcontroller would hold in flash) to ~/.shodenza/<device-id>.json and
 * registers only the public key with the server via POST /api/devices.
 */

import { randomBytes, randomUUID } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";
import {
  canonicalTelemetryBytes,
  deriveDeviceKeyPair,
  generateFuzzyExtractor,
  reproduceFuzzyExtractor,
} from "../src/lib/science/fuzzy-extractor";

const API_BASE = process.env.SHODENZA_API_BASE || "http://localhost:3000";
const STATE_DIR = join(homedir(), ".shodenza");

interface DeviceState {
  deviceId: string;
  helperHex: string;
  codewordLengthBits: number;
  /**
   * The one-time noisy source captured at enrollment, hex-encoded. Real PUF
   * hardware would re-sample a fresh (slightly noisy) physical reading on
   * every boot and rely on the fuzzy extractor's error correction to land
   * on the same seed; a software-only identity has no physical noise to
   * resample, so we persist the exact source bytes here and replay them —
   * the fuzzy-extractor math still runs for real, it just never needs to
   * correct any bit errors in this software-only mode.
   */
  noisySourceHex: string;
}

function stateFile(deviceId: string) {
  return join(STATE_DIR, `${deviceId}.json`);
}

function parseArgs(argv: string[]) {
  const args: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      args[key] = argv[i + 1];
      i++;
    }
  }
  return args;
}

async function enroll(deviceId: string) {
  if (!existsSync(STATE_DIR)) mkdirSync(STATE_DIR, { recursive: true });

  // One-time noisy source. On real hardware: bits sampled from
  // uninitialized SRAM at cold boot. Here: OS CSPRNG (still a real, unique
  // 256-bit value — just not derived from silicon physical variation).
  const noisySource = randomBytes(64);
  const { seed, helperHex } = generateFuzzyExtractor(noisySource);
  const keyPair = deriveDeviceKeyPair(seed);

  const state: DeviceState = {
    deviceId,
    helperHex,
    codewordLengthBits: 256 * 5,
    noisySourceHex: noisySource.toString("hex"),
  };
  writeFileSync(stateFile(deviceId), JSON.stringify(state, null, 2));

  const res = await fetch(`${API_BASE}/api/devices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deviceId,
      publicKeyHex: keyPair.publicKeyDerHex,
      secureSketchHelperData: { helperHex, codewordLengthBits: state.codewordLengthBits },
    }),
  });
  const json = await res.json();
  if (!res.ok) {
    console.error("Enrollment failed:", json.error);
    process.exit(1);
  }
  console.log(`Device '${deviceId}' enrolled. Public key: ${keyPair.publicKeyDerHex}`);
  console.log(`Local secret state saved to ${stateFile(deviceId)} — keep this private.`);
}

async function submit(args: Record<string, string>) {
  const deviceId = args["device-id"];
  if (!deviceId) throw new Error("--device-id is required");
  if (!existsSync(stateFile(deviceId))) {
    throw new Error(`Device '${deviceId}' has not been enrolled on this machine. Run 'enroll' first.`);
  }
  const state: DeviceState = JSON.parse(readFileSync(stateFile(deviceId), "utf-8"));

  // Replay the same noisy source captured at enrollment (see the
  // DeviceState doc comment for why) through the real fuzzy-extractor
  // reproduction path to recover the identical signing key.
  const noisySource = Buffer.from(state.noisySourceHex, "hex");
  const seed = reproduceFuzzyExtractor(noisySource, state.helperHex);
  const keyPair = deriveDeviceKeyPair(seed);

  const payload = {
    temperature: args.temperature ? Number(args.temperature) : undefined,
    humidity: args.humidity ? Number(args.humidity) : undefined,
    soilMoisture: args["soil-moisture"] ? Number(args["soil-moisture"]) : undefined,
    soilPh: args["soil-ph"] ? Number(args["soil-ph"]) : undefined,
    nitrogen: args.nitrogen ? Number(args.nitrogen) : undefined,
    phosphorus: args.phosphorus ? Number(args.phosphorus) : undefined,
    potassium: args.potassium ? Number(args.potassium) : undefined,
  };
  const geoLat = args.lat ? Number(args.lat) : undefined;
  const geoLng = args.lng ? Number(args.lng) : undefined;
  const nonce = randomUUID();

  const canonicalBytes = canonicalTelemetryBytes({
    deviceId,
    batchId: args.batch ?? null,
    payload,
    geoLat,
    geoLng,
    nonce,
  });
  const signatureHex = keyPair.sign(canonicalBytes);

  const res = await fetch(`${API_BASE}/api/telemetry`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deviceId,
      batchId: args.batch,
      payload,
      geoLat,
      geoLng,
      nonce,
      signatureHex,
    }),
  });
  const json = await res.json();
  if (!res.ok) {
    console.error("Telemetry submission failed:", json.error);
    process.exit(1);
  }
  console.log("Telemetry accepted:", json.data);
}

async function main() {
  const [, , command, ...rest] = process.argv;
  const args = parseArgs(rest);

  if (command === "enroll") {
    const deviceId = args["device-id"];
    if (!deviceId) throw new Error("--device-id is required");
    await enroll(deviceId);
  } else if (command === "submit") {
    await submit(args);
  } else {
    console.log("Usage: device-client.ts <enroll|submit> --device-id <id> [...]");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
