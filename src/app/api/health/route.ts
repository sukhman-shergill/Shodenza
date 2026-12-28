import { db, isDatabaseConfigured } from "@/db/client";
import { users } from "@/db/schema";
import { getChainStats } from "@/server/blockchain-service";
import { count } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const blockchain = await getChainStats();

  let userCount: number | null = null;
  if (isDatabaseConfigured && db) {
    const rows = await db.select({ value: count() }).from(users);
    userCount = rows[0]?.value ?? 0;
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    services: {
      database: {
        configured: isDatabaseConfigured,
        userCount,
      },
      blockchain: {
        mode: blockchain.mode,
        network: blockchain.network,
        deployed: blockchain.deployed,
      },
    },
  });
}
