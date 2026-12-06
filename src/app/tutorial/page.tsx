import React from "react";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const TUTORIALS = [
  {
    badge: "Walkthrough 01 · 2 min",
    title: "HeavenClip AI Editor Tutorial",
    subtitle:
      "Watch how to turn your raw video into a finished short-form edit, step by step.",
    steps: [
      "Drop your MP4, MOV, AVI, or WebM video up to 4K into HeavenClip.",
      "Describe the edit in one prompt — silences removed, hooks found, dynamic captions, motion graphics, and AI visuals.",
      "Ask for any tweak in plain words and export your finished 9:16 video in 4K.",
    ],
    href: "/editor",
    cta: "Open AI Video Editor",
  },
  {
    badge: "Walkthrough 02 · 90 sec",
    title: "Short-Form Hook & Caption Workflow",
    subtitle:
      "Turn raw talking-head footage into ready-to-post vertical clips in seconds.",
    steps: [
      "Upload your raw talking-head or podcast recording into the editor.",
      "Use AI Quick Edit to trim pauses, pull your strongest hook to the start, and sync 90+ language captions.",
      "Customize colours or motion callouts and download ready-to-post vertical clips.",
    ],
    href: "/editor",
    cta: "Try in Editor",
  },
];

export default function TutorialPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 sm:pt-16">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
            Step-by-step
          </p>
          <h1 className="mt-2 text-4xl font-medium leading-[0.98] tracking-[-0.045em] text-[#111111] sm:text-[60px]">
            HeavenClip <span className="font-normal">(tutorial)</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#111111]/60 sm:text-base">
            Watch how to turn your raw video into a finished edit, step by step.
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {TUTORIALS.map((item) => (
            <div
              key={item.title}
              className="grid grid-cols-1 items-center gap-8 rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:p-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <span className="rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1 font-mono text-[11px] font-medium text-[#111111]">
                  {item.badge}
                </span>
                <h2 className="mt-3.5 text-2xl font-medium tracking-[-0.03em] text-[#111111]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[#111111]/60">{item.subtitle}</p>

                <ol className="mt-5 space-y-2.5 text-sm text-[#111111]/80">
                  {item.steps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-medium text-white">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#27272A]"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <Link
                href={item.href}
                className="group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-[22px] border border-black/10 bg-[#050506] text-white lg:col-span-5"
              >
                <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-[#D9232E]/20 blur-3xl" />
                <PlayCircle className="relative z-10 h-14 w-14 text-white transition-transform duration-300 group-hover:scale-110" />
                <span className="relative z-10 mt-2.5 text-xs font-medium text-white/65">
                  Try interactive walkthrough →
                </span>
              </Link>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
