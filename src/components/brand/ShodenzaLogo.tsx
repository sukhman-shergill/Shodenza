"use client";

import { motion } from "motion/react";
import { useId } from "react";

export function ShodenzaLogo({
  size = 40,
  showText = true,
  className = "",
  animated = true,
}: {
  size?: number;
  showText?: boolean;
  className?: string;
  animated?: boolean;
}) {
  const id = `ta-${useId().replace(/:/g, "")}`;

  return (
    <motion.div
      className={`flex items-center gap-3 ${className}`}
      whileHover={animated ? { scale: 1.03 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          {/* Primary emerald gradient — smooth and rich */}
          <linearGradient id={`${id}-em`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="40%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>

          {/* Gold accent gradient */}
          <linearGradient id={`${id}-au`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>

          {/* Ambient glow */}
          <radialGradient id={`${id}-gl`} cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#047857" stopOpacity="0" />
          </radialGradient>

          {/* Glass specular highlight */}
          <linearGradient id={`${id}-sp`} x1="50%" y1="0%" x2="50%" y2="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Drop shadow */}
          <filter id={`${id}-ds`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="4"
              floodColor="#10b981"
              floodOpacity="0.5"
            />
          </filter>

          {/* Leaf fill gradient */}
          <linearGradient id={`${id}-lf`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#a7f3d0" />
            <stop offset="50%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>

          {/* Prismatic edge gradient */}
          <linearGradient
            id={`${id}-prism`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#ff8a00" />
            <stop offset="33%" stopColor="#e52e71" />
            <stop offset="66%" stopColor="#9c27b0" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>

        {/* Background circle — soft dark with glow */}
        <circle cx="32" cy="32" r="30" fill="#0a0a0a" />
        <circle cx="32" cy="32" r="30" fill={`url(#${id}-gl)`} />

        {/* Outer ring — emerald with gold accent */}
        <circle
          cx="32"
          cy="32"
          r="28.5"
          stroke={`url(#${id}-em)`}
          strokeWidth="1"
          fill="none"
          opacity="0.5"
        />

        {/* Inner Prismatic Ring */}
        <circle
          cx="32"
          cy="32"
          r="24"
          stroke={`url(#${id}-prism)`}
          strokeWidth="0.5"
          fill="none"
          opacity="0.3"
          strokeDasharray="4 4"
        />

        {/* Main leaf shape — bold, geometric, modern */}
        <g filter={`url(#${id}-ds)`}>
          {/* Primary leaf — large, sweeping curve */}
          <path
            d="M32 12C22 12 14 20 14 32C14 44 22 52 32 52C32 52 32 40 38 32C44 24 50 22 50 22C50 22 44 12 32 12Z"
            fill={`url(#${id}-lf)`}
          />

          {/* Secondary leaf — overlapping, gold accent */}
          <path
            d="M32 52C42 52 50 44 50 32C50 20 42 12 32 12C32 12 32 24 26 32C20 40 14 42 14 42C14 42 20 52 32 52Z"
            fill={`url(#${id}-au)`}
            opacity="0.85"
            style={{ mixBlendMode: "overlay" }}
          />

          {/* Central stem / blockchain node line */}
          <path
            d="M32 16V48"
            stroke={`url(#${id}-sp)`}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* Blockchain Nodes */}
          <circle cx="32" cy="22" r="2.5" fill="#ffffff" opacity="0.9" />
          <circle cx="32" cy="32" r="3.5" fill="#ffffff" opacity="0.9" />
          <circle cx="32" cy="42" r="2.5" fill="#ffffff" opacity="0.9" />

          {/* Specular highlight for 3D glass effect */}
          <path
            d="M32 12C22 12 14 20 14 32C14 34 15 36 16 38C18 28 24 20 32 16C40 12 48 14 50 16C48 14 44 12 32 12Z"
            fill={`url(#${id}-sp)`}
          />
        </g>
      </svg>

      {showText && (
        <div className="flex flex-col leading-none select-none">
          <span className="text-xl font-bold tracking-tight text-foreground">
            <span className="gold-shimmer font-extrabold">Shodenza</span>
          </span>
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-foreground/80 mt-0.5">
            Seed to Shelf
          </span>
        </div>
      )}
    </motion.div>
  );
}
