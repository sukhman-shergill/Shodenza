import { db, isDatabaseConfigured } from "@/db/client";
import { batches, spectralScans } from "@/db/schema";
import { REFERENCE_SPECTRA, findDemoBundle } from "@/lib/demo-showcase";
import { assessPurity, nirEvidenceScore } from "@/lib/science/chemometrics";
import { isUuid } from "@/lib/utils";
import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const nirRequestSchema = z.object({
  batchId: z.string().min(1).optional(),
  species: z.string().min(1).default("Ashwagandha"),
  wavelengths: z.array(z.number()).min(5).max(512),
  absorbance: z.array(z.number()).min(5).max(512),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = nirRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid spectral input" },
        { status: 400 },
      );
    }
    const { batchId, species, wavelengths, absorbance } = parsed.data;
    if (wavelengths.length !== absorbance.length) {
      return NextResponse.json(
        { success: false, error: "wavelengths and absorbance arrays must have equal length" },
        { status: 400 },
      );
    }

    const reference = REFERENCE_SPECTRA[species] ?? REFERENCE_SPECTRA.Ashwagandha;
    const assessment = assessPurity({ wavelengths, absorbance }, reference);
    const score = nirEvidenceScore(assessment.purityIndex);

    let persisted = false;
    if (batchId && isDatabaseConfigured && db) {
      const batchRow = await db.query.batches.findFirst({
        where: isUuid(batchId)
          ? or(eq(batches.batchId, batchId), eq(batches.id, batchId))
          : eq(batches.batchId, batchId),
      });
      if (batchRow) {
        await db.insert(spectralScans).values({
          batchId: batchRow.id,
          wavelengths,
          absorbance,
          purityIndex: assessment.purityIndex,
          spectralDistance: assessment.distance,
          adulterationFlag: assessment.adulterationFlag,
        });
        persisted = true;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        species,
        persisted,
        referenceWavelengths: reference.wavelengths,
        referenceAbsorbance: reference.absorbance,
        purityIndex: assessment.purityIndex,
        spectralDistance: assessment.distance,
        angleRadians: assessment.angleRadians,
        adulterationFlag: assessment.adulterationFlag,
        evidenceScore: score,
        method: "SNV + Savitzky-Golay 1st Derivative + Spectral Angle Mapper (chemometrics.ts)",
      },
    });
  } catch (error) {
    console.error("NIR analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to analyze NIR spectrum" },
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
        const scans = await db
          .select()
          .from(spectralScans)
          .where(eq(spectralScans.batchId, batchRow.id))
          .orderBy(desc(spectralScans.createdAt))
          .limit(5);
        if (scans.length > 0) {
          return NextResponse.json({ success: true, source: "db", data: scans });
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
      data: [
        {
          wavelengths: demo.nir.wavelengths,
          absorbance: demo.nir.sampleAbsorbance,
          referenceAbsorbance: demo.nir.referenceAbsorbance,
          purityIndex: demo.nir.purityIndex,
          spectralDistance: demo.nir.spectralAngleRad,
          adulterationFlag: demo.nir.adulterationFlag,
          note: demo.nir.note,
        },
      ],
    });
  }

  return NextResponse.json({ success: true, source: "db", data: [] });
}
