"use client";

import { cn } from "@/lib/utils";
import { motion, useInView, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";

// Magic UI — Number Ticker (animated counter)
export function NumberTicker({
  value,
  direction = "up",
  delay = 0.2,
  className,
  suffix = "",
  prefix = "",
}: {
  value: number;
  direction?: "up" | "down";
  delay?: number;
  className?: string;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(direction === "down" ? value : 0);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      setTimeout(() => {
        motionValue.set(direction === "down" ? 0 : value);
      }, delay * 1000);
    }
  }, [motionValue, isInView, delay, value, direction]);

  useEffect(
    () =>
      springValue.on("change", (latest) => {
        if (ref.current) {
          ref.current.textContent =
            prefix +
            Intl.NumberFormat("en-US").format(Math.round(latest)) +
            suffix;
        }
      }),
    [springValue, suffix, prefix],
  );

  return (
    <span
      className={cn(
        "inline-block tabular-nums tracking-tight font-extrabold",
        className,
      )}
      ref={ref}
    />
  );
}

// Magic UI — Blur In text animation
export function BlurIn({
  children,
  className,
  duration = 0.8,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ filter: "blur(20px)", opacity: 0, y: 20 }}
      whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Magic UI — Animated Gradient Text
export function AnimatedGradientText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block bg-[length:300%_100%] bg-clip-text text-transparent",
        "bg-linear-to-r from-emerald-400 via-teal-300 to-emerald-500",
        "animate-gradient-text",
        className,
      )}
    >
      {children}
    </span>
  );
}

// Magic UI — Meteors background
export function Meteors({
  number = 10,
  className,
}: {
  number?: number;
  className?: string;
}) {
  const meteors = new Array(number).fill(true);

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      {meteors.map((_, idx) => (
        <span
          key={idx}
          className="absolute h-0.5 w-0.5 rotate-[215deg] animate-meteor rounded-full bg-emerald-500/80 shadow-[0_0_0_1px_rgba(16,185,129,0.1)]"
          style={{
            top: 0,
            left: `${(idx * 37) % 100}%`,
            animationDelay: `${((idx * 17) % 20) / 10}s`,
            animationDuration: `${4 + ((idx * 13) % 4)}s`,
          }}
        >
          {/* Trail */}
          <span className="absolute top-1/2 -z-10 h-px w-12 -translate-y-1/2 bg-linear-to-r from-emerald-500/80 to-transparent" />
        </span>
      ))}
    </div>
  );
}
