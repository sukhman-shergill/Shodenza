"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  FlaskConical,
  Microscope,
  Search,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

export default function LabReportsPage() {
  const { data: allBatches } = useModeBatches();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterGrade, setFilterGrade] = useState<string | null>(null);

  const batchesWithReports = allBatches.filter((b) => b.labReport);
  const batchesPending = allBatches.filter(
    (b) => !b.labReport && (b.status === "at_lab" || b.status === "in_transit"),
  );

  const filteredReports = batchesWithReports.filter((batch) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !batch.herbName.toLowerCase().includes(q) &&
        !batch.batchId.toLowerCase().includes(q) &&
        !batch.farmerName.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (filterGrade && batch.labReport?.overallGrade !== filterGrade) {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <ClipboardList className="text-blue-500" />
              Lab Reports
            </h1>
            <p className="text-muted-foreground mt-1">
              Complete history of all quality testing reports
            </p>
          </div>
          <Badge variant="outline" className="gap-1.5 py-1.5">
            <FileText size={14} />
            {batchesWithReports.length} Reports
          </Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Total Reports",
              value: batchesWithReports.length,
              icon: <FileText size={18} />,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              label: "Approved",
              value: batchesWithReports.filter((b) => b.labReport?.isApproved)
                .length,
              icon: <CheckCircle2 size={18} />,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              label: "Pending Tests",
              value: batchesPending.length,
              icon: <FlaskConical size={18} />,
              color: "text-gold-500",
              bg: "bg-gold-500/10",
            },
            {
              label: "Avg Score",
              value:
                batchesWithReports.length > 0
                  ? Math.round(
                      batchesWithReports.reduce(
                        (sum, b) => sum + (b.labReport?.qualityScore || 0),
                        0,
                      ) / batchesWithReports.length,
                    )
                  : "—",
              icon: <Microscope size={18} />,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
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

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder="Search by herb, batch ID, or farmer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2">
            {["A+", "A", "B", "C"].map((grade) => (
              <Button
                key={grade}
                variant={filterGrade === grade ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() =>
                  setFilterGrade(filterGrade === grade ? null : grade)
                }
              >
                {grade}
              </Button>
            ))}
          </div>
        </div>

        {/* Report Cards */}
        <div className="space-y-4">
          {filteredReports.map((batch, i) => {
            const report = batch.labReport!;
            return (
              <motion.div
                key={batch.id}
                initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="glass-card hover:border-primary/30 transition-colors">
                  <div className="p-5">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Left - Batch Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <div
                          className={`w-14 h-14 rounded-xl flex items-center justify-center font-black text-xl ${
                            report.overallGrade === "A+" ||
                            report.overallGrade === "A"
                              ? "bg-emerald-500/10 text-emerald-600"
                              : report.overallGrade === "B"
                              ? "bg-gold-500/10 text-gold-600"
                              : "bg-red-500/10 text-red-600"
                          }`}
                        >
                          {report.overallGrade}
                        </div>
                        <div>
                          <h3 className="font-bold">{batch.herbName}</h3>
                          <p className="text-xs text-muted-foreground font-mono">
                            {batch.batchId}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {batch.farmerName} • {formatDate(report.testDate)}
                          </p>
                        </div>
                      </div>

                      {/* Middle - Test Results */}
                      <div className="flex flex-wrap gap-2">
                        <Badge
                          variant={
                            report.heavyMetals.withinLimits
                              ? "success"
                              : "destructive"
                          }
                          className="text-xs gap-1"
                        >
                          {report.heavyMetals.withinLimits ? (
                            <CheckCircle2 size={10} />
                          ) : (
                            <XCircle size={10} />
                          )}
                          Heavy Metals
                        </Badge>
                        <Badge
                          variant={
                            report.microbialTest.passed
                              ? "success"
                              : "destructive"
                          }
                          className="text-xs gap-1"
                        >
                          {report.microbialTest.passed ? (
                            <CheckCircle2 size={10} />
                          ) : (
                            <XCircle size={10} />
                          )}
                          Microbial
                        </Badge>
                        <Badge
                          variant={
                            report.activePotency.withinRange
                              ? "success"
                              : "warning"
                          }
                          className="text-xs gap-1"
                        >
                          {report.activePotency.withinRange ? (
                            <CheckCircle2 size={10} />
                          ) : (
                            <AlertTriangle size={10} />
                          )}
                          {report.activePotency.compound}{" "}
                          {report.activePotency.percentage}%
                        </Badge>
                      </div>

                      {/* Right - Score & Actions */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-2xl font-black">
                            {report.qualityScore}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            /100 Score
                          </p>
                        </div>
                        <Link
                          href={`/dashboard/lab/certificate?batch=${batch.batchId}`}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-full"
                            title="Open certificate to generate the real PDF"
                          >
                            <Download size={14} />
                          </Button>
                        </Link>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground">Lead</p>
                        <p className="text-sm font-medium">
                          {report.heavyMetals.lead} ppm
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Mercury</p>
                        <p className="text-sm font-medium">
                          {report.heavyMetals.mercury} ppm
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Microbial Count
                        </p>
                        <p className="text-sm font-medium">
                          {report.microbialTest.totalCount} CFU/g
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Moisture
                        </p>
                        <p className="text-sm font-medium">
                          {report.moistureContent}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Lab</p>
                        <p className="text-sm font-medium">{report.labName}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {filteredReports.length === 0 && (
            <div className="glass-card">
              <div className="p-12 text-center">
                <Microscope
                  size={48}
                  className="text-muted-foreground mx-auto mb-4"
                />
                <h3 className="font-bold text-lg mb-2">No Reports Found</h3>
                <p className="text-muted-foreground text-sm">
                  {searchQuery || filterGrade
                    ? "Try adjusting your search or filter criteria."
                    : "No lab reports available yet."}
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
