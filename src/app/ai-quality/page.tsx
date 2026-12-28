"use client";

import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    AlertTriangle,
    ArrowRight,
    Camera,
    Check,
    ChevronDown,
    Eye,
    FlaskConical,
    Leaf,
    ScanLine,
    ShieldCheck,
    Sparkles,
    Upload,
    X,
    Zap
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";

// ─── Types ───
interface AnalysisReport {
  herb: {
    key: string;
    name: string;
    scientificName: string;
    family: string;
    category: string;
    partUsed: string;
    form: string;
  } | null;
  identification: {
    confidence: number;
    topCandidates: { key: string; name: string; confidence: number }[];
    matchMethod: string;
    isHerb: boolean;
    rejectionReason?: string;
    mlClassification?: {
      topLabel: string;
      topScore: number;
      modelUsed: boolean;
    };
  };
  quality: {
    overall: number;
    color: number;
    texture: number;
    freshness: number;
    contamination: number;
    grade: string;
  };
  details: {
    activeCompounds: { name: string; typicalContent: string }[];
    doshaEffect: string;
    therapeuticUses: string[];
    contraindications: string[];
    qualityIndicators: {
      colorExpected: string;
      textureExpected: string;
      aromaExpected: string;
      moistureOptimal: string;
      ashContent: string;
    };
    gradingCriteria: {
      gradeA: string;
      gradeB: string;
      gradeC: string;
    };
    storageGuidelines: string;
    shelfLife: string;
    pharmacopoeia: string[];
    majorGrowingRegions: string[];
    harvestSeason: string;
    typicalPriceRange: string;
  };
  trefle: {
    commonName: string;
    scientificName: string;
    family: string;
    genus: string;
    imageUrl?: string;
    distributions?: string[];
    synonyms?: string[];
    edible?: boolean;
  } | null;
  pixel: {
    dominantHue: number;
    dominantSaturation: number;
    dominantBrightness: number;
    textureEnergy: number;
    colorUniformity: number;
    skinToneRatio?: number;
    greenRatio?: number;
    brownRatio?: number;
    yellowRatio?: number;
    edgeDensity?: number;
  };
  imageHashSha256?: string;
  timestamp: string;
  analysisVersion: string;
}

// ─── Score Ring ───
function ScoreRing({
  score,
  size = 100,
  label,
  color = "emerald",
}: {
  score: number;
  size?: number;
  label: string;
  color?: string;
}) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = (score / 100) * circumference;

  const colorMap: Record<string, { stroke: string; glow: string }> = {
    emerald: {
      stroke: "stroke-emerald-400",
      glow: "drop-shadow(0 0 6px rgba(52,211,153,0.4))",
    },
    blue: {
      stroke: "stroke-blue-400",
      glow: "drop-shadow(0 0 6px rgba(96,165,250,0.4))",
    },
    purple: {
      stroke: "stroke-purple-400",
      glow: "drop-shadow(0 0 6px rgba(192,132,252,0.4))",
    },
    amber: {
      stroke: "stroke-amber-400",
      glow: "drop-shadow(0 0 6px rgba(251,191,36,0.4))",
    },
    red: {
      stroke: "stroke-red-400",
      glow: "drop-shadow(0 0 6px rgba(248,113,113,0.4))",
    },
  };

  const c = colorMap[color] || colorMap.emerald;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative"
        style={{ width: size, height: size, filter: c.glow }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={5}
            className="text-white/6"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={5}
            strokeLinecap="round"
            className={c.stroke}
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: `${filled} ${circumference - filled}` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg font-extrabold"
          >
            {score}
          </motion.span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
  );
}

// ─── Grade Badge ───
function GradeBadge({ grade }: { grade: string }) {
  const gradeColors: Record<string, string> = {
    "A+": "from-emerald-500 to-emerald-600 shadow-emerald-500/30",
    A: "from-emerald-500 to-green-600 shadow-emerald-500/30",
    "B+": "from-blue-500 to-blue-600 shadow-blue-500/30",
    B: "from-amber-500 to-amber-600 shadow-amber-500/30",
    C: "from-orange-500 to-orange-600 shadow-orange-500/30",
    F: "from-red-500 to-red-600 shadow-red-500/30",
  };

  return (
    <motion.div
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 300, delay: 0.4 }}
      className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br ${
        gradeColors[grade] || gradeColors.B
      } text-white text-2xl font-extrabold shadow-xl`}
    >
      {grade}
    </motion.div>
  );
}

// ─── Analysis Stages ───
const stages = [
  { label: "Scanning Image", icon: <ScanLine size={14} /> },
  { label: "Identifying Herb", icon: <Eye size={14} /> },
  { label: "Enriching Data", icon: <FlaskConical size={14} /> },
  { label: "Generating Report", icon: <Sparkles size={14} /> },
];

function AnalysisProgress({ currentStage }: { currentStage: number }) {
  return (
    <div className="flex items-center gap-3 justify-center">
      {stages.map((stage, i) => (
        <motion.div
          key={stage.label}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.15 }}
          className="flex items-center gap-1.5"
        >
          <div
            className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs transition-all ${
              i < currentStage
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : i === currentStage
                ? "bg-primary/20 text-primary animate-pulse"
                : "bg-white/5 dark:bg-white/3 text-muted-foreground border border-white/10"
            }`}
          >
            {i < currentStage ? <Check size={12} /> : stage.icon}
          </div>
          <span
            className={`text-[10px] font-medium hidden sm:inline ${
              i <= currentStage ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {stage.label}
          </span>
          {i < stages.length - 1 && (
            <div
              className={`w-6 h-px mx-1 ${
                i < currentStage
                  ? "bg-primary shadow-sm shadow-primary/30"
                  : "bg-white/10"
              }`}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}

// ─── Main Page ───
export default function AIQualityCheckPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setReport(null);
    setError(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f && f.type.startsWith("image/")) handleFile(f);
    },
    [handleFile],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile],
  );

  const analyze = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setError(null);
    setAnalysisStage(0);

    try {
      const stageInterval = setInterval(() => {
        setAnalysisStage((prev) => Math.min(prev + 1, 3));
      }, 800);

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/analyze-quality", {
        method: "POST",
        body: formData,
      });

      clearInterval(stageInterval);
      setAnalysisStage(4);

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Analysis failed");
      }

      const data: AnalysisReport = await res.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setReport(null);
    setError(null);
    setAnalysisStage(0);
    setShowDetails(false);
  };

  return (
    <PageTransition>
      <div className="min-h-screen relative overflow-hidden">
        {/* Ambient orbs */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[10%] left-[15%] w-125 h-125 rounded-full bg-purple-500/4 dark:bg-purple-500/7 blur-[140px]" />
          <div className="absolute bottom-[15%] right-[10%] w-100 h-100 rounded-full bg-emerald-500/3 dark:bg-emerald-500/6 blur-[120px]" />
        </div>

        <div className="relative z-10 py-16 px-4 pt-24 sm:pt-28 md:pt-32 max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(20px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-14"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br from-purple-500 to-purple-600 text-white mb-6 shadow-xl shadow-purple-500/20"
            >
              <Eye size={30} />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
              AI Quality{" "}
              <span className="text-gradient-emerald inline-flex items-baseline gap-2">
                Analysis
                <motion.span
                  className="inline-flex"
                  animate={{ rotate: [0, 8, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Sparkles className="w-8 h-8 text-emerald-400" />
                </motion.span>
              </span>
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto text-lg">
              Upload a herb image for instant identification, quality grading,
              and botanical analysis powered by Shodenza Vision + Trefle API.
            </p>
          </motion.div>

          {/* Upload / Preview */}
          {!report && (
            <motion.div
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="max-w-2xl mx-auto"
            >
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300 group ${
                  preview
                    ? "border-primary/30 bg-primary/5"
                    : "border-white/10 dark:border-white/7 bg-white/2 dark:bg-white/1 hover:border-primary/20 hover:bg-primary/2"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />

                {preview ? (
                  <div className="space-y-4">
                    <div className="relative w-64 h-64 mx-auto rounded-2xl overflow-hidden shadow-xl shadow-black/20">
                      <Image
                        src={preview}
                        alt="Herb preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          reset();
                        }}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <p className="text-sm font-medium">{file?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {file ? (file.size / 1024).toFixed(0) : 0} KB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Upload className="text-primary" size={28} />
                    </div>
                    <div>
                      <p className="text-base font-bold mb-1">
                        Drop your herb image here
                      </p>
                      <p className="text-sm text-muted-foreground">
                        or click to browse — JPEG, PNG, WebP up to 10MB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Analysis Progress */}
              {isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8"
                >
                  <AnalysisProgress currentStage={analysisStage} />
                </motion.div>
              )}

              {/* Analyze button */}
              {preview && !isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-center mt-6"
                >
                  <Button
                    size="lg"
                    variant="default"
                    onClick={analyze}
                    className="gap-2 btn-glow rounded-xl px-8"
                  >
                    <Zap size={16} />
                    Analyze Herb
                    <ArrowRight size={14} />
                  </Button>
                </motion.div>
              )}

              {/* Error */}
              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-sm text-destructive mt-4"
                >
                  {error}
                </motion.p>
              )}
            </motion.div>
          )}

          {/* Results */}
          <AnimatePresence>
            {report && (
              <motion.div
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Top Bar */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={reset}
                    className="gap-1"
                  >
                    <Camera size={14} /> New Analysis
                  </Button>
                  <Badge variant="outline" className="text-[10px]">
                    {report.analysisVersion}
                  </Badge>
                </div>

                {/* Non-Herb Rejection */}
                {report.identification.isHerb === false && (
                  <div className="bento-card p-8 md:p-10">
                    <div className="absolute inset-0 bg-linear-to-br from-red-500/6 via-transparent to-orange-500/4 pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
                      {preview && (
                        <div className="relative w-48 h-48 rounded-2xl overflow-hidden shadow-xl shadow-black/20 shrink-0 ring-1 ring-red-500/20">
                          <Image
                            src={preview}
                            alt="Analyzed image"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-red-900/40 to-transparent flex items-end justify-center pb-3">
                            <Badge className="bg-red-500/80 text-white border-0 text-[10px]">
                              Not a Herb
                            </Badge>
                          </div>
                        </div>
                      )}
                      <div className="flex-1 text-center md:text-left">
                        <div className="flex items-center gap-3 justify-center md:justify-start mb-3">
                          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-red-500 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-red-500/20">
                            <X size={28} />
                          </div>
                          <div>
                            <h2 className="text-2xl font-extrabold">
                              Not a Herb
                            </h2>
                            <p className="text-sm text-muted-foreground">
                              Image does not contain identifiable herb material
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-4 p-4 rounded-xl bg-red-500/6 border border-red-500/10">
                          {report.identification.rejectionReason ||
                            "This image could not be identified as an herb or plant material. Please upload a clear photo of an herb."}
                        </p>
                        {report.identification.mlClassification && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Badge variant="outline" className="text-[10px]">
                              AI detected:{" "}
                              {report.identification.mlClassification.topLabel}
                            </Badge>
                            <Badge variant="outline" className="text-[10px]">
                              Confidence:{" "}
                              {report.identification.mlClassification.topScore}%
                            </Badge>
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {report.identification.matchMethod}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hero Result — Bento card (only when herb IS identified) */}
                {report.identification.isHerb !== false && !report.herb && (
                  <div className="bento-card p-8 md:p-10 text-center">
                    <AlertTriangle className="mx-auto mb-3 text-amber-500" size={32} />
                    <h2 className="text-xl font-bold mb-2">
                      Couldn&apos;t confidently identify a species
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      The image looks plant-like, but its color profile didn&apos;t
                      match any species in the reference database with enough
                      confidence to report a result. This is not a failure to
                      hide — a low-confidence match is deliberately not shown
                      as if it were certain.
                    </p>
                  </div>
                )}

                {report.identification.isHerb !== false && report.herb && (
                  <div className="bento-card p-8 md:p-10">
                    <div className="absolute inset-0 bg-linear-to-br from-purple-500/4 via-transparent to-emerald-500/3 pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
                      {/* Image */}
                      {preview && (
                        <div className="relative w-48 h-48 rounded-2xl overflow-hidden shadow-xl shadow-black/20 shrink-0 ring-1 ring-white/10">
                          <Image
                            src={preview}
                            alt="Analyzed herb"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      )}

                      {/* Identification */}
                      <div className="flex-1 text-center md:text-left">
                        <div className="flex items-center gap-3 justify-center md:justify-start mb-3">
                          <GradeBadge grade={report.quality.grade} />
                          <div>
                            <h2 className="text-2xl font-extrabold">
                              {report.herb.name}
                            </h2>
                            <p className="text-sm text-muted-foreground italic">
                              {report.herb.scientificName}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-3">
                          <Badge variant="outline">{report.herb.family}</Badge>
                          <Badge variant="outline">
                            {report.herb.category}
                          </Badge>
                          <Badge variant="outline">{report.herb.form}</Badge>
                        </div>
                        {report.identification.mlClassification && (
                          <div className="mt-2">
                            <Badge
                              variant="outline"
                              className="text-[10px] bg-emerald-500/10 border-emerald-500/20"
                            >
                              Neural Net:{" "}
                              {report.identification.mlClassification.topLabel}{" "}
                              ({report.identification.mlClassification.topScore}
                              %)
                            </Badge>
                          </div>
                        )}
                        <p className="text-sm text-muted-foreground mt-3">
                          Confidence: {report.identification.confidence}% •{" "}
                          {report.identification.matchMethod}
                        </p>

                        {/* Content-addressable proof of the analyzed image */}
                        {report.imageHashSha256 && (
                          <div className="mt-6 p-4 rounded-xl bg-emerald-500/5 dark:bg-emerald-900/10 border border-emerald-500/20 shadow-inner backdrop-blur-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-[40px] pointer-events-none group-hover:bg-emerald-500/20 transition-colors duration-500" />
                            <div className="relative z-10">
                              <div className="flex items-center gap-2 mb-3 text-emerald-600 dark:text-emerald-400">
                                <ShieldCheck className="w-5 h-5" />
                                <span className="text-xs sm:text-sm font-bold tracking-wide uppercase">Image Hash (SHA-256)</span>
                              </div>
                              <p className="text-[11px] text-muted-foreground mb-2">
                                A real cryptographic fingerprint of the exact image analyzed. To anchor this scan on-chain, submit it against a registered batch from the lab dashboard.
                              </p>
                              <div className="flex justify-between items-center bg-black/5 dark:bg-black/20 px-3 py-2 rounded-lg border border-black/5 dark:border-white/5">
                                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400/90 break-all">{report.imageHashSha256}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* All detail sections — only shown if herb was identified */}
                {report.identification.isHerb !== false && (
                  <>
                    {/* Quality Scores — Bento card */}
                    <div className="bento-card p-8">
                      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <Sparkles size={18} className="text-primary" />
                        Quality Assessment
                      </h3>
                      <div className="flex flex-wrap justify-center gap-8">
                        <ScoreRing
                          score={report.quality.overall}
                          size={120}
                          label="Overall"
                          color="emerald"
                        />
                        <ScoreRing
                          score={report.quality.color}
                          size={100}
                          label="Color"
                          color="blue"
                        />
                        <ScoreRing
                          score={report.quality.texture}
                          size={100}
                          label="Texture"
                          color="purple"
                        />
                        <ScoreRing
                          score={report.quality.freshness}
                          size={100}
                          label="Freshness"
                          color="amber"
                        />
                        <ScoreRing
                          score={report.quality.contamination}
                          size={100}
                          label="Purity"
                          color="emerald"
                        />
                      </div>
                    </div>

                    {/* Trefle Botanical Data — Bento card */}
                    {report.trefle && (
                      <div className="bento-card p-8">
                        <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
                          <Leaf size={18} className="text-emerald-400" />
                          Botanical Data
                          <Badge variant="outline" className="text-[10px]">
                            Trefle API
                          </Badge>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2 text-sm">
                            {[
                              ["Common Name", report.trefle.commonName],
                              ["Scientific Name", report.trefle.scientificName],
                              ["Family", report.trefle.family],
                              ["Genus", report.trefle.genus],
                              ...(report.trefle.edible !== undefined
                                ? [
                                    [
                                      "Edible",
                                      report.trefle.edible
                                        ? "Yes"
                                        : "Check with practitioner",
                                    ],
                                  ]
                                : []),
                            ].map(([label, value]) => (
                              <div
                                key={label as string}
                                className="flex justify-between px-3 py-2 rounded-lg bg-white/2 dark:bg-white/2"
                              >
                                <span className="text-muted-foreground">
                                  {label}
                                </span>
                                <span className="font-medium">{value}</span>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-2 text-sm">
                            {report.trefle.distributions &&
                              report.trefle.distributions.length > 0 && (
                                <div>
                                  <span className="text-muted-foreground block mb-1">
                                    Native Regions
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {report.trefle.distributions
                                      .slice(0, 5)
                                      .map((d) => (
                                        <Badge
                                          key={d}
                                          variant="outline"
                                          className="text-[10px]"
                                        >
                                          {d}
                                        </Badge>
                                      ))}
                                  </div>
                                </div>
                              )}
                            {report.trefle.synonyms &&
                              report.trefle.synonyms.length > 0 && (
                                <div>
                                  <span className="text-muted-foreground block mb-1">
                                    Synonyms
                                  </span>
                                  <p className="text-xs italic">
                                    {report.trefle.synonyms.join(", ")}
                                  </p>
                                </div>
                              )}
                          </div>
                        </div>
                        {report.trefle.imageUrl && (
                          <div className="mt-4">
                            <Image
                              src={report.trefle.imageUrl}
                              alt={`${report.trefle.commonName} reference`}
                              width={128}
                              height={128}
                              className="rounded-xl object-cover shadow-lg ring-1 ring-white/10"
                              unoptimized
                            />
                            <p className="text-[10px] text-muted-foreground mt-1">
                              Reference image from Trefle
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Expandable Details — Bento card */}
                    <div className="bento-card overflow-hidden">
                      <button
                        onClick={() => setShowDetails(!showDetails)}
                        className="w-full flex items-center justify-between p-7 text-left hover:bg-white/2 dark:hover:bg-white/2 transition-colors"
                      >
                        <h3 className="text-lg font-bold flex items-center gap-2">
                          <FlaskConical size={18} className="text-blue-400" />
                          Detailed Report
                        </h3>
                        <ChevronDown
                          size={18}
                          className={`transition-transform ${
                            showDetails ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {showDetails && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-white/6"
                          >
                            <div className="p-7 space-y-6">
                              {/* Active Compounds */}
                              <div>
                                <h4 className="font-bold text-sm mb-3">
                                  Active Compounds
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {report.details.activeCompounds.map((c) => (
                                    <div
                                      key={c.name}
                                      className="flex justify-between text-sm px-3 py-2 rounded-lg bg-white/2 dark:bg-white/2"
                                    >
                                      <span>{c.name}</span>
                                      <span className="font-mono text-xs text-muted-foreground">
                                        {c.typicalContent}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Dosha Effect */}
                              <div>
                                <h4 className="font-bold text-sm mb-2">
                                  Dosha Effect
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  {report.details.doshaEffect}
                                </p>
                              </div>

                              {/* Therapeutic Uses */}
                              <div>
                                <h4 className="font-bold text-sm mb-2">
                                  Therapeutic Uses
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                  {report.details.therapeuticUses.map((u) => (
                                    <Badge
                                      key={u}
                                      variant="outline"
                                      className="text-[10px]"
                                    >
                                      {u}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              {/* Contraindications */}
                              {report.details.contraindications.length > 0 && (
                                <div>
                                  <h4 className="font-bold text-sm mb-2 text-destructive">
                                    ⚠️ Contraindications
                                  </h4>
                                  <ul className="space-y-1 text-sm text-muted-foreground">
                                    {report.details.contraindications.map(
                                      (c) => (
                                        <li key={c} className="flex gap-2">
                                          <span className="text-destructive">
                                            •
                                          </span>{" "}
                                          {c}
                                        </li>
                                      ),
                                    )}
                                  </ul>
                                </div>
                              )}

                              {/* Quality Indicators */}
                              <div>
                                <h4 className="font-bold text-sm mb-3">
                                  Quality Indicators
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                  {Object.entries(
                                    report.details.qualityIndicators,
                                  ).map(([key, val]) => (
                                    <div
                                      key={key}
                                      className="flex justify-between px-3 py-2 rounded-lg bg-white/2 dark:bg-white/2"
                                    >
                                      <span className="capitalize text-muted-foreground">
                                        {key.replace(/([A-Z])/g, " $1")}
                                      </span>
                                      <span className="text-right">{val}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Grading Criteria */}
                              <div>
                                <h4 className="font-bold text-sm mb-3">
                                  Grading Criteria
                                </h4>
                                <div className="space-y-2 text-sm">
                                  {Object.entries(
                                    report.details.gradingCriteria,
                                  ).map(([grade, criteria]) => (
                                    <div
                                      key={grade}
                                      className="flex gap-3 items-start px-3 py-2 rounded-lg bg-white/2 dark:bg-white/2"
                                    >
                                      <Badge
                                        variant="outline"
                                        className="shrink-0"
                                      >
                                        {grade.replace("grade", "Grade ")}
                                      </Badge>
                                      <span className="text-muted-foreground">
                                        {criteria}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Supply Chain */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                <div>
                                  <h4 className="font-bold mb-2">
                                    Supply Chain
                                  </h4>
                                  <div className="space-y-1 text-muted-foreground">
                                    <p>
                                      🗺️ Regions:{" "}
                                      {report.details.majorGrowingRegions.join(
                                        ", ",
                                      )}
                                    </p>
                                    <p>
                                      📅 Harvest: {report.details.harvestSeason}
                                    </p>
                                    <p>
                                      💰 Price:{" "}
                                      {report.details.typicalPriceRange}
                                    </p>
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-bold mb-2">
                                    Storage & Shelf Life
                                  </h4>
                                  <div className="space-y-1 text-muted-foreground">
                                    <p>📦 {report.details.storageGuidelines}</p>
                                    <p>⏳ {report.details.shelfLife}</p>
                                    <p>
                                      📜{" "}
                                      {report.details.pharmacopoeia.join(", ")}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Pixel Analysis */}
                              <div>
                                <h4 className="font-bold text-sm mb-3">
                                  Pixel Analysis
                                </h4>
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                                  {[
                                    {
                                      label: "Hue",
                                      value: `${report.pixel.dominantHue}°`,
                                    },
                                    {
                                      label: "Saturation",
                                      value: `${(
                                        report.pixel.dominantSaturation * 100
                                      ).toFixed(0)}%`,
                                    },
                                    {
                                      label: "Brightness",
                                      value: `${(
                                        report.pixel.dominantBrightness * 100
                                      ).toFixed(0)}%`,
                                    },
                                    {
                                      label: "Texture",
                                      value:
                                        report.pixel.textureEnergy.toFixed(3),
                                    },
                                    {
                                      label: "Uniformity",
                                      value: `${(
                                        report.pixel.colorUniformity * 100
                                      ).toFixed(0)}%`,
                                    },
                                  ].map(({ label, value }) => (
                                    <div
                                      key={label}
                                      className="glass-card text-center px-2 py-3"
                                    >
                                      <div className="font-mono font-bold">
                                        {value}
                                      </div>
                                      <div className="text-muted-foreground">
                                        {label}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Other Candidates */}
                    {report.identification.topCandidates.length > 1 && (
                      <div className="bento-card p-7">
                        <h3 className="text-sm font-bold mb-3">
                          Other Possible Matches
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {report.identification.topCandidates
                            .slice(1)
                            .map((c) => (
                              <Badge
                                key={c.key}
                                variant="outline"
                                className="text-xs"
                              >
                                {c.name} ({c.confidence}%)
                              </Badge>
                            ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
}
