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
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111]/60 hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <article className="mt-6 rounded-[28px] border border-black/[0.08] bg-white p-7 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:p-11">
          <span className="rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1 text-xs font-medium text-[#111111]">
            Comparisons · November 22, 2026 · 4 min read
          </span>

          <h1 className="mt-4 text-3xl font-medium leading-[1.05] tracking-[-0.04em] text-[#111111] sm:text-4xl">
            We Tried 5 AI Video Editors So You Don’t Have To
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#111111]/65 sm:text-base">
            We tested Claude, VEED, InVideo AI, and Canva on real creator raw
            footage. Here is where each falls short — and why HeavenClip
            finishes a full edit from one prompt.
          </p>

          <div className="mt-8 space-y-4">
            {CONTENDERS.map((c) => (
              <section
                key={c.num}
                className="rounded-[22px] border border-black/[0.07] bg-[#F7F7F5] p-5"
              >
                <span className="font-mono text-xs text-[#111111]/45">
                  {c.num}
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-[#111111]">
                  {c.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#D9232E]">
                  {c.verdict}
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#111111]/70">
                  {c.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-[26px] bg-[#050506] p-7 text-center text-white">
            <h3 className="text-xl font-medium tracking-[-0.03em] text-white">
              Try HeavenClip on your next video
            </h3>
            <p className="mt-1.5 text-sm text-white/65">
              One prompt. Captions, hooks, motion graphics, and 4K export.
            </p>
            <Link
              href="/editor"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-medium text-[#111111] transition hover:bg-zinc-200"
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
