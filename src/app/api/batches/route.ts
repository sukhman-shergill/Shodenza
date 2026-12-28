import { getSessionUser, requireRole } from "@/lib/auth-server";
import { batchFilterSchema, registerBatchSchema } from "@/lib/validations";
import {
  DatabaseNotConfiguredError,
  createBatch,
  generateBatchId,
  listBatches,
} from "@/server/batches-repository";
import { submitBlockchainAction } from "@/server/blockchain-service";
import { NextRequest, NextResponse } from "next/server";

// ─── GET /api/batches ───
// Supports filtering by status, herbName, farmerId + pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = {
      status: searchParams.get("status") || undefined,
      herbName: searchParams.get("herbName") || undefined,
      farmerId: searchParams.get("farmerId") || undefined,
      page: searchParams.get("page")
        ? Number(searchParams.get("page"))
        : undefined,
      limit: searchParams.get("limit")
        ? Number(searchParams.get("limit"))
        : undefined,
    };

    const filters = batchFilterSchema.parse(rawParams);
    const { data, total } = await listBatches(filters);
    const page = filters.page;
    const limit = filters.limit;

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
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
        { success: false, error: "Invalid query parameters", details: error },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}

// ─── POST /api/batches ───
// Creates a new batch (with Zod validation) and anchors its genesis event on-chain
export async function POST(request: NextRequest) {
  const session = await getSessionUser(request);
  const authCheck = requireRole(session, ["farmer", "admin"]);
  if (!authCheck.ok) {
    return NextResponse.json(
      { success: false, error: authCheck.error },
      { status: authCheck.status },
    );
  }

  try {
    const body = await request.json();
    const validated = registerBatchSchema.parse(body);
    const batchId = generateBatchId();

    let chainResult:
      | { txHash: string; provider: string; blockNumber?: number }
      | null = null;
    let blockchainStatus: "confirmed" | "pending-chain" = "pending-chain";

    try {
      chainResult = await submitBlockchainAction({
        method: "createBatch",
        args: {
          batchId,
          herbName: validated.herbName,
          herbVariety: validated.variety || "",
          lat: validated.geoLocation?.lat ?? 0,
          lng: validated.geoLocation?.lng ?? 0,
          locationName: validated.geoLocation?.address ?? "Unknown",
          harvestPhotoHash: "",
          quantity: validated.quantity,
          unit: validated.unit,
        },
      });
      blockchainStatus = "confirmed";
    } catch (chainError) {
      // Chain unreachable/not configured — the batch is still recorded in
      // the database; we report this honestly instead of fabricating a tx.
      console.warn("Blockchain write skipped:", chainError);
    }

    const newBatch = await createBatch({
      input: validated,
      farmerName: session!.name,
      farmerId: session!.userId,
      blockchainTxHash: chainResult?.txHash ?? null,
      blockNumber: chainResult?.blockNumber ?? null,
      batchId,
    });

    return NextResponse.json(
      {
        success: true,
        data: newBatch,
        message: "Batch registered successfully",
        blockchainStatus,
        blockchainProvider: chainResult?.provider ?? "unavailable",
      },
      { status: 201 },
    );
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
    console.error("Create batch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create batch" },
      { status: 500 },
    );
  }
}
