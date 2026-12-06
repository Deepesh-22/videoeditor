"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

const TUTORIAL_MODULES = [
  {
    badge: "Module 01 · 2 min walkthrough",
    title: "HeavenClip AI Editor Tutorial",
    subtitle:
      "Watch how to turn raw 4K camera footage into a finished vertical edit with one prompt.",
    steps: [
      "Drop an MP4, MOV, AVI, or WebM clip directly onto the Studio stage.",
      "Type one natural-language instruction (e.g., 'Remove silences, add Hinglish captions & stat cards').",
      "Refine anything via Chat-to-Edit or manual transcript word-clicks, then export in 4K 60fps.",
    ],
    ctaHref: "/editor",
    ctaLabel: "Try AI Editor now",
  },
  {
    badge: "Module 02 · 90 sec walkthrough",
    title: "HeavenClip AI Clipper Tutorial",
    subtitle:
      "Turn one long podcast, interview, or YouTube talk into ranked 9:16 clips.",
    steps: [
      "Paste your long-form recording link or upload your multi-speaker session.",
      "Choose Active-Speaker Face Tracking or Podcast Split Two-Up framing.",
      "Review clips ranked by Virality Score (0–99) and customize any winner in Studio.",
    ],
    ctaHref: "/clipper",
    ctaLabel: "Open AI Clipper",
  },
  {
    badge: "Module 03 · 60 sec walkthrough",
    title: "HeavenClip Launch Video Tutorial",
    subtitle:
      "Paste your product URL and generate a branded motion launch film across 25 styles.",
    steps: [
      "Enter your landing page link — our scraper picks up real hex colours, fonts & copy.",
      "Audition 25 handcrafted motion themes from Classic & Studio to Neon & Cinematic.",
      "Fine-tune any scene's headline or hex swatch and download in HD/4K.",
    ],
    ctaHref: "/launch-video",
    ctaLabel: "Build Launch Video",
  },
];

export default function TutorialPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
        <div className="text-center">
          <span className="font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
            Step-by-Step Guides
          </span>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.048em] text-[#0D0D0F] sm:text-6xl">
            HeavenClip (Tutorials)
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52525B] sm:text-base">
            Master one-prompt editing, long-form viral clipping, and automated
            brand launch videos in under five minutes.
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {TUTORIAL_MODULES.map((mod) => (
            <div
              key={mod.title}
              className="grid grid-cols-1 items-center gap-8 rounded-[30px] border border-black/[0.06] bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <span className="rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-[11px] font-semibold text-[#3F3F46]">
                  {mod.badge}
                </span>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#0D0D0F] sm:text-3xl">
                  {mod.title}
                </h2>
                <p className="mt-2 text-sm text-[#52525B]">{mod.subtitle}</p>

                <ol className="mt-5 space-y-2.5 text-sm text-[#1D1D1F]">
                  {mod.steps.map((s, idx) => (
                    <li key={s} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D0D0F] font-mono text-[10px] text-white">
                        {idx + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>

                <Link
                  href={mod.ctaHref}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0D0D0F] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
                >
                  <span>{mod.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <Link
                href={mod.ctaHref}
                className="group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-[22px] bg-[#0D0D0F] text-white lg:col-span-5"
              >
                <div className="pointer-events-none absolute h-40 w-40 rounded-full bg-violet-500/30 blur-3xl" />
                <PlayCircle className="relative z-10 h-14 w-14 text-white/90 transition-transform duration-300 group-hover:scale-110" />
                <span className="relative z-10 mt-3 font-mono text-xs text-white/70">
                  Interactive Sandbox Demo →
                </span>
              </Link>
            </div>
          ))}
        </div>
      </main>

      <ObsidianFooter />
    </div>
  );
}
