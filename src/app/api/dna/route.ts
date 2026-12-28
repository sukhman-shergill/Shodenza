import { db, isDatabaseConfigured } from "@/db/client";
import { batches, dnaBarcodeRecords, herbSpecies } from "@/db/schema";
import {
  dnaEvidenceScore,
  matchAgainstReferences,
  parseFasta,
  sha256Hex,
  validateSequence,
  type Marker,
} from "@/lib/science/dna-metabarcoding";
import { getSessionUser, requireRole } from "@/lib/auth-server";
import { isUuid } from "@/lib/utils";
import { submitBlockchainAction } from "@/server/blockchain-service";
import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Real DNA metabarcoding pipeline (patent §2.2 layer 1 — "Molecular Identity
// Layer"). A lab submits a real FASTA/raw sequence (ITS2 nuclear ribosomal
// DNA or rbcL chloroplast marker) for a batch; this route hashes it,
// aligns it against the reference species registry with a real
// Needleman-Wunsch global alignment, and — when the chain is reachable —
// anchors the SHA-256 genesis hash on HerbChain.sol via `anchorGenomicHash`.

const dnaSubmissionSchema = z.object({
  batchId: z.string().min(1),
  marker: z.enum(["its2", "rbcl"]),
  sequence: z.string().min(1),
});

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { success: false, error: "Database not configured — set DATABASE_URL" },
      { status: 503 },
    );
  }

  const session = await getSessionUser(request);
  const authCheck = requireRole(session, ["lab", "admin"]);
  if (!authCheck.ok) {
    return NextResponse.json(
      { success: false, error: authCheck.error },
      { status: authCheck.status },
    );
  }

  try {
    const body = await request.json();
    const parsed = dnaSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }
    const { batchId, marker, sequence: rawInput } = parsed.data;

    const batchRow = await db.query.batches.findFirst({
      where: isUuid(batchId)
        ? or(eq(batches.batchId, batchId), eq(batches.id, batchId))
        : eq(batches.batchId, batchId),
    });
    if (!batchRow) {
      return NextResponse.json(
        { success: false, error: `Batch '${batchId}' not found` },
        { status: 404 },
      );
    }

    const records = parseFasta(rawInput);
    if (records.length === 0) {
      return NextResponse.json(
        { success: false, error: "Could not parse a sequence from the submitted text" },
        { status: 400 },
      );
    }
    const sequence = records[0].sequence;

    const validation = validateSequence(sequence);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.reason },
        { status: 400 },
      );
    }

    const sequenceSha256 = sha256Hex(sequence);

    const references = await db.select().from(herbSpecies);
    const match = matchAgainstReferences(sequence, marker as Marker, references);
    const evidenceScore = dnaEvidenceScore(match);

    let txHash: string | null = null;
    try {
      const chainResult = await submitBlockchainAction({
        method: "anchorGenomicHash",
        args: { batchId: batchRow.batchId, marker, sha256Hash: sequenceSha256 },
      });
      txHash = chainResult.txHash;
    } catch (chainError) {
      console.warn("anchorGenomicHash on-chain write skipped:", chainError);
    }

    const [record] = await db
      .insert(dnaBarcodeRecords)
      .values({
        batchId: batchRow.id,
        marker,
        rawSequence: sequence,
        sequenceSha256,
        matchedSpeciesId: match?.speciesId ?? null,
        percentIdentity: match?.percentIdentity ?? null,
        alignmentScore: match?.alignmentScore ?? null,
        submittedBy: session?.userId,
        txHash,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        data: {
          record,
          match,
          evidenceScore,
          txHash,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("DNA submission error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process DNA submission" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { success: false, error: "Database not configured — set DATABASE_URL" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const batchKey = searchParams.get("batchId");
  if (!batchKey) {
    return NextResponse.json(
      { success: false, error: "batchId query parameter is required" },
      { status: 400 },
    );
  }

  const batchRow = await db.query.batches.findFirst({
    where: isUuid(batchKey)
      ? or(eq(batches.batchId, batchKey), eq(batches.id, batchKey))
      : eq(batches.batchId, batchKey),
  });
  if (!batchRow) {
    return NextResponse.json({ success: true, data: [] });
  }

  const records = await db
    .select({
      id: dnaBarcodeRecords.id,
      batchId: dnaBarcodeRecords.batchId,
      marker: dnaBarcodeRecords.marker,
      rawSequence: dnaBarcodeRecords.rawSequence,
      sequenceSha256: dnaBarcodeRecords.sequenceSha256,
      matchedSpeciesId: dnaBarcodeRecords.matchedSpeciesId,
      percentIdentity: dnaBarcodeRecords.percentIdentity,
      alignmentScore: dnaBarcodeRecords.alignmentScore,
      submittedBy: dnaBarcodeRecords.submittedBy,
      txHash: dnaBarcodeRecords.txHash,
      createdAt: dnaBarcodeRecords.createdAt,
      matchedCommonName: herbSpecies.commonName,
      matchedLatinName: herbSpecies.latinName,
    })
    .from(dnaBarcodeRecords)
    .leftJoin(herbSpecies, eq(dnaBarcodeRecords.matchedSpeciesId, herbSpecies.id))
    .where(eq(dnaBarcodeRecords.batchId, batchRow.id))
    .orderBy(desc(dnaBarcodeRecords.createdAt));

  return NextResponse.json({
    success: true,
    data: records,
    declaredHerbName: batchRow.herbName,
  });
}
