"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import type { Batch } from "@/lib/types";
import { useModeBatches } from "@/lib/use-mode-data";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  MapPin,
  PackageX,
  QrCode,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

export default function ConsumerDashboardPage() {
  const { data: allBatches } = useModeBatches();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<Batch | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const certifiedBatches = allBatches.filter((b) => b.labReport?.isApproved);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setNotFound(false);
    setSearchResult(null);

    const found = allBatches.find(
      (b) =>
        b.batchId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.herbName.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (found) {
      setSearchResult(found);
    } else {
      setNotFound(true);
    }
    setSearching(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[8%] right-[12%] w-137.5 h-137.5 rounded-full bg-emerald-500/4 dark:bg-emerald-500/7 blur-[140px]" />
        <div className="absolute bottom-[10%] left-[8%] w-112.5 h-112.5 rounded-full bg-teal-500/3 dark:bg-teal-500/6 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-12 pt-24 sm:pt-28 lg:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(20px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Hero Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/3 border border-white/10 text-sm font-medium mb-4"
            >
              <Shield className="w-4 h-4 text-emerald-400" />
              Consumer Portal
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">
              Know Your <span className="text-gradient-emerald">Herbs</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              Scan a QR code or search by batch ID to view the complete journey
              of your Ayurvedic herb — from seed to shelf.
            </p>
          </div>

          {/* Search — Glass card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bento-card p-6 mb-8"
          >
            <div className="relative z-10 flex gap-3">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  placeholder="Enter batch ID (e.g. TA-X7J3P1-ABCD) or herb name..."
                  className="pl-10 bg-white/5 dark:bg-white/3 border-white/10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={searching}
                className="gap-2 btn-glow rounded-xl"
              >
                {searching ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <Sparkles size={16} />
                  </motion.div>
                ) : (
                  <Search size={16} />
                )}
                {searching ? "Searching..." : "Verify"}
              </Button>
            </div>

            <div className="relative z-10 flex items-center gap-4 mt-4">
              <Link href="/verify">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-xl border-white/10"
                >
                  <QrCode size={14} />
                  Scan QR Code
                </Button>
              </Link>
              <span className="text-xs text-muted-foreground">
                or try:{" "}
                <button
                  className="text-primary underline"
                  onClick={() => setSearchQuery("Ashwagandha")}
                >
                  Ashwagandha
                </button>
                ,{" "}
                <button
                  className="text-primary underline"
                  onClick={() => setSearchQuery("Turmeric")}
                >
                  Turmeric
                </button>
              </span>
            </div>
          </motion.div>

          {/* Search Result */}
          <AnimatePresence mode="wait">
            {searchResult && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
              >
                <div className="bento-card p-8 mb-8">
                  <div className="absolute inset-0 bg-linear-to-br from-emerald-500/4 via-transparent to-teal-500/3 pointer-events-none rounded-[inherit]" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-6">
                      <CheckCircle2 className="text-emerald-400" size={20} />
                      <h2 className="text-xl font-extrabold">Verified Herb</h2>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Herb Name
                          </p>
                          <p className="text-2xl font-extrabold text-emerald-400">
                            {searchResult.herbName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {searchResult.herbVariety}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            {
                              label: "Batch ID",
                              value: searchResult.batchId,
                              mono: true,
                            },
                            {
                              label: "Quantity",
                              value: `${searchResult.quantity} ${searchResult.unit}`,
                            },
                            { label: "Farmer", value: searchResult.farmerName },
                            {
                              label: "Region",
                              value: searchResult.geoLocation.address,
                              icon: <MapPin size={12} />,
                            },
                          ].map(({ label, value, mono, icon }) => (
                            <div key={label} className="glass-card px-3 py-2">
                              <p className="text-[10px] text-muted-foreground mb-0.5">
                                {label}
                              </p>
                              <p
                                className={`text-sm font-medium flex items-center gap-1 ${
                                  mono ? "font-mono" : ""
                                }`}
                              >
                                {icon} {value}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        {searchResult.labReport && (
                          <>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Quality Grade
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-3xl font-extrabold text-emerald-400">
                                  {searchResult.labReport.overallGrade}
                                </span>
                                <Badge variant="success">
                                  Score: {searchResult.labReport.qualityScore}
                                </Badge>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-2">
                                Lab Certifications
                              </p>
                              <div className="flex flex-wrap gap-2">
                                <Badge
                                  variant={
                                    searchResult.labReport.heavyMetals.withinLimits
                                      ? "outline"
                                      : "destructive"
                                  }
                                  className="gap-1"
                                >
                                  <Shield size={10} /> Heavy Metals:{" "}
                                  {searchResult.labReport.heavyMetals.withinLimits
                                    ? "Within Limits"
                                    : "Exceeds Limits"}
                                </Badge>
                                <Badge variant="outline" className="gap-1">
                                  <Leaf size={10} /> Potency:{" "}
                                  {
                                    searchResult.labReport.activePotency
                                      .percentage
                                  }
                                  %
                                </Badge>
                                {searchResult.labReport.isApproved && (
                                  <Badge variant="success" className="gap-1">
                                    <CheckCircle2 size={10} /> Approved
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                        <Link href={`/verify?batch=${searchResult.batchId}`}>
                          <Button
                            className="w-full gap-2 mt-2 btn-glow rounded-xl"
                            variant="default"
                          >
                            View Full Journey
                            <ArrowRight size={14} />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {notFound && (
              <motion.div
                key="not-found"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <EmptyState
                  icon={PackageX}
                  title="Batch Not Found"
                  description={`We couldn't find any certified herb batch matching "${searchQuery}". Please check the ID and try again.`}
                  actionLabel="Try 'Ashwagandha'"
                  onAction={() => {
                    setSearchQuery("Ashwagandha");
                    handleSearch();
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Popular Verified Herbs */}
          {!searchResult && !searching && !notFound && (
            <>
              {certifiedBatches.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mb-10"
                >
                  <div className="bento-card p-8">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-2">
                      <TrendingUp size={18} className="text-emerald-400" />
                      Popular Verified Herbs
                    </h2>
                    <p className="text-sm text-muted-foreground mb-6">
                      Recently certified batches you can trust
                    </p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {certifiedBatches.slice(0, 3).map((batch, i) => (
                        <motion.div
                          key={batch.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                        >
                          <Link href={`/verify?batch=${batch.batchId}`}>
                            <div className="group glass-card p-4 hover:border-emerald-500/20 transition-all cursor-pointer">
                              <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-emerald-500/20">
                                  {batch.herbName.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-bold text-sm">
                                    {batch.herbName}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {batch.herbVariety}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <Badge
                                    variant="success"
                                    className="text-[10px] gap-1"
                                  >
                                    <CheckCircle2 size={8} />
                                    Grade {batch.labReport?.overallGrade || "A"}
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] gap-1"
                                  >
                                    <MapPin size={8} />
                                    {batch.geoLocation.address.split(",")[0]}
                                  </Badge>
                                </div>
                                <ArrowRight
                                  size={14}
                                  className="text-muted-foreground group-hover:text-emerald-400 transition-colors"
                                />
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
