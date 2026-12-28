import { db, isDatabaseConfigured } from "@/db/client";
import { batches, tamperEvents } from "@/db/schema";
import { isUuid } from "@/lib/utils";
import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Read-only view of real tamper flags (geofence breaches, invalid device
// signatures) recorded by /api/telemetry — never fabricated here.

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

  const rows = await db
    .select()
    .from(tamperEvents)
    .where(eq(tamperEvents.batchId, batchRow.id))
    .orderBy(desc(tamperEvents.createdAt));

  return NextResponse.json({ success: true, data: rows });
}
