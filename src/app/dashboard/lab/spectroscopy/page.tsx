"use client";

import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEMO_BATCH_BUNDLES,
  REFERENCE_ISOTOPE_PROFILES,
  REFERENCE_SPECTRA,
} from "@/lib/demo-showcase";
import { cn } from "@/lib/utils";
import { CheckCircle2, FlaskConical, Globe, Sparkles, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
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
import { toast } from "sonner";

interface NirResult {
  species: string;
  referenceWavelengths: number[];
  referenceAbsorbance: number[];
  purityIndex: number;
  spectralDistance: number;
  angleRadians: number;
  adulterationFlag: boolean;
  evidenceScore: number;
  method: string;
}

interface IsotopeResult {
  claimedRegion: string;
  referenceProfile: {
    d13C: { min: number; max: number };
    d15N: { min: number; max: number };
    d18O: { min: number; max: number };
  };
  reading: { d13C: number; d15N: number; d18O: number };
  combinedZScore: number;
  geographicMatch: boolean;
  evidenceScore: number;
}

export default function SpectroscopyLabPage() {
  const [selectedSpecies, setSelectedSpecies] = useState("Ashwagandha");
  const [sampleCsv, setSampleCsv] = useState(
    DEMO_BATCH_BUNDLES[0].nir.sampleAbsorbance.join(", "),
  );
  const [nirResult, setNirResult] = useState<NirResult | null>(null);
  const [nirLoading, setNirLoading] = useState(false);

  const [regionKey, setRegionKey] = useState("Neemuch, Madhya Pradesh");
  const [d13C, setD13C] = useState("-27.4");
  const [d15N, setD15N] = useState("3.1");
  const [d18O, setD18O] = useState("22.8");
  const [isoResult, setIsoResult] = useState<IsotopeResult | null>(null);
  const [isoLoading, setIsoLoading] = useState(false);

  const loadPreset = (idx: number) => {
    const b = DEMO_BATCH_BUNDLES[idx];
    setSelectedSpecies(b.batch.herbName);
    setSampleCsv(b.nir.sampleAbsorbance.join(", "));
    setRegionKey(b.batch.geoLocation.address);
    setD13C(String(b.isotope.reading.d13C));
    setD15N(String(b.isotope.reading.d15N));
    setD18O(String(b.isotope.reading.d18O));
    setNirResult(null);
    setIsoResult(null);
  };

  const runNirAnalysis = async () => {
    const ref = REFERENCE_SPECTRA[selectedSpecies] ?? REFERENCE_SPECTRA.Ashwagandha;
    const nums = sampleCsv
      .split(/[\s,;]+/)
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n));
    if (nums.length !== ref.wavelengths.length) {
      toast.error(`Expected ${ref.wavelengths.length} absorbance values (900–1700 nm), got ${nums.length}.`);
      return;
    }

    setNirLoading(true);
    try {
      const res = await fetch("/api/nir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          species: selectedSpecies,
          wavelengths: ref.wavelengths,
          absorbance: nums,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || "NIR analysis failed");
      } else {
        setNirResult(json.data);
        toast.success(`NIR Purity Index: ${json.data.purityIndex}%`);
      }
    } catch {
      toast.error("Failed to call /api/nir");
    } finally {
      setNirLoading(false);
    }
  };

  const runIsotopeCheck = async () => {
    setIsoLoading(true);
    try {
      const res = await fetch("/api/isotope", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimedRegion: regionKey,
          d13C: Number(d13C),
          d15N: Number(d15N),
          d18O: Number(d18O),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || "Isotope check failed");
      } else {
        setIsoResult(json.data);
        toast.success(
          json.data.geographicMatch
            ? `Terroir Match (z=${json.data.combinedZScore.toFixed(2)})`
            : `Origin Mismatch Flagged (z=${json.data.combinedZScore.toFixed(2)})`,
        );
      }
    } catch {
      toast.error("Failed to call /api/isotope");
    } finally {
      setIsoLoading(false);
    }
  };

  const chartData = useMemo(() => {
    const ref = REFERENCE_SPECTRA[selectedSpecies] ?? REFERENCE_SPECTRA.Ashwagandha;
    const nums = sampleCsv
      .split(/[\s,;]+/)
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n));
    return ref.wavelengths.map((wl, i) => ({
      nm: wl,
      reference: ref.absorbance[i],
      sample: nums[i] ?? null,
    }));
  }, [selectedSpecies, sampleCsv]);

  return (
    <PageTransition>
      <div className="min-h-screen pt-28 pb-20 px-6 max-w-6xl mx-auto space-y-8">
        <div className="space-y-3">
          <Badge variant="outline" className="gap-1.5 border-blue-500/30 text-blue-400">
            <FlaskConical className="w-3.5 h-3.5" />
            Layer 04 — Spectroscopic &amp; Terroir Console
          </Badge>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            NIR Chemometrics &amp; <span className="text-gradient-emerald">Stable Isotope Lab</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm md:text-base">
            Run real SNV + Savitzky-Golay first-derivative + Spectral Angle Mapper analysis on
            portable NIR absorbance curves (900–1700 nm), and verify geographic origin using
            IRMS δ¹³C, δ¹⁵N, and δ¹⁸O z-score envelopes.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {DEMO_BATCH_BUNDLES.map((b, i) => (
              <Button
                key={b.batch.batchId}
                variant="outline"
                size="sm"
                className="text-xs gap-1.5"
                onClick={() => loadPreset(i)}
              >
                <Sparkles className="w-3 h-3" />
                Load {b.batch.herbName} ({b.outcome})
              </Button>
            ))}
          </div>
        </div>

        {/* NIR Panel */}
        <div className="bento-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-blue-400" />
              Portable NIR Spectroscopy Analyzer
            </h2>
            <select
              value={selectedSpecies}
              onChange={(e) => setSelectedSpecies(e.target.value)}
              className="rounded-lg bg-background border border-border px-3 py-1.5 text-sm"
            >
              {Object.keys(REFERENCE_SPECTRA).map((sp) => (
                <option key={sp} value={sp}>{sp}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">
              21 Absorbance Readings (900–1700 nm, 40 nm step, comma-separated)
            </Label>
            <textarea
              value={sampleCsv}
              onChange={(e) => setSampleCsv(e.target.value)}
              rows={2}
              className="w-full rounded-xl bg-white/5 border border-white/10 p-3 font-mono text-xs focus:outline-none focus:border-primary/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={runNirAnalysis} disabled={nirLoading} className="btn-glow rounded-xl">
              {nirLoading ? "Computing SAM..." : "Run Chemometric Purity Check"}
            </Button>
            {nirResult && (
              <>
                <Badge variant={nirResult.adulterationFlag ? "destructive" : "success"} className="text-xs">
                  {nirResult.adulterationFlag ? (
                    <XCircle className="w-3.5 h-3.5 mr-1" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  )}
                  Purity Index: {nirResult.purityIndex}%
                </Badge>
                <Badge variant="outline" className="text-xs font-mono">
                  SAM angle: {nirResult.angleRadians.toFixed(4)} rad
                </Badge>
                <Badge variant="outline" className="text-xs font-mono">
                  L2 dist: {nirResult.spectralDistance.toFixed(4)}
                </Badge>
              </>
            )}
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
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
                  name={`Reference ${selectedSpecies}`}
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="sample"
                  name="Sample Spectrum"
                  stroke={nirResult?.adulterationFlag ? "#ef4444" : "#38bdf8"}
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stable Isotope Panel */}
        <div className="bento-card p-6 space-y-5">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-400" />
            Stable Isotope Ratio Mass Spectrometry (IRMS) Terroir Check
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Claimed Origin Region</Label>
              <select
                value={regionKey}
                onChange={(e) => setRegionKey(e.target.value)}
                className="w-full rounded-lg bg-background border border-border px-3 py-2 text-sm"
              >
                {Object.keys(REFERENCE_ISOTOPE_PROFILES).map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">δ¹³C (‰)</Label>
              <Input type="number" step="0.1" value={d13C} onChange={(e) => setD13C(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">δ¹⁵N (‰)</Label>
              <Input type="number" step="0.1" value={d15N} onChange={(e) => setD15N(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">δ¹⁸O (‰)</Label>
              <Input type="number" step="0.1" value={d18O} onChange={(e) => setD18O(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={runIsotopeCheck} disabled={isoLoading} className="btn-glow rounded-xl">
              {isoLoading ? "Evaluating z-scores..." : "Verify Geographic Origin"}
            </Button>
            {isoResult && (
              <>
                <Badge variant={isoResult.geographicMatch ? "success" : "destructive"} className="text-xs">
                  {isoResult.geographicMatch ? "Origin Verified" : "Origin Mismatch"}
                </Badge>
                <Badge variant="outline" className="text-xs font-mono">
                  RMS z-score: {isoResult.combinedZScore.toFixed(2)} (limit ≤ 2.00)
                </Badge>
                <Badge variant="outline" className="text-xs font-mono">
                  Fusion score: {isoResult.evidenceScore}/100
                </Badge>
              </>
            )}
          </div>

          {isoResult && (
            <div className="grid grid-cols-3 gap-3 text-center">
              {(
                [
                  ["δ¹³C", isoResult.reading.d13C, isoResult.referenceProfile.d13C],
                  ["δ¹⁵N", isoResult.reading.d15N, isoResult.referenceProfile.d15N],
                  ["δ¹⁸O", isoResult.reading.d18O, isoResult.referenceProfile.d18O],
                ] as const
              ).map(([label, val, range]) => {
                const ok = val >= range.min && val <= range.max;
                return (
                  <div
                    key={label}
                    className={cn(
                      "rounded-xl border p-3",
                      ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5",
                    )}
                  >
                    <p className="text-xs text-muted-foreground">{label} (‰)</p>
                    <p className="text-xl font-bold font-mono">{val.toFixed(1)}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      Expected [{range.min}, {range.max}]
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
