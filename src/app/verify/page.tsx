"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DEMO_BATCH_BUNDLES,
  findDemoBundle,
  type DemoBatchBundle,
} from "@/lib/demo-showcase";
import type { Batch } from "@/lib/types";
import { useModeBatches } from "@/lib/use-mode-data";
import { cn, formatDate } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Dna,
  Factory,
  FlaskConical,
  Globe,
  Hash,
  Leaf,
  Lock,
  MapPin,
  Package,
  QrCode,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type VerificationStatus =
  | "idle"
  | "verifying"
  | "verified"
  | "quarantined"
  | "adulterated"
  | "not-found";
type VerificationSource = "on-chain" | "db" | "prototype-demo" | "unavailable";

interface DnaEvidence {
  marker: string;
  percentIdentity: number | null;
  sequenceSha256: string;
  matchedCommonName?: string;
  matchedLatinName?: string;
}

interface RiskEvidence {
  fusedRiskScore: number;
  dnaScore: number | null;
  complianceScore: number | null;
  nirScore: number | null;
  isotopeScore: number | null;
  pufIntegrityScore: number | null;
  tamperScore: number | null;
}

function getEventIcon(role: string) {
  switch (role) {
    case "farmer":
      return <Leaf className="w-3.5 h-3.5" />;
    case "fpo":
      return <Truck className="w-3.5 h-3.5" />;
    case "lab":
      return <FlaskConical className="w-3.5 h-3.5" />;
    case "manufacturer":
      return <Factory className="w-3.5 h-3.5" />;
    default:
      return <Package className="w-3.5 h-3.5" />;
  }
}

function getRoleColor(role: string) {
  switch (role) {
    case "farmer":
      return "bg-emerald-500";
    case "fpo":
      return "bg-amber-500";
    case "lab":
      return "bg-blue-500";
    case "manufacturer":
      return "bg-purple-500";
    default:
      return "bg-gray-500";
  }
}

function VerificationShield({ status }: { status: VerificationStatus }) {
  return (
    <motion.div
      className="relative w-28 h-28 mx-auto"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
    >
      {status === "verifying" ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
          className="w-full h-full rounded-full border-4 border-t-emerald-500 border-r-emerald-500/30 border-b-emerald-500/10 border-l-emerald-500/10"
        />
      ) : status === "verified" ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="w-full h-full rounded-2xl bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-xl shadow-emerald-500/30"
        >
          <ShieldCheck className="w-14 h-14 text-white" />
        </motion.div>
      ) : status === "quarantined" ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="w-full h-full rounded-2xl bg-linear-to-br from-amber-500 to-red-600 flex items-center justify-center shadow-xl shadow-red-500/30"
        >
          <AlertTriangle className="w-14 h-14 text-white" />
        </motion.div>
      ) : status === "adulterated" || status === "not-found" ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="w-full h-full rounded-2xl bg-linear-to-br from-red-500 to-rose-700 flex items-center justify-center shadow-xl shadow-red-500/30"
        >
          <ShieldAlert className="w-14 h-14 text-white" />
        </motion.div>
      ) : (
        <div className="w-full h-full rounded-2xl bg-white/5 dark:bg-white/3 border border-white/10 flex items-center justify-center">
          <Shield className="w-14 h-14 text-muted-foreground/20" />
        </div>
      )}
    </motion.div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon} {label}
      </div>
      <p className="text-sm font-semibold truncate">{value}</p>
    </div>
  );
}

function ScoreBar({
  label,
  score,
  weightLabel,
}: {
  label: string;
  score: number | null;
  weightLabel: string;
}) {
  const pct = score ?? 0;
  const barColor =
    score === null
      ? "bg-muted"
      : pct >= 80
        ? "bg-emerald-500"
        : pct >= 55
          ? "bg-amber-500"
          : "bg-red-500";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">
          {label} <span className="text-muted-foreground font-normal">({weightLabel})</span>
        </span>
        <span className="font-mono font-semibold">
          {score !== null ? `${score}/100` : "Pending"}
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-700", barColor)}
          style={{ width: `${score !== null ? pct : 0}%` }}
        />
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <VerifyPageContent />
    </Suspense>
  );
}

function VerifyPageContent() {
  const searchParams = useSearchParams();
  const { data: allBatches } = useModeBatches();
  const [batchInput, setBatchInput] = useState(
    () => searchParams.get("batch") || "SHZ-ASH-2026-001",
  );
  const [status, setStatus] = useState<VerificationStatus>("idle");
  const [batch, setBatch] = useState<Batch | null>(null);
  const [demoBundle, setDemoBundle] = useState<DemoBatchBundle | null>(null);
  const [verifySource, setVerifySource] = useState<VerificationSource>("unavailable");
  const [chainTxCount, setChainTxCount] = useState<number | null>(null);
  const [dnaEvidence, setDnaEvidence] = useState<DnaEvidence | null>(null);
  const [riskEvidence, setRiskEvidence] = useState<RiskEvidence | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const handleVerify = useCallback(
    async (id?: string) => {
      const searchId = (id || batchInput).trim();
      if (!searchId) return;

      setStatus("verifying");
      setBatch(null);
      setDemoBundle(null);
      setDnaEvidence(null);
      setRiskEvidence(null);
      setVerifySource("unavailable");
      setQrDataUrl("");

      let source: VerificationSource = "unavailable";
      try {
        const res = await fetch(
          `/api/blockchain?batchId=${encodeURIComponent(searchId)}`,
        );
        const json = await res.json();
        if (json.success && json.data) {
          source = json.data.source || "unavailable";
          setVerifySource(source);
          if (json.data.history?.length || json.data.records?.length) {
            setChainTxCount(
              json.data.history?.length || json.data.records?.length || 0,
            );
          }
        }
      } catch {
        // Offline / chain unavailable
      }

      const dbFound = allBatches.find(
        (b) =>
          b.batchId.toLowerCase() === searchId.toLowerCase() ||
          b.id.toLowerCase() === searchId.toLowerCase(),
      );

      if (dbFound) {
        setBatch(dbFound);
        setStatus(dbFound.status === "quarantined" ? "quarantined" : "verified");

        try {
          const [dnaRes, riskRes] = await Promise.all([
            fetch(`/api/dna?batchId=${encodeURIComponent(dbFound.batchId)}`),
            fetch(`/api/risk-score?batchId=${encodeURIComponent(dbFound.batchId)}`),
          ]);
          const dnaJson = await dnaRes.json();
          if (dnaJson.success && dnaJson.data?.length > 0) {
            const latest = dnaJson.data[0];
            setDnaEvidence({
              marker: latest.marker,
              percentIdentity: latest.percentIdentity,
              sequenceSha256: latest.sequenceSha256,
              matchedCommonName: latest.matchedCommonName,
              matchedLatinName: latest.matchedLatinName,
            });
          }
          const riskJson = await riskRes.json();
          if (riskJson.success && riskJson.data) {
            setRiskEvidence(riskJson.data);
          }
        } catch {
          // evidence not submitted yet
        }
        return;
      }

      const bundle = findDemoBundle(searchId);
      if (bundle) {
        setDemoBundle(bundle);
        setBatch(bundle.batch);
        setVerifySource("prototype-demo");
        setChainTxCount(bundle.batch.events.length);
        setDnaEvidence({
          marker: bundle.dna.marker,
          percentIdentity: bundle.dna.percentIdentity,
          sequenceSha256: bundle.dna.sequenceSha256,
          matchedCommonName: bundle.dna.matchedCommonName,
          matchedLatinName: bundle.dna.matchedLatinName,
        });
        setRiskEvidence({
          fusedRiskScore: bundle.risk.adulterationRiskScore,
          dnaScore: bundle.dna.dnaScore,
          complianceScore: bundle.compliance.score,
          nirScore: bundle.nir.purityIndex,
          isotopeScore: bundle.isotope.score,
          pufIntegrityScore: bundle.puf.integrityScore,
          tamperScore: bundle.logistics.tamperScore,
        });
        setStatus(bundle.outcome);
      } else {
        setVerifySource(source);
        setStatus("not-found");
      }
    },
    [batchInput, allBatches],
  );

  useEffect(() => {
    const param = searchParams.get("batch");
    if (param) {
      setBatchInput(param);
      void handleVerify(param);
    } else {
      void handleVerify("SHZ-ASH-2026-001");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (!batch) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://shodenza.vercel.app";
    const verifyUrl = `${origin}/verify?batch=${encodeURIComponent(batch.batchId)}`;
    QRCode.toDataURL(verifyUrl, {
      width: 176,
      margin: 1,
      color: { dark: "#064e3b", light: "#f0fdf4" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [batch]);

  const nirChartData = useMemo(() => {
    if (!demoBundle) return [];
    return demoBundle.nir.wavelengths.map((wl, i) => ({
      nm: wl,
      reference: demoBundle.nir.referenceAbsorbance[i],
      sample: demoBundle.nir.sampleAbsorbance[i],
    }));
  }, [demoBundle]);

  const quickBatches =
    allBatches.length > 0
      ? allBatches.slice(0, 3).map((b) => ({
          id: b.batchId,
          label: b.herbName,
          tone: b.status === "quarantined" ? "red" : "emerald",
        }))
      : DEMO_BATCH_BUNDLES.map((d) => ({
          id: d.batch.batchId,
          label:
            d.outcome === "verified"
              ? "Verified"
              : d.outcome === "quarantined"
                ? "Auto-Quarantined"
                : "Adulterated",
          tone:
            d.outcome === "verified"
              ? "emerald"
              : d.outcome === "quarantined"
                ? "amber"
                : "red",
        }));

  return (
    <PageTransition>
      <div className="min-h-screen relative overflow-hidden">
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[12%] right-[8%] w-125 h-125 rounded-full bg-emerald-500/5 dark:bg-emerald-500/[0.08] blur-[140px]" />
          <div className="absolute bottom-[18%] left-[5%] w-100 h-100 rounded-full bg-blue-500/4 dark:bg-blue-500/6 blur-[120px]" />
        </div>

        <div className="relative z-10 py-24 px-4 pt-24 sm:pt-28 md:pt-32">
          <div className="max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 24, filter: "blur(16px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.7 }}
              className="text-center space-y-4"
            >
              <div className="flex justify-center mb-2">
                <ShodenzaLogo size={48} showText={false} className="justify-center" />
              </div>
              <Badge variant="outline" className="px-4 py-1 text-xs gap-1.5 border-emerald-500/30 text-emerald-400">
                <Dna className="w-3.5 h-3.5" />
                6-Layer Scientific Consumer Verification Portal
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
                Verify <span className="text-gradient-emerald">Authenticity</span>
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
                Inspect DNA metabarcoding, SRAM-PUF sensor integrity, geofenced transit logs,
                NIR spectral purity curves, stable isotope terroir, and API pharmacopoeia compliance.
              </p>
            </motion.div>

            {/* Search Card */}
            <div className="bento-card max-w-3xl mx-auto p-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleVerify();
                }}
                className="flex gap-3"
              >
                <div className="relative flex-1">
                  <QrCode className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={batchInput}
                    onChange={(e) => setBatchInput(e.target.value)}
                    placeholder="Enter batch ID (e.g. SHZ-ASH-2026-001)"
                    className="pl-10 bg-white/5 dark:bg-white/3 border-white/10 focus:border-primary/40"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={!batchInput.trim() || status === "verifying"}
                  className="btn-glow gap-1.5 rounded-xl px-6"
                >
                  <Search className="w-4 h-4" />
                  Verify
                </Button>
              </form>
              <div className="flex flex-wrap items-center gap-2 mt-3.5">
                <span className="text-xs text-muted-foreground">Try showcase scenarios:</span>
                {quickBatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBatchInput(item.id);
                      void handleVerify(item.id);
                    }}
                    className={cn(
                      "text-[11px] font-mono px-2.5 py-1 rounded-full border transition-all cursor-pointer",
                      item.tone === "emerald"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                        : item.tone === "amber"
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                          : "border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20",
                    )}
                  >
                    {item.id} · {item.label}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {status === "verifying" && (
                <motion.div
                  key="verifying"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center space-y-4 py-6"
                >
                  <VerificationShield status="verifying" />
                  <p className="text-sm text-muted-foreground animate-pulse">
                    Verifying 6 patent layers &amp; smart-contract proofs...
                  </p>
                </motion.div>
              )}

              {status === "not-found" && (
                <motion.div
                  key="not-found"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center space-y-4 py-6"
                >
                  <VerificationShield status="not-found" />
                  <h2 className="text-xl font-bold text-red-400">Batch Not Found</h2>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Try one of the live prototype showcase IDs above (
                    <span className="font-mono text-foreground">SHZ-ASH-2026-001</span>,{" "}
                    <span className="font-mono text-foreground">SHZ-TUR-2026-002</span>, or{" "}
                    <span className="font-mono text-foreground">SHZ-TUL-2026-003</span>).
                  </p>
                </motion.div>
              )}

              {(status === "verified" || status === "quarantined" || status === "adulterated") &&
                batch && (
                  <motion.div
                    key={batch.batchId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    {/* Verdict Header */}
                    <div className="text-center space-y-3">
                      <VerificationShield status={status} />
                      <h2
                        className={cn(
                          "text-2xl font-extrabold",
                          status === "verified"
                            ? "text-emerald-400"
                            : status === "quarantined"
                              ? "text-amber-400"
                              : "text-red-400",
                        )}
                      >
                        {demoBundle
                          ? demoBundle.outcomeHeadline
                          : status === "verified"
                            ? "Verified Authentic"
                            : "Batch Auto-Quarantined"}
                      </h2>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <Badge
                          variant={verifySource === "on-chain" ? "success" : "outline"}
                          className="text-[10px]"
                        >
                          {verifySource === "on-chain"
                            ? "On-Chain Verified (HerbChain.sol)"
                            : verifySource === "prototype-demo"
                              ? "Interactive Prototype Demo (Real Science Math)"
                              : "Database Record"}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {batch.events.length} supply-chain events
                          {chainTxCount ? ` • ${chainTxCount} ledger records` : ""}
                        </Badge>
                        {riskEvidence && (
                          <Badge
                            variant={
                              riskEvidence.fusedRiskScore <= 20
                                ? "success"
                                : riskEvidence.fusedRiskScore <= 55
                                  ? "warning"
                                  : "destructive"
                            }
                            className="text-[10px]"
                          >
                            Adulteration Risk: {riskEvidence.fusedRiskScore}/100
                          </Badge>
                        )}
                      </div>
                      {demoBundle && (
                        <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
                          {demoBundle.outcomeDetail}
                        </p>
                      )}
                    </div>

                    {/* Alert banner for Quarantine / Substitution */}
                    {status !== "verified" && (
                      <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-5 flex items-start gap-3">
                        <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
                        <div className="space-y-1 text-sm">
                          <p className="font-bold text-red-400">
                            {status === "adulterated"
                              ? "Economic Adulteration / Species Substitution Flagged"
                              : "Smart Contract Quarantine Triggered (BatchStatus.Quarantined)"}
                          </p>
                          <p className="text-muted-foreground">
                            {demoBundle?.logistics.breachDetail ||
                              "API Pharmacopoeia compliance or molecular identity checks failed. HerbChain.sol blocks release and records the immutable quarantine event."}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Batch Overview + Dynamic QR Code */}
                    <div className="bento-card p-7">
                      <div className="grid md:grid-cols-[1fr_auto] gap-6 items-center">
                        <div className="space-y-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xl font-bold">
                              <Leaf className="w-5 h-5 text-emerald-400" />
                              {batch.herbName}
                              <span className="text-sm font-normal text-muted-foreground">
                                ({batch.herbVariety})
                              </span>
                            </div>
                            <Badge
                              variant={
                                batch.status === "quarantined"
                                  ? "destructive"
                                  : batch.status === "certified" ||
                                      batch.status === "dispatched"
                                    ? "success"
                                    : "warning"
                              }
                              className="uppercase text-[10px]"
                            >
                              {batch.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            <InfoItem icon={<Hash className="w-3.5 h-3.5" />} label="Batch ID" value={batch.batchId} />
                            <InfoItem icon={<User className="w-3.5 h-3.5" />} label="Origin Actor" value={batch.farmerName} />
                            <InfoItem icon={<Calendar className="w-3.5 h-3.5" />} label="Harvest Date" value={formatDate(batch.harvestDate)} />
                            <InfoItem icon={<Package className="w-3.5 h-3.5" />} label="Quantity" value={`${batch.quantity} ${batch.unit}`} />
                            <InfoItem icon={<MapPin className="w-3.5 h-3.5" />} label="Geo-Location" value={batch.geoLocation.address} />
                            <InfoItem icon={<Clock className="w-3.5 h-3.5" />} label="Ledger Hash" value={`${batch.blockchainTxHash.slice(0, 12)}...`} />
                          </div>
                        </div>

                        {qrDataUrl && (
                          <div className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={qrDataUrl}
                              alt={`Dynamic QR for ${batch.batchId}`}
                              className="w-36 h-36 rounded-xl"
                            />
                            <span className="text-[10px] font-mono text-emerald-400">
                              Dynamic Cryptographic QR
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Layer 5: Multi-Modal Risk Fusion Breakdown */}
                    {riskEvidence && (
                      <div className="bento-card p-7 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <h3 className="text-sm font-bold flex items-center gap-2">
                            <Activity className="w-4 h-4 text-emerald-400" />
                            Layer 05 — Multi-Modal AI Risk Fusion Breakdown
                          </h3>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-[10px] text-muted-foreground uppercase">Trust Score</p>
                              <p className="text-2xl font-black text-emerald-400">
                                {100 - riskEvidence.fusedRiskScore}/100
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-muted-foreground uppercase">Adulteration Risk</p>
                              <p
                                className={cn(
                                  "text-2xl font-black",
                                  riskEvidence.fusedRiskScore <= 20
                                    ? "text-emerald-400"
                                    : riskEvidence.fusedRiskScore <= 55
                                      ? "text-amber-400"
                                      : "text-red-400",
                                )}
                              >
                                {riskEvidence.fusedRiskScore}/100
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <ScoreBar label="DNA Metabarcoding (ITS2 / rbcL)" score={riskEvidence.dnaScore} weightLabel="30%" />
                          <ScoreBar label="API Pharmacopoeia Compliance" score={riskEvidence.complianceScore} weightLabel="25%" />
                          <ScoreBar label="Portable NIR Chemometrics" score={riskEvidence.nirScore} weightLabel="15%" />
                          <ScoreBar label="Stable Isotope Terroir" score={riskEvidence.isotopeScore} weightLabel="10%" />
                          <ScoreBar label="SRAM-PUF Sensor Integrity" score={riskEvidence.pufIntegrityScore} weightLabel="10%" />
                          <ScoreBar label="Anti-Tamper / Geofence" score={riskEvidence.tamperScore} weightLabel="10%" />
                        </div>
                      </div>
                    )}

                    {/* Layer 01 (DNA) + Layer 04 (NIR + Isotope) */}
                    <div className="grid lg:grid-cols-2 gap-6">
                      {/* DNA Metabarcoding */}
                      <div className="bento-card p-6 space-y-3">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                          <Dna className="w-4 h-4 text-purple-400" />
                          Layer 01 — DNA Metabarcoding Genesis Anchor
                        </h3>
                        {dnaEvidence ? (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs uppercase font-mono text-muted-foreground">
                                Marker: {dnaEvidence.marker}
                                {demoBundle ? ` • ${demoBundle.dna.accession}` : ""}
                              </span>
                              <Badge
                                variant={
                                  dnaEvidence.matchedCommonName?.toLowerCase() ===
                                  batch.herbName.toLowerCase()
                                    ? "success"
                                    : "destructive"
                                }
                                className="text-[10px]"
                              >
                                {dnaEvidence.matchedCommonName?.toLowerCase() ===
                                batch.herbName.toLowerCase()
                                  ? "Species Confirmed"
                                  : "Substitution Alert"}
                              </Badge>
                            </div>
                            <p className="text-lg font-bold">
                              Matched: {dnaEvidence.matchedCommonName ?? "—"}{" "}
                              {dnaEvidence.matchedLatinName && (
                                <em className="text-sm font-normal text-muted-foreground">
                                  ({dnaEvidence.matchedLatinName})
                                </em>
                              )}
                            </p>
                            <p className="text-3xl font-black text-emerald-400">
                              {dnaEvidence.percentIdentity?.toFixed(1) ?? "—"}%
                              <span className="text-xs font-normal text-muted-foreground ml-2">
                                Needleman-Wunsch sequence identity
                              </span>
                            </p>
                            <p className="font-mono text-[10px] text-muted-foreground break-all bg-white/5 rounded-lg p-2">
                              SHA-256 Genesis Hash: {dnaEvidence.sequenceSha256}
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            DNA barcode evidence not yet submitted.
                          </p>
                        )}
                      </div>

                      {/* Stable Isotope Terroir */}
                      <div className="bento-card p-6 space-y-3">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                          <Globe className="w-4 h-4 text-cyan-400" />
                          Layer 04 — Stable Isotope Geographic Terroir
                        </h3>
                        {demoBundle ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">
                                {demoBundle.isotope.regionLabel}
                              </span>
                              <Badge
                                variant={demoBundle.isotope.geographicMatch ? "success" : "destructive"}
                                className="text-[10px]"
                              >
                                {demoBundle.isotope.geographicMatch
                                  ? `Origin Match (z=${demoBundle.isotope.combinedZScore.toFixed(2)})`
                                  : `Origin Mismatch (z=${demoBundle.isotope.combinedZScore.toFixed(2)})`}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-center">
                              {(
                                [
                                  ["δ¹³C", demoBundle.isotope.reading.d13C, demoBundle.isotope.profile.d13C],
                                  ["δ¹⁵N", demoBundle.isotope.reading.d15N, demoBundle.isotope.profile.d15N],
                                  ["δ¹⁸O", demoBundle.isotope.reading.d18O, demoBundle.isotope.profile.d18O],
                                ] as const
                              ).map(([label, val, range]) => {
                                const inRange = val >= range.min && val <= range.max;
                                return (
                                  <div
                                    key={label}
                                    className={cn(
                                      "rounded-xl border p-3",
                                      inRange
                                        ? "border-emerald-500/30 bg-emerald-500/5"
                                        : "border-red-500/30 bg-red-500/5",
                                    )}
                                  >
                                    <p className="text-[10px] text-muted-foreground">{label} (‰)</p>
                                    <p className="text-lg font-bold font-mono">{val.toFixed(1)}</p>
                                    <p className="text-[9px] text-muted-foreground font-mono">
                                      [{range.min}, {range.max}]
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            Submit IRMS δ¹³C/δ¹⁵N/δ¹⁸O data via Lab → Spectroscopy to verify terroir.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* NIR Spectral Purity Curve (Interactive Recharts) */}
                    {demoBundle && (
                      <div className="bento-card p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold flex items-center gap-2">
                              <FlaskConical className="w-4 h-4 text-blue-400" />
                              Layer 04 — Portable NIR Spectral Purity Curve (900–1700 nm)
                            </h3>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {demoBundle.nir.note} (SNV + Savitzky-Golay 1st Derivative + Spectral Angle Mapper)
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={demoBundle.nir.adulterationFlag ? "destructive" : "success"}
                              className="text-xs"
                            >
                              Purity Index: {demoBundle.nir.purityIndex}%
                            </Badge>
                            <Link href="/dashboard/lab/spectroscopy">
                              <Button variant="outline" size="sm" className="text-xs h-7">
                                Open Lab Console
                              </Button>
                            </Link>
                          </div>
                        </div>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={nirChartData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                              <XAxis dataKey="nm" tick={{ fontSize: 11 }} unit=" nm" stroke="#64748b" />
                              <YAxis tick={{ fontSize: 11 }} domain={[0.1, 0.9]} stroke="#64748b" />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#0f172a",
                                  border: "1px solid rgba(255,255,255,0.12)",
                                  borderRadius: "10px",
                                  fontSize: "12px",
                                }}
                              />
                              <Legend wrapperStyle={{ fontSize: "12px" }} />
                              <Line
                                type="monotone"
                                dataKey="reference"
                                name={`Reference ${batch.herbName}`}
                                stroke="#10b981"
                                strokeWidth={2}
                                strokeDasharray="5 4"
                                dot={false}
                              />
                              <Line
                                type="monotone"
                                dataKey="sample"
                                name="Scanned Batch Sample"
                                stroke={demoBundle.nir.adulterationFlag ? "#ef4444" : "#38bdf8"}
                                strokeWidth={2.5}
                                dot={false}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Layer 02 (PUF Hardware) + Layer 03 (Anti-Tamper) + API Compliance Matrix */}
                    <div className="grid lg:grid-cols-2 gap-6">
                      {demoBundle && (
                        <div className="bento-card p-6 space-y-4">
                          <h3 className="text-sm font-bold flex items-center gap-2">
                            <Cpu className="w-4 h-4 text-amber-400" />
                            Layers 02 &amp; 03 — SRAM-PUF Hardware &amp; Anti-Tamper
                          </h3>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="rounded-xl bg-white/5 p-3">
                              <p className="text-muted-foreground">Hardware Node</p>
                              <p className="font-mono font-semibold mt-0.5">{demoBundle.puf.deviceId}</p>
                            </div>
                            <div className="rounded-xl bg-white/5 p-3">
                              <p className="text-muted-foreground">Ed25519 PUF Signatures</p>
                              <p className="font-mono font-semibold mt-0.5 text-emerald-400">
                                {demoBundle.puf.validSignatures}/{demoBundle.puf.totalPackets} valid ({demoBundle.puf.integrityScore}%)
                              </p>
                            </div>
                            <div className="rounded-xl bg-white/5 p-3">
                              <p className="text-muted-foreground">Soil NPK / pH / Moisture</p>
                              <p className="font-mono font-semibold mt-0.5">
                                {demoBundle.puf.sensors.soilNpk} · pH {demoBundle.puf.sensors.soilPh} · {demoBundle.puf.sensors.soilMoisture}%
                              </p>
                            </div>
                            <div className="rounded-xl bg-white/5 p-3">
                              <p className="text-muted-foreground">DHT22 / BMP280 / MPU6050</p>
                              <p className="font-mono font-semibold mt-0.5">
                                {demoBundle.puf.sensors.tempC}°C · {demoBundle.puf.sensors.humidityPct}% · {demoBundle.puf.sensors.vibrationG}g
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <Badge variant={demoBundle.logistics.enclosureSealed ? "success" : "destructive"}>
                              <Lock className="w-3 h-3 mr-1" />
                              {demoBundle.logistics.enclosureSealed ? "Container Sealed" : "Enclosure Breach"}
                            </Badge>
                            <Badge variant={demoBundle.logistics.breachCount === 0 ? "success" : "destructive"}>
                              Geofence Breaches: {demoBundle.logistics.breachCount}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            Corridor: {demoBundle.logistics.geofenceName}
                          </p>
                        </div>
                      )}

                      {demoBundle && (
                        <div className="bento-card p-6 space-y-4">
                          <h3 className="text-sm font-bold flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                            Layer 05 — Ayurvedic Pharmacopoeia (API) Limits
                          </h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                            {[
                              { label: "Lead (Pb)", val: `${demoBundle.compliance.evaluation.heavyMetals.pb.value} ppm`, lim: "≤ 10 ppm", pass: demoBundle.compliance.evaluation.heavyMetals.pb.pass },
                              { label: "Arsenic (As)", val: `${demoBundle.compliance.evaluation.heavyMetals.as.value} ppm`, lim: "≤ 3 ppm", pass: demoBundle.compliance.evaluation.heavyMetals.as.pass },
                              { label: "Cadmium (Cd)", val: `${demoBundle.compliance.evaluation.heavyMetals.cd.value} ppm`, lim: "≤ 0.3 ppm", pass: demoBundle.compliance.evaluation.heavyMetals.cd.pass },
                              { label: "Mercury (Hg)", val: `${demoBundle.compliance.evaluation.heavyMetals.hg.value} ppm`, lim: "≤ 1 ppm", pass: demoBundle.compliance.evaluation.heavyMetals.hg.pass },
                              { label: "Aflatoxin B1", val: `${demoBundle.compliance.aflatoxinB1PpB} ppb`, lim: "≤ 5 ppb", pass: demoBundle.compliance.evaluation.aflatoxinPass },
                              { label: "Microbial", val: `${demoBundle.compliance.microbialCfuPerG.toLocaleString()} CFU/g`, lim: "≤ 100,000", pass: demoBundle.compliance.evaluation.microbialPass },
                            ].map((m) => (
                              <div
                                key={m.label}
                                className={cn(
                                  "rounded-xl border p-2.5",
                                  m.pass
                                    ? "border-emerald-500/25 bg-emerald-500/5"
                                    : "border-red-500/40 bg-red-500/10",
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold">{m.label}</span>
                                  {m.pass ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <XCircle className="w-3.5 h-3.5 text-red-400" />
                                  )}
                                </div>
                                <p className="font-mono text-sm font-bold mt-1">{m.val}</p>
                                <p className="text-[10px] text-muted-foreground">API {m.lim}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Supply Chain Journey Timeline */}
                    <div className="bento-card p-7">
                      <h3 className="text-sm font-bold flex items-center gap-2 mb-6">
                        <ArrowRight className="w-4 h-4 text-amber-400" />
                        Immutable Supply Chain Journey
                      </h3>
                      <div className="relative">
                        {batch.events.map((event, i) => (
                          <div key={event.id} className="flex gap-4 pb-6 last:pb-0">
                            <div className="flex flex-col items-center">
                              <div
                                className={cn(
                                  "w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-md",
                                  getRoleColor(event.actorRole),
                                )}
                              >
                                {getEventIcon(event.actorRole)}
                              </div>
                              {i < batch.events.length - 1 && (
                                <div className="w-px flex-1 bg-white/15 mt-1" />
                              )}
                            </div>
                            <div className="flex-1 pb-2">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-semibold">{event.description}</p>
                                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <User className="w-3 h-3" /> {event.actorName}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" /> {event.location}
                                    </span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-xs text-muted-foreground">{formatDate(event.timestamp)}</p>
                                  <p className="text-[10px] font-mono text-muted-foreground/70">Block #{event.blockNumber}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
