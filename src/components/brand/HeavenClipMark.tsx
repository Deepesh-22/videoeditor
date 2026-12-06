"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface HeavenClipMarkProps {
  size?: number;
  inverted?: boolean;
  monochrome?: boolean;
  className?: string;
}

/**
 * Symmetrical fanned motion-frames squircle mark.
 * - `inverted=true`: Pure white squircle with carbon black fanned cinema blades (Monumental Footer / Dark Nav).
 * - `inverted=false` (or `monochrome=true`): Carbon black squircle with crisp white fanned cinema blades (Light Pill Nav / Loader).
 */
export function HeavenClipMark({
  size = 28,
  inverted = false,
  className,
}: HeavenClipMarkProps) {
  const bg = inverted ? "#FFFFFF" : "#0D0D0F";
  const fgPrimary = inverted ? "#0D0D0F" : "#FFFFFF";
  const fgSecondary = inverted ? "#52525B" : "#A1A1AA";
  const fgTertiary = inverted ? "#A1A1AA" : "#52525B";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 select-none", className)}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill={bg} />
      {/* Back fan blades */}
      <path d="M15 21L26 18V41L17 44L15 21Z" fill={fgTertiary} />
      <path d="M49 21L38 18V41L47 44L49 21Z" fill={fgTertiary} />
      {/* Mid fan blades */}
      <path d="M12 24L24 21.5V44.5L14 47L12 24Z" fill={fgSecondary} />
      <path d="M52 24L40 21.5V44.5L50 47L52 24Z" fill={fgSecondary} />
      {/* Front hero motion cards */}
      <path d="M10 27.5L22.5 24.5V47.5L12 50L10 27.5Z" fill={fgPrimary} />
      <path d="M54 27.5L41.5 24.5V47.5L52 50L54 27.5Z" fill={fgPrimary} />
      {/* Inner perspective portal blades */}
      <path d="M25.5 25L30.2 28.5V45L25.5 49V25Z" fill={fgPrimary} />
      <path d="M38.5 25L33.8 28.5V45L38.5 49V25Z" fill={fgPrimary} />
    </svg>
  );
}

export function HeavenClipLogo({
  size = 28,
  variant = "dark",
  textClassName,
}: {
  size?: number;
  variant?: "dark" | "light";
  textClassName?: string;
}) {
  const isLight = variant === "light";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <HeavenClipMark size={size} inverted={!isLight} />
      <span
        className={cn(
          "text-[18px] font-bold tracking-[-0.04em]",
          isLight ? "text-[#111111]" : "text-[#FAFAFA]",
          textClassName
        )}
      >
        heavenclip
      </span>
    </span>
  );
}
