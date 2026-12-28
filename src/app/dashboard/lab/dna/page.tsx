"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { useModeBatches } from "@/lib/use-mode-data";
import {
  AlertTriangle,
  CheckCircle2,
  Dna,
  Loader2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";

type Marker = "its2" | "rbcl";

interface SubmitResult {
  match: {
    commonName: string;
    latinName: string;
    percentIdentity: number;
  } | null;
  evidenceScore: number;
  txHash: string | null;
}

export default function DnaBarcodingPage() {
  const { data: allBatches } = useModeBatches();
  const [batchId, setBatchId] = useState("");
  const [marker, setMarker] = useState<Marker>("its2");
  const [sequence, setSequence] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => setSequence((e.target?.result as string) || "");
    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    if (!batchId || !sequence.trim()) {
      setError("Select a batch and paste/upload a FASTA sequence first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchId, marker, sequence }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Failed to process DNA submission");
        setSubmitting(false);
        return;
      }
      setResult({
        match: json.data.match
          ? {
              commonName: json.data.match.commonName,
              latinName: json.data.match.latinName,
              percentIdentity: json.data.match.percentIdentity,
            }
          : null,
        evidenceScore: json.data.evidenceScore,
        txHash: json.data.txHash,
      });
      setSubmitting(false);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <Dna className="text-purple-500" />
          DNA Metabarcoding
        </h1>
        <p className="text-muted-foreground mb-8">
          Submit a real ITS2/rbcL sequence for species-identity verification —
          hashed with SHA-256 and aligned against the reference registry with
          a real Needleman-Wunsch global alignment.
        </p>

        <div className="bento-card mb-6">
          <div className="p-6 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Batch</label>
              <select
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm"
              >
                <option value="">Select a batch…</option>
                {allBatches.map((b) => (
                  <option key={b.batchId} value={b.batchId}>
                    {b.batchId} — {b.herbName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Marker</label>
              <div className="flex gap-2">
                {(["its2", "rbcl"] as Marker[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMarker(m)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                      marker === m
                        ? "bg-primary/10 text-primary border-primary/30"
                        : "bg-muted/50 border-transparent text-muted-foreground"
                    }`}
                  >
                    {m === "its2" ? "ITS2 (nuclear rDNA)" : "rbcL (chloroplast)"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">FASTA / Raw Sequence</label>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={12} />
                  Upload .fasta
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".fasta,.fa,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                />
              </div>
              <Textarea
                placeholder={">sample_01\nATCGATCGATCG...".repeat(1)}
                className="font-mono text-xs min-h-[160px]"
                value={sequence}
                onChange={(e) => setSequence(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <AlertTriangle size={14} />
                {error}
              </p>
            )}

            <Button
              size="lg"
              className="w-full gap-2"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Aligning & Anchoring…
                </>
              ) : (
                <>
                  <Dna size={16} />
                  Submit DNA Evidence
                </>
              )}
            </Button>
          </div>
        </div>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card border-emerald-500/30"
          >
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={18} />
                <span className="font-bold">DNA Evidence Recorded</span>
              </div>
              {result.match ? (
                <div className="space-y-1 text-sm">
                  <p>
                    Best match: <span className="font-semibold">{result.match.commonName}</span>{" "}
                    (<em>{result.match.latinName}</em>)
                  </p>
                  <p>
                    Percent identity:{" "}
                    <span className="font-mono font-bold">
                      {result.match.percentIdentity.toFixed(2)}%
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No reference match found in the current species registry — this
                  sequence did not align well against any seeded reference.
                </p>
              )}
              <p className="text-sm">
                DNA evidence score:{" "}
                <Badge variant={result.evidenceScore >= 70 ? "success" : "warning"}>
                  {result.evidenceScore}/100
                </Badge>
              </p>
              <p className="text-xs text-muted-foreground">
                {result.txHash
                  ? `Anchored on-chain: ${result.txHash.slice(0, 18)}…`
                  : "Blockchain anchor pending — local chain node may be unreachable."}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
