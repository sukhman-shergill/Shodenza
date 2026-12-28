import { db, isDatabaseConfigured } from "@/db/client";
import { transactions } from "@/db/schema";
import { DEMO_TRANSACTIONS } from "@/lib/demo-showcase";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json({
      success: true,
      source: "prototype-demo",
      data: DEMO_TRANSACTIONS,
      message: "Interactive Prototype Demo Ledger (set DATABASE_URL for live Postgres)",
    });
  }

  try {
    const recentTransactions = await db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.timestamp))
      .limit(20);

    if (recentTransactions.length === 0) {
      return NextResponse.json({
        success: true,
        source: "prototype-demo",
        data: DEMO_TRANSACTIONS,
        message: "Showing prototype showcase ledger until live transactions are recorded",
      });
    }

    return NextResponse.json({
      success: true,
      source: "db",
      data: recentTransactions,
    });
  } catch (error) {
    console.error("Failed to fetch transactions — serving prototype showcase ledger", error);
    return NextResponse.json({
      success: true,
      source: "prototype-demo",
      data: DEMO_TRANSACTIONS,
      message: "Database unreachable — displaying prototype showcase ledger",
    });
  }
}
