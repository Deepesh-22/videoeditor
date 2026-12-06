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
    title: "HeavenClip AI Clipper Tutorial",
    subtitle: "Turn one long video into ready-to-post clips with AI Clipper.",
    steps: [
      "Upload your raw talking-head or podcast recording into the editor.",
      "Use AI Quick Edit to trim pauses, pull your strongest hook to the start, and sync 90+ language captions.",
      "Customize colors or motion callouts and download ready-to-post vertical clips.",
    ],
    href: "/editor",
    cta: "Try in Editor",
  },
];

export default function TutorialPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="heaven-hero-glow mx-auto max-w-5xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            HeavenClip Tutorial
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
            Watch how to turn your raw video into a finished edit, step by step.
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {TUTORIALS.map((item) => (
            <div
              key={item.title}
              className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-white/10 bg-[#121216] p-6 sm:p-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
                  {item.badge}
                </span>
                <h2 className="mt-3 text-2xl font-bold text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-zinc-400">{item.subtitle}</p>

                <ol className="mt-5 space-y-2.5 text-sm text-zinc-300">
                  {item.steps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[11px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-zinc-200"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <Link
                href={item.href}
                className="group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#09090B] lg:col-span-5"
              >
                <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-violet-600/25 blur-3xl" />
                <PlayCircle className="relative z-10 h-14 w-14 text-white transition-transform duration-300 group-hover:scale-110" />
                <span className="relative z-10 mt-2.5 text-xs font-medium text-zinc-400">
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
