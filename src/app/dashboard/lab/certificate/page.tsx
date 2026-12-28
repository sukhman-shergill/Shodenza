"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createLetterheadPdf,
  downloadPdf,
  drawCertificationSeal,
  drawKeyValue,
  drawScoreBar,
  drawSectionDivider,
  drawSectionHeading,
  drawStatusBadge,
  drawSubHeading,
  drawTable,
  drawWrappedText,
  MARGIN,
} from "@/lib/pdf-letterhead";
import { API_HEAVY_METAL_LIMITS_PPM } from "@/lib/science/pharmacopoeia";
import { useModeBatches } from "@/lib/use-mode-data";
import {
  AlertTriangle,
  Beaker,
  CheckCircle2,
  Download,
  FileCheck,
  FlaskConical,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

export default function IssueCertificatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <IssueCertificatePageContent />
    </Suspense>
  );
}

function IssueCertificatePageContent() {
  const { data: allBatches } = useModeBatches();
  const searchParams = useSearchParams();
  const requestedBatchId = searchParams.get("batch");

  // Prefer the batch requested via ?batch=; otherwise pick one checked in at
  // the lab awaiting testing.
  const testingBatch =
    (requestedBatchId &&
      allBatches.find((b) => b.batchId === requestedBatchId)) ||
    allBatches.find((b) => b.status === "at_lab") ||
    allBatches[0];

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{
    overallPass: boolean;
    txHash: string | null;
  } | null>(null);
  const [scores, setScores] = useState({
    qualityScore: 92,
    lead: 0.08,
    mercury: 0.02,
    arsenic: 0.05,
    cadmium: 0.01,
    aflatoxinB1: 1.0,
    microbialCfu: 5000,
    activeCompound: "Withanolides",
    potency: 4.2,
    moisture: 8.3,
  });

  const handleIssue = async () => {
    if (!testingBatch) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId: testingBatch.batchId,
          heavyMetalsPpm: {
            pb: scores.lead,
            hg: scores.mercury,
            as: scores.arsenic,
            cd: scores.cadmium,
          },
          aflatoxinB1PpB: scores.aflatoxinB1,
          microbialCfuPerG: scores.microbialCfu,
          activePotency: {
            compound: scores.activeCompound,
            percentage: scores.potency,
            expectedMin: 0,
            expectedMax: 100,
          },
          moistureContent: scores.moisture,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSubmitError(json.error || "Failed to record compliance check");
        setSubmitting(false);
        return;
      }
      setScores((prev) => ({ ...prev, qualityScore: json.data.evidenceScore }));
      setLastResult({
        overallPass: json.data.evaluation.overallPass,
        txHash: json.data.txHash,
      });
      setSubmitting(false);
      setSuccess(true);
    } catch {
      setSubmitError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const handleDownloadCertificate = useCallback(async () => {
    const certId = `CERT-${Date.now().toString(36).toUpperCase()}`;
    const batchId = testingBatch?.batchId || "—";
    const herbName = testingBatch?.herbName || "Unknown Herb";
    const herbVariety = testingBatch?.herbVariety || "";
    const farmerName = testingBatch?.farmerName || "—";
    const origin = testingBatch?.geoLocation?.address || "—";
    const grade =
      scores.qualityScore >= 90
        ? "A+"
        : scores.qualityScore >= 80
        ? "A"
        : scores.qualityScore >= 70
        ? "B"
        : scores.qualityScore >= 60
        ? "C"
        : "F";

    const dateStr = new Date().toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const {
      pdf,
      page,
      font,
      fontBold,
      fontItalic,
      y: startY,
    } = await createLetterheadPdf({
      title: "LAB QUALITY CERTIFICATE",
      subtitle: `Certificate ID: ${certId}  |  ${dateStr}`,
    });

    let y = startY;

    // ─── Batch Information ───
    y = drawSectionHeading(page, "Batch Information", y, fontBold);
    y = drawKeyValue(page, "Batch ID", batchId, y, font, fontBold, {
      isEven: true,
    });
    y = drawKeyValue(
      page,
      "Herb",
      `${herbName}${herbVariety ? ` — ${herbVariety}` : ""}`,
      y,
      font,
      fontBold,
      { isEven: false },
    );
    y = drawKeyValue(page, "Farmer", farmerName, y, font, fontBold, {
      isEven: true,
    });
    y = drawKeyValue(page, "Origin", origin, y, font, fontBold, {
      isEven: false,
    });

    if (testingBatch?.harvestDate) {
      y = drawKeyValue(
        page,
        "Harvest Date",
        new Date(testingBatch.harvestDate).toLocaleDateString("en-IN"),
        y,
        font,
        fontBold,
        { isEven: true },
      );
    }
    y -= 8;
    y = drawSectionDivider(page, y);

    // ─── Quality Assessment with Score Bars ───
    y = drawSectionHeading(page, "Quality Assessment", y, fontBold);
    y = drawScoreBar(
      page,
      "Overall Quality",
      scores.qualityScore,
      y,
      font,
      fontBold,
    );
    y = drawScoreBar(
      page,
      "Potency",
      Math.min(100, Math.round(scores.potency * 20)),
      y,
      font,
      fontBold,
    );
    y = drawScoreBar(
      page,
      "Moisture",
      Math.max(0, 100 - Math.round(scores.moisture * 5)),
      y,
      font,
      fontBold,
    );

    y = drawKeyValue(page, "Overall Grade", grade, y, font, fontBold, {
      isEven: true,
    });
    y = drawKeyValue(
      page,
      "Active Compound",
      scores.activeCompound,
      y,
      font,
      fontBold,
      { isEven: false },
    );
    y = drawKeyValue(page, "Potency", `${scores.potency}%`, y, font, fontBold, {
      isEven: true,
    });
    y = drawKeyValue(
      page,
      "Moisture Content",
      `${scores.moisture}%`,
      y,
      font,
      fontBold,
      { isEven: false },
    );
    y -= 8;
    y = drawSectionDivider(page, y);

    // ─── Heavy Metal Analysis (Proper Table) ───
    y = drawSectionHeading(page, "Heavy Metal Analysis", y, fontBold);

    const metals = [
      {
        name: "Lead (Pb)",
        value: scores.lead,
        limit: API_HEAVY_METAL_LIMITS_PPM.pb,
        unit: "ppm",
      },
      {
        name: "Mercury (Hg)",
        value: scores.mercury,
        limit: API_HEAVY_METAL_LIMITS_PPM.hg,
        unit: "ppm",
      },
      {
        name: "Arsenic (As)",
        value: scores.arsenic,
        limit: API_HEAVY_METAL_LIMITS_PPM.as,
        unit: "ppm",
      },
      {
        name: "Cadmium (Cd)",
        value: scores.cadmium,
        limit: API_HEAVY_METAL_LIMITS_PPM.cd,
        unit: "ppm",
      },
    ];

    y = drawTable(
      page,
      ["Parameter", "Detected", "Permissible Limit", "Status"],
      metals.map((m) => [
        m.name,
        `${m.value} ${m.unit}`,
        `≤ ${m.limit} ${m.unit}`,
        m.value <= m.limit ? "✓ PASS" : "✗ FAIL",
      ]),
      y,
      font,
      fontBold,
      { colWidths: [130, 110, 130, 100] },
    );

    // Status badges next to table
    metals.forEach((m, i) => {
      const badgeY = y + (metals.length - i) * 18 + 3;
      drawStatusBadge(
        page,
        m.value <= m.limit ? "SAFE" : "EXCEEDED",
        MARGIN + 420,
        badgeY,
        font,
        m.value <= m.limit ? "pass" : "fail",
      );
    });

    y -= 8;
    y = drawSectionDivider(page, y);

    // ─── Certification Verdict ───
    const allPassed = metals.every((m) => m.value <= m.limit);
    y = drawSectionHeading(page, "Certification Verdict", y, fontBold);

    y = drawSubHeading(
      page,
      allPassed
        ? "APPROVED — All Parameters Within Limits"
        : "REJECTED — One or More Parameters Exceed Limits",
      y,
      fontBold,
    );

    y = drawWrappedText(
      page,
      "This certificate confirms that the above herb batch has been evaluated against the " +
        "quantitative safety limits of the Ayurvedic Pharmacopoeia of India (API): " +
        `Pb <= ${API_HEAVY_METAL_LIMITS_PPM.pb} ppm, As <= ${API_HEAVY_METAL_LIMITS_PPM.as} ppm, ` +
        `Cd <= ${API_HEAVY_METAL_LIMITS_PPM.cd} ppm, Hg <= ${API_HEAVY_METAL_LIMITS_PPM.hg} ppm, ` +
        "plus aflatoxin B1 and total microbial count limits.",
      y,
      fontItalic,
    );
    y -= 8;

    // ─── Certification Seal with Signatures ───
    y = drawCertificationSeal(page, y, font, fontBold, fontItalic, {
      batchId,
      date: dateStr,
      grade,
    });

    await downloadPdf(pdf, `Shodenza-Certificate-${certId}.pdf`);
  }, [scores, testingBatch]);

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 size={40} className="text-emerald-600" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">
            {lastResult?.overallPass ? "Certificate Issued! ✅" : "Batch Flagged — API Non-Compliant"}
          </h2>
          <p className="text-muted-foreground mb-4">
            {lastResult?.txHash
              ? "Lab results recorded in the database and anchored on-chain."
              : "Lab results recorded in the database. Blockchain anchor pending — the local chain node may be unreachable."}
          </p>
          <Badge variant="success" className="text-lg px-4 py-2 mb-6">
            Grade:{" "}
            {scores.qualityScore >= 90
              ? "A+"
              : scores.qualityScore >= 80
              ? "A"
              : scores.qualityScore >= 70
              ? "B"
              : "C"}{" "}
            (Score: {scores.qualityScore})
          </Badge>
          <div className="flex gap-3 justify-center mt-4">
            <Button
              variant="default"
              className="gap-2"
              onClick={handleDownloadCertificate}
            >
              <Download size={16} />
              Download Certificate (PDF)
            </Button>
            <Button variant="outline" onClick={() => setSuccess(false)}>
              Issue Another
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <FileCheck className="text-blue-500" />
          Issue Lab Certificate
        </h1>
        <p className="text-muted-foreground mb-8">
          Record quality test results on-chain
        </p>

        {/* Batch Info */}
        <div className="glass-card mb-6 border-dashed">
          <div className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Testing Batch</p>
              <p className="font-bold">
                {testingBatch?.herbName || "No batch"}
                {testingBatch?.herbVariety
                  ? ` — ${testingBatch.herbVariety}`
                  : ""}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {testingBatch?.batchId || "—"}
              </p>
            </div>
            <Badge variant="default">
              <FlaskConical size={12} className="mr-1" />
              In Testing
            </Badge>
          </div>
        </div>

        {/* Quality Score */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Beaker size={18} />
              Quality Assessment
            </h3>
          </div>
          <div className="px-6 pb-6 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Overall Quality Score (0-100)
              </label>
              <Input
                type="number"
                value={scores.qualityScore}
                onChange={(e) =>
                  setScores({ ...scores, qualityScore: Number(e.target.value) })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Active Compound
                </label>
                <Input
                  value={scores.activeCompound}
                  onChange={(e) =>
                    setScores({ ...scores, activeCompound: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Potency (%)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  value={scores.potency}
                  onChange={(e) =>
                    setScores({ ...scores, potency: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Moisture Content (%)
              </label>
              <Input
                type="number"
                step="0.1"
                value={scores.moisture}
                onChange={(e) =>
                  setScores({ ...scores, moisture: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </div>

        {/* Heavy Metals */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle size={18} className="text-gold-500" />
              Heavy Metal Analysis (ppm)
            </h3>
            <p className="text-sm text-muted-foreground">
              Evaluated against Ayurvedic Pharmacopoeia of India (API) limits
            </p>
          </div>
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: "lead", label: "Lead (Pb)", limit: API_HEAVY_METAL_LIMITS_PPM.pb },
                { key: "mercury", label: "Mercury (Hg)", limit: API_HEAVY_METAL_LIMITS_PPM.hg },
                { key: "arsenic", label: "Arsenic (As)", limit: API_HEAVY_METAL_LIMITS_PPM.as },
                { key: "cadmium", label: "Cadmium (Cd)", limit: API_HEAVY_METAL_LIMITS_PPM.cd },
              ].map((metal) => (
                <div key={metal.key}>
                  <label className="text-sm font-medium mb-1.5 block">
                    {metal.label}
                    <span className="text-xs text-muted-foreground ml-1">
                      (limit: {metal.limit})
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={scores[metal.key as keyof typeof scores]}
                      onChange={(e) =>
                        setScores({
                          ...scores,
                          [metal.key]: Number(e.target.value),
                        })
                      }
                    />
                    {Number(scores[metal.key as keyof typeof scores]) <=
                    metal.limit ? (
                      <CheckCircle2
                        size={18}
                        className="text-emerald-500 shrink-0"
                      />
                    ) : (
                      <AlertTriangle
                        size={18}
                        className="text-destructive shrink-0"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Aflatoxin & Microbial */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle size={18} className="text-gold-500" />
              Aflatoxin & Microbial Load
            </h3>
            <p className="text-sm text-muted-foreground">
              API limits: aflatoxin B1 ≤ 5 ppb, microbial count ≤ 100,000 CFU/g
            </p>
          </div>
          <div className="px-6 pb-6 grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Aflatoxin B1 (ppb)
              </label>
              <Input
                type="number"
                step="0.1"
                value={scores.aflatoxinB1}
                onChange={(e) =>
                  setScores({ ...scores, aflatoxinB1: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Microbial Count (CFU/g)
              </label>
              <Input
                type="number"
                value={scores.microbialCfu}
                onChange={(e) =>
                  setScores({ ...scores, microbialCfu: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </div>

        {submitError && (
          <div className="glass-card mb-4 border-destructive/50 bg-destructive/5">
            <div className="p-4 text-sm text-destructive">{submitError}</div>
          </div>
        )}

        <Button
          size="xl"
          variant="default"
          className="w-full gap-2"
          onClick={handleIssue}
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Writing Certificate to Blockchain...
            </>
          ) : (
            <>
              <FileCheck size={18} />
              Issue Certificate On-Chain
            </>
          )}
        </Button>
      </motion.div>
    </div>
  );
}
