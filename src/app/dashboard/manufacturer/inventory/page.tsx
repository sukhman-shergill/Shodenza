"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@/components/ui/ClientOnly";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import {
  AlertTriangle,
  BarChart3,
  Box,
  CheckCircle2,
  Factory,
  Leaf,
  Search,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const TRACKED_STATUSES = ["certified", "manufactured", "dispatched"];

export default function ManufacturerInventoryPage() {
  const { data: allBatches, isLoading } = useModeBatches();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const inventoryItems = useMemo(
    () =>
      allBatches
        .filter((b) => TRACKED_STATUSES.includes(b.status))
        .map((batch) => ({
          id: batch.id,
          batchId: batch.batchId,
          herbName: batch.herbName,
          herbVariety: batch.herbVariety,
          quantity: batch.quantity,
          unit: batch.unit,
          status: batch.status,
          grade: batch.overallGrade || "—",
          qualityScore: batch.qualityScore || 0,
          receivedDate: batch.labReport?.testDate || batch.harvestDate,
        })),
    [allBatches],
  );

  const inventoryStats = useMemo(
    () => ({
      totalRawMaterial: inventoryItems.reduce(
        (sum, i) => sum + (i.status === "certified" ? i.quantity : 0),
        0,
      ),
      totalManufactured: inventoryItems.filter(
        (i) => i.status === "manufactured" || i.status === "dispatched",
      ).length,
      avgQuality: inventoryItems.filter((i) => i.qualityScore > 0).length
        ? Math.round(
            inventoryItems.reduce((sum, i) => sum + i.qualityScore, 0) /
              inventoryItems.filter((i) => i.qualityScore > 0).length,
          )
        : 0,
    }),
    [inventoryItems],
  );

  const chartData = useMemo(() => {
    const byHerb = new Map<string, number>();
    for (const item of inventoryItems) {
      byHerb.set(item.herbName, (byHerb.get(item.herbName) || 0) + item.quantity);
    }
    return Array.from(byHerb.entries()).map(([name, raw]) => ({ name, raw }));
  }, [inventoryItems]);

  const filteredItems = inventoryItems.filter((item) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !item.herbName.toLowerCase().includes(q) &&
        !item.batchId.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (statusFilter && item.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Warehouse className="text-purple-500" />
              Inventory Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Certified raw material and downstream batch tracking
            </p>
          </div>
          <Badge variant="outline" className="gap-1.5 py-1.5">
            <Box size={14} />
            {inventoryItems.length} Batches
          </Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Certified Raw Material",
              value: `${inventoryStats.totalRawMaterial} kg`,
              icon: <Leaf size={18} />,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              label: "Manufactured Batches",
              value: inventoryStats.totalManufactured,
              icon: <Factory size={18} />,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
            },
            {
              label: "Avg Quality Score",
              value: inventoryStats.avgQuality > 0 ? `${inventoryStats.avgQuality}%` : "—",
              icon: <TrendingUp size={18} />,
              color: "text-gold-500",
              bg: "bg-gold-500/10",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="glass-card">
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center`}
                    >
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-xl font-black">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="bento-card">
            <div className="flex flex-col gap-1.5 p-6 pb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <BarChart3 size={18} className="text-primary" />
                Raw Material by Herb
              </h3>
              <p className="text-sm text-muted-foreground">
                Certified/manufactured/dispatched quantity (kg), by herb
              </p>
            </div>
            <div className="px-6 pb-6">
              <div className="h-64">
                <ClientOnly fallback={<div className="h-full w-full" />}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        dataKey="raw"
                        name="Quantity (kg)"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ClientOnly>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder="Search by herb or batch ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2">
            {["certified", "manufactured", "dispatched"].map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? "default" : "outline"}
                size="sm"
                className="rounded-full capitalize"
                onClick={() =>
                  setStatusFilter(statusFilter === status ? null : status)
                }
              >
                {status}
              </Button>
            ))}
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bento-card">
          <div className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left py-3 px-4 font-semibold">Herb</th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Batch ID
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Quantity
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">Grade</th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Received
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Leaf size={14} className="text-emerald-500" />
                          <span className="font-medium">{item.herbName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                        {item.batchId}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            item.status === "manufactured"
                              ? "default"
                              : item.status === "dispatched"
                              ? "success"
                              : "warning"
                          }
                          className="text-xs capitalize"
                        >
                          {item.status === "manufactured" && (
                            <Factory size={10} className="mr-1" />
                          )}
                          {item.status === "dispatched" && (
                            <CheckCircle2 size={10} className="mr-1" />
                          )}
                          {item.status === "certified" && (
                            <AlertTriangle size={10} className="mr-1" />
                          )}
                          {item.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-3 px-4 font-bold">{item.grade}</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {formatDate(item.receivedDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!isLoading && filteredItems.length === 0 && (
              <div className="p-12 text-center">
                <Warehouse
                  size={48}
                  className="text-muted-foreground mx-auto mb-4"
                />
                <h3 className="font-bold text-lg mb-2">No Items Found</h3>
                <p className="text-muted-foreground text-sm">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
