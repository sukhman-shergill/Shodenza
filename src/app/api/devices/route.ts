import { db, isDatabaseConfigured } from "@/db/client";
import { deviceRegistry } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Device enrollment for the PUF-Bound Sensing & Gateway Layer (patent §2.2
// layer 2). The server only ever receives and stores a device's PUBLIC key —
// never a shared secret — so there's nothing here for a server compromise to
// leak. See src/lib/science/fuzzy-extractor.ts for the real code-offset
// fuzzy extractor + Ed25519 derivation that produces this key on the device
// side, and scripts/device-client.ts for a CLI reference implementation.

const enrollSchema = z.object({
  deviceId: z.string().min(1).max(128),
  publicKeyHex: z.string().min(1),
  secureSketchHelperData: z
    .object({ helperHex: z.string(), codewordLengthBits: z.number() })
    .optional(),
  batchId: z.string().optional(),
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
    const parsed = enrollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }

    const existing = await db.query.deviceRegistry.findFirst({
      where: eq(deviceRegistry.deviceId, parsed.data.deviceId),
    });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Device '${parsed.data.deviceId}' is already enrolled` },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(deviceRegistry)
      .values({
        deviceId: parsed.data.deviceId,
        publicKeyHex: parsed.data.publicKeyHex,
        secureSketchHelperData: parsed.data.secureSketchHelperData,
      })
      .returning();

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("Device enrollment error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to enroll device" },
      { status: 500 },
    );
  }
}

export async function GET() {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { success: false, error: "Database not configured — set DATABASE_URL" },
      { status: 503 },
    );
  }

  const devices = await db
    .select()
    .from(deviceRegistry)
    .orderBy(desc(deviceRegistry.enrolledAt));

  return NextResponse.json({ success: true, data: devices });
}
