import { herbChainAbi } from "@/lib/herbchain-abi";
import type { Chain } from "viem";
import {
  createPublicClient,
  createWalletClient,
  getAddress,
  http,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

const rpcUrl = process.env.BLOCKCHAIN_RPC_URL;
const contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS;
const privateKey = process.env.BLOCKCHAIN_SIGNER_PRIVATE_KEY;
const chainKey = (process.env.BLOCKCHAIN_CHAIN_KEY || "localhost")
  .toLowerCase()
  .trim();

const localhostChain = {
  id: 31337,
  name: "Hardhat Local",
  network: "localhost",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["http://localhost:8545"] },
    public: { http: ["http://localhost:8545"] },
  },
} as unknown as Chain;

const chainByKey: Record<string, Chain> = {
  localhost: localhostChain,
  hardhat: localhostChain,
};

const activeChain = chainByKey[chainKey] || localhostChain;

function toScaledGeo(value: number) {
  return BigInt(Math.round(value * 1_000_000));
}

function fromScaledGeo(value: bigint) {
  return Number(value) / 1_000_000;
}

function toQuantityGrams(quantity: number, unit: string) {
  if (unit === "g") return BigInt(Math.round(quantity));
  if (unit === "tonnes") return BigInt(Math.round(quantity * 1_000_000));
  return BigInt(Math.round(quantity * 1_000));
}

function getClients() {
  if (!rpcUrl || !contractAddress || !privateKey) {
    return null;
  }

  const normalizedKey = privateKey.startsWith("0x")
    ? privateKey
    : `0x${privateKey}`;
  const account = privateKeyToAccount(normalizedKey as Hex);

  const publicClient = createPublicClient({
    chain: activeChain,
    transport: http(rpcUrl),
  });

  const walletClient = createWalletClient({
    account,
    chain: activeChain,
    transport: http(rpcUrl),
  });

  return {
    publicClient,
    walletClient,
    account,
    contractAddress: getAddress(contractAddress),
  };
}

function getReadClient() {
  if (!rpcUrl || !contractAddress) return null;
  const publicClient = createPublicClient({
    chain: activeChain,
    transport: http(rpcUrl),
  });
  return { publicClient, contractAddress: getAddress(contractAddress) };
}

export function isHerbChainWriteConfigured() {
  return Boolean(rpcUrl && contractAddress && privateKey);
}

export function isHerbChainReadConfigured() {
  return Boolean(rpcUrl && contractAddress);
}

// ─── Read Functions ───

const statusLabels: Record<number, string> = {
  0: "Harvested",
  1: "InTransit",
  2: "AtLab",
  3: "Tested",
  4: "Certified",
  5: "Manufactured",
  6: "Dispatched",
};

const eventTypeLabels: Record<number, string> = {
  0: "Genesis",
  1: "Handover",
  2: "LabReceived",
  3: "LabTested",
  4: "LabCertified",
  5: "Manufactured",
  6: "QRGenerated",
  7: "Dispatched",
};

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  if (typeof value === "object" && value !== null)
    return value as UnknownRecord;
  return {};
}

function pickValue(container: unknown, index: number, key: string): unknown {
  if (Array.isArray(container)) return container[index];
  return asRecord(container)[key];
}

function toBigIntSafe(value: unknown): bigint {
  try {
    return BigInt(value as bigint | number | string);
  } catch {
    return BigInt(0);
  }
}

export interface OnChainBatch {
  batchId: string;
  herbName: string;
  herbVariety: string;
  harvestPhotoHash: string;
  quantity: number;
  harvestTimestamp: number;
  status: string;
  statusCode: number;
  exists: boolean;
  farmer: string;
  origin: { lat: number; lng: number; locationName: string };
}

export interface OnChainEvent {
  eventType: string;
  eventTypeCode: number;
  actor: string;
  actorRole: string;
  description: string;
  location: { lat: number; lng: number; locationName: string };
  timestamp: number;
  metadataHash: string;
}

export interface OnChainLabResult {
  lab: string;
  qualityScore: number;
  approved: boolean;
  testTimestamp: number;
  grade: string;
  certificateHash: string;
}

export async function readBatchOnChain(
  batchId: string,
): Promise<OnChainBatch | null> {
  const c = getReadClient();
  if (!c) return null;

  try {
    const result = (await c.publicClient.readContract({
      address: c.contractAddress,
      abi: herbChainAbi,
      functionName: "batches",
      args: [batchId],
    })) as unknown;

    // Contract returns either a tuple or a struct object depending on ABI encoding/viem version.
    const exists = Boolean(pickValue(result, 7, "exists"));
    if (!exists) return null; // exists = false

    const originRaw = pickValue(result, 9, "origin");
    const originTuple = Array.isArray(originRaw)
      ? originRaw
      : [
          pickValue(originRaw, 0, "latitude"),
          pickValue(originRaw, 1, "longitude"),
          pickValue(originRaw, 2, "locationName"),
        ];

    return {
      batchId: String(pickValue(result, 0, "batchId") ?? ""),
      herbName: String(pickValue(result, 1, "herbName") ?? ""),
      herbVariety: String(pickValue(result, 2, "herbVariety") ?? ""),
      harvestPhotoHash: String(pickValue(result, 3, "harvestPhotoHash") ?? ""),
      quantity: Number(pickValue(result, 4, "quantity") ?? 0),
      harvestTimestamp: Number(pickValue(result, 5, "harvestTimestamp") ?? 0),
      status:
        statusLabels[Number(pickValue(result, 6, "status") ?? 0)] || "Unknown",
      statusCode: Number(pickValue(result, 6, "status") ?? 0),
      exists: Boolean(pickValue(result, 7, "exists")),
      farmer: String(pickValue(result, 8, "farmer") ?? ""),
      origin: {
        lat: fromScaledGeo(toBigIntSafe(originTuple[0])),
        lng: fromScaledGeo(toBigIntSafe(originTuple[1])),
        locationName: String(originTuple[2] ?? ""),
      },
    };
  } catch {
    return null;
  }
}

export async function readBatchHistory(
  batchId: string,
): Promise<OnChainEvent[]> {
  const c = getReadClient();
  if (!c) return [];

  try {
    const result = (await c.publicClient.readContract({
      address: c.contractAddress,
      abi: herbChainAbi,
      functionName: "getBatchHistory",
      args: [batchId],
    })) as unknown;

    if (!Array.isArray(result)) return [];

    return result.map((eventRaw) => {
      const loc = pickValue(eventRaw, 4, "location");
      const locTuple = Array.isArray(loc)
        ? loc
        : [
            pickValue(loc, 0, "latitude"),
            pickValue(loc, 1, "longitude"),
            pickValue(loc, 2, "locationName"),
          ];

      const eventTypeCode = Number(pickValue(eventRaw, 0, "eventType") ?? 0);

      return {
        eventType: eventTypeLabels[eventTypeCode] || "Unknown",
        eventTypeCode,
        actor: String(pickValue(eventRaw, 1, "actor") ?? ""),
        actorRole: String(pickValue(eventRaw, 2, "actorRole") ?? ""),
        description: String(pickValue(eventRaw, 3, "description") ?? ""),
        location: {
          lat: fromScaledGeo(toBigIntSafe(locTuple[0])),
          lng: fromScaledGeo(toBigIntSafe(locTuple[1])),
          locationName: String(locTuple[2] ?? ""),
        },
        timestamp: Number(pickValue(eventRaw, 5, "timestamp") ?? 0),
        metadataHash: String(pickValue(eventRaw, 6, "metadataHash") ?? ""),
      } as OnChainEvent;
    });
  } catch {
    return [];
  }
}

export async function readLabResult(
  batchId: string,
): Promise<OnChainLabResult | null> {
  const c = getReadClient();
  if (!c) return null;

  try {
    const result = (await c.publicClient.readContract({
      address: c.contractAddress,
      abi: herbChainAbi,
      functionName: "getLabResult",
      args: [batchId],
    })) as unknown;

    const labAddr = pickValue(result, 0, "lab");
    const qualityScore = pickValue(result, 1, "qualityScore");
    const labAddressText = String(labAddr ?? "");
    const qualityScoreNumber = Number(qualityScore ?? 0);

    // If lab address is zero or missing, no result recorded
    if (
      (!labAddressText ||
        labAddressText === "0x0000000000000000000000000000000000000000") &&
      !qualityScoreNumber
    )
      return null;

    return {
      lab: labAddressText,
      qualityScore: qualityScoreNumber,
      approved: Boolean(pickValue(result, 2, "approved")),
      testTimestamp: Number(pickValue(result, 3, "testTimestamp") ?? 0),
      grade: String(pickValue(result, 4, "grade") ?? ""),
      certificateHash: String(pickValue(result, 5, "certificateHash") ?? ""),
    };
  } catch {
    return null;
  }
}

export interface OnChainGenomicRecord {
  sha256Hash: string;
  marker: string;
  submittedBy: string;
  timestamp: number;
}

export async function readGenomicRecord(
  batchId: string,
): Promise<OnChainGenomicRecord | null> {
  const c = getReadClient();
  if (!c) return null;

  try {
    const result = (await c.publicClient.readContract({
      address: c.contractAddress,
      abi: herbChainAbi,
      functionName: "genomicRecords",
      args: [batchId],
    })) as unknown;

    const sha256Hash = String(pickValue(result, 0, "sha256Hash") ?? "");
    if (!sha256Hash) return null;

    return {
      sha256Hash,
      marker: String(pickValue(result, 1, "marker") ?? ""),
      submittedBy: String(pickValue(result, 2, "submittedBy") ?? ""),
      timestamp: Number(pickValue(result, 3, "timestamp") ?? 0),
    };
  } catch {
    return null;
  }
}

export interface OnChainComplianceRecord {
  pass: boolean;
  detailsHash: string;
  submittedBy: string;
  timestamp: number;
}

export async function readComplianceRecord(
  batchId: string,
): Promise<OnChainComplianceRecord | null> {
  const c = getReadClient();
  if (!c) return null;

  try {
    const result = (await c.publicClient.readContract({
      address: c.contractAddress,
      abi: herbChainAbi,
      functionName: "complianceRecords",
      args: [batchId],
    })) as unknown;

    const detailsHash = String(pickValue(result, 1, "detailsHash") ?? "");
    if (!detailsHash) return null;

    return {
      pass: Boolean(pickValue(result, 0, "pass")),
      detailsHash,
      submittedBy: String(pickValue(result, 2, "submittedBy") ?? ""),
      timestamp: Number(pickValue(result, 3, "timestamp") ?? 0),
    };
  } catch {
    return null;
  }
}

export async function readBatchCount(): Promise<number> {
  const c = getReadClient();
  if (!c) return 0;

  try {
    const result = (await c.publicClient.readContract({
      address: c.contractAddress,
      abi: herbChainAbi,
      functionName: "getBatchCount",
      args: [],
    })) as bigint;

    return Number(result);
  } catch {
    return 0;
  }
}

const eventTypeMap: Record<string, number> = {
  genesis: 0,
  handover: 1,
  lab_received: 2,
  lab_tested: 3,
  lab_certified: 4,
  manufactured: 5,
  qr_generated: 6,
  dispatched: 7,
};

const statusMap: Record<string, number> = {
  harvested: 0,
  in_transit: 1,
  at_lab: 2,
  tested: 3,
  certified: 4,
  manufactured: 5,
  dispatched: 6,
};

export async function writeHerbChainAction(input: {
  method: string;
  args?: Record<string, unknown>;
}) {
  const clients = getClients();
  if (!clients) {
    return null;
  }

  const args = input.args || {};
  const { walletClient, publicClient, contractAddress } = clients;

  let hash: Hex;

  if (input.method === "createBatch") {
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "createBatch",
      args: [
        String(args.batchId || ""),
        String(args.herbName || ""),
        String(args.herbVariety || ""),
        toScaledGeo(Number(args.lat || 0)),
        toScaledGeo(Number(args.lng || 0)),
        String(args.locationName || "Unknown"),
        String(args.harvestPhotoHash || ""),
        toQuantityGrams(Number(args.quantity || 0), String(args.unit || "kg")),
      ],
      chain: activeChain,
    });
  } else if (input.method === "transferBatch") {
    const eventType = eventTypeMap[String(args.eventType || "handover")] ?? 1;
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "recordEvent",
      args: [
        String(args.batchId || ""),
        eventType,
        String(args.actorRole || "fpo"),
        String(args.description || "Batch handover"),
        toScaledGeo(Number(args.lat || 0)),
        toScaledGeo(Number(args.lng || 0)),
        String(args.locationName || "Unknown"),
        String(args.metadataHash || ""),
      ],
      chain: activeChain,
    });
  } else if (input.method === "addLabResult") {
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "recordLabResult",
      args: [
        String(args.batchId || ""),
        Number(args.qualityScore || 0),
        String(args.grade || "C"),
        String(args.certificateHash || ""),
        Boolean(args.approved),
      ],
      chain: activeChain,
    });
  } else if (input.method === "updateStatus") {
    const nextStatus = statusMap[String(args.status || "harvested")] ?? 0;
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "updateStatus",
      args: [String(args.batchId || ""), nextStatus],
      chain: activeChain,
    });
  } else if (input.method === "anchorGenomicHash") {
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "anchorGenomicHash",
      args: [
        String(args.batchId || ""),
        String(args.marker || ""),
        String(args.sha256Hash || ""),
      ],
      chain: activeChain,
    });
  } else if (input.method === "recordComplianceCheck") {
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "recordComplianceCheck",
      args: [
        String(args.batchId || ""),
        Boolean(args.pass),
        String(args.detailsHash || ""),
      ],
      chain: activeChain,
    });
  } else if (input.method === "recordRiskScore") {
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "recordRiskScore",
      args: [
        String(args.batchId || ""),
        Number(args.score || 0),
        String(args.evidenceHash || ""),
      ],
      chain: activeChain,
    });
  } else if (input.method === "recordGeofenceBreach") {
    hash = await walletClient.writeContract({
      address: contractAddress,
      abi: herbChainAbi,
      functionName: "recordGeofenceBreach",
      args: [
        String(args.batchId || ""),
        toScaledGeo(Number(args.lat || 0)),
        toScaledGeo(Number(args.lng || 0)),
      ],
      chain: activeChain,
    });
  } else {
    return null;
  }

  const receipt = await publicClient.waitForTransactionReceipt({ hash });

  return {
    txHash: hash,
    blockNumber: Number(receipt.blockNumber),
    gasUsed: Number(receipt.gasUsed),
    provider: "herbchain-direct",
  };
}
