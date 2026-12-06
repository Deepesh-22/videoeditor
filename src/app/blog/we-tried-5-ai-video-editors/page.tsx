import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const CONTENDERS = [
  {
    num: "01",
    name: "Claude — Great for Code, Hard on Raw Footage",
    verdict: "Requires manual setup and doesn’t directly edit camera clips.",
    points: [
      "Requires configuring external tools and scripts before editing a single second of video.",
      "Automated cuts without speech padding often clip the ends of spoken words.",
      "Still leaves you manually fixing subtitle timing and vertical framing.",
    ],
  },
  {
    num: "02",
    name: "VEED — Heavy Browser Timelines",
    verdict: "Disconnected tools instead of a single prompt.",
    points: [
      "Requires clicking through multiple panels rather than describing the finished video once.",
      "Large 4K files slow down browser timelines.",
      "Motion graphics still require manual placement.",
    ],
  },
  {
    num: "03",
    name: "InVideo AI — Stock Slideshow Focus",
    verdict: "Built for stock compilations rather than your own camera footage.",
    points: [
      "Replaces creator personality with generic stock clips.",
      "Small text tweaks burn extra credits quickly.",
    ],
  },
  {
    num: "04",
    name: "Canva — Built for Slides, Not Short-Form Video",
    verdict: "Manual cutting and caption alignment.",
    points: [
      "Silences and hooks still have to be trimmed manually.",
      "No conversational AI editing for vertical Reels, TikTok, or Shorts.",
    ],
  },
  {
    num: "05",
    name: "HeavenClip — One Prompt. A Fully Edited Video.",
    verdict: "Captions, hooks, motion graphics, and AI visuals in one place.",
    points: [
      "Drop raw MP4, MOV, AVI, or WebM up to 4K and describe the edit in one prompt.",
      "Automatically detects 90+ spoken languages including English, Hindi, Hinglish, Urdu, Arabic, and Spanish.",
      "Starts at $3/month with AI Launch Videos included.",
    ],
  },
];

export default function BlogComparisonArticle() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <article className="mt-6 rounded-3xl border border-white/10 bg-[#121216] p-7 sm:p-11">
          <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-300">
            Comparisons · November 22, 2026 · 4 min read
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            We Tried 5 AI Video Editors So You Don’t Have To
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            We tested Claude, VEED, InVideo AI, and Canva on real creator raw
            footage. Here is where each falls short — and why HeavenClip
            finishes a full edit from one prompt.
          </p>

          <div className="mt-8 space-y-5">
            {CONTENDERS.map((c) => (
              <section
                key={c.num}
                className="rounded-2xl border border-white/10 bg-[#09090B] p-5"
              >
                <span className="font-mono text-xs text-violet-400">
                  {c.num}
                </span>
                <h2 className="mt-1 text-lg font-bold text-white">{c.name}</h2>
                <p className="mt-1 text-xs font-medium text-violet-300">
                  {c.verdict}
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-400">
                  {c.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-violet-500/30 bg-violet-500/10 p-7 text-center">
            <h3 className="text-xl font-bold text-white">
              Try HeavenClip on your next video
            </h3>
            <p className="mt-1.5 text-sm text-zinc-300">
              One prompt. Captions, hooks, motion graphics, and 4K export.
            </p>
            <Link
              href="/editor"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-zinc-200"
            >
              <span>Start editing</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
