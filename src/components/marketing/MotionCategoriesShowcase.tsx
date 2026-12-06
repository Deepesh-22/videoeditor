"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { KineticScrollHeading } from "./KineticScrollHeading";
import { cn } from "@/lib/utils";

interface MotionCategory {
  id: string;
  name: string;
  countLabel: string;
  headline: string;
  description: string;
  accent: string;
  demoType: "captions" | "rings" | "hooks" | "broll" | "split" | "zooms" | "launch";
}

const CATEGORIES: MotionCategory[] = [
  {
    id: "captions",
    name: "Captions",
    countLabel: "90+ languages",
    headline: "Word-by-word kinetic subtitles that never drift",
    description:
      "Auto-detects English, Hinglish, Hindi, Urdu, Arabic, Spanish & 85+ more with 200ms perceptual sync.",
    accent: "#8B5CF6",
    demoType: "captions",
  },
  {
    id: "hooks",
    name: "Hooks",
    countLabel: "0:00 scroll-stoppers",
    headline: "Finds your sharpest line and builds a title opener",
    description:
      "Scores speech energy and curiosity peaks to place animated Hook Headlines in the first 3 seconds.",
    accent: "#F43F5E",
    demoType: "hooks",
  },
  {
    id: "rings",
    name: "Rings & Stats",
    countLabel: "Motion callouts",
    headline: "Numbers, metrics & steps animated directly over footage",
    description:
      "Say 'ten times faster' or 'three steps' and HeavenClip builds crisp spring-driven graphic cards automatically.",
    accent: "#0EA5E9",
    demoType: "rings",
  },
  {
    id: "broll",
    name: "Carousels & B-Roll",
    countLabel: "AI Visuals",
    headline: "Contextual AI visuals & floating card carousels",
    description:
      "Generates custom 9:16 visuals from your spoken words so talking-head videos never feel static.",
    accent: "#10B981",
    demoType: "broll",
  },
  {
    id: "split",
    name: "Grids & Split",
    countLabel: "Speaker reframe",
    headline: "Active-speaker face tracking & podcast two-up grids",
    description:
      "Converts wide 16:9 interviews into smooth 9:16 vertical cuts with dead-zone camera stabilization.",
    accent: "#F59E0B",
    demoType: "split",
  },
  {
    id: "zooms",
    name: "Reveals & Zooms",
    countLabel: "Beat-synced",
    headline: "Punch-ins, whip joins & silence removal with phoneme buffers",
    description:
      "Cuts dead air without clipping word tails and lands 1.18× emphasis zooms right on the beat.",
    accent: "#EC4899",
    demoType: "zooms",
  },
  {
    id: "launch",
    name: "Launch Trails",
    countLabel: "25 URL styles",
    headline: "Paste your product link — get a branded launch film",
    description:
      "Reads your real hex colors, typefaces, and screenshots to build a 60fps launch video in minutes.",
    accent: "#6366F1",
    demoType: "launch",
  },
];

export function MotionCategoriesShowcase() {
  const [activeId, setActiveId] = useState<string>("captions");
  const active = CATEGORIES.find((c) => c.id === activeId) || CATEGORIES[0];

  return (
    <section id="presets" className="mx-auto mt-28 max-w-[1400px] px-4 sm:px-6">
      <KineticScrollHeading
        eyebrow="Handcrafted AI Motion Library"
        beforeText="Start with the good"
        accentParenthetical="part"
      />

      <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-4 text-center sm:grid-cols-2 sm:text-left">
        <p className="text-sm font-medium leading-relaxed text-[#3F3F46]">
          Hundreds of handcrafted motion presets, caption styles, and AI visual
          layouts built for modern creators.
        </p>
        <p className="text-sm font-medium leading-relaxed text-[#3F3F46]">
          Pick the movement or type one prompt. Drop in your raw clip. Skip the
          blank timeline.
        </p>
      </div>

      <div className="mt-6 flex justify-center">
        <Link
          href="/editor"
          className="group inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-medium text-[#0D0D0F] shadow-sm transition hover:bg-[#0D0D0F] hover:text-white"
        >
          <span>Explore presets in studio</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Interactive Split Category List + Live Motion Stage */}
      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Premotio-Style Numbered Interactive Category List */}
        <div className="flex flex-col justify-between rounded-[28px] border border-black/[0.06] bg-white p-4 sm:p-6 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between px-2 text-xs font-mono uppercase tracking-wider text-[#6E6E73]">
            <span>Preset categories</span>
            <span>→</span>
          </div>

          <ul className="divide-y divide-black/[0.06]">
            {CATEGORIES.map((cat, idx) => {
              const isSelected = cat.id === activeId;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveId(cat.id)}
                    onClick={() => setActiveId(cat.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-2xl px-3 py-3.5 text-left transition-all duration-200",
                      isSelected
                        ? "bg-[#0D0D0F] text-white px-4"
                        : "text-[#1D1D1F] hover:bg-black/[0.035]"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "font-mono text-xs",
                          isSelected ? "text-white/60" : "text-[#86868B]"
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-base font-semibold tracking-tight sm:text-lg">
                        {cat.name}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono text-[11px]",
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-[#F5F5F7] text-[#6E6E73]"
                      )}
                    >
                      {cat.countLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: Live Animated Motion Preview Canvas */}
        <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] border border-black/[0.06] bg-[#0D0D0F] p-6 text-white sm:p-10 lg:col-span-7">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full opacity-35 blur-3xl transition-colors duration-500"
            style={{ backgroundColor: active.accent }}
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] text-white/90">
              <Sparkles className="h-3 w-3" style={{ color: active.accent }} />
              {active.name} · 60 FPS Preview
            </span>
            <span className="font-mono text-xs text-white/45">No plugins needed</span>
          </div>

          {/* Animated Motion Specimen Stage */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 my-8 flex min-h-[210px] items-center justify-center"
            >
              {active.demoType === "captions" && (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="flex flex-wrap justify-center gap-2">
                    {["MAKE", "EVERY", "WORD", "STAND", "OUT"].map((w, i) => (
                      <motion.span
                        key={w}
                        animate={{
                          scale: [1, 1.14, 1],
                          color: ["#FFFFFF", "#C084FC", "#FFFFFF"],
                        }}
                        transition={{
                          duration: 2.2,
                          delay: i * 0.38,
                          repeat: Infinity,
                        }}
                        className="rounded-xl bg-white/10 px-3 py-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl"
                      >
                        {w}
                      </motion.span>
                    ))}
                  </div>
                  <p className="font-mono text-xs text-white/55">
                    English · Hinglish · हिन्दी · العربية · Español · Français
                  </p>
                </div>
              )}

              {active.demoType === "hooks" && (
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full max-w-sm rounded-3xl border border-rose-400/35 bg-gradient-to-br from-rose-500/25 to-black/80 p-6 text-center backdrop-blur-xl"
                >
                  <span className="rounded-full bg-rose-500 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    HOOK SCORE · 98 / 100
                  </span>
                  <p className="mt-3 text-2xl font-bold tracking-tight">
                    “Why 99% of Reels lose viewers at 0:02”
                  </p>
                  <p className="mt-1 text-xs text-white/60">
                    Auto-extracted & promoted to frame 0
                  </p>
                </motion.div>
              )}

              {active.demoType === "rings" && (
                <div className="relative flex items-center justify-center gap-4">
                  {[
                    { label: "Retention", val: "+184%" },
                    { label: "Edit Time", val: "48 sec" },
                    { label: "Export", val: "4K 60p" },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ rotate: -6 + i * 6 }}
                      animate={{ y: [0, -8, 0], rotate: [-4 + i * 4, 2 - i * 2, -4 + i * 4] }}
                      transition={{ duration: 3, delay: i * 0.25, repeat: Infinity }}
                      className="rounded-2xl border border-sky-400/30 bg-white/10 p-4 text-center backdrop-blur-xl"
                    >
                      <p className="text-xl font-bold text-sky-300 sm:text-2xl">{item.val}</p>
                      <p className="mt-1 font-mono text-[10px] uppercase text-white/65">
                        {item.label}
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}

              {active.demoType === "broll" && (
                <div className="flex items-center gap-3">
                  {["Scene A · Studio", "Scene B · FLUX Visual", "Scene C · Macro"].map(
                    (card, i) => (
                      <motion.div
                        key={card}
                        animate={{ scale: i === 1 ? [1, 1.06, 1] : 0.94 }}
                        transition={{ duration: 2.4, repeat: Infinity }}
                        className={cn(
                          "flex h-36 w-28 sm:w-32 flex-col justify-end rounded-2xl border p-3",
                          i === 1
                            ? "border-emerald-400/60 bg-gradient-to-b from-emerald-500/40 to-teal-950 shadow-2xl"
                            : "border-white/15 bg-white/5 opacity-75"
                        )}
                      >
                        <span className="font-mono text-[10px] text-white/85">{card}</span>
                      </motion.div>
                    )
                  )}
                </div>
              )}

              {active.demoType === "split" && (
                <div className="grid w-44 grid-rows-2 gap-2 rounded-2xl border border-amber-400/40 bg-white/5 p-2">
                  <div className="flex items-center justify-between rounded-xl bg-amber-500/20 px-3 py-4">
                    <span className="font-mono text-[10px]">SPEAKER 01</span>
                    <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-indigo-500/20 px-3 py-4">
                    <span className="font-mono text-[10px]">SPEAKER 02</span>
                    <span className="font-mono text-[9px] text-white/60">9:16 AUTO</span>
                  </div>
                </div>
              )}

              {active.demoType === "zooms" && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-3xl border border-pink-400/40 bg-pink-500/15 px-8 py-6 text-center"
                >
                  <p className="font-mono text-xs text-pink-300">AUTO PUNCH-IN · 1.20×</p>
                  <p className="mt-1 text-xl font-bold">Silences Removed · 65ms Buffer</p>
                </motion.div>
              )}

              {active.demoType === "launch" && (
                <div className="w-full max-w-md rounded-3xl border border-indigo-400/35 bg-indigo-500/15 p-5">
                  <div className="flex items-center justify-between font-mono text-xs text-indigo-200">
                    <span>https://yourproduct.com</span>
                    <span>→ 25 Launch Styles</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    {["#0D0D0F", "#8B5CF6", "#38BDF8", "#A1A1AA"].map((hex) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 font-mono text-[10px]"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/30"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 border-t border-white/10 pt-5">
            <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {active.headline}
            </h3>
            <p className="mt-1.5 max-w-xl text-sm text-white/65">
              {active.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
