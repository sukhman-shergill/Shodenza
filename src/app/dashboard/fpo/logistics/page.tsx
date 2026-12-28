"use client";

import { Badge } from "@/components/ui/badge";
import { useTelemetry } from "@/lib/hooks";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Route,
  ShieldAlert,
  Thermometer,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const IN_TRANSIT_LIKE = ["in_transit", "at_lab"];

const statusConfig: Record<string, { label: string; color: string; icon: typeof Truck }> = {
  harvested: { label: "Preparing", color: "text-yellow-500", icon: Package },
  in_transit: { label: "In Transit", color: "text-blue-500", icon: Truck },
  at_lab: { label: "At Lab", color: "text-blue-500", icon: Truck },
  tested: { label: "Tested", color: "text-purple-500", icon: CheckCircle2 },
  certified: { label: "Certified", color: "text-emerald-500", icon: CheckCircle2 },
  manufactured: { label: "Manufactured", color: "text-emerald-500", icon: CheckCircle2 },
  dispatched: { label: "Dispatched", color: "text-emerald-500", icon: CheckCircle2 },
};

function ShipmentTamperBadge({ batchId }: { batchId: string }) {
  const tamperQuery = useQuery({
    queryKey: ["tamper-events", batchId],
    queryFn: () =>
      fetch(`/api/tamper-events?batchId=${batchId}`).then((r) => r.json()),
    staleTime: 15_000,
  });
  const count = tamperQuery.data?.data?.length ?? 0;
  if (count === 0) return null;
  return (
    <Badge variant="destructive" className="gap-1 text-[10px]">
      <ShieldAlert size={10} />
      {count} tamper flag{count > 1 ? "s" : ""}
    </Badge>
  );
}

function ShipmentTelemetry({ batchId }: { batchId: string }) {
  const telemetryQuery = useTelemetry({ batchId });
  const readings = telemetryQuery.data?.data ?? [];
  const latest = readings[0];

  if (!latest) {
    return (
      <span className="text-xs text-muted-foreground italic">
        No signed sensor readings for this batch yet
      </span>
    );
  }

  return (
    <div className="hidden md:flex items-center gap-3 text-sm">
      {latest.payload.temperature !== undefined && (
        <span className="flex items-center gap-1 text-blue-500">
          <Thermometer size={14} />
          {latest.payload.temperature}°C
        </span>
      )}
      {latest.payload.humidity !== undefined && (
        <span className="flex items-center gap-1 text-cyan-500">
          💧 {latest.payload.humidity}%
        </span>
      )}
    </div>
  );
}

export default function LogisticsPage() {
  const { data: allBatches, isLoading } = useModeBatches();
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);

  const stats = {
    total: allBatches.length,
    inTransit: allBatches.filter((b) => IN_TRANSIT_LIKE.includes(b.status)).length,
    delivered: allBatches.filter((b) =>
      ["certified", "manufactured", "dispatched"].includes(b.status),
    ).length,
    preparing: allBatches.filter((b) => b.status === "harvested").length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <Truck className="text-gold-500" />
          Logistics Management
        </h1>
        <p className="text-muted-foreground mb-8">
          Real batch supply-chain events, signed sensor telemetry, and anti-tamper flags
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Batches", value: stats.total, icon: Package, color: "text-emerald-500" },
            { label: "In Transit / At Lab", value: stats.inTransit, icon: Truck, color: "text-blue-500" },
            { label: "Certified+", value: stats.delivered, icon: CheckCircle2, color: "text-green-500" },
            { label: "Preparing", value: stats.preparing, icon: Clock, color: "text-yellow-500" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="glass-card">
                <div className="p-4 flex items-center gap-3">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Batches List */}
        <div className="space-y-4">
          {allBatches.map((batch, i) => {
            const config = statusConfig[batch.status] || statusConfig.harvested;
            const StatusIcon = config.icon;
            const isExpanded = selectedBatch === batch.batchId;

            return (
              <motion.div
                key={batch.id}
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="glass-card overflow-hidden">
                  <button
                    className="w-full p-6 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                    onClick={() => setSelectedBatch(isExpanded ? null : batch.batchId)}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${config.color}`}>
                        <StatusIcon size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{batch.herbName}</h3>
                        <p className="text-sm text-muted-foreground font-mono">{batch.batchId}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <MapPin size={12} />
                          {batch.geoLocation?.address || "Origin not recorded"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <ShipmentTelemetry batchId={batch.batchId} />
                      <ShipmentTamperBadge batchId={batch.batchId} />
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
                        {config.label}
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="border-t border-border px-6 py-4 bg-muted/30"
                    >
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                          <Route size={14} />
                          Real Supply-Chain Event History
                        </h4>
                        {batch.events.length > 0 ? (
                          <div className="space-y-0">
                            {batch.events.map((evt, idx) => (
                              <div key={evt.id} className="flex gap-3">
                                <div className="flex flex-col items-center">
                                  <div
                                    className={`w-3 h-3 rounded-full ${
                                      idx === batch.events.length - 1
                                        ? "bg-emerald-500"
                                        : "bg-emerald-300"
                                    }`}
                                  />
                                  {idx < batch.events.length - 1 && (
                                    <div className="w-0.5 h-8 bg-emerald-200 dark:bg-emerald-800" />
                                  )}
                                </div>
                                <div className="pb-4">
                                  <p className="text-sm font-medium">
                                    {evt.eventType.replace("_", " ")} — {evt.location}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {formatDate(evt.timestamp)}
                                    {evt.txHash ? ` — on-chain (${evt.txHash.slice(0, 10)}…)` : " — chain write pending"}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            No events recorded yet.
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
          {!isLoading && allBatches.length === 0 && (
            <p className="text-center text-muted-foreground py-12">
              No batches registered yet.
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
