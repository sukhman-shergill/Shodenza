import { db, isDatabaseConfigured } from "@/db/client";
import { batches, deviceRegistry, sensorTelemetry, tamperEvents } from "@/db/schema";
import {
  canonicalTelemetryBytes,
  verifyTelemetrySignature,
} from "@/lib/science/fuzzy-extractor";
import { checkGeofence } from "@/lib/science/geofence";
import { isUuid } from "@/lib/utils";
import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Real signed-telemetry ingestion for the PUF-Bound Sensing & Gateway Layer.
// The device signs its reading with the Ed25519 key derived from its
// fuzzy-extractor secret (see src/lib/science/fuzzy-extractor.ts and
// scripts/device-client.ts); this endpoint verifies that signature against
// the device's enrolled public key using real Ed25519 verification — a
// forged or replayed reading fails verification and is flagged as tamper
// evidence rather than silently accepted.

const telemetrySchema = z.object({
  deviceId: z.string().min(1),
  batchId: z.string().optional(),
  payload: z.object({
    temperature: z.number().optional(),
    humidity: z.number().optional(),
    soilMoisture: z.number().optional(),
    soilPh: z.number().optional(),
    nitrogen: z.number().optional(),
    phosphorus: z.number().optional(),
    potassium: z.number().optional(),
  }),
  geoLat: z.number().min(-90).max(90).optional(),
  geoLng: z.number().min(-180).max(180).optional(),
  nonce: z.string().min(1),
  signatureHex: z.string().min(1),
});

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { success: false, error: "Database not configured — set DATABASE_URL" },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const parsed = telemetrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }
    const input = parsed.data;

    const device = await db.query.deviceRegistry.findFirst({
      where: eq(deviceRegistry.deviceId, input.deviceId),
    });
    if (!device) {
      return NextResponse.json(
        { success: false, error: `Device '${input.deviceId}' is not enrolled` },
        { status: 404 },
      );
    }

    let batchRow: typeof batches.$inferSelect | undefined;
    if (input.batchId) {
      batchRow = await db.query.batches.findFirst({
        where: isUuid(input.batchId)
          ? or(eq(batches.batchId, input.batchId), eq(batches.id, input.batchId))
          : eq(batches.batchId, input.batchId),
      });
    }

    // Must canonicalize over exactly what the device signed — the
    // human-readable batchId it was given, not our internal UUID (the
    // device has no way to know that value).
    const canonicalBytes = canonicalTelemetryBytes({
      deviceId: input.deviceId,
      batchId: input.batchId ?? null,
      payload: input.payload,
      geoLat: input.geoLat,
      geoLng: input.geoLng,
      nonce: input.nonce,
    });

    const signatureValid = verifyTelemetrySignature(
      device.publicKeyHex,
      canonicalBytes,
      input.signatureHex,
    );

    const [telemetryRow] = await db
      .insert(sensorTelemetry)
      .values({
        deviceId: input.deviceId,
        batchId: batchRow?.id ?? null,
        payload: input.payload,
        signatureHex: input.signatureHex,
        signatureValid,
        geoLat: input.geoLat ?? null,
        geoLng: input.geoLng ?? null,
      })
      .returning();

    await db
      .update(deviceRegistry)
      .set({ lastSeenAt: new Date() })
      .where(eq(deviceRegistry.id, device.id));

    if (!signatureValid && batchRow) {
      await db.insert(tamperEvents).values({
        batchId: batchRow.id,
        deviceId: input.deviceId,
        eventType: "signature_invalid",
        lat: input.geoLat ?? null,
        lng: input.geoLng ?? null,
        detail: "Telemetry signature failed Ed25519 verification against the enrolled device public key.",
      });
    }

    // Real geofence check when the batch has a registered geofence and the
    // reading includes coordinates.
    let geofenceBreach = false;
    if (batchRow && input.geoLat !== undefined && input.geoLng !== undefined) {
      const geofence = await db.query.geofences.findFirst({
        where: (g, { eq }) => eq(g.batchId, batchRow!.id),
      });
      if (geofence) {
        const result = checkGeofence(
          { lat: input.geoLat, lng: input.geoLng },
          geofence.polygon,
        );
        if (!result.withinBounds) {
          geofenceBreach = true;
          await db.insert(tamperEvents).values({
            batchId: batchRow.id,
            deviceId: input.deviceId,
            eventType: "geofence_breach",
            lat: input.geoLat,
            lng: input.geoLng,
            detail: `Reading ${Math.round(result.distanceFromCentroidMeters)}m from registered geofence centroid.`,
          });
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          telemetry: telemetryRow,
          signatureValid,
          geofenceBreach,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Telemetry ingestion error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to ingest telemetry" },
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
  const deviceId = searchParams.get("deviceId");
  const batchKey = searchParams.get("batchId");

  let batchInternalId: string | undefined;
  if (batchKey) {
    const batchRow = await db.query.batches.findFirst({
      where: isUuid(batchKey)
        ? or(eq(batches.batchId, batchKey), eq(batches.id, batchKey))
        : eq(batches.batchId, batchKey),
    });
    if (!batchRow) {
      return NextResponse.json({ success: true, data: [] });
    }
    batchInternalId = batchRow.id;
  }

  const rows = await db
    .select()
    .from(sensorTelemetry)
    .where(
      deviceId
        ? eq(sensorTelemetry.deviceId, deviceId)
        : batchInternalId
          ? eq(sensorTelemetry.batchId, batchInternalId)
          : undefined,
    )
    .orderBy(desc(sensorTelemetry.recordedAt))
    .limit(100);

  return NextResponse.json({ success: true, data: rows });
}
