"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface KineticScrollHeadingProps {
  eyebrow?: string;
  beforeText: string;
  accentParenthetical?: string;
  afterText?: string;
  showArrow?: boolean;
  align?: "left" | "center";
  className?: string;
}

/**
 * Premotio-inspired kinetic heading that smoothly tightens letter-spacing and
 * lifts into crisp Swiss alignment as it scrolls into view.
 */
export function KineticScrollHeading({
  eyebrow,
  beforeText,
  accentParenthetical,
  afterText,
  showArrow = false,
  align = "center",
  className,
}: KineticScrollHeadingProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 45%"],
  });

  const letterSpacing = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ["-0.045em", "-0.045em"] : ["0.08em", "-0.048em"]
  );
  const opacity = useTransform(scrollYProgress, [0, 0.55, 1], [0.35, 0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [22, 0]);

  return (
    <div
      ref={ref}
      className={cn(
        "w-full",
        align === "center" ? "text-center mx-auto max-w-4xl" : "text-left max-w-4xl",
        className
      )}
    >
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
          {eyebrow}
        </span>
      )}

      <motion.h2
        style={{ letterSpacing, opacity, y }}
        className="text-[clamp(2.1rem,5.2vw,4.6rem)] font-semibold leading-[0.98] text-[#0D0D0F] will-change-transform"
      >
        {showArrow && (
          <span className="mr-3 inline-block font-normal text-[#6E6E73]">→</span>
        )}
        <span>{beforeText}</span>
        {accentParenthetical && (
          <span className="mx-2 inline-block font-normal text-[#0D0D0F]">
            ({accentParenthetical})
          </span>
        )}
        {afterText && <span> {afterText}</span>}
      </motion.h2>
    </div>
  );
}
