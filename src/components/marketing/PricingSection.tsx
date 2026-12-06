"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock } from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

interface PlanItem {
  id: "Starter" | "Creator" | "Studio";
  name: string;
  credits: string;
  tagline: string;
  allowance: string;
  extraNote?: string;
  monthlyOld: number;
  monthlyNow: number;
  yearlyOld: number;
  yearlyNow: number;
  recommended?: boolean;
}

const PLANS: PlanItem[] = [
  {
    id: "Starter",
    name: "Starter",
    credits: "250 credits / month",
    tagline: "For creators getting started",
    allowance: "Edit up to 5 videos per month with AI-powered editing.",
    monthlyOld: 6,
    monthlyNow: 3,
    yearlyOld: 5,
    yearlyNow: 2.5,
  },
  {
    id: "Creator",
    name: "Creator",
    credits: "1,250 credits / month",
    tagline: "For creators who post consistently",
    allowance: "Edit up to 25 videos per month.",
    extraNote: "Everything in Starter, with 5× the video allowance.",
    monthlyOld: 12,
    monthlyNow: 6,
    yearlyOld: 9,
    yearlyNow: 4.5,
    recommended: true,
  },
  {
    id: "Studio",
    name: "Studio",
    credits: "3,000 credits / month",
    tagline: "For high-volume creators and professionals",
    allowance: "Edit up to 60 videos per month.",
    extraNote: "Everything in Creator, with the highest video allowance.",
    monthlyOld: 24,
    monthlyNow: 12,
    yearlyOld: 18,
    yearlyNow: 8.5,
  },
];

const SHARED_FEATURES = [
  "Full Auto Editing",
  "AI captions and motion graphics",
  "AI visuals and editing tools",
  "Customizable video edits",
  "AI launch video included",
];

export function PricingSection() {
  const router = useRouter();
  const { upgradePlan } = useStudioStore();
  const [yearly, setYearly] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(7200);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 7200));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-300">
          <Clock className="h-3.5 w-3.5" />
          50% OFF · {hh}:{mm}:{ss}
        </span>

        <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Simple, transparent pricing
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-400 sm:text-base">
          Every plan includes Full Auto Editing, 90+ language captions, motion
          graphics, AI visuals, and AI launch videos.
        </p>

        {/* Billing Cycle Toggle */}
        <div className="mt-7 inline-flex items-center rounded-full border border-white/10 bg-[#121216] p-1">
          <button
            type="button"
            onClick={() => setYearly(false)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition",
              !yearly ? "bg-white text-[#09090B]" : "text-zinc-400 hover:text-white"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition",
              yearly ? "bg-white text-[#09090B]" : "text-zinc-400 hover:text-white"
            )}
          >
            <span>Yearly</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                yearly
                  ? "bg-violet-600 text-white"
                  : "bg-violet-500/20 text-violet-300"
              )}
            >
              Save up to 29%
            </span>
          </button>
        </div>
      </div>

      {/* 3 HeavenClip Tiers */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const oldPrice = yearly ? plan.yearlyOld : plan.monthlyOld;
          const nowPrice = yearly ? plan.yearlyNow : plan.monthlyNow;

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-3xl border p-7 transition",
                plan.recommended
                  ? "border-violet-500/60 bg-gradient-to-b from-[#1A162B] to-[#121216] shadow-[0_0_50px_-15px_rgba(139,92,246,0.35)]"
                  : "border-white/10 bg-[#121216]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-400">
                    {plan.credits}
                  </span>
                  {plan.recommended && (
                    <span className="rounded-full bg-violet-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Recommended
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-2xl font-bold text-white">
                  {plan.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">{plan.tagline}</p>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-lg text-zinc-500 line-through">
                    ${oldPrice}
                  </span>
                  <span className="text-4xl font-extrabold tracking-tight text-white">
                    ${nowPrice}
                  </span>
                  <span className="text-sm text-zinc-400">/month</span>
                </div>

                <p className="mt-1 text-xs text-zinc-500">
                  {yearly ? "Billed annually" : "Billed monthly"} · 50% OFF
                </p>

                <p className="mt-5 text-sm font-medium text-zinc-200">
                  {plan.allowance}
                </p>
                {plan.extraNote && (
                  <p className="mt-1 text-xs text-zinc-400">{plan.extraNote}</p>
                )}

                <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm text-zinc-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-violet-400" />
                    <span>{plan.credits.replace("/ month", "every month")}</span>
                  </li>
                  {SHARED_FEATURES.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-violet-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  upgradePlan(plan.id);
                  router.push("/editor");
                }}
                className={cn(
                  "mt-8 w-full rounded-full py-3 text-sm font-semibold transition",
                  plan.recommended
                    ? "bg-violet-600 text-white hover:bg-violet-500"
                    : "bg-white text-[#09090B] hover:bg-zinc-200"
                )}
              >
                Get Started
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
