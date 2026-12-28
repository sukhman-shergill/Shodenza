import { db, isDatabaseConfigured } from "@/db/client";
import {
  batches,
  complianceChecks,
  dnaBarcodeRecords,
  herbSpecies,
  isotopeRecords,
  riskScores,
  sensorTelemetry,
  spectralScans,
  tamperEvents,
} from "@/db/schema";
import { complianceEvidenceScore, evaluateCompliance } from "@/lib/science/pharmacopoeia";
import { dnaEvidenceScore } from "@/lib/science/dna-metabarcoding";
import { tamperEvidenceScore } from "@/lib/science/geofence";
import { nirEvidenceScore } from "@/lib/science/chemometrics";
import { isotopeEvidenceScore } from "@/lib/science/isotope";
import { fuseRiskScore } from "@/lib/science/risk-fusion";
import { submitBlockchainAction } from "@/server/blockchain-service";
import { isUuid } from "@/lib/utils";
import { createHash } from "crypto";
import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Multi-Modal AI Scoring Layer (patent §2.2 layer 5): recomputes the fused
// Adulteration Risk Score for a batch from whatever real evidence has
// actually been submitted (DNA match, Pharmacopoeia compliance, NIR purity,
// isotope match, PUF signature integrity, geofence/tamper flags). A factor
// with no evidence yet is simply omitted from the fusion — see
// src/lib/science/risk-fusion.ts for why this is not the IDF's claimed
// trained federated-learning model, and what would be.

async function computeAndStore(batchRow: typeof batches.$inferSelect) {
  const db_ = db!;

  const [dnaRecord] = await db_
    .select()
    .from(dnaBarcodeRecords)
    .where(eq(dnaBarcodeRecords.batchId, batchRow.id))
    .orderBy(desc(dnaBarcodeRecords.createdAt))
    .limit(1);

  const [complianceRecord] = await db_
    .select()
    .from(complianceChecks)
    .where(eq(complianceChecks.batchId, batchRow.id))
    .orderBy(desc(complianceChecks.createdAt))
    .limit(1);

  const [spectralRecord] = await db_
    .select()
    .from(spectralScans)
    .where(eq(spectralScans.batchId, batchRow.id))
    .orderBy(desc(spectralScans.createdAt))
    .limit(1);

  const [isotopeRecord] = await db_
    .select()
    .from(isotopeRecords)
    .where(eq(isotopeRecords.batchId, batchRow.id))
    .orderBy(desc(isotopeRecords.createdAt))
    .limit(1);

  const telemetryRows = await db_
    .select()
    .from(sensorTelemetry)
    .where(eq(sensorTelemetry.batchId, batchRow.id))
    .orderBy(desc(sensorTelemetry.recordedAt))
    .limit(20);

  const tamperRows = await db_
    .select()
    .from(tamperEvents)
    .where(eq(tamperEvents.batchId, batchRow.id));

  let dnaScore: number | null = null;
  if (dnaRecord?.percentIdentity != null) {
    const baseScore = dnaEvidenceScore({
      speciesId: dnaRecord.matchedSpeciesId || "",
      commonName: "",
      latinName: "",
      percentIdentity: dnaRecord.percentIdentity,
      alignmentScore: dnaRecord.alignmentScore || 0,
    });

    // A confident species match is only reassuring if it's a confident
    // match to the *declared* species. A confidently-identified different
    // species is exactly the economic-adulteration case this layer exists
    // to catch — score it as a real failure, not a pass.
    let speciesMatchesDeclared = true;
    if (dnaRecord.matchedSpeciesId) {
      const matchedSpecies = await db_.query.herbSpecies.findFirst({
        where: eq(herbSpecies.id, dnaRecord.matchedSpeciesId),
      });
      if (matchedSpecies) {
        const declared = batchRow.herbName.toLowerCase();
        speciesMatchesDeclared =
          matchedSpecies.commonName.toLowerCase().includes(declared) ||
          declared.includes(matchedSpecies.commonName.toLowerCase());
      }
    }

    dnaScore = speciesMatchesDeclared ? baseScore : 0;
  }

  const complianceScore = complianceRecord
    ? complianceEvidenceScore(
        evaluateCompliance({
          heavyMetals: {
            pb: complianceRecord.heavyMetals?.pb.value ?? 0,
            as: complianceRecord.heavyMetals?.as.value ?? 0,
            cd: complianceRecord.heavyMetals?.cd.value ?? 0,
            hg: complianceRecord.heavyMetals?.hg.value ?? 0,
          },
          aflatoxinB1PpB: complianceRecord.aflatoxinB1 ?? 0,
          microbialCfuPerG: complianceRecord.microbialCfu ?? 0,
        }),
      )
    : null;

  const nirScore = spectralRecord?.purityIndex != null
    ? nirEvidenceScore(spectralRecord.purityIndex)
    : null;

  const isotopeScore = isotopeRecord?.zScoreDeviation != null
    ? isotopeEvidenceScore(isotopeRecord.zScoreDeviation)
    : null;

  const pufIntegrityScore = telemetryRows.length
    ? Math.round(
        (telemetryRows.filter((t) => t.signatureValid).length / telemetryRows.length) * 100,
      )
    : null;

  const tamperScore = telemetryRows.length || tamperRows.length
    ? tamperEvidenceScore(tamperRows.length)
    : null;

  const fusion = fuseRiskScore({
    dnaScore,
    complianceScore,
    nirScore,
    isotopeScore,
    pufIntegrityScore,
    tamperScore,
  });

  const evidenceHash = createHash("sha256")
    .update(
      JSON.stringify({
        dnaScore,
        complianceScore,
        nirScore,
        isotopeScore,
        pufIntegrityScore,
        tamperScore,
      }),
    )
    .digest("hex");

  let txHash: string | null = null;
  if (fusion.factorsUsed.length > 0) {
    try {
      const chainResult = await submitBlockchainAction({
        method: "recordRiskScore",
        args: {
          batchId: batchRow.batchId,
          score: fusion.fusedTrustScore,
          evidenceHash,
        },
      });
      txHash = chainResult.txHash;
    } catch (chainError) {
      console.warn("recordRiskScore on-chain write skipped:", chainError);
    }
  }

  const [row] = await db_
    .insert(riskScores)
    .values({
      batchId: batchRow.id,
      dnaScore,
      nirScore,
      isotopeScore,
      pufIntegrityScore,
      complianceScore,
      tamperScore,
      fusedRiskScore: fusion.adulterationRiskScore,
      evidenceHash,
      txHash,
    })
    .returning();

  return { row, fusion };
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
  const recompute = searchParams.get("recompute") === "true";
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

  if (!recompute) {
    const existing = await db.query.riskScores.findFirst({
      where: eq(riskScores.batchId, batchRow.id),
      orderBy: (t, { desc }) => [desc(t.computedAt)],
    });
    if (existing) {
      return NextResponse.json({ success: true, data: existing });
    }
  }

  const { row } = await computeAndStore(batchRow);
  return NextResponse.json({ success: true, data: row });
}
