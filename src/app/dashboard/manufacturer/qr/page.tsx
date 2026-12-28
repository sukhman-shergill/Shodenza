"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useModeBatches } from "@/lib/use-mode-data";
import { CheckCircle2, Download, Loader2, QrCode } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import QRCodeLib from "qrcode";
import { useCallback, useState } from "react";

export default function QRGenerationPage() {
  const [generating, setGenerating] = useState<string | null>(null);
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});

  const { data: allBatches } = useModeBatches();
  const certifiedBatches = allBatches.filter(
    (b) => b.labReport?.isApproved || b.status === "manufactured",
  );

  const handleGenerate = useCallback(async (batchId: string) => {
    setGenerating(batchId);

    try {
      // Generate real QR code with the batch verification URL
      const verifyUrl = `${
        typeof window !== "undefined" ? window.location.origin : ""
      }/verify?batch=${batchId}`;

      const dataUrl = await QRCodeLib.toDataURL(verifyUrl, {
        width: 400,
        margin: 2,
        color: {
          dark: "#065f46",
          light: "#ffffff",
        },
        errorCorrectionLevel: "H",
      });

      setQrDataUrls((prev) => ({ ...prev, [batchId]: dataUrl }));
    } catch (err) {
      console.error("QR generation failed:", err);
    } finally {
      setGenerating(null);
    }
  }, []);

  const handleDownload = useCallback(
    (batchId: string, herbName: string) => {
      const dataUrl = qrDataUrls[batchId];
      if (!dataUrl) return;

      const link = document.createElement("a");
      link.download = `Shodenza-QR-${herbName.replace(
        /\s+/g,
        "-",
      )}-${batchId}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    [qrDataUrls],
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <QrCode className="text-gold-500" />
          QR Code Generation
        </h1>
        <p className="text-muted-foreground mb-8">
          Generate scannable QR codes linking to the herb&apos;s full supply
          chain story
        </p>

        <div className="space-y-4">
          {certifiedBatches.map((batch, i) => (
            <motion.div
              key={batch.id}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="glass-card">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* QR Preview */}
                      <div className="w-24 h-24 rounded-xl bg-white border-2 border-dashed border-border flex items-center justify-center overflow-hidden">
                        {qrDataUrls[batch.batchId] ? (
                          <div className="w-full h-full relative">
                            <Image
                              src={qrDataUrls[batch.batchId]}
                              alt={`QR code for ${batch.herbName}`}
                              width={96}
                              height={96}
                              className="object-contain p-1"
                            />
                          </div>
                        ) : (
                          <QrCode
                            size={32}
                            className="text-muted-foreground/30"
                          />
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-lg">{batch.herbName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {batch.herbVariety}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground mt-1">
                          {batch.batchId}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="success">
                            Grade {batch.labReport?.overallGrade || "A"}
                          </Badge>
                          <Badge variant="outline">
                            {batch.quantity}
                            {batch.unit}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            From: {batch.farmerName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {qrDataUrls[batch.batchId] ? (
                        <>
                          <Badge variant="success" className="gap-1">
                            <CheckCircle2 size={12} />
                            Generated
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                            onClick={() =>
                              handleDownload(batch.batchId, batch.herbName)
                            }
                          >
                            <Download size={14} />
                            Download PNG
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="default"
                          className="gap-1.5"
                          disabled={generating === batch.batchId}
                          onClick={() => handleGenerate(batch.batchId)}
                        >
                          {generating === batch.batchId ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <QrCode size={14} />
                              Generate QR
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
