import { supplyChainEventSchema } from "@/lib/validations";
import {
  DatabaseNotConfiguredError,
  getBatchByKey,
  updateBatch,
} from "@/server/batches-repository";
import { submitBlockchainAction } from "@/server/blockchain-service";
import { NextRequest, NextResponse } from "next/server";

// ─── GET /api/batches/[batchId] ───
// Get a single batch by its batchId or internal id
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ batchId: string }> },
) {
  const { batchId } = await params;

  try {
    const batch = await getBatchByKey(batchId);

    if (!batch) {
      return NextResponse.json(
        { success: false, error: `Batch '${batchId}' not found` },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, data: batch });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 503 },
      );
    }
    throw error;
  }
}

// ─── PUT /api/batches/[batchId] ───
// Update batch status or add supply chain events
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ batchId: string }> },
) {
  try {
    const { batchId } = await params;
    const batch = await getBatchByKey(batchId);

    if (!batch) {
      return NextResponse.json(
        { success: false, error: `Batch '${batchId}' not found` },
        { status: 404 },
      );
    }

    const body = await request.json();

    let nextStatus = undefined as
      | "harvested"
      | "in_transit"
      | "at_lab"
      | "tested"
      | "certified"
      | "manufactured"
      | "dispatched"
      | undefined;

    if (body.status) {
      const validStatuses = [
        "harvested",
        "in_transit",
        "at_lab",
        "tested",
        "certified",
        "manufactured",
        "dispatched",
      ];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: "Invalid status" },
          { status: 400 },
        );
      }

      nextStatus = body.status;
    }

    let nextEvent:
      | (ReturnType<typeof supplyChainEventSchema.parse> & {
          actorName?: string;
          actorRole?: string;
        })
      | undefined;

    if (body.event) {
      const validatedEvent = supplyChainEventSchema.parse({
        batchId: batch.batchId,
        ...body.event,
      });

      nextEvent = {
        ...validatedEvent,
        actorName: body.event.actorName,
        actorRole: body.event.actorRole,
      };
    }

    // Record to blockchain — a chain-write failure is reported honestly
    // (blockchainStatus: "pending-chain") rather than papered over with a
    // fabricated tx hash; the DB update always proceeds either way.
    let blockchainProvider = "unavailable";
    let blockchainStatus: "confirmed" | "pending-chain" = "pending-chain";
    let eventTxHash: string | null = null;
    let eventBlockNumber: number | null = null;

    if (nextStatus) {
      try {
        const chainResult = await submitBlockchainAction({
          method: "updateStatus",
          args: { batchId: batch.batchId, status: nextStatus },
        });
        blockchainProvider = chainResult.provider;
        blockchainStatus = "confirmed";
      } catch (chainError) {
        console.warn("Blockchain updateStatus skipped:", chainError);
      }
    }

    if (nextEvent) {
      try {
        const eventTypeMap: Record<string, string> = {
          handover: "handover",
          lab_received: "lab_received",
          lab_tested: "lab_tested",
          lab_certified: "lab_certified",
          manufactured: "manufactured",
          qr_generated: "qr_generated",
          dispatched: "dispatched",
        };
        const [lat, lng] = batch.geoLocation
          ? [batch.geoLocation.lat, batch.geoLocation.lng]
          : [0, 0];
        const chainResult = await submitBlockchainAction({
          method: "transferBatch",
          args: {
            batchId: batch.batchId,
            eventType:
              eventTypeMap[nextEvent.eventType || "handover"] || "handover",
            actorRole: nextEvent.actorRole || "unknown",
            description: nextEvent.description || "Supply chain event",
            lat,
            lng,
            locationName: nextEvent.location || "Unknown",
            metadataHash: "",
          },
        });
        blockchainProvider = chainResult.provider;
        blockchainStatus = "confirmed";
        eventTxHash = chainResult.txHash;
        eventBlockNumber = chainResult.blockNumber ?? null;
      } catch (chainError) {
        console.warn("Blockchain transferBatch skipped:", chainError);
      }
    }

    const updated = await updateBatch({
      batchKey: batchId,
      status: nextStatus,
      event: nextEvent
        ? { ...nextEvent, txHash: eventTxHash, blockNumber: eventBlockNumber }
        : undefined,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: `Batch '${batchId}' not found` },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Batch updated successfully",
      blockchainStatus,
      blockchainProvider,
    });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 503 },
      );
    }
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: error },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to update batch" },
      { status: 500 },
    );
  }
}
