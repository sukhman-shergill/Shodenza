import { db, isDatabaseConfigured } from "@/db/client";
import { batches, events, labReports, users } from "@/db/schema";
import type { Batch } from "@/lib/types";
import { isUuid } from "@/lib/utils";
import type {
  BatchFilterInput,
  RegisterBatchInput,
  SupplyChainEventInput,
} from "@/lib/validations";
import { randomUUID } from "crypto";
import { and, count, desc, eq, ilike, inArray, or } from "drizzle-orm";

interface ListBatchesResult {
  data: Batch[];
  total: number;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Database not configured — set DATABASE_URL to a real Postgres instance (see .env.example)",
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

function requireDb() {
  if (!isDatabaseConfigured || !db) {
    throw new DatabaseNotConfiguredError();
  }
  return db;
}

/** Generate a human-readable batch identifier. Uses cryptographic randomness for the suffix only to guarantee uniqueness — this is ID generation, not data fabrication. */
export function generateBatchId(): string {
  return `TA-${Date.now().toString(36).toUpperCase()}-${randomUUID()
    .replace(/-/g, "")
    .slice(0, 4)
    .toUpperCase()}`;
}

function mapDbBatchToBatch(params: {
  batch: typeof batches.$inferSelect;
  farmerName?: string;
  eventRows?: Array<typeof events.$inferSelect>;
  labRow?: typeof labReports.$inferSelect | null;
}): Batch {
  const { batch, farmerName, eventRows = [], labRow = null } = params;

  return {
    id: batch.id,
    batchId: batch.batchId,
    herbName: batch.herbName,
    herbVariety: batch.herbVariety || "",
    status: batch.status,
    farmerName: farmerName || "Unknown Farmer",
    farmerId: batch.farmerId || "",
    quantity: batch.quantity || 0,
    unit: batch.unit || "kg",
    harvestDate: (
      batch.harvestDate ||
      batch.createdAt ||
      new Date()
    ).toISOString(),
    geoLocation: batch.geoLocation || { lat: 0, lng: 0, address: "Unknown" },
    qualityScore: labRow?.qualityScore || undefined,
    overallGrade: labRow?.overallGrade || undefined,
    blockchainTxHash: batch.blockchainTxHash || "",
    events: eventRows.map((eventRow) => ({
      id: eventRow.id,
      eventType: eventRow.eventType,
      actorName: eventRow.actorRole,
      actorRole: eventRow.actorRole,
      description: eventRow.description || "",
      location: eventRow.location || "",
      timestamp: (eventRow.timestamp || new Date()).toISOString(),
      txHash: eventRow.txHash || "",
      blockNumber: eventRow.blockNumber || 0,
    })),
    labReport: labRow
      ? {
          id: labRow.id,
          labName: "Lab",
          testDate: (labRow.testDate || labRow.createdAt || new Date()).toISOString(),
          overallGrade: labRow.overallGrade || "",
          qualityScore: labRow.qualityScore || 0,
          heavyMetals: labRow.heavyMetals || {
            lead: 0,
            mercury: 0,
            arsenic: 0,
            cadmium: 0,
            withinLimits: false,
          },
          microbialTest: labRow.microbialTest || {
            totalCount: 0,
            ecoli: false,
            salmonella: false,
            passed: false,
          },
          activePotency: labRow.activePotency || {
            compound: "",
            percentage: 0,
            expectedMin: 0,
            expectedMax: 0,
            withinRange: false,
          },
          moistureContent: labRow.moistureContent || 0,
          isApproved: labRow.isApproved || false,
        }
      : undefined,
    sensorData: [],
  };
}

export async function listBatches(
  filters: BatchFilterInput,
): Promise<ListBatchesResult> {
  const database = requireDb();

  const whereClause = and(
    filters.status ? eq(batches.status, filters.status) : undefined,
    filters.herbName
      ? ilike(batches.herbName, `%${filters.herbName}%`)
      : undefined,
    filters.farmerId && isUuid(filters.farmerId)
      ? eq(batches.farmerId, filters.farmerId)
      : undefined,
  );

  const totalRows = await database
    .select({ value: count() })
    .from(batches)
    .where(whereClause);

  const rows = await database
    .select()
    .from(batches)
    .where(whereClause)
    .orderBy(desc(batches.createdAt))
    .limit(filters.limit)
    .offset((filters.page - 1) * filters.limit);

  const farmerIds = rows
    .map((row) => row.farmerId)
    .filter((id): id is string => Boolean(id));

  const farmerRows = farmerIds.length
    ? await database
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(inArray(users.id, farmerIds))
    : [];

  const farmerMap = new Map(farmerRows.map((row) => [row.id, row.name]));

  const batchIds = rows.map((row) => row.id);
  const labRows = batchIds.length
    ? await database
        .select()
        .from(labReports)
        .where(inArray(labReports.batchId, batchIds))
    : [];
  const labRowMap = new Map(labRows.map((row) => [row.batchId, row]));

  return {
    data: rows.map((row) =>
      mapDbBatchToBatch({
        batch: row,
        farmerName: row.farmerId ? farmerMap.get(row.farmerId) : undefined,
        labRow: labRowMap.get(row.id) ?? null,
      }),
    ),
    total: totalRows[0]?.value ?? 0,
  };
}

export async function getBatchByKey(key: string): Promise<Batch | null> {
  const database = requireDb();

  // Postgres validates parameter types eagerly for a typed uuid column, so a
  // non-UUID key must not be compared against `id` at all (not just
  // logically excluded via OR) or the query throws before returning rows.
  const batchRow = await database.query.batches.findFirst({
    where: isUuid(key)
      ? or(eq(batches.batchId, key), eq(batches.id, key))
      : eq(batches.batchId, key),
  });

  if (!batchRow) {
    return null;
  }

  const [eventRows, labRow, farmerRow] = await Promise.all([
    database
      .select()
      .from(events)
      .where(eq(events.batchId, batchRow.id))
      .orderBy(desc(events.timestamp)),
    database.query.labReports.findFirst({
      where: eq(labReports.batchId, batchRow.id),
    }),
    batchRow.farmerId
      ? database.query.users.findFirst({ where: eq(users.id, batchRow.farmerId) })
      : Promise.resolve(null),
  ]);

  return mapDbBatchToBatch({
    batch: batchRow,
    eventRows,
    labRow,
    farmerName: farmerRow?.name,
  });
}

export async function createBatch(params: {
  input: RegisterBatchInput;
  farmerName?: string;
  farmerId?: string;
  /** Real on-chain tx hash — pass only when a real chain write actually succeeded. */
  blockchainTxHash?: string | null;
  blockNumber?: number | null;
  batchId?: string;
}) {
  const database = requireDb();
  const generatedBatchId = params.batchId || generateBatchId();

  const [insertedBatch] = await database
    .insert(batches)
    .values({
      batchId: generatedBatchId,
      herbName: params.input.herbName,
      herbVariety: params.input.variety,
      status: "harvested",
      farmerId: isUuid(params.farmerId) ? params.farmerId : null,
      quantity: params.input.quantity,
      unit: params.input.unit,
      harvestDate: new Date(),
      geoLocation: params.input.geoLocation || null,
      soilCondition: params.input.soilCondition,
      blockchainTxHash: params.blockchainTxHash || null,
    })
    .returning();

  await database.insert(events).values({
    batchId: insertedBatch.id,
    eventType: "genesis",
    actorId: isUuid(params.farmerId) ? params.farmerId : null,
    actorRole: "farmer",
    description: `${params.input.herbName} harvested. ${
      params.input.soilCondition || ""
    }`.trim(),
    location: params.input.geoLocation?.address || "Unknown",
    txHash: params.blockchainTxHash || null,
    blockNumber: params.blockNumber ?? null,
    timestamp: new Date(),
  });

  const batch = await getBatchByKey(insertedBatch.batchId);
  if (!batch) {
    throw new Error("Failed to read newly created batch");
  }

  return batch;
}

export async function updateBatch(params: {
  batchKey: string;
  status?:
    | "harvested"
    | "in_transit"
    | "at_lab"
    | "tested"
    | "certified"
    | "manufactured"
    | "dispatched";
  event?: SupplyChainEventInput & {
    actorName?: string;
    actorRole?: string;
    /** Real on-chain tx hash for this event — pass only when the chain write actually succeeded. */
    txHash?: string | null;
    blockNumber?: number | null;
  };
}) {
  const database = requireDb();

  const batchRow = await database.query.batches.findFirst({
    where: isUuid(params.batchKey)
      ? or(eq(batches.batchId, params.batchKey), eq(batches.id, params.batchKey))
      : eq(batches.batchId, params.batchKey),
  });

  if (!batchRow) {
    return null;
  }

  if (params.status) {
    await database
      .update(batches)
      .set({ status: params.status, updatedAt: new Date() })
      .where(eq(batches.id, batchRow.id));
  }

  if (params.event) {
    const actorRole =
      params.event.actorRole &&
      ["farmer", "fpo", "lab", "manufacturer", "consumer", "admin"].includes(
        params.event.actorRole,
      )
        ? (params.event.actorRole as
            | "farmer"
            | "fpo"
            | "lab"
            | "manufacturer"
            | "consumer"
            | "admin")
        : "farmer";

    await database.insert(events).values({
      batchId: batchRow.id,
      eventType: params.event.eventType,
      actorRole,
      description: params.event.description,
      location: params.event.location,
      metadata: params.event.metadata,
      txHash: params.event.txHash || null,
      blockNumber: params.event.blockNumber ?? null,
      timestamp: new Date(),
    });
  }

  return getBatchByKey(batchRow.batchId);
}
