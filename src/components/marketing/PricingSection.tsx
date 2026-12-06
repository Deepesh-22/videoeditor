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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1 text-xs font-medium text-[#111111] shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
          <Clock className="h-3.5 w-3.5 text-[#D9232E]" />
          <span>
            50% OFF · <span className="font-mono">{hh}:{mm}:{ss}</span>
          </span>
        </span>

        <h2 className="mt-4 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[54px]">
          Simple, transparent <span className="font-normal">(pricing)</span>
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-[#111111]/60 sm:text-[15.5px]">
          Every plan includes Full Auto Editing, 90+ language captions, motion
          graphics, AI visuals, and AI launch videos.
        </p>

        {/* Billing Cycle Toggle */}
        <div className="mt-7 inline-flex items-center rounded-full border border-black/[0.08] bg-white p-1 shadow-[0_6px_20px_rgba(0,0,0,0.04)]">
          <button
            type="button"
            onClick={() => setYearly(false)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-medium transition",
              !yearly
                ? "bg-[#111111] text-white"
                : "text-[#111111]/60 hover:text-[#111111]"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition",
              yearly
                ? "bg-[#111111] text-white"
                : "text-[#111111]/60 hover:text-[#111111]"
            )}
          >
            <span>Yearly</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                yearly
                  ? "bg-white text-[#111111]"
                  : "bg-[#F7F7F5] text-[#111111]"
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
          const isFeatured = Boolean(plan.recommended);

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-[28px] border p-7 transition",
                isFeatured
                  ? "border-black bg-[#050506] text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.38)]"
                  : "border-black/[0.08] bg-white text-[#111111] shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-mono text-xs",
                      isFeatured ? "text-white/55" : "text-[#111111]/50"
                    )}
                  >
                    {plan.credits}
                  </span>
                  {isFeatured && (
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
                      Recommended
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em]">
                  {plan.name}
                </h3>
                <p
                  className={cn(
                    "mt-1 text-xs",
                    isFeatured ? "text-white/60" : "text-[#111111]/55"
                  )}
                >
                  {plan.tagline}
                </p>

                <div className="mt-5 flex items-baseline gap-2">
                  <span
                    className={cn(
                      "text-lg line-through",
                      isFeatured ? "text-white/35" : "text-[#111111]/35"
                    )}
                  >
                    ${oldPrice}
                  </span>
                  <span className="text-4xl font-semibold tracking-[-0.04em]">
                    ${nowPrice}
                  </span>
                  <span
                    className={cn(
                      "text-sm",
                      isFeatured ? "text-white/55" : "text-[#111111]/55"
                    )}
                  >
                    /month
                  </span>
                </div>

                <p
                  className={cn(
                    "mt-1 text-xs",
                    isFeatured ? "text-white/45" : "text-[#111111]/45"
                  )}
                >
                  {yearly ? "Billed annually" : "Billed monthly"} · 50% OFF
                </p>

                <p className="mt-5 text-sm font-medium">{plan.allowance}</p>
                {plan.extraNote && (
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      isFeatured ? "text-white/60" : "text-[#111111]/55"
                    )}
                  >
                    {plan.extraNote}
                  </p>
                )}

                <ul
                  className={cn(
                    "mt-6 space-y-2.5 border-t pt-5 text-sm",
                    isFeatured
                      ? "border-white/12 text-white/85"
                      : "border-black/[0.08] text-[#111111]/80"
                  )}
                >
                  <li className="flex items-center gap-2.5">
                    <Check
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isFeatured ? "text-white" : "text-[#111111]"
                      )}
                    />
                    <span>{plan.credits.replace("/ month", "every month")}</span>
                  </li>
                  {SHARED_FEATURES.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5">
                      <Check
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isFeatured ? "text-white" : "text-[#111111]"
                        )}
                      />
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
                  "mt-8 w-full rounded-full py-3 text-sm font-medium transition",
                  isFeatured
                    ? "bg-white text-[#111111] hover:bg-zinc-200"
                    : "bg-[#111111] text-white hover:bg-[#27272A]"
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
