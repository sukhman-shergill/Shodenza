"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import { BackgroundBeams } from "@/components/effects/beams";
import { NumberTicker } from "@/components/effects/magic-ui";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import {
    PremiumBotIcon,
    PremiumFlaskIcon,
    PremiumLeafIcon,
    PremiumLockIcon,
    PremiumQrCodeIcon,
    PremiumScanLineIcon,
    PremiumShieldIcon,
    PremiumSproutIcon,
} from "@/components/icons/PremiumIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown, Eye, Sparkles, Zap } from "lucide-react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/* ═══════════════════════════════════════════════
   CINEMATIC HERO — Firebase Studio level
   ═══════════════════════════════════════════════ */
function HeroSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.6], [1, 0.92]);

  return (
    <section
      ref={ref}
      className="relative min-h-dvh flex items-center justify-center overflow-hidden"
    >
      {/* 4-layer gradient orbs */}
      <div className="gradient-orbs" />
      <div className="gradient-orb-3" />
      <div className="gradient-orb-4" />

      {/* Aceternity — Background Beams */}
      <BackgroundBeams />

      {/* Floating decorative shapes */}
      <motion.div
        className="floating-shape floating-shape-1 hidden md:block"
        style={{ top: "12%", left: "6%" }}
        initial={{ opacity: 0, scale: 0, rotate: -45 }}
        animate={{ opacity: 1, scale: 1, rotate: -12 }}
        transition={{ delay: 1.4, duration: 1, type: "spring", stiffness: 100 }}
      />
      <motion.div
        className="floating-shape floating-shape-2 hidden md:block"
        style={{ top: "22%", right: "8%" }}
        initial={{ opacity: 0, scale: 0, rotate: 45 }}
        animate={{ opacity: 1, scale: 1, rotate: 15 }}
        transition={{ delay: 1.7, duration: 1, type: "spring", stiffness: 100 }}
      />
      <motion.div
        className="floating-shape floating-shape-3 hidden lg:block"
        style={{ bottom: "18%", left: "10%" }}
        initial={{ opacity: 0, scale: 0, rotate: 30 }}
        animate={{ opacity: 1, scale: 1, rotate: -8 }}
        transition={{ delay: 2, duration: 1, type: "spring", stiffness: 100 }}
      />

      <motion.div
        style={{ y, opacity, scale }}
        className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 sm:pt-40 md:pt-48"
      >
        {/* Pill badge */}
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(20px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <Badge
            variant="default"
            className="mb-10 px-5 py-2.5 text-sm gap-2 rounded-full backdrop-blur-sm"
          >
            <Sparkles size={14} className="text-amber-400" />
            6-Layer Patent Architecture · DNA · PUF-IoT · NIR · API Smart Contracts
          </Badge>
        </motion.div>

        {/* Massive hero heading with animated inline icon */}
        <motion.h1
          initial={{ opacity: 0, y: 60, filter: "blur(20px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.06] md:leading-[1.12] mb-8"
        >
          <span className="text-foreground">The </span>
          <span className="text-gradient-emerald inline-flex items-baseline gap-3">
            Digital
            {/* Animated inline icon — Firebase Studio style */}
            <motion.span
              className="inline-flex"
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <PremiumLeafIcon size={64} className="text-emerald-400" />
            </motion.span>
          </span>
          <br />
          <span className="gold-shimmer">Birth Certificate</span>
          <br />
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="text-foreground/40 text-3xl sm:text-4xl md:text-5xl font-medium block mt-4"
          >
            for Every Herb
          </motion.span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-14 leading-relaxed"
        >
          Multi-modal authentication uniting DNA metabarcoding, SRAM-PUF hardware
          attestation, portable NIR chemometrics, stable isotopes, and API-compliant
          smart contracts —{" "}
          <span className="text-foreground font-semibold">verifiable from farm to shelf</span>.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 1, duration: 0.7 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/verify?batch=SHZ-ASH-2026-001">
            <Button
              size="xl"
              variant="default"
              className="gap-2 group btn-glow px-8 py-4 text-base rounded-full"
            >
              Try Live Verify Demo
              <ArrowRight
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Button>
          </Link>
          <Link href="/technology">
            <Button
              size="xl"
              variant="outline"
              className="gap-2 px-8 py-4 text-base backdrop-blur-sm rounded-full"
            >
              <PremiumQrCodeIcon size={18} />
              Verify a Herb
            </Button>
          </Link>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-24"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2 text-muted-foreground/50"
          >
            <span className="text-[10px] uppercase tracking-[0.3em] font-medium">
              Explore
            </span>
            <ChevronDown size={16} />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   FEATURE BENTO GRID
   ═══════════════════════════════════════════════ */
const features = [
  {
    icon: <PremiumSproutIcon size={32} />,
    title: "Seed-to-Shelf Tracking",
    description:
      "Every herb's journey recorded from harvest to final product. Geo-tagged, timestamped, immutable.",
    color: "text-emerald-400",
    gradient: "from-emerald-500/20 to-emerald-600/5",
    span: "bento-span-3",
  },
  {
    icon: <PremiumShieldIcon size={32} />,
    title: "Blockchain Immutability",
    description:
      "Every event cryptographically sealed on-chain. Once written, it can never be altered.",
    color: "text-blue-400",
    gradient: "from-blue-500/20 to-blue-600/5",
    span: "bento-span-3",
  },
  {
    icon: <Eye size={28} />,
    title: "AI Vision Analysis",
    description:
      "Upload a photo — our AI identifies species, checks quality, and grades freshness in seconds.",
    color: "text-purple-400",
    gradient: "from-purple-500/20 to-purple-600/5",
    span: "bento-span-2",
  },
  {
    icon: <PremiumBotIcon size={32} />,
    title: "Smart Chatbot",
    description:
      "Ask about herbs, track batches, get insights — powered by our custom Shodenza AI engine.",
    color: "text-amber-400",
    gradient: "from-amber-500/20 to-amber-600/5",
    span: "bento-span-2",
  },
  {
    icon: <PremiumQrCodeIcon size={32} />,
    title: "QR Verification",
    description:
      "Scan any herb's QR code and see its complete journey — farmer, lab, logistics, quality data.",
    color: "text-emerald-400",
    gradient: "from-emerald-500/20 to-teal-600/5",
    span: "bento-span-2",
  },
];

function FeatureGrid() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-32 px-6" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-20"
        >
          <Badge variant="secondary" className="mb-5 gap-1.5 px-4 py-1.5">
            <Zap size={12} />
            Platform
          </Badge>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5">
            Everything You Need to{" "}
            <span className="text-gradient-emerald inline-flex items-baseline gap-2">
              Trace
              <motion.span
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="inline-flex"
              >
                <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-amber-400" />
              </motion.span>
            </span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            A complete ecosystem for Ayurvedic herb traceability, quality
            assurance, and AI-powered insights.
          </p>
        </motion.div>

        <div className="bento-grid">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              animate={
                isInView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}
              }
              transition={{
                delay: i * 0.1,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={feature.span}
            >
              <SpotlightCard className="p-8 h-full cursor-default">
                <div
                  className={`absolute inset-0 bg-linear-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-[inherit]`}
                />
                <div
                  className={`inline-flex p-3.5 rounded-2xl bg-white/5 dark:bg-white/3 border border-white/10 mb-6 ${feature.color} group-hover:scale-110 transition-transform duration-500`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   HOW IT WORKS — Premium Steps
   ═══════════════════════════════════════════════ */
const steps = [
  {
    icon: <PremiumSproutIcon size={28} />,
    title: "Genesis",
    role: "Farmer",
    description:
      "Geo-tagged harvest data, timestamped photos, soil conditions recorded at the source.",
    color: "from-emerald-500 to-emerald-600",
    glow: "shadow-emerald-500/25",
  },
  {
    icon: <PremiumLockIcon size={28} />,
    title: "Handover",
    role: "FPO / Logistics",
    description:
      "Every custody change cryptographically sealed on-chain. No gaps, no tampering.",
    color: "from-amber-500 to-amber-600",
    glow: "shadow-amber-500/25",
  },
  {
    icon: <PremiumFlaskIcon size={28} />,
    title: "Validation",
    role: "Lab",
    description:
      "Lab-certified quality scores, heavy metal tests, potency data appended to the block.",
    color: "from-blue-500 to-blue-600",
    glow: "shadow-blue-500/25",
  },
  {
    icon: <PremiumQrCodeIcon size={28} />,
    title: "Final Product",
    role: "Manufacturer",
    description:
      "Batch ID linked to a scannable QR code — the herb's complete life story in one scan.",
    color: "from-purple-500 to-purple-600",
    glow: "shadow-purple-500/25",
  },
];

function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <section className="py-32 px-6 relative" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <Badge variant="secondary" className="mb-5 gap-1.5 px-4 py-1.5">
            <PremiumLeafIcon size={12} />
            Seed to Shelf
          </Badge>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5">
            Every Herb Tells a <span className="gold-shimmer">Story</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            Four immutable chapters, written by the people who touch the herb.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connecting gradient line — desktop only */}
          <div className="hidden lg:block absolute top-17 left-[12%] right-[12%] h-px bg-linear-to-r from-emerald-500/30 via-blue-500/20 to-purple-500/30" />

          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 50, filter: "blur(10px)" }}
              animate={
                isInView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}
              }
              transition={{
                delay: i * 0.15,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="bento-card p-7 h-full relative group">
                {/* Large watermark step number */}
                <div className="absolute top-4 right-5 text-6xl font-black text-foreground/2.5 dark:text-white/3 select-none leading-none">
                  {i + 1}
                </div>

                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-linear-to-br ${step.color} text-white text-sm font-bold mb-6 shadow-lg ${step.glow} group-hover:scale-110 transition-transform duration-300`}
                >
                  {step.icon}
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-lg font-bold">{step.title}</h3>
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                    {step.role}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   STATS — Glass card with ambient glow
   ═══════════════════════════════════════════════ */
// Real, live counts pulled from the actual database/chain — not marketing
// placeholders. A fresh deployment honestly shows small numbers; that's the
// point.
function useLiveStats() {
  const [stats, setStats] = useState({
    batches: 0,
    users: 0,
    onChainBatches: 0,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/batches?limit=1").then((r) => r.json()).catch(() => null),
      fetch("/api/health").then((r) => r.json()).catch(() => null),
      fetch("/api/blockchain").then((r) => r.json()).catch(() => null),
    ]).then(([batchesRes, healthRes, chainRes]) => {
      if (cancelled) return;
      setStats({
        batches: batchesRes?.pagination?.total ?? 0,
        users: healthRes?.services?.database?.userCount ?? 0,
        onChainBatches: chainRes?.data?.onChainBatches ?? 0,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return stats;
}

function StatsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const live = useLiveStats();

  const stats = [
    {
      value: live.batches,
      label: "Batches Registered",
      icon: <PremiumLeafIcon size={28} />,
      suffix: "",
    },
    {
      value: live.users,
      label: "Registered Users",
      icon: <PremiumSproutIcon size={28} />,
      suffix: "",
    },
    {
      value: live.onChainBatches,
      label: "On-Chain Batches",
      icon: <PremiumShieldIcon size={28} />,
      suffix: "",
    },
    {
      value: 6,
      label: "API Compliance Parameters Enforced",
      icon: <PremiumScanLineIcon size={28} />,
      suffix: "",
    },
  ];

  return (
    <section className="py-20 px-6" ref={ref}>
      <div className="max-w-5xl mx-auto">
        <div className="glass-card rounded-3xl p-12 md:p-16 relative overflow-hidden">
          {/* Ambient gradient — smoother, layered radials */}
          <div className="absolute inset-0 ambient-overlay pointer-events-none" />

          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-10">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{
                  delay: i * 0.1,
                  duration: 0.5,
                  type: "spring",
                  stiffness: 180,
                }}
                className="text-center"
              >
                <div className="flex justify-center mb-4 text-primary">
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                    {stat.icon}
                  </div>
                </div>
                <NumberTicker
                  value={stat.value}
                  suffix={stat.suffix}
                  className="text-4xl md:text-5xl block"
                />
                <div className="text-sm text-muted-foreground mt-2 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   AI SHOWCASE
   ═══════════════════════════════════════════════ */
function AIShowcase() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const items = [
    {
      icon: <Eye size={32} />,
      title: "Vision Analysis",
      desc: "Upload a photo — pixel-level analysis identifies the herb species, checks color, texture, and freshness in real-time.",
      color: "text-purple-400",
      gradient: "from-purple-500/20 to-purple-600/5",
      href: "/ai-quality",
    },
    {
      icon: <PremiumBotIcon size={32} />,
      title: "Smart Chatbot",
      desc: "Ask anything about Ayurvedic herbs, track batches, get quality insights with Trefle-enriched botanical intelligence.",
      color: "text-emerald-400",
      gradient: "from-emerald-500/20 to-emerald-600/5",
      href: "/chat",
    },
    {
      icon: <PremiumScanLineIcon size={32} />,
      title: "Quality Grading",
      desc: "AI-powered scores based on color analysis, texture uniformity, freshness index, and contamination detection.",
      color: "text-amber-400",
      gradient: "from-amber-500/20 to-amber-600/5",
      href: "/ai-quality",
    },
  ];

  return (
    <section className="py-32 px-6" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <Badge variant="secondary" className="mb-5 gap-1.5 px-4 py-1.5">
            <Sparkles size={12} />
            Shodenza AI
          </Badge>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5">
            Powered by Our{" "}
            <span className="text-gradient-emerald inline-flex items-baseline gap-2">
              Own AI
              <motion.span
                animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="inline-flex"
              >
                <PremiumBotIcon size={40} />
              </motion.span>
            </span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            No external APIs. Our custom engine identifies herbs, assesses
            quality, and answers questions.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              animate={
                isInView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}
              }
              transition={{ delay: i * 0.15, duration: 0.6 }}
            >
              <Link href={item.href}>
                <div className="bento-card p-8 h-full group cursor-pointer">
                  <div
                    className={`absolute inset-0 bg-linear-to-br ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-700`}
                  />
                  <div className="relative z-10">
                    <div
                      className={`inline-flex p-3.5 rounded-2xl bg-white/5 dark:bg-white/3 border border-white/10 mb-6 ${item.color} group-hover:scale-110 transition-transform duration-300`}
                    >
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                      {item.desc}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-3 transition-all duration-300">
                      Try it <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   PREMIUM CTA
   ═══════════════════════════════════════════════ */
function CTASection() {
  return (
    <section className="py-32 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-4xl bg-linear-to-br from-emerald-800 via-emerald-900 to-emerald-950 p-14 md:p-24 text-center"
        >
          {/* Background orbs */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-amber-500/15 blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-emerald-400/20 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 rounded-full bg-emerald-300/5 blur-[150px]" />

          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 150, delay: 0.2 }}
            >
              <ShodenzaLogo
                size={56}
                showText={false}
                className="mx-auto mb-10 justify-center"
              />
            </motion.div>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
              Ready to Trace?
            </h2>
            <p className="text-emerald-200/60 text-lg max-w-lg mx-auto mb-12 leading-relaxed">
              Join thousands of stakeholders building trust in Ayurvedic supply
              chains.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login">
                <Button
                  size="xl"
                  variant="gold"
                  className="gap-2 btn-glow px-8 rounded-full"
                >
                  Get Started Free
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="/technology">
                <Button
                  size="xl"
                  variant="glass"
                  className="text-white border-white/20 backdrop-blur-sm px-8 rounded-full"
                >
                  Learn More About Technology
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   HOME PAGE
   ═══════════════════════════════════════════════ */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <div className="section-divider" />
      <FeatureGrid />
      <StatsSection />
      <div className="section-divider" />
      <HowItWorks />
      <div className="section-divider" />
      <AIShowcase />
      <CTASection />
    </>
  );
}
