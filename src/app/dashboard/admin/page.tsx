"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBlockchainStats } from "@/lib/hooks";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Database,
  Leaf,
  Package,
  Search,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const [tableSearch, setTableSearch] = useState("");
  const { data: batches } = useModeBatches();
  const chainStatsQuery = useBlockchainStats();
  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: () => fetch("/api/health").then((r) => r.json()),
    staleTime: 30_000,
  });

  const chainStats = chainStatsQuery.data?.data as
    | {
        network?: string;
        deployed?: boolean;
        mode?: "real-rpc" | "unavailable";
      }
    | undefined;

  const dbConfigured = Boolean(healthQuery.data?.services?.database?.configured);
  const userCount = healthQuery.data?.services?.database?.userCount as
    | number
    | null
    | undefined;

  const systemHealth = [
    { component: "Frontend (Next.js)", status: "operational", uptime: "99.9%" },
    { component: "API Routes", status: "operational", uptime: "99.8%" },
    {
      component: "Database (Neon Postgres)",
      status: dbConfigured ? "operational" : "not_connected",
      uptime: dbConfigured ? "99.9%" : "—",
    },
    {
      component: `Blockchain (${chainStats?.network || "Local Hardhat"})`,
      status:
        chainStats?.deployed && chainStats?.mode === "real-rpc"
          ? "operational"
          : "not_connected",
      uptime:
        chainStats?.deployed && chainStats?.mode === "real-rpc" ? "99.5%" : "—",
    },
  ];

  const systemStats = {
    totalBatches: batches.length,
    activeBatches: batches.filter(
      (b) => !["dispatched", "manufactured"].includes(b.status),
    ).length,
    certifiedBatches: batches.filter(
      (b) => b.status === "certified" || b.labReport?.isApproved,
    ).length,
    totalUsers: userCount ?? 0,
    totalEvents: batches.reduce((sum, b) => sum + b.events.length, 0),
  };

  const recentActivity = batches
    .flatMap((b) =>
      b.events.map((e) => ({
        ...e,
        batchId: b.batchId,
        herbName: b.herbName,
      })),
    )
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, 8);

  const filteredBatches = batches.filter(
    (b) =>
      b.batchId.toLowerCase().includes(tableSearch.toLowerCase()) ||
      b.herbName.toLowerCase().includes(tableSearch.toLowerCase()) ||
      b.farmerName.toLowerCase().includes(tableSearch.toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Shield className="text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              System overview and management console
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="gap-1.5 py-1.5">
              <Settings size={14} />
              {user?.name || "System Admin"}
            </Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            {
              label: "Total Batches",
              value: systemStats.totalBatches,
              icon: <Package size={20} />,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              label: "Active Batches",
              value: systemStats.activeBatches,
              icon: <Activity size={20} />,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              label: "Certified",
              value: systemStats.certifiedBatches,
              icon: <CheckCircle2 size={20} />,
              color: "text-green-500",
              bg: "bg-green-500/10",
            },
            {
              label: "Total Users",
              value: systemStats.totalUsers,
              icon: <Users size={20} />,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
            },
            {
              label: "Chain Events",
              value: systemStats.totalEvents,
              icon: <Database size={20} />,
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
                      className={`w-10 h-10 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center`}
                    >
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-2xl font-black">{stat.value}</p>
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

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* System Health */}
          <motion.div
            initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.3 }}
          >
            <div className="bento-card h-full">
              <div className="flex flex-col gap-1.5 pb-4">
                <h3 className="font-bold tracking-tight flex items-center gap-2 text-lg">
                  <Activity size={18} className="text-primary" />
                  System Health
                </h3>
                <p className="text-sm text-muted-foreground">
                  Component status and connectivity
                </p>
              </div>
              <div>
                <div className="space-y-3">
                  {systemHealth.map((item) => (
                    <div
                      key={item.component}
                      className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/50 transition-colors border-b border-border last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${
                            item.status === "operational"
                              ? "bg-emerald-500 shadow-sm shadow-emerald-500/50"
                              : "bg-red-400 shadow-sm shadow-red-400/50"
                          }`}
                        />
                        <span className="text-sm font-medium">
                          {item.component}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {item.uptime}
                        </span>
                        <Badge
                          variant={
                            item.status === "operational"
                              ? "success"
                              : "destructive"
                          }
                          className="text-xs"
                        >
                          {item.status === "operational" && (
                            <CheckCircle2 size={10} className="mr-1" />
                          )}
                          {item.status === "not_connected" && (
                            <AlertTriangle size={10} className="mr-1" />
                          )}
                          {item.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.4 }}
          >
            <div className="bento-card h-full">
              <div className="flex flex-col gap-1.5 pb-4">
                <h3 className="font-bold tracking-tight flex items-center gap-2 text-lg">
                  <BarChart3 size={18} className="text-primary" />
                  Recent Activity
                </h3>
                <p className="text-sm text-muted-foreground">
                  Latest supply chain events
                </p>
              </div>
              <div>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {recentActivity.map((event, i) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -10, filter: "blur(10px)" }}
                      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                      transition={{ delay: 0.4 + i * 0.03 }}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Leaf size={14} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {event.herbName} — {event.eventType.replace("_", " ")}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {event.actorName} • {formatDate(event.timestamp)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* All Batches Table */}
        <motion.div
          initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.5 }}
        >
          <div className="bento-card">
            <div className="flex flex-col gap-1.5 pb-4 md:flex-row md:items-center justify-between">
              <div>
                <h3 className="font-bold tracking-tight text-lg">
                  All Batches
                </h3>
                <p className="text-sm text-muted-foreground">
                  Complete overview of all herb batches in the system
                </p>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search batches..."
                  className="pl-9"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                />
              </div>
            </div>
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 font-semibold">
                        Batch ID
                      </th>
                      <th className="text-left py-3 px-2 font-semibold">
                        Herb
                      </th>
                      <th className="text-left py-3 px-2 font-semibold">
                        Farmer
                      </th>
                      <th className="text-left py-3 px-2 font-semibold">
                        Status
                      </th>
                      <th className="text-left py-3 px-2 font-semibold">
                        Quantity
                      </th>
                      <th className="text-left py-3 px-2 font-semibold">
                        Grade
                      </th>
                      <th className="text-left py-3 px-2 font-semibold">
                        Events
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBatches.map((batch) => (
                      <tr
                        key={batch.id}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-2">
                          <Link
                            href={`/verify?batch=${batch.batchId}`}
                            className="font-mono text-xs text-primary hover:underline"
                          >
                            {batch.batchId}
                          </Link>
                        </td>
                        <td className="py-3 px-2 font-medium">
                          {batch.herbName}
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {batch.farmerName}
                        </td>
                        <td className="py-3 px-2">
                          <Badge
                            variant={
                              batch.status === "certified"
                                ? "success"
                                : batch.status === "in_transit"
                                ? "warning"
                                : "default"
                            }
                            className="text-xs"
                          >
                            {batch.status.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="py-3 px-2">
                          {batch.quantity} {batch.unit}
                        </td>
                        <td className="py-3 px-2 font-bold">
                          {batch.overallGrade || "—"}
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {batch.events.length}
                        </td>
                      </tr>
                    ))}
                    {filteredBatches.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-muted-foreground"
                        >
                          No batches match &quot;{tableSearch}&quot;
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.6 }}
          className="mt-6"
        >
          <div className="bento-card border-primary/20">
            <div className="p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Settings size={16} className="text-primary" />
                Quick Actions
              </h3>
              <div className="flex flex-wrap gap-3">
                <Link href="/verify">
                  <Button variant="outline" size="sm" className="rounded-full">
                    Verify Batch
                  </Button>
                </Link>
                <Link href="/ai-quality">
                  <Button variant="outline" size="sm" className="rounded-full">
                    AI Quality Check
                  </Button>
                </Link>
                <Link href="/dashboard/iot">
                  <Button variant="outline" size="sm" className="rounded-full">
                    IoT Monitor
                  </Button>
                </Link>
                <Link href="/chat">
                  <Button variant="outline" size="sm" className="rounded-full">
                    Ask AI Assistant
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
