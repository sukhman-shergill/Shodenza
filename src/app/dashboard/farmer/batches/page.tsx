"use client";

import { PremiumPackageIcon } from "@/components/icons/PremiumIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { ArrowRight, Calendar, Filter, MapPin, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

const statusConfig: Record<
  string,
  { label: string; variant: string; color: string }
> = {
  harvested: {
    label: "Harvested",
    variant: "success",
    color: "bg-emerald-500",
  },
  in_transit: { label: "In Transit", variant: "warning", color: "bg-gold-500" },
  at_lab: { label: "At Lab", variant: "default", color: "bg-blue-500" },
  tested: { label: "Tested", variant: "default", color: "bg-blue-600" },
  certified: { label: "Certified", variant: "success", color: "bg-green-500" },
  manufactured: {
    label: "Manufactured",
    variant: "secondary",
    color: "bg-purple-500",
  },
  dispatched: {
    label: "Dispatched",
    variant: "success",
    color: "bg-green-600",
  },
};

export default function FarmerBatchesPage() {
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const { data: allBatches } = useModeBatches();
  const batches = filterStatus
    ? allBatches.filter((b) => b.status === filterStatus)
    : allBatches;
  const [showFilters, setShowFilters] = useState(false);

  const statusOptions = Object.keys(statusConfig);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <PremiumPackageIcon size={24} />
              My Batches
            </h1>
            <p className="text-muted-foreground mt-1">
              All your registered herb batches
            </p>
          </div>
          <div className="relative">
            <Button
              variant={filterStatus ? "default" : "outline"}
              size="sm"
              className="gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              {filterStatus ? <X size={14} /> : <Filter size={14} />}
              {filterStatus ? statusConfig[filterStatus]?.label : "Filter"}
            </Button>
            {showFilters && (
              <div className="absolute right-0 top-12 glass-card rounded-2xl p-2 min-w-40 shadow-xl z-50">
                <button
                  onClick={() => {
                    setFilterStatus(null);
                    setShowFilters(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-muted transition-colors"
                >
                  All Batches
                </button>
                {statusOptions.map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setFilterStatus(status);
                      setShowFilters(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                      filterStatus === status
                        ? "bg-primary/10 text-primary font-semibold"
                        : "hover:bg-muted"
                    }`}
                  >
                    {statusConfig[status]?.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {batches.map((batch, i) => (
            <motion.div
              key={batch.id}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.08 }}
            >
              <Link href={`/verify?batch=${batch.batchId}`}>
                <div className="glass-card hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold">
                        {batch.herbName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{batch.herbName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {batch.herbVariety}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin size={10} />
                            {batch.geoLocation.address}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={10} />
                            {formatDate(batch.harvestDate)}
                          </span>
                          <span>
                            {batch.quantity} {batch.unit}
                          </span>
                        </div>
                        <p className="font-mono text-xs text-muted-foreground mt-1">
                          {batch.batchId}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {batch.qualityScore && (
                        <div className="text-center">
                          <p className="text-2xl font-bold text-primary">
                            {batch.qualityScore}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Quality
                          </p>
                        </div>
                      )}
                      <Badge
                        variant={
                          (statusConfig[batch.status]?.variant as
                            | "success"
                            | "warning"
                            | "default"
                            | "secondary") || "outline"
                        }
                      >
                        {statusConfig[batch.status]?.label || batch.status}
                      </Badge>
                      <ArrowRight
                        size={16}
                        className="text-muted-foreground group-hover:text-primary transition-colors"
                      />
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 flex items-center gap-1.5">
                    {[
                      "harvested",
                      "in_transit",
                      "at_lab",
                      "certified",
                      "manufactured",
                    ].map((s, si) => {
                      const steps = [
                        "harvested",
                        "in_transit",
                        "at_lab",
                        "certified",
                        "manufactured",
                      ];
                      const currentIndex = steps.indexOf(batch.status);
                      return (
                        <div
                          key={s}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            si <= currentIndex ? "bg-primary" : "bg-muted"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
