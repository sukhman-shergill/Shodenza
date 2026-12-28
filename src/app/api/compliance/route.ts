import { getSessionUser, requireRole } from "@/lib/auth-server";
import { db, isDatabaseConfigured } from "@/db/client";
import { batches, complianceChecks, labReports } from "@/db/schema";
import {
  complianceEvidenceScore,
  evaluateCompliance,
} from "@/lib/science/pharmacopoeia";
import { submitBlockchainAction } from "@/server/blockchain-service";
import { isUuid } from "@/lib/utils";
import { createHash } from "crypto";
import { eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Real Ayurvedic Pharmacopoeia of India (API) compliance evaluation
// (patent §2.2 layer 5). A lab submits real measured heavy-metal, aflatoxin
// and microbial values; they are evaluated against the actual API numeric
// limits (src/lib/science/pharmacopoeia.ts) — not a heuristic, not random —
// and the pass/fail result is written to Postgres and, when the chain is
// reachable, anchored on HerbChain.sol via `recordComplianceCheck`.

const complianceRequestSchema = z.object({
  batchId: z.string().min(1),
  heavyMetalsPpm: z.object({
    pb: z.number().min(0),
    as: z.number().min(0),
    cd: z.number().min(0),
    hg: z.number().min(0),
  }),
  aflatoxinB1PpB: z.number().min(0),
  microbialCfuPerG: z.number().min(0),
  activePotency: z
    .object({
      compound: z.string().min(1),
      percentage: z.number().min(0).max(100),
      expectedMin: z.number().min(0),
      expectedMax: z.number().min(0),
    })
    .optional(),
  moistureContent: z.number().min(0).max(100).optional(),
  notes: z.string().max(2000).optional(),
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
    const parsed = complianceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }
    const input = parsed.data;

    const batchRow = await db.query.batches.findFirst({
      where: isUuid(input.batchId)
        ? or(eq(batches.batchId, input.batchId), eq(batches.id, input.batchId))
        : eq(batches.batchId, input.batchId),
    });
    if (!batchRow) {
      return NextResponse.json(
        { success: false, error: `Batch '${input.batchId}' not found` },
        { status: 404 },
      );
    }

    const evaluation = evaluateCompliance({
      heavyMetals: input.heavyMetalsPpm,
      aflatoxinB1PpB: input.aflatoxinB1PpB,
      microbialCfuPerG: input.microbialCfuPerG,
    });
    const evidenceScore = complianceEvidenceScore(evaluation);

    const detailsHash = createHash("sha256")
      .update(JSON.stringify({ input, evaluation }))
      .digest("hex");

    let txHash: string | null = null;
    try {
      const chainResult = await submitBlockchainAction({
        method: "recordComplianceCheck",
        args: {
          batchId: batchRow.batchId,
          pass: evaluation.overallPass,
          detailsHash,
        },
      });
      txHash = chainResult.txHash;
    } catch (chainError) {
      console.warn("recordComplianceCheck on-chain write skipped:", chainError);
    }

    const [complianceRow] = await db
      .insert(complianceChecks)
      .values({
        batchId: batchRow.id,
        heavyMetals: evaluation.heavyMetals,
        aflatoxinB1: input.aflatoxinB1PpB,
        microbialCfu: input.microbialCfuPerG,
        overallPass: evaluation.overallPass,
        submittedBy: session?.userId,
        txHash,
      })
      .returning();

    // Also populate the legacy lab_reports table so existing report/verify
    // UI (grade badges, quality score) reflects this real submission.
    const qualityScore = evidenceScore;
    const overallGrade =
      qualityScore >= 90
        ? "A+"
        : qualityScore >= 80
          ? "A"
          : qualityScore >= 70
            ? "B"
            : qualityScore >= 50
              ? "C"
              : "F";

    const [labReportRow] = await db
      .insert(labReports)
      .values({
        batchId: batchRow.id,
        labId: session?.userId,
        overallGrade,
        qualityScore,
        heavyMetals: {
          lead: input.heavyMetalsPpm.pb,
          mercury: input.heavyMetalsPpm.hg,
          arsenic: input.heavyMetalsPpm.as,
          cadmium: input.heavyMetalsPpm.cd,
          withinLimits: evaluation.heavyMetals.pass,
        },
        microbialTest: {
          totalCount: input.microbialCfuPerG,
          ecoli: false,
          salmonella: false,
          passed: evaluation.microbialPass,
        },
        activePotency: input.activePotency
          ? {
              ...input.activePotency,
              withinRange:
                input.activePotency.percentage >= input.activePotency.expectedMin &&
                input.activePotency.percentage <= input.activePotency.expectedMax,
            }
          : {
              compound: "",
              percentage: 0,
              expectedMin: 0,
              expectedMax: 0,
              withinRange: false,
            },
        moistureContent: input.moistureContent ?? 0,
        notes: input.notes,
        isApproved: evaluation.overallPass,
        txHash,
      })
      .returning();

    await db
      .update(batches)
      .set({
        status: evaluation.overallPass ? "certified" : "quarantined",
        updatedAt: new Date(),
      })
      .where(eq(batches.id, batchRow.id));

    return NextResponse.json(
      {
        success: true,
        data: {
          complianceCheck: complianceRow,
          labReport: labReportRow,
          evaluation,
          evidenceScore,
          txHash,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Compliance check error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to record compliance check" },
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
    return NextResponse.json(
      { success: false, error: `Batch '${batchKey}' not found` },
      { status: 404 },
    );
  }

  const record = await db.query.complianceChecks.findFirst({
    where: eq(complianceChecks.batchId, batchRow.id),
  });

  return NextResponse.json({ success: true, data: record || null });
}
