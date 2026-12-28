"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@/components/ui/ClientOnly";

import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Factory,
  FlaskConical,
  Package,
  PackageX,
  QrCode,
  Search,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const STAGE_COLORS: Record<string, string> = {
  harvested: "bg-yellow-500",
  in_transit: "bg-blue-500",
  at_lab: "bg-cyan-500",
  tested: "bg-purple-500",
  certified: "bg-teal-500",
  manufactured: "bg-emerald-500",
  dispatched: "bg-green-600",
};

export default function ManufacturerDashboard() {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: allBatches } = useModeBatches();

  const certifiedBatches = allBatches.filter((b) => b.labReport?.isApproved);

  // Real current-status breakdown — there is no finer-grained "processing
  // sub-stage" tracked anywhere in the schema, so this shows the actual
  // batch status enum rather than inventing pipeline stages.
  const statusBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const batch of allBatches) {
      counts.set(batch.status, (counts.get(batch.status) || 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count > 0)
      .map(([status, count]) => ({
        name: status.replace("_", " "),
        count,
        color: STAGE_COLORS[status] || "bg-gray-500",
      }));
  }, [allBatches]);

  // Real monthly count of batches that reached "manufactured", from each
  // batch's actual manufactured event timestamp.
  const productionOutput = useMemo(() => {
    const byMonth = new Map<string, number>();
    for (const batch of allBatches) {
      const manufacturedEvent = batch.events.find((e) => e.eventType === "manufactured");
      if (!manufacturedEvent) continue;
      const key = new Date(manufacturedEvent.timestamp).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
      byMonth.set(key, (byMonth.get(key) || 0) + 1);
    }
    return Array.from(byMonth.entries())
      .map(([name, total]) => ({ name, total }))
      .slice(-6);
  }, [allBatches]);

  const filteredBatches = allBatches.filter(
    (b) =>
      b.herbName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.batchId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.farmerName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-1">
              Manufacturer Hub —{" "}
              <span className="text-gradient-emerald">
                {user?.name || "VedaCure"}
              </span>
            </h1>
            <p className="text-muted-foreground">
              Production insights, supply chain tracking, and QR management
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/dashboard/manufacturer/qr">
              <Button className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20">
                <QrCode className="mr-2 h-4 w-4" /> Generate QR
              </Button>
            </Link>
            <Link href="/dashboard/manufacturer/supply-chain">
              <Button variant="outline">
                <Eye className="mr-2 h-4 w-4" /> View Chain
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              title: "Total Batches",
              value: allBatches.length,
              icon: <Package size={20} />,
              color: "text-emerald-500",
              bgColor: "bg-emerald-500/10",
            },
            {
              title: "Certified Safe",
              value: certifiedBatches.length,
              icon: <CheckCircle2 size={20} />,
              color: "text-blue-500",
              bgColor: "bg-blue-500/10",
            },
            {
              title: "Manufactured",
              value: allBatches.filter((b) => b.status === "manufactured" || b.status === "dispatched").length,
              icon: <Factory size={20} />,
              color: "text-purple-500",
              bgColor: "bg-purple-500/10",
            },
            {
              title: "Quality Avg",
              value: (() => {
                const scored = allBatches.filter((b) => typeof b.qualityScore === "number");
                return scored.length > 0
                  ? `${Math.round(scored.reduce((s, b) => s + (b.qualityScore ?? 0), 0) / scored.length)}%`
                  : "—";
              })(),
              icon: <TrendingUp size={20} />,
              color: "text-gold-500",
              bgColor: "bg-gold-500/10",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="glass-card hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4 p-5">
                  <div
                    className={`p-3 rounded-2xl ${stat.bgColor} ${stat.color}`}
                  >
                    {stat.icon}
                  </div>
                  <div>
                    <p className="text-2xl font-bold font-heading">
                      {typeof stat.value === "number"
                        ? stat.value.toLocaleString()
                        : stat.value}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {stat.title}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Chart */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.2 }}
          >
            <div className="bento-card h-full">
              <div className="p-6 pb-2">
                <h3 className="font-bold tracking-tight text-lg">
                  Production Output
                </h3>
                <p className="text-xs text-muted-foreground">
                  Real batches manufactured, by month
                </p>
              </div>
              <div className="p-6 pt-2">
                {productionOutput.length === 0 ? (
                  <p className="h-70 w-full flex items-center justify-center text-sm text-muted-foreground">
                    No batches manufactured yet.
                  </p>
                ) : (
                <div className="h-70 w-full">
                  <ClientOnly fallback={<div className="h-full w-full" />}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={productionOutput}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis
                          dataKey="name"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `${value}`}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "8px",
                            border: "none",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          }}
                          cursor={{ fill: "transparent" }}
                        />
                        <Bar
                          dataKey="total"
                          fill="#10b981"
                          radius={[4, 4, 0, 0]}
                          barSize={40}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </ClientOnly>
                </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Processing Pipeline */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.3 }}
          >
            <div className="bento-card h-full flex flex-col">
              <div className="p-6 pb-2">
                <h3 className="font-bold tracking-tight text-lg flex items-center gap-2">
                  <FlaskConical size={18} className="text-primary" />
                  Batch Status Breakdown
                </h3>
                <p className="text-xs text-muted-foreground">
                  Real current status of all batches
                </p>
              </div>
              <div className="p-6 pt-2 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  {statusBreakdown.length === 0 && (
                    <p className="text-sm text-muted-foreground">No batches yet.</p>
                  )}
                  {statusBreakdown.map((stage, i) => {
                    const total = statusBreakdown.reduce(
                      (s, p) => s + p.count,
                      0,
                    );
                    const pct = Math.round((stage.count / total) * 100);
                    return (
                      <motion.div
                        key={stage.name}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.08 }}
                      >
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="font-medium">{stage.name}</span>
                          <span className="text-muted-foreground">
                            {stage.count} batches
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${stage.color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              delay: 0.4 + i * 0.1,
                              duration: 0.6,
                              ease: "easeOut",
                            }}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Recent Arrivals compact */}
                <div className="mt-6 pt-4 border-t border-border">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Latest Arrivals
                  </p>
                  <div className="space-y-2">
                    {allBatches.slice(0, 3).map((batch) => (
                      <div
                        key={batch.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="font-medium truncate max-w-30">
                          {batch.herbName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {formatDate(batch.harvestDate)}
                          </span>
                          <Badge
                            variant={
                              batch.labReport?.isApproved
                                ? "success"
                                : "secondary"
                            }
                            className="text-[10px]"
                          >
                            {batch.labReport?.isApproved
                              ? "Certified"
                              : batch.status.replace(/_/g, " ")}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Global Search & Full List */}
        <div className="bento-card">
          <div className="p-6 pb-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold tracking-tight text-lg flex items-center gap-2">
                <TrendingUp size={20} className="text-primary" />
                Global Inventory
              </h3>
              <p className="text-xs text-muted-foreground">
                Search across all batches in the ecosystem
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by ID, Herb, or Farmer..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="p-6 pt-2">
            {filteredBatches.length > 0 ? (
              <div className="space-y-3">
                <AnimatePresence>
                  {filteredBatches.map((batch, i) => (
                    <motion.div
                      key={batch.id}
                      initial={{ opacity: 0, height: 0, filter: "blur(10px)" }}
                      animate={{
                        opacity: 1,
                        height: "auto",
                        filter: "blur(0px)",
                      }}
                      exit={{ opacity: 0, height: 0, filter: "blur(10px)" }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link href={`/verify?batch=${batch.batchId}`}>
                        <div className="flex items-center justify-between p-4 rounded-xl hover:bg-muted/50 transition-colors group border border-transparent hover:border-border">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-purple-500/20">
                              {batch.herbName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="font-semibold">
                                {batch.herbName}
                              </h4>
                              <p className="text-xs text-muted-foreground">
                                {batch.farmerName} • {batch.quantity}{" "}
                                {batch.unit} • {batch.batchId}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {batch.qualityScore && (
                              <Badge
                                variant="success"
                                className="hidden sm:inline-flex"
                              >
                                Quality: {batch.qualityScore}
                              </Badge>
                            )}
                            <Badge variant="outline">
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
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <EmptyState
                icon={PackageX}
                title="No batches found"
                description={`No production batches match your search for "${searchQuery}".`}
                actionLabel="Clear Search"
                onAction={() => setSearchQuery("")}
              />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
