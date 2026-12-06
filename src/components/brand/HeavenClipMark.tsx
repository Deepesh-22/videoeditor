"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface HeavenClipMarkProps {
  size?: number;
  monochrome?: boolean;
  className?: string;
}

/**
 * HeavenClip Brand Emblem:
 * - Default: Violet-gradient squircle with clean play + motion spark geometry.
 * - Monochrome (Premotio Hero / Light Pill Nav): Sleek #111111 squircle with fanned motion cards & play cut.
 */
export function HeavenClipMark({
  size = 28,
  monochrome = false,
  className,
}: HeavenClipMarkProps) {
  if (monochrome) {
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
        <rect width="40" height="40" rx="10" fill="#111111" />
        {/* Fanned motion frames inspired by Premotio's kinetic deck emblem + play core */}
        <rect
          x="8.5"
          y="13"
          width="8.5"
          height="14"
          rx="1.8"
          transform="rotate(-12 8.5 13)"
          fill="#FFFFFF"
          fillOpacity="0.62"
        />
        <rect
          x="23"
          y="11.2"
          width="8.5"
          height="14"
          rx="1.8"
          transform="rotate(12 23 11.2)"
          fill="#FFFFFF"
          fillOpacity="0.62"
        />
        <rect x="14.5" y="11.5" width="11" height="17" rx="2.2" fill="#FFFFFF" />
        <path d="M18.4 16.8L23.2 20L18.4 23.2V16.8Z" fill="#111111" />
      </svg>
    );
  }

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
        <linearGradient
          id="hcGrad"
          x1="0"
          y1="0"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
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
      <HeavenClipMark size={size} monochrome={isLight} />
      <span
        className={cn(
          "text-[18px] font-semibold tracking-[-0.035em]",
          isLight ? "text-[#111111]" : "text-[#FAFAFA]",
          textClassName
        )}
      >
        Heaven
        <span className={isLight ? "text-[#111111]" : "text-[#A855F7]"}>
          clip
        </span>
      </span>
    </span>
  );
}
