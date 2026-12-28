"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@/components/ui/ClientOnly";
import { useModeBatches } from "@/lib/use-mode-data";
import { useAuthStore } from "@/store/auth-store";
import {
  AlertTriangle,
  ArrowRight,
  Beaker,
  CheckCircle2,
  Clock,
  FileCheck,
  FlaskConical,
  Microscope,
  Shield,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function isoWeekLabel(date: Date): string {
  const target = new Date(date.getTime());
  target.setHours(0, 0, 0, 0);
  target.setDate(target.getDate() + 3 - ((target.getDay() + 6) % 7));
  const week1 = new Date(target.getFullYear(), 0, 4);
  const weekNo =
    1 +
    Math.round(
      ((target.getTime() - week1.getTime()) / 86400000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7,
    );
  return `${target.getFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export default function LabDashboard() {
  const { user } = useAuthStore();
  const { data: allBatches } = useModeBatches();
  const pendingBatches = allBatches.filter(
    (b) => b.status === "at_lab" || b.status === "in_transit",
  );
  const certifiedBatches = allBatches.filter((b) => b.labReport?.isApproved);
  const avgQuality =
    certifiedBatches.length > 0
      ? Math.round(
          certifiedBatches.reduce(
            (sum, b) => sum + (b.labReport?.qualityScore || 0),
            0,
          ) / certifiedBatches.length,
        )
      : 0;

  // Real weekly average quality trend, computed from this lab's own actual
  // test dates and scores — never a fabricated curve.
  const qualityTrend = useMemo(() => {
    const byWeek = new Map<string, { total: number; count: number }>();
    for (const batch of allBatches) {
      if (!batch.labReport?.testDate || typeof batch.labReport.qualityScore !== "number") {
        continue;
      }
      const week = isoWeekLabel(new Date(batch.labReport.testDate));
      const entry = byWeek.get(week) || { total: 0, count: 0 };
      entry.total += batch.labReport.qualityScore;
      entry.count += 1;
      byWeek.set(week, entry);
    }
    return Array.from(byWeek.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, { total, count }]) => ({
        week,
        score: Math.round(total / count),
      }));
  }, [allBatches]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">
              Lab Dashboard —{" "}
              <span className="text-gradient-emerald">
                {user?.name || "Dr. Analyst"}
              </span>
            </h1>
            <p className="text-muted-foreground">
              Test, certify, and record quality on-chain
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/dashboard/lab/pending">
              <Button variant="outline" className="gap-2">
                <FlaskConical size={16} />
                Queue ({pendingBatches.length})
              </Button>
            </Link>
            <Link href="/dashboard/lab/certificate">
              <Button className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20">
                <FileCheck size={16} />
                Issue Certificate
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              title: "Pending Tests",
              value: pendingBatches.length,
              icon: <Clock size={20} />,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
            },
            {
              title: "Certified",
              value: certifiedBatches.length,
              icon: <CheckCircle2 size={20} />,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              title: "Avg Quality",
              value: avgQuality > 0 ? `${avgQuality}%` : "—",
              icon: <TrendingUp size={20} />,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              title: "Flagged",
              value: 0,
              icon: <AlertTriangle size={20} />,
              color: "text-red-500",
              bg: "bg-red-500/10",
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
          {/* Quality Trend Chart */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.2 }}
          >
            <div className="bento-card p-6 h-full bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-900">
              <div className="flex flex-col gap-1.5 pb-4">
                <h3 className="font-bold tracking-tight flex items-center gap-2 text-lg">
                  <TrendingUp className="text-blue-500" size={18} />
                  Quality Trend
                </h3>
                <p className="text-sm text-muted-foreground">
                  Real weekly average from this lab&apos;s own certified batches
                </p>
              </div>
              <div>
                {qualityTrend.length === 0 ? (
                  <p className="h-50 w-full flex items-center justify-center text-sm text-muted-foreground text-center px-4">
                    No certified batches yet — issue a certificate to start
                    building a real trend.
                  </p>
                ) : (
                <div className="h-50 w-full">
                  <ClientOnly fallback={<div className="h-full w-full" />}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={qualityTrend}>
                        <defs>
                          <linearGradient
                            id="qualityGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#3b82f6"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#3b82f6"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="week"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[80, 100]}
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "8px",
                            border: "none",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#qualityGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ClientOnly>
                </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Quick Testing Methods */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.3 }}
          >
            <div className="bento-card p-6 h-full">
              <div className="flex flex-col gap-1.5 pb-4">
                <h3 className="font-bold tracking-tight flex items-center gap-2">
                  <Microscope size={20} className="text-purple-500" />
                  Testing Protocols
                </h3>
                <p className="text-sm text-muted-foreground">
                  Standard tests performed on each batch
                </p>
              </div>
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      name: "Heavy Metal Analysis",
                      desc: "Pb, Cd, Hg, As screening",
                      icon: <Shield size={16} />,
                      color: "text-red-500",
                      bg: "bg-red-500/10",
                    },
                    {
                      name: "Microbial Load Test",
                      desc: "Coliform, E.coli, Salmonella",
                      icon: <Beaker size={16} />,
                      color: "text-amber-500",
                      bg: "bg-amber-500/10",
                    },
                    {
                      name: "Active Potency (HPLC)",
                      desc: "Withanolides, Curcumin, etc.",
                      icon: <FlaskConical size={16} />,
                      color: "text-blue-500",
                      bg: "bg-blue-500/10",
                    },
                    {
                      name: "Pesticide Residue",
                      desc: "76 compounds GC-MS/MS",
                      icon: <AlertTriangle size={16} />,
                      color: "text-emerald-500",
                      bg: "bg-emerald-500/10",
                    },
                  ].map((test) => (
                    <div
                      key={test.name}
                      className="flex items-start gap-3 p-4 rounded-xl bg-muted/30 border border-transparent hover:border-border transition-colors"
                    >
                      <div
                        className={`p-2 rounded-lg ${test.bg} ${test.color} shrink-0`}
                      >
                        {test.icon}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{test.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {test.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Pending Batches */}
        <div className="bento-card p-6 mb-6">
          <div className="flex flex-row items-center justify-between pb-4">
            <div>
              <h3 className="font-bold tracking-tight flex items-center gap-2">
                <FlaskConical size={20} className="text-blue-500" />
                Pending Tests
              </h3>
              <p className="text-sm text-muted-foreground">
                Batches awaiting lab analysis
              </p>
            </div>
            {pendingBatches.length > 0 && (
              <Link href="/dashboard/lab/pending">
                <Button variant="ghost" size="sm" className="gap-1">
                  View All <ArrowRight size={14} />
                </Button>
              </Link>
            )}
          </div>
          <div>
            {pendingBatches.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2
                  size={40}
                  className="mx-auto text-emerald-500 mb-3"
                />
                <p className="text-lg font-semibold mb-1">All caught up!</p>
                <p className="text-muted-foreground text-sm">
                  No pending tests at the moment
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingBatches.map((batch, i) => (
                  <motion.div
                    key={batch.id}
                    initial={{ opacity: 0, x: -20, filter: "blur(10px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                          <FlaskConical size={18} />
                        </div>
                        <div>
                          <h4 className="font-semibold">
                            {batch.herbName} — {batch.herbVariety}
                          </h4>
                          <p className="text-xs text-muted-foreground font-mono">
                            {batch.batchId}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            From: {batch.farmerName} • {batch.quantity}
                            {batch.unit}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            batch.status === "at_lab" ? "default" : "warning"
                          }
                        >
                          {batch.status === "at_lab"
                            ? "Ready for Testing"
                            : "In Transit"}
                        </Badge>
                        <Link href="/dashboard/lab/certificate">
                          <Button
                            size="sm"
                            variant="default"
                            className="gap-1.5"
                          >
                            <FileCheck size={14} />
                            Test & Certify
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Completed Certifications */}
        <div className="bento-card p-6">
          <div className="flex flex-col gap-1.5 pb-4">
            <h3 className="font-bold tracking-tight flex items-center gap-2">
              <FileCheck size={20} className="text-emerald-500" />
              Recent Certifications
            </h3>
            <p className="text-sm text-muted-foreground">
              Successfully tested and approved batches
            </p>
          </div>
          <div>
            {certifiedBatches.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No certifications yet
              </p>
            ) : (
              <div className="space-y-3">
                {certifiedBatches.map((batch) => (
                  <Link key={batch.id} href={`/verify?batch=${batch.batchId}`}>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={18} />
                        </div>
                        <div>
                          <h4 className="font-semibold">{batch.herbName}</h4>
                          <p className="text-xs text-muted-foreground font-mono">
                            {batch.batchId}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-xl font-bold text-primary">
                            {batch.labReport?.qualityScore}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Score
                          </p>
                        </div>
                        <Badge variant="success">
                          Grade {batch.labReport?.overallGrade}
                        </Badge>
                        <ArrowRight
                          size={16}
                          className="text-muted-foreground group-hover:text-primary transition-colors"
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
