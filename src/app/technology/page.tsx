"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  Layers,
  Lock,
  QrCode,
  ShieldCheck,
  Terminal,
  Truck,
  XCircle,
} from "lucide-react";
import { motion, useInView } from "motion/react";
import Link from "next/link";
import { useRef } from "react";

const patentLayers = [
  {
    num: "01",
    name: "Harvest & Genesis Layer (DNA Metabarcoding)",
    tech: "ITS2 nuclear ribosomal + rbcL chloroplast markers · Geo-tagged collection · SHA-256 genomic genesis hash anchored on-chain via Needleman-Wunsch alignment.",
    icon: <Dna size={22} />,
    color: "text-purple-400",
    gradient: "from-purple-500/20",
  },
  {
    num: "02",
    name: "PUF-Secured Sensing & Gateway Layer",
    tech: "ESP32-S3 nodes · Soil NPK, moisture, pH, DHT22, BMP280, MPU6050 · Internal SRAM PUF + code-offset Fuzzy Extractor deriving Ed25519 keys · Local flash buffering.",
    icon: <Cpu size={22} />,
    color: "text-amber-400",
    gradient: "from-amber-500/20",
  },
  {
    num: "03",
    name: "Smart Transport & Anti-Tamper Containment",
    tech: "Tamper-proof enclosures with GPS + ray-casting geofence polygons · Auto-triggers on-chain TamperFlagged & BatchQuarantined events if opened outside corridor.",
    icon: <Truck size={22} />,
    color: "text-orange-400",
    gradient: "from-orange-500/20",
  },
  {
    num: "04",
    name: "Spectroscopic & Quality Assurance Layer",
    tech: "Portable NIR spectroscopy (SNV + Savitzky-Golay + Spectral Angle Mapper; CNN-LSTM upgrade path) · IRMS stable isotope terroir verification (δ¹³C, δ¹⁵N, δ¹⁸O) · Heavy metal & microbial testing.",
    icon: <FlaskConical size={22} />,
    color: "text-blue-400",
    gradient: "from-blue-500/20",
  },
  {
    num: "05",
    name: "API-Compliant Smart Contract & AI Fusion",
    tech: "HerbChain.sol enforces statutory Ayurvedic Pharmacopoeia of India (API) bounds and auto-quarantines violations · Multi-modal fusion outputs a unified Adulteration Risk Score (0–100).",
    icon: <ShieldCheck size={22} />,
    color: "text-emerald-400",
    gradient: "from-emerald-500/20",
  },
  {
    num: "06",
    name: "Dynamic Cryptographic QR & Consumer Portal",
    tech: "Dynamic QR linked to multi-source scientific evidence — genomic match %, NIR purity curve, isotope envelope, PUF attestation logs, and quarantine alerts.",
    icon: <QrCode size={22} />,
    color: "text-cyan-400",
    gradient: "from-cyan-500/20",
  },
];

const apiLimits = [
  { param: "Lead (Pb)", limit: "≤ 10 ppm", scope: "Heavy Metals" },
  { param: "Arsenic (As)", limit: "≤ 3 ppm", scope: "Heavy Metals" },
  { param: "Cadmium (Cd)", limit: "≤ 0.3 ppm", scope: "Heavy Metals" },
  { param: "Mercury (Hg)", limit: "≤ 1 ppm", scope: "Heavy Metals" },
  { param: "Aflatoxin B1", limit: "≤ 5 ppb", scope: "Mycotoxins" },
  { param: "Total Microbial Count", limit: "≤ 100,000 CFU/g", scope: "Microbial" },
];

const priorArtComparison = [
  { feature: "DNA Metabarcoding (ITS2 + rbcL) Genesis Hash", prior: false, shodenza: true },
  { feature: "SRAM PUF + Fuzzy Extractor Hardware Attestation", prior: false, shodenza: true },
  { feature: "Geofenced Smart Container Auto-Quarantine", prior: false, shodenza: true },
  { feature: "Portable NIR Chemometrics + Isotope Terroir (δ¹³C/δ¹⁵N/δ¹⁸O)", prior: false, shodenza: true },
  { feature: "API Pharmacopoeia Smart Contract Threshold Enforcement", prior: false, shodenza: true },
  { feature: "Multi-Modal Adulteration Risk Score + Dynamic Scientific QR", prior: false, shodenza: true },
];

export default function TechnologyPage() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[75dvh] flex items-center justify-center overflow-hidden px-6 pt-32 pb-16">
        <div className="gradient-orbs" />
        <div className="gradient-orb-3" />
        <motion.div
          initial={{ opacity: 0, y: 36, filter: "blur(16px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-4xl mx-auto text-center space-y-6"
        >
          <Badge variant="default" className="px-5 py-2 text-xs gap-2 rounded-full">
            <Terminal size={14} />
            Cyber-Physical Digital Twin · Filed Patent Architecture
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
            Six Layers of{" "}
            <span className="text-gradient-emerald">Verifiable Truth</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Built to close the physical-to-digital Oracle Problem for Ayurvedic medicinal
            plants — uniting molecular genetics, hardware-rooted IoT, spectroscopy, and
            pharmacopoeia-compliant smart contracts.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/verify?batch=SHZ-ASH-2026-001">
              <Button size="lg" className="rounded-full btn-glow gap-2">
                Inspect Verified Batch <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/dashboard/lab/spectroscopy">
              <Button size="lg" variant="outline" className="rounded-full gap-2">
                Try NIR &amp; Isotope Lab
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <div className="section-divider" />

      {/* 6 Layers */}
      <section className="py-24 px-6" ref={ref}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14 space-y-3">
            <Badge variant="secondary" className="gap-1.5 px-4 py-1.5">
              <Layers size={12} /> Patent Layers 01 – 06
            </Badge>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Integrated <span className="text-gradient-emerald">Authentication Stack</span>
            </h2>
          </div>

          <div className="space-y-4">
            {patentLayers.map((layer, i) => (
              <motion.div
                key={layer.num}
                initial={{ opacity: 0, x: -30 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <div className="bento-card p-6 flex items-start sm:items-center gap-5 group">
                  <div
                    className={`relative z-10 shrink-0 p-3 rounded-2xl bg-white/5 border border-white/10 ${layer.color}`}
                  >
                    {layer.icon}
                  </div>
                  <div className="relative z-10 flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-1">{layer.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{layer.tech}</p>
                  </div>
                  <span className="relative z-10 hidden sm:block text-4xl font-black text-foreground/10 font-mono">
                    {layer.num}
                  </span>
                  <div
                    className={`absolute inset-0 bg-linear-to-r ${layer.gradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-inherit pointer-events-none`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* API Thresholds + Prior Art Matrix */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
          <div className="bento-card p-7 space-y-5">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-400" />
              API Statutory Thresholds (`HerbChain.sol`)
            </h3>
            <p className="text-sm text-muted-foreground">
              Any reading exceeding Ayurvedic Pharmacopoeia of India (API) bounds triggers
              automatic on-chain <span className="font-mono text-foreground">BatchStatus.Quarantined</span>.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {apiLimits.map((row) => (
                <div key={row.param} className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{row.scope}</p>
                  <p className="font-bold text-sm mt-0.5">{row.param}</p>
                  <p className="font-mono text-emerald-400 font-semibold text-sm mt-1">{row.limit}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bento-card p-7 space-y-5">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-400" />
              Shodenza vs. Prior Art
            </h3>
            <p className="text-sm text-muted-foreground">
              Compared against generic food ledgers (IBM Food Trust, TE-FOOD, Provenance)
              and herbal OCR/blockchain platforms (HerBChain, Root to Remedy, TrustChain).
            </p>
            <div className="divide-y divide-border/60 text-sm">
              {priorArtComparison.map((row) => (
                <div key={row.feature} className="py-3 flex items-center justify-between gap-4">
                  <span className="text-foreground/90">{row.feature}</span>
                  <div className="flex items-center gap-4 shrink-0 text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <XCircle className="w-4 h-4 text-red-400/80" /> Prior
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Shodenza
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto rounded-4xl bg-linear-to-br from-emerald-800 via-emerald-900 to-emerald-950 p-12 md:p-16 text-center space-y-6">
          <ShodenzaLogo size={44} showText={false} className="mx-auto justify-center" />
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">
            Explore the Live 6-Layer Prototype
          </h2>
          <p className="text-emerald-200/70 max-w-lg mx-auto">
            Compare a verified Ashwagandha batch, an auto-quarantined Turmeric batch,
            and an adulterated Tulsi batch side by side.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/verify?batch=SHZ-TUR-2026-002">
              <Button size="lg" variant="gold" className="rounded-full px-7">
                See Auto-Quarantine Demo
              </Button>
            </Link>
            <Link href="/explorer">
              <Button size="lg" variant="glass" className="text-white border-white/20 rounded-full px-7">
                Open Ledger Explorer
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
