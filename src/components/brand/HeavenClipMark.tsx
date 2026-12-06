"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface HeavenClipMarkProps {
  size?: number;
  className?: string;
}

/**
 * HeavenClip Brand Emblem: Violet-gradient squircle with clean play + motion spark geometry.
 */
export function HeavenClipMark({ size = 28, className }: HeavenClipMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 select-none", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hcGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#hcGrad)" />
      {/* Play frame */}
      <path
        d="M15.5 12.8C15.5 11.75 16.65 11.1 17.55 11.65L28.2 18.2C29.05 18.72 29.05 19.98 28.2 20.5L17.55 27.05C16.65 27.6 15.5 26.95 15.5 25.9V12.8Z"
        fill="#FFFFFF"
      />
      {/* Motion spark accent */}
      <circle cx="11.8" cy="27.8" r="2.2" fill="#E9D5FF" />
    </svg>
  );
}

export function HeavenClipLogo({
  size = 28,
  textClassName,
}: {
  size?: number;
  textClassName?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <HeavenClipMark size={size} />
      <span
        className={cn(
          "text-[18px] font-bold tracking-[-0.03em] text-[#FAFAFA]",
          textClassName
        )}
      >
        Heaven<span className="text-[#A855F7]">clip</span>
      </span>
    </span>
  );
}
