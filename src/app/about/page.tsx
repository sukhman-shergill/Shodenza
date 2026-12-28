"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Award,
  Brain,
  Globe,
  Shield,
  Sprout,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

const coInventors = [
  {
    name: "Sumit Goswami",
    role: "Co-Inventor · Student",
    affiliation: "CEC-CGC, Landran, Mohali",
    focus: "System architecture, blockchain integration, and end-to-end prototype engineering.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    name: "Sukhman Singh",
    role: "Co-Inventor · Student",
    affiliation: "CEC-CGC, Landran, Mohali",
    focus: "Security architecture, PUF hardware attestation, AI/ML modeling, and full-stack development.",
    gradient: "from-blue-500 to-cyan-600",
  },
  {
    name: "Swagita Parida",
    role: "Co-Inventor · Student",
    affiliation: "CEC-CGC, Landran, Mohali",
    focus: "Botanical traceability research, pharmacopoeial compliance workflows, and UI/UX.",
    gradient: "from-purple-500 to-violet-600",
  },
  {
    name: "Sunpreet Singh",
    role: "Co-Inventor · Student",
    affiliation: "CEC-CGC, Landran, Mohali",
    focus: "IoT telemetry pipelines, supply-chain modeling, and quality-assurance verification.",
    gradient: "from-amber-500 to-orange-600",
  },
];

const values = [
  {
    icon: <Shield size={24} />,
    title: "Physical-to-Digital Trust",
    description:
      "Solves the Oracle Problem with DNA metabarcoding hashes and SRAM-PUF hardware attestation rather than blind database entries.",
    color: "text-emerald-400",
  },
  {
    icon: <Sprout size={24} />,
    title: "Farmer & Consumer First",
    description:
      "Supports offline caching gateways for remote harvest zones and plain-language scientific QR verification for consumers.",
    color: "text-amber-400",
  },
  {
    icon: <Brain size={24} />,
    title: "Multi-Modal Verification",
    description:
      "Combines DNA identity, NIR chemometrics, stable isotope terroir, sensor integrity, and API thresholds into one explainable score.",
    color: "text-purple-400",
  },
  {
    icon: <Globe size={24} />,
    title: "AYUSH & Export Ready",
    description:
      "Grounded in Ayurvedic Pharmacopoeia of India (API) and National Medicinal Plants Board (NMPB) traceability guidelines.",
    color: "text-blue-400",
  },
];

const milestones = [
  { year: "2025", event: "Originated from Smart India Hackathon (SIH) Ministry of AYUSH / NMPB botanical traceability research." },
  { year: "2025", event: "Completed prior-art review across IBM Food Trust, TE-FOOD, HerBChain, and Root to Remedy." },
  { year: "2026", event: "Built full-stack Next.js 16 + Solidity HerbChain.sol + PostgreSQL + science verification libraries." },
  { year: "2026", event: "Filed patent on the integrated multi-modal authentication & blockchain traceability system." },
  { year: "2026", event: "Upgraded with Layer 4 NIR/Isotope console, on-chain auto-quarantine, and interactive 6-layer verification portal." },
];

export default function AboutPage() {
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
          <div className="flex justify-center">
            <ShodenzaLogo size={60} animated />
          </div>
          <Badge variant="outline" className="gap-1.5 border-emerald-500/30 text-emerald-400 px-4 py-1">
            <Award className="w-3.5 h-3.5" />
            Filed Patent · Centre for Boudhik Sampada (CBS), CGC Landran
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
            About <span className="text-gradient-emerald">Shodenza</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            An integrated multi-modal authentication and blockchain-based traceability system
            for Ayurvedic herbal products — incorporating DNA metabarcoding, PUF-bound IoT
            sensors, portable NIR spectroscopy, stable isotope provenance, and
            pharmacopoeia-compliant smart contracts.
          </p>
        </motion.div>
      </section>

      <div className="section-divider" />

      {/* Co-Inventors */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <Badge variant="secondary" className="gap-1.5 px-4 py-1.5">
              <Users size={12} /> Co-Inventors
            </Badge>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Built by <span className="gold-shimmer">Four Student Co-Inventors</span>
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">
              Department of Computer Science &amp; Engineering, Chandigarh Engineering College
              (CGC Landran), Mohali, Punjab.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coInventors.map((m) => (
              <div key={m.name} className="bento-card p-6 space-y-4">
                <div
                  className={`w-12 h-12 rounded-2xl bg-linear-to-br ${m.gradient} flex items-center justify-center text-white font-extrabold text-lg shadow-lg`}
                >
                  {m.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{m.name}</h3>
                  <p className="text-xs font-medium text-emerald-400">{m.role}</p>
                  <p className="text-[11px] text-muted-foreground">{m.affiliation}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{m.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* Core Values */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 gap-6">
          {values.map((v) => (
            <div key={v.title} className="bento-card p-7 space-y-3">
              <div className={`inline-flex p-2.5 rounded-xl bg-white/5 border border-white/10 ${v.color}`}>
                {v.icon}
              </div>
              <h3 className="text-lg font-bold">{v.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="section-divider" />

      {/* Milestones */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto space-y-10">
          <h2 className="text-3xl font-extrabold text-center tracking-tight">
            Project <span className="text-gradient-emerald">Milestones</span>
          </h2>
          <div className="space-y-4">
            {milestones.map((m, i) => (
              <div key={i} className="glass-card p-5 flex items-start gap-4 rounded-2xl">
                <span className="font-mono font-bold text-emerald-400 shrink-0">{m.year}</span>
                <p className="text-sm text-foreground/90">{m.event}</p>
              </div>
            ))}
          </div>
          <div className="text-center pt-4">
            <Link href="/verify?batch=SHZ-ASH-2026-001">
              <Button size="lg" className="rounded-full btn-glow gap-2 px-8">
                Launch Verification Portal <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
