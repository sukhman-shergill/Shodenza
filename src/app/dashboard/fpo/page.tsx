"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@/components/ui/ClientOnly";
import { useTelemetry } from "@/lib/hooks";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Route,
  ThermometerSnowflake,
  Truck,
  Warehouse,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function FPODashboard() {
  const { user } = useAuthStore();
  const { data: allBatches } = useModeBatches();

  const inTransit = allBatches.filter((b) => b.status === "in_transit");
  const delivered = allBatches.filter(
    (b) => b.status === "certified" || b.status === "manufactured",
  );
  const pendingPickup = allBatches.filter((b) => b.status === "harvested");

  // Real monthly throughput computed from actual batch harvest dates — not
  // a fabricated "on-time vs delayed" chart, since we don't track promised
  // delivery dates and won't invent a metric we can't honestly compute.
  const monthlyThroughput = useMemo(() => {
    const byMonth = new Map<string, number>();
    for (const batch of allBatches) {
      const d = new Date(batch.harvestDate);
      const key = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      byMonth.set(key, (byMonth.get(key) || 0) + 1);
    }
    return Array.from(byMonth.entries())
      .map(([month, count]) => ({ month, count }))
      .slice(-6);
  }, [allBatches]);

  // First in-transit batch with a device assigned is used to surface a real
  // live telemetry reading here, if one exists.
  const trackedBatch = inTransit[0];
  const telemetryQuery = useTelemetry(
    trackedBatch ? { batchId: trackedBatch.batchId } : {},
  );
  const latestReadings = (telemetryQuery.data?.data ?? []).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Truck className="text-gold-500" />
              FPO / Logistics Hub
            </h1>
            <p className="text-muted-foreground mt-1">
              {user?.name || "Kerala Herbs FPO"} — Batch routing, cold-chain
              monitoring, and delivery management
            </p>
          </div>
          <Link href="/dashboard/fpo/logistics">
            <Button className="gap-2 bg-amber-600 hover:bg-amber-700 shadow-lg shadow-amber-600/20">
              <Route size={16} />
              View All Routes
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              title: "In Transit",
              value: inTransit.length,
              icon: <Truck size={20} />,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              title: "Pending Pickup",
              value: pendingPickup.length,
              icon: <Clock size={20} />,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
            },
            {
              title: "Delivered",
              value: delivered.length,
              icon: <CheckCircle2 size={20} />,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              title: "Total Managed",
              value: allBatches.length,
              icon: <Box size={20} />,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.08 }}
              className="glass-card hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4 p-5">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold font-heading">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground font-medium">
                    {stat.title}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Delivery Performance Chart */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.2 }}
          >
            <div className="bento-card p-6 h-full">
              <div className="flex flex-col gap-1.5 pb-4">
                <h3 className="font-bold tracking-tight">
                  Batch Throughput
                </h3>
                <p className="text-sm text-muted-foreground">
                  Real batches registered per month
                </p>
              </div>
              <div>
                {monthlyThroughput.length === 0 ? (
                  <p className="h-65 w-full flex items-center justify-center text-sm text-muted-foreground">
                    No batches registered yet.
                  </p>
                ) : (
                <div className="h-65 w-full">
                  <ClientOnly fallback={<div className="h-full w-full" />}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyThroughput}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis
                          dataKey="month"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "8px",
                            border: "none",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Bar
                          dataKey="count"
                          name="Batches"
                          fill="#10b981"
                          radius={[4, 4, 0, 0]}
                          barSize={24}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </ClientOnly>
                </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Cold Chain Status */}
          <motion.div
            initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.3 }}
          >
            <div className="bento-card p-6 h-full bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200 dark:border-blue-900">
              <div className="flex flex-col gap-1.5 pb-4">
                <h3 className="font-bold tracking-tight flex items-center gap-2">
                  <ThermometerSnowflake className="text-blue-500" size={20} />
                  Cold Chain Status
                </h3>
                <p className="text-sm text-muted-foreground">
                  {trackedBatch
                    ? `Real signed readings for ${trackedBatch.batchId}`
                    : "PUF-signed telemetry from in-transit batches"}
                </p>
              </div>
              <div>
                {latestReadings.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">
                    {trackedBatch
                      ? "No signed telemetry received for this batch yet. Enroll a device and submit a reading via scripts/device-client.ts."
                      : "No batches currently in transit."}
                  </p>
                ) : (
                <div className="space-y-4">
                  {latestReadings.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-xl bg-white/50 dark:bg-white/5 border border-blue-200/50 dark:border-blue-800/30"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-semibold font-mono">{r.deviceId}</p>
                        <Badge
                          variant={r.signatureValid ? "success" : "destructive"}
                          className="text-[10px]"
                        >
                          {r.signatureValid ? "verified" : "invalid signature"}
                        </Badge>
                      </div>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        {r.payload.temperature !== undefined && (
                          <span>🌡️ {r.payload.temperature}°C</span>
                        )}
                        {r.payload.humidity !== undefined && (
                          <span>💧 {r.payload.humidity}%</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Active Shipments */}
        <div className="bento-card p-6 mb-6">
          <div className="flex flex-row items-center justify-between pb-4">
            <div>
              <h3 className="font-bold tracking-tight flex items-center gap-2">
                <Package size={20} className="text-gold-500" />
                Active Shipments
              </h3>
              <p className="text-sm text-muted-foreground">
                Batches currently in the logistics pipeline
              </p>
            </div>
            <Link href="/dashboard/fpo/logistics">
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
          <div>
            <div className="space-y-3">
              {allBatches.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No shipments at the moment
                </p>
              ) : (
                allBatches.map((batch, i) => (
                  <motion.div
                    key={batch.id}
                    initial={{ opacity: 0, x: -20, filter: "blur(10px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link href={`/verify?batch=${batch.batchId}`}>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group border border-transparent hover:border-border">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-md ${
                              batch.status === "in_transit"
                                ? "bg-linear-to-br from-blue-500 to-blue-700 shadow-blue-500/20"
                                : batch.status === "harvested"
                                ? "bg-linear-to-br from-amber-500 to-amber-700 shadow-amber-500/20"
                                : "bg-linear-to-br from-emerald-500 to-emerald-700 shadow-emerald-500/20"
                            }`}
                          >
                            {batch.status === "in_transit" ? (
                              <Truck size={16} />
                            ) : batch.status === "harvested" ? (
                              <Warehouse size={16} />
                            ) : (
                              <CheckCircle2 size={16} />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold">
                              {batch.herbName} — {batch.batchId}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                              <span>{batch.farmerName}</span>
                              <span className="flex items-center gap-1">
                                <MapPin size={10} />
                                {batch.geoLocation.address.split(",")[0]}
                              </span>
                              <span>
                                {batch.quantity} {batch.unit}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right hidden sm:block">
                            <p className="text-xs text-muted-foreground">
                              {formatDate(batch.harvestDate)}
                            </p>
                          </div>
                          <Badge
                            variant={
                              batch.status === "in_transit"
                                ? "warning"
                                : batch.status === "harvested"
                                ? "default"
                                : "success"
                            }
                          >
                            {batch.status.replace(/_/g, " ")}
                          </Badge>
                          <ArrowRight
                            size={16}
                            className="text-muted-foreground group-hover:text-primary transition-colors"
                          />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
