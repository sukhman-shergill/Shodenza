import { db, isDatabaseConfigured } from "@/db/client";
import { batches, isotopeRecords } from "@/db/schema";
import { REFERENCE_ISOTOPE_PROFILES, findDemoBundle } from "@/lib/demo-showcase";
import {
  evaluateIsotopeMatch,
  isotopeEvidenceScore,
} from "@/lib/science/isotope";
import { isUuid } from "@/lib/utils";
import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const isotopeRequestSchema = z.object({
  batchId: z.string().min(1).optional(),
  claimedRegion: z.string().min(1).default("Neemuch, Madhya Pradesh"),
  d13C: z.number().min(-60).max(10),
  d15N: z.number().min(-15).max(30),
  d18O: z.number().min(-30).max(50),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = isotopeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid isotope reading" },
        { status: 400 },
      );
    }
    const { batchId, claimedRegion, d13C, d15N, d18O } = parsed.data;
    const refEntry =
      REFERENCE_ISOTOPE_PROFILES[claimedRegion] ??
      REFERENCE_ISOTOPE_PROFILES["Neemuch, Madhya Pradesh"];
    const result = evaluateIsotopeMatch({ d13C, d15N, d18O }, refEntry.profile);
    const score = isotopeEvidenceScore(result.combinedZScore);

    let persisted = false;
    if (batchId && isDatabaseConfigured && db) {
      const batchRow = await db.query.batches.findFirst({
        where: isUuid(batchId)
          ? or(eq(batches.batchId, batchId), eq(batches.id, batchId))
          : eq(batches.batchId, batchId),
      });
      if (batchRow) {
        await db.insert(isotopeRecords).values({
          batchId: batchRow.id,
          d13C,
          d15N,
          d18O,
          claimedRegion: refEntry.regionLabel,
          zScoreDeviation: result.combinedZScore,
          geographicMatch: result.geographicMatch,
        });
        persisted = true;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        claimedRegion: refEntry.regionLabel,
        referenceProfile: refEntry.profile,
        reading: { d13C, d15N, d18O },
        zScores: result.zScores,
        combinedZScore: result.combinedZScore,
        geographicMatch: result.geographicMatch,
        evidenceScore: score,
        persisted,
      },
    });
  } catch (error) {
    console.error("Isotope analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to evaluate isotope signature" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const batchKey = searchParams.get("batchId");
  if (!batchKey) {
    return NextResponse.json(
      { success: false, error: "batchId query parameter is required" },
      { status: 400 },
    );
  }

  if (isDatabaseConfigured && db) {
    try {
      const batchRow = await db.query.batches.findFirst({
        where: isUuid(batchKey)
          ? or(eq(batches.batchId, batchKey), eq(batches.id, batchKey))
          : eq(batches.batchId, batchKey),
      });
      if (batchRow) {
        const rows = await db
          .select()
          .from(isotopeRecords)
          .where(eq(isotopeRecords.batchId, batchRow.id))
          .orderBy(desc(isotopeRecords.createdAt))
          .limit(5);
        if (rows.length > 0) {
          return NextResponse.json({ success: true, source: "db", data: rows });
        }
      }
    } catch {
      // Fall through to prototype showcase lookup.
    }
  }

  const demo = findDemoBundle(batchKey);
  if (demo) {
    return NextResponse.json({
      success: true,
      source: "prototype-demo",
      data: [demo.isotope],
    });
  }

  return NextResponse.json({ success: true, source: "db", data: [] });
}
