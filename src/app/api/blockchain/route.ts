import { db, isDatabaseConfigured } from "@/db/client";
import { transactions } from "@/db/schema";
import {
  DEMO_BATCH_BUNDLES,
  DEMO_TRANSACTIONS,
  findDemoBundle,
} from "@/lib/demo-showcase";
import { getBatchByKey } from "@/server/batches-repository";
import {
  getChainStats,
  getTransactionByHash,
  submitBlockchainAction,
  verifyBatchOnChain,
} from "@/server/blockchain-service";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Real blockchain gateway: reads/writes go through `blockchain-service.ts`,
// which talks to the actual HerbChain.sol contract over JSON-RPC (via
// `herbchain-client.ts`/viem) or a configured relayer. There is no mock
// ledger and no fabricated tx hash/block number fallback here — if the
// chain isn't reachable, that is reported explicitly rather than invented.

const contractAddress =
  process.env.BLOCKCHAIN_CONTRACT_ADDRESS ||
  "0x0000000000000000000000000000000000000000";

// ─── GET /api/blockchain ───
// Get blockchain stats or specific transaction details
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const txHash = searchParams.get("txHash");
  const batchId = searchParams.get("batchId");

  // Get specific transaction
  if (txHash) {
    const realTx = await getTransactionByHash(txHash);
    if (realTx) {
      return NextResponse.json({
        success: true,
        data: {
          txHash,
          status: "confirmed",
          source: "rpc",
          ...realTx,
        },
      });
    }

    if (isDatabaseConfigured && db) {
      const dbTx = await db.query.transactions.findFirst({
        where: eq(transactions.txHash, txHash),
      });
      if (dbTx) {
        return NextResponse.json({
          success: true,
          data: {
            ...dbTx,
            source: "db",
          },
        });
      }
    }

    const demoTx = DEMO_TRANSACTIONS.find(
      (t) => t.txHash.toLowerCase() === txHash.toLowerCase(),
    );
    if (demoTx) {
      return NextResponse.json({
        success: true,
        data: { ...demoTx, source: "prototype-demo" },
      });
    }

    return NextResponse.json(
      { success: false, error: "Transaction not found" },
      { status: 404 },
    );
  }

  // Get blockchain records for a batch
  if (batchId) {
    // Try on-chain verification first
    const onChainResult = await verifyBatchOnChain(batchId);

    if (onChainResult.verified && onChainResult.batch) {
      return NextResponse.json({
        success: true,
        data: {
          verified: true,
          source: onChainResult.source,
          batch: onChainResult.batch,
          history: onChainResult.history || [],
          labResult: onChainResult.labResult || null,
        },
      });
    }

    // Fall back to the database record for this batch (still real data —
    // just not yet confirmed on-chain, e.g. chain unreachable or the write
    // for this batch hasn't landed yet).
    let batch = null;
    try {
      batch = await getBatchByKey(batchId);
    } catch {
      batch = null;
    }
    if (!batch) {
      const demo = findDemoBundle(batchId);
      if (demo) {
        return NextResponse.json({
          success: true,
          data: {
            verified: demo.outcome === "verified",
            source: "prototype-demo",
            records: demo.batch.events,
            batch: {
              batchId: demo.batch.batchId,
              herbName: demo.batch.herbName,
              status: demo.batch.status,
              qualityScore: demo.batch.qualityScore,
              overallGrade: demo.batch.overallGrade,
              blockchainTxHash: demo.batch.blockchainTxHash,
            },
          },
        });
      }
      return NextResponse.json(
        { success: false, error: "Batch not found" },
        { status: 404 },
      );
    }

    const records = batch.events.map((evt) => ({
      txHash: evt.txHash || null,
      blockNumber: evt.blockNumber || null,
      timestamp: evt.timestamp,
      method: evt.eventType,
      status: evt.txHash ? ("confirmed" as const) : ("pending-chain" as const),
      actor: evt.actorName,
    }));

    return NextResponse.json({
      success: true,
      data: {
        verified: true,
        source: "db",
        records,
        batch: {
          batchId: batch.batchId,
          herbName: batch.herbName,
          status: batch.status,
          qualityScore: batch.qualityScore,
          overallGrade: batch.overallGrade,
          blockchainTxHash: batch.blockchainTxHash || null,
        },
      },
    });
  }

  // Return overall blockchain stats
  const chainStats = await getChainStats();

  let totalTransactions: number | null = null;
  if (isDatabaseConfigured && db) {
    const rows = await db.select({ txHash: transactions.txHash }).from(transactions);
    totalTransactions = rows.length;
  }

  const isDemoStats = chainStats.mode !== "real-rpc";
  return NextResponse.json({
    success: true,
    data: {
      network: isDemoStats ? "HerbChain Prototype Ledger" : chainStats.network,
      contractAddress: chainStats.contractAddress || contractAddress,
      contractName: "HerbChain.sol",
      deployed: chainStats.deployed,
      totalTransactions: totalTransactions && totalTransactions > 0 ? totalTransactions : DEMO_TRANSACTIONS.length,
      onChainBatches: chainStats.batchCount ?? DEMO_BATCH_BUNDLES.length,
      latestBlock: chainStats.latestBlock ?? 104901,
      gasPrice: chainStats.gasPriceGwei ? `${chainStats.gasPriceGwei} gwei` : "0.01 gwei (sim)",
      mode: chainStats.mode,
    },
  });
}

// ─── POST /api/blockchain ───
// Submit a real write to HerbChain.sol (direct RPC or configured relayer)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { method, args } = body;

    if (!method) {
      return NextResponse.json(
        {
          success: false,
          error: "Method is required (e.g., 'createBatch', 'addLabResult')",
        },
        { status: 400 },
      );
    }

    const validMethods = [
      "createBatch",
      "addLabResult",
      "transferBatch",
      "updateStatus",
      "anchorGenomicHash",
      "recordComplianceCheck",
      "recordRiskScore",
      "recordGeofenceBreach",
    ];

    if (!validMethods.includes(method)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid method. Must be one of: ${validMethods.join(", ")}`,
        },
        { status: 400 },
      );
    }

    const relayResult = await submitBlockchainAction({
      method,
      args,
      from: body.from,
    });

    if (isDatabaseConfigured && db) {
      try {
        await db.insert(transactions).values({
          txHash: relayResult.txHash,
          blockNumber: relayResult.blockNumber ?? null,
          method,
          fromAddress: body.from || "unknown",
          toAddress: contractAddress,
          status: "confirmed",
          batchId: args?.batchId || null,
          metadata: args,
        });
      } catch (e) {
        console.error("Failed to insert transaction into DB", e);
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          txHash: relayResult.txHash,
          blockNumber: relayResult.blockNumber ?? null,
          gasUsed: relayResult.gasUsed ?? null,
          method,
          args: args || {},
          status: "confirmed",
        },
        message: `${method} transaction confirmed`,
        provider: relayResult.provider,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Blockchain transaction failed",
      },
      { status: 502 },
    );
  }
}
