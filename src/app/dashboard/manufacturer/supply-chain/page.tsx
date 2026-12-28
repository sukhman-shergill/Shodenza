"use client";

import { SupplyChainTimeline } from "@/components/supply-chain/Timeline";
import { useModeBatches } from "@/lib/use-mode-data";
import { ChevronDown, Eye } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export default function SupplyChainPage() {
  const { data: allBatches } = useModeBatches();
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const effectiveId = selectedBatchId || allBatches[0]?.id || "";
  const batch = allBatches.find((b) => b.id === effectiveId) || allBatches[0];

  if (!batch) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32 text-center text-muted-foreground">
        No batches available yet.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
              <Eye className="text-primary" />
              Supply Chain View
            </h1>
            <p className="text-muted-foreground">
              Traceability timeline for verified batches
            </p>
          </div>

          <div className="relative">
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="w-full sm:w-70 h-10 pl-3 pr-10 rounded-md border border-input bg-background/50 backdrop-blur-sm text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer"
            >
              {allBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.herbName} ({b.batchId})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 h-4 w-4 opacity-50 pointer-events-none" />
          </div>
        </div>

        <div className="bento-card mb-8 border-primary/20 bg-primary/5">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-bold font-heading">
                  {batch.herbName}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                  <span className="font-mono bg-background/50 px-1.5 py-0.5 rounded text-xs border">
                    {batch.batchId}
                  </span>
                  • {batch.farmerName}
                </p>
              </div>
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium text-muted-foreground">
                  Overall Status
                </div>
                <div className="text-lg font-bold capitalize text-primary">
                  {batch.status.replace("_", " ")}
                </div>
              </div>
            </div>
          </div>
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs uppercase tracking-wider">
                  Quantity
                </p>
                <p className="font-semibold text-lg">
                  {batch.quantity}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    {batch.unit}
                  </span>
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs uppercase tracking-wider">
                  Harvest Date
                </p>
                <p className="font-semibold text-lg">
                  {new Date(batch.harvestDate).toLocaleDateString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs uppercase tracking-wider">
                  Quality Score
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">
                    {batch.qualityScore}/100
                  </span>
                  <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded font-bold">
                    {batch.overallGrade}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs uppercase tracking-wider">
                  Chain Events
                </p>
                <p className="font-semibold text-lg">
                  {batch.events.length}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    records
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <div className="w-2 h-8 rounded-full bg-linear-to-b from-emerald-500 to-purple-500" />
          Lifecycle Timeline
        </h2>
        <SupplyChainTimeline events={batch.events} />
      </motion.div>
    </div>
  );
}
