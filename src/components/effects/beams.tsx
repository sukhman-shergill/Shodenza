"use client";

import { cn } from "@/lib/utils";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

// Aceternity — Tracing Beam for timelines
export function TracingBeam({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const height = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* Beam line */}
      <div className="absolute left-6 top-0 bottom-0 w-px bg-white/5">
        <motion.div
          className="w-full bg-linear-to-b from-emerald-500 via-emerald-400 to-transparent"
          style={{ height, opacity }}
        />
      </div>
      {/* Beam dot */}
      <motion.div
        className="absolute left-[19px] z-10 w-3 h-3 rounded-full border-2 border-emerald-500 bg-background shadow-lg shadow-emerald-500/30"
        style={{ top: height }}
      />
      <div className="relative pl-16">{children}</div>
    </div>
  );
}

// Aceternity — Background Beams
export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <svg
        className="absolute h-full w-full opacity-30 dark:opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="beam1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0)" />
            <stop offset="50%" stopColor="rgba(16, 185, 129, 0.15)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
          </linearGradient>
          <linearGradient id="beam2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(20, 184, 166, 0)" />
            <stop offset="50%" stopColor="rgba(20, 184, 166, 0.1)" />
            <stop offset="100%" stopColor="rgba(20, 184, 166, 0)" />
          </linearGradient>
        </defs>
        {/* Animated beams */}
        <motion.line
          x1="0%"
          y1="10%"
          x2="100%"
          y2="60%"
          stroke="url(#beam1)"
          strokeWidth="0.5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: [0, 1, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <motion.line
          x1="20%"
          y1="0%"
          x2="80%"
          y2="100%"
          stroke="url(#beam2)"
          strokeWidth="0.5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: [0, 0.8, 0] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "linear",
            delay: 1.5,
          }}
        />
        <motion.line
          x1="80%"
          y1="0%"
          x2="30%"
          y2="90%"
          stroke="url(#beam1)"
          strokeWidth="0.3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: [0, 0.6, 0] }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "linear",
            delay: 3,
          }}
        />
      </svg>
    </div>
  );
}
