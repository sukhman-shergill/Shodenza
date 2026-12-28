"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useUpdateBatch } from "@/lib/hooks";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { CheckCircle2, Clock, FlaskConical, Leaf, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

// Real pending-test queue: batches awaiting lab work are those in transit or
// already checked in at the lab and not yet tested/certified. There is no
// fabricated queue here — an empty list genuinely means nothing is pending.
const PENDING_STATUSES = ["in_transit", "at_lab"];

export default function PendingTestsPage() {
  const { data: batches, isLoading } = useModeBatches();
  const updateBatch = useUpdateBatch();
  const [startingId, setStartingId] = useState<string | null>(null);

  const pending = batches.filter((b) => PENDING_STATUSES.includes(b.status));
  const waitingCount = pending.filter((b) => b.status === "in_transit").length;
  const inProgressCount = pending.filter((b) => b.status === "at_lab").length;

  const handleStartTest = (batchId: string) => {
    setStartingId(batchId);
    updateBatch.mutate(
      {
        batchId,
        status: "at_lab",
        event: {
          eventType: "lab_received",
          description: "Sample received at lab for testing",
          location: "Lab facility",
          actorRole: "lab",
        },
      },
      { onSettled: () => setStartingId(null) },
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <FlaskConical className="text-blue-500" />
          Pending Tests
        </h1>
        <p className="text-muted-foreground mb-6">
          {waitingCount} batches in transit, {inProgressCount} checked in at lab
        </p>

        {/* Quick Stats */}
        <div className="flex gap-3 mb-8">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-sm font-medium">
            <Clock size={14} />
            {waitingCount} In Transit
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-sm font-medium">
            <Loader2 size={14} className="animate-spin" />
            {inProgressCount} At Lab
          </div>
        </div>

        {/* Test Queue */}
        <div className="space-y-4">
          {isLoading && (
            <div className="text-center py-12 text-muted-foreground">
              Loading batches…
            </div>
          )}
          {pending.map((batch, i) => (
            <motion.div
              key={batch.id}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="glass-card">
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                        <Leaf
                          size={24}
                          className="text-emerald-600 dark:text-emerald-400"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-lg">
                          {batch.herbName}
                          {batch.herbVariety ? ` — ${batch.herbVariety}` : ""}
                        </h3>
                        <p className="text-sm text-muted-foreground font-mono">
                          {batch.batchId}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Farmer: {batch.farmerName} • Harvested:{" "}
                          {formatDate(batch.harvestDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {batch.status === "at_lab" ? (
                        <div className="space-y-2 text-right">
                          <Badge variant="default" className="gap-1">
                            <Loader2 size={12} className="animate-spin" />
                            At Lab
                          </Badge>
                          <Link
                            href={`/dashboard/lab/certificate?batch=${batch.batchId}`}
                          >
                            <Button
                              size="sm"
                              variant="default"
                              className="gap-1.5 w-full"
                            >
                              <CheckCircle2 size={14} />
                              Complete & Certify
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="default"
                          className="gap-1.5"
                          disabled={startingId === batch.batchId}
                          onClick={() => handleStartTest(batch.batchId)}
                        >
                          {startingId === batch.batchId ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              Checking in…
                            </>
                          ) : (
                            <>
                              <FlaskConical size={14} />
                              Check In at Lab
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {!isLoading && pending.length === 0 && (
          <div className="text-center py-20">
            <CheckCircle2 size={48} className="text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">All Caught Up!</h3>
            <p className="text-muted-foreground">
              No batches currently in transit or awaiting lab testing.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
