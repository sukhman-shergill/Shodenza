import {
  isHerbChainReadConfigured,
  isHerbChainWriteConfigured,
  readBatchCount,
  readBatchHistory,
  readBatchOnChain,
  readLabResult,
  writeHerbChainAction,
  type OnChainBatch,
  type OnChainEvent,
  type OnChainLabResult,
} from "@/server/herbchain-client";

interface JsonRpcResponse<T> {
  jsonrpc: "2.0";
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
  };
}

export interface ChainStats {
  network: string;
  contractAddress: string;
  deployed: boolean;
  latestBlock?: number;
  gasPriceGwei?: string;
  mode: "real-rpc" | "unavailable";
  batchCount?: number;
}

const rpcUrl = process.env.BLOCKCHAIN_RPC_URL;
const contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS || "";
const chainKey = (process.env.BLOCKCHAIN_CHAIN_KEY || "base-sepolia")
  .toLowerCase()
  .trim();
const defaultChainNameByKey: Record<string, string> = {
  "base-sepolia": "Base Sepolia (Testnet)",
  sepolia: "Ethereum Sepolia (Testnet)",
  amoy: "Polygon Amoy (Testnet)",
  "polygon-amoy": "Polygon Amoy (Testnet)",
};
const chainName =
  process.env.BLOCKCHAIN_CHAIN_NAME ||
  defaultChainNameByKey[chainKey] ||
  "Base Sepolia (Testnet)";
const relayerUrl = process.env.BLOCKCHAIN_RELAYER_URL;

function hexToNumber(value: string | undefined) {
  if (!value) return 0;
  return Number.parseInt(value, 16);
}

function weiHexToGwei(value: string | undefined) {
  const wei = BigInt(value || "0x0");
  const gwei = Number(wei) / 1e9;
  return Number.isFinite(gwei) ? gwei.toFixed(2) : "0";
}

async function rpcCall<T>(method: string, params: unknown[]) {
  if (!rpcUrl) {
    throw new Error("BLOCKCHAIN_RPC_URL is not configured");
  }

  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`RPC error: ${response.status}`);
  }

  const payload = (await response.json()) as JsonRpcResponse<T>;
  if (payload.error) {
    throw new Error(payload.error.message);
  }

  return payload.result as T;
}

export async function getChainStats(): Promise<ChainStats> {
  if (!rpcUrl) {
    return {
      network: chainName,
      contractAddress,
      deployed: Boolean(contractAddress),
      mode: "unavailable",
    };
  }

  try {
    const [blockHex, gasPriceHex] = await Promise.all([
      rpcCall<string>("eth_blockNumber", []),
      rpcCall<string>("eth_gasPrice", []),
    ]);

    // Try to get on-chain batch count if contract is deployed
    let batchCount: number | undefined;
    if (isHerbChainReadConfigured()) {
      try {
        batchCount = await readBatchCount();
      } catch {
        // Contract may not be deployed yet
      }
    }

    return {
      network: chainName,
      contractAddress,
      deployed: Boolean(contractAddress),
      latestBlock: hexToNumber(blockHex),
      gasPriceGwei: weiHexToGwei(gasPriceHex),
      mode: "real-rpc",
      batchCount,
    };
  } catch {
    return {
      network: chainName,
      contractAddress,
      deployed: Boolean(contractAddress),
      mode: "unavailable",
    };
  }
}

export async function getTransactionByHash(txHash: string) {
  if (!rpcUrl) {
    return null;
  }

  try {
    const [tx, receipt] = await Promise.all([
      rpcCall<Record<string, unknown> | null>("eth_getTransactionByHash", [
        txHash,
      ]),
      rpcCall<Record<string, unknown> | null>("eth_getTransactionReceipt", [
        txHash,
      ]),
    ]);

    if (!tx) {
      return null;
    }

    return {
      tx,
      receipt,
    };
  } catch {
    return null;
  }
}

export interface BlockchainActionResult {
  txHash: string;
  provider: string;
  blockNumber?: number;
  gasUsed?: number;
  raw?: Record<string, unknown>;
}

/**
 * Submit an action to the real chain (direct viem write, or a configured
 * relayer). Throws if neither is configured or the write fails — callers
 * must persist the batch/record either way and surface the chain write as
 * pending/unavailable rather than inventing a transaction hash.
 */
export async function submitBlockchainAction(
  payload: Record<string, unknown>,
): Promise<BlockchainActionResult> {
  if (isHerbChainWriteConfigured()) {
    const result = await writeHerbChainAction({
      method: String(payload.method || ""),
      args:
        typeof payload.args === "object" && payload.args !== null
          ? (payload.args as Record<string, unknown>)
          : undefined,
    });

    if (result) {
      return {
        txHash: result.txHash,
        provider: result.provider,
        blockNumber: result.blockNumber,
        gasUsed: result.gasUsed,
      };
    }
  }

  if (relayerUrl) {
    const response = await fetch(relayerUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Relayer request failed (${response.status})`);
    }

    const data = (await response.json()) as Record<string, unknown>;
    if (typeof data.txHash !== "string" || !data.txHash) {
      throw new Error("Relayer response did not include a txHash");
    }

    return {
      txHash: data.txHash,
      provider: "relayer",
      raw: data,
    };
  }

  throw new Error(
    "No blockchain write path configured (set BLOCKCHAIN_RPC_URL + BLOCKCHAIN_CONTRACT_ADDRESS + BLOCKCHAIN_SIGNER_PRIVATE_KEY, or BLOCKCHAIN_RELAYER_URL)",
  );
}

// ─── On-Chain Read Functions ───

export async function verifyBatchOnChain(batchId: string): Promise<{
  verified: boolean;
  source: "on-chain" | "unavailable";
  batch?: OnChainBatch;
  history?: OnChainEvent[];
  labResult?: OnChainLabResult;
}> {
  if (!isHerbChainReadConfigured()) {
    return { verified: false, source: "unavailable" };
  }

  try {
    const batch = await readBatchOnChain(batchId);
    if (!batch || !batch.exists) {
      return { verified: false, source: "on-chain" };
    }

    const [history, labResult] = await Promise.all([
      readBatchHistory(batchId),
      readLabResult(batchId),
    ]);

    return {
      verified: true,
      source: "on-chain",
      batch,
      history,
      labResult: labResult || undefined,
    };
  } catch {
    return { verified: false, source: "unavailable" };
  }
}

export { type OnChainBatch, type OnChainEvent, type OnChainLabResult };
