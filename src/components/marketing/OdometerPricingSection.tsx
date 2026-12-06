"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

/**
 * Premotio-style rolling odometer digit column (0-9 vertical drum).
 */
function RollingDigit({ digit }: { digit: string }) {
  const num = Number(digit);
  if (Number.isNaN(num)) {
    return <span>{digit}</span>;
  }
  return (
    <span className="relative inline-block h-[1.05em] overflow-hidden align-bottom">
      <motion.span
        animate={{ y: `${-num * 10}%` }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="flex flex-col leading-[1.05em]"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.05em] select-none">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function OdometerPrice({ amount }: { amount: number }) {
  const chars = String(amount).split("");
  return (
    <span className="inline-flex items-baseline text-5xl font-bold tracking-[-0.05em] text-[#0D0D0F]">
      <span className="mr-0.5 text-3xl font-semibold">$</span>
      {chars.map((ch, idx) => (
        <RollingDigit key={idx} digit={ch} />
      ))}
    </span>
  );
}

export function OdometerPricingSection() {
  const router = useRouter();
  const { upgradePlan } = useStudioStore();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      id: "Guest" as const,
      badge: "Guest · Just try it",
      title: "Free Studio",
      credits: "Demo workspace",
      monthlyPrice: 0,
      yearlyPrice: 0,
      strikePrice: null,
      subtitle: "No signup required",
      cta: "Open heavenclip",
      recommended: false,
      features: [
        "No account required",
        "Upload your own raw video",
        "Live Chat-to-Edit & 90+ lang preview",
        "All 25 Launch Video presets",
        "Browser WebM & SRT exports",
      ],
    },
    {
      id: "Starter" as const,
      badge: "250 credits / month",
      title: "Starter",
      credits: "Up to 5 videos / mo",
      monthlyPrice: 3,
      yearlyPrice: 5,
      strikePrice: billing === "monthly" ? 6 : 10,
      subtitle: billing === "monthly" ? "Billed monthly · 50% OFF" : "Billed yearly · 50% OFF",
      cta: "Get Starter",
      recommended: false,
      features: [
        "250 credits every month",
        "Full One-Prompt Auto Editing",
        "AI captions & motion graphics",
        "AI B-roll visuals & auto zooms",
        "AI launch video included",
      ],
    },
    {
      id: "Creator" as const,
      badge: "1,250 credits / month",
      title: "Creator",
      credits: "Up to 25 videos / mo",
      monthlyPrice: 6,
      yearlyPrice: 8,
      strikePrice: billing === "monthly" ? 12 : 16,
      subtitle: billing === "monthly" ? "Billed monthly · 50% OFF" : "Billed yearly · 50% OFF",
      cta: "Go Creator",
      recommended: true,
      features: [
        "1,250 credits every month (5× Starter)",
        "Up to 4K 60 FPS watermark-free exports",
        "90+ auto-detected languages",
        "Chat-to-Edit + Claude/Cursor MCP",
        "AI Clipper + Launch Video included",
      ],
    },
    {
      id: "Studio" as const,
      badge: "3,000 credits / month",
      title: "Studio",
      credits: "Up to 60 videos / mo",
      monthlyPrice: 12,
      yearlyPrice: 18,
      strikePrice: billing === "monthly" ? 24 : 36,
      subtitle: billing === "monthly" ? "Billed monthly · 50% OFF" : "Billed yearly · 50% OFF",
      cta: "Go Studio",
      recommended: false,
      features: [
        "3,000 credits every month",
        "Highest 4K render priority queue",
        "Custom brand kits & team presets",
        "Unlimited scene & audio revisions",
        "Dedicated founder onboarding",
      ],
    },
  ];

  return (
    <section id="pricing" className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0D0D0F]">
          <Sparkles className="h-3 w-3 text-violet-600" />
          50% Launch Promo Active
        </span>
        <h2 className="mt-4 text-[clamp(2.1rem,4.8vw,4.1rem)] font-semibold leading-[1.0] tracking-[-0.048em] text-[#0D0D0F]">
          Try the whole editor before we ask for your email
        </h2>
        <p className="mt-3 text-sm font-medium text-[#52525B] sm:text-base">
          No card required. Make something first. Upgrade only when you need
          cloud credits & 4K batch exports.
        </p>

        {/* Monthly / Yearly Toggle */}
        <div className="mt-7 inline-flex items-center rounded-full border border-black/[0.08] bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm",
              billing === "monthly"
                ? "bg-[#0D0D0F] text-white"
                : "text-[#52525B] hover:text-[#0D0D0F]"
            )}
          >
            Monthly · Promo
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm",
              billing === "yearly"
                ? "bg-[#0D0D0F] text-white"
                : "text-[#52525B] hover:text-[#0D0D0F]"
            )}
          >
            Annual Lock −29%
          </button>
        </div>
      </div>

      {/* 4-Column Pricing Cards with Rolling Odometer Digits */}
      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const activePrice =
            billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-[28px] border p-7 transition-transform duration-300 hover:-translate-y-1",
                plan.recommended
                  ? "border-[#0D0D0F] bg-white shadow-[0_26px_70px_-20px_rgba(13,13,15,0.18)] ring-1 ring-[#0D0D0F]"
                  : "border-black/[0.07] bg-white shadow-sm"
              )}
            >
              {plan.recommended && (
                <span className="absolute -top-3 right-6 rounded-full bg-[#0D0D0F] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                  Recommended
                </span>
              )}

              <div>
                <p className="font-mono text-xs text-[#6E6E73]">{plan.badge}</p>
                <div className="mt-1 flex items-baseline justify-between">
                  <h3 className="text-xl font-semibold tracking-tight text-[#0D0D0F]">
                    {plan.title}
                  </h3>
                  <span className="text-xs font-medium text-violet-700">
                    {plan.credits}
                  </span>
                </div>

                <div className="mt-6 flex items-baseline gap-2">
                  {plan.strikePrice && (
                    <span className="text-lg font-medium text-[#86868B] line-through">
                      ${plan.strikePrice}
                    </span>
                  )}
                  <OdometerPrice amount={activePrice} />
                  {activePrice > 0 && (
                    <span className="text-xs font-medium text-[#6E6E73]">
                      / month
                    </span>
                  )}
                </div>

                <p className="mt-1 font-mono text-[11px] text-[#6E6E73]">
                  {plan.subtitle}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-black/[0.06] pt-5 text-sm text-[#27272A]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0D0D0F]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  upgradePlan(plan.id);
                  router.push(plan.id === "Guest" ? "/editor" : "/dashboard");
                }}
                className={cn(
                  "mt-8 w-full rounded-full py-3 text-sm font-semibold transition",
                  plan.recommended
                    ? "bg-[#0D0D0F] text-white hover:bg-black"
                    : "border border-black/15 bg-[#F5F5F7] text-[#0D0D0F] hover:bg-[#0D0D0F] hover:text-white"
                )}
              >
                {plan.cta}
              </button>
            </div>
          );
        })}
      </div>

      {/* Standalone $5 Launch Video Banner */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[24px] border border-black/[0.07] bg-white px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-violet-700">
            Pay-Once Option · No Subscription
          </span>
          <h4 className="text-lg font-semibold text-[#0D0D0F]">
            Need just one branded Website Launch Video?{" "}
            <span className="line-through text-[#86868B]">$10</span>{" "}
            <span className="text-[#0D0D0F]">$5 one-time</span>
          </h4>
          <p className="text-xs text-[#6E6E73]">
            Paste your URL, pick from 25 motion styles, edit every hex color & scene, and download in HD. Payments via Razorpay & global cards.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/launch-video")}
          className="shrink-0 rounded-full bg-[#0D0D0F] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
        >
          Build $5 Launch Video →
        </button>
      </div>
    </section>
  );
}
