import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 sm:pt-16">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
            Journal
          </p>
          <h1 className="mt-2 text-4xl font-medium leading-[0.98] tracking-[-0.045em] text-[#111111] sm:text-[60px]">
            The HeavenClip <span className="font-normal">(blog)</span>
          </h1>
          <p className="mt-3 text-sm text-[#111111]/60 sm:text-base">
            Guides, comparisons and tips for editing videos faster with AI.
          </p>
        </div>

        <article className="mt-12 rounded-[28px] border border-black/[0.08] bg-white p-7 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:p-10">
          <div className="flex items-center gap-3 text-xs text-[#111111]/55">
            <span className="rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-0.5 font-medium text-[#111111]">
              Comparisons
            </span>
            <span>November 22, 2026 · 4 min read</span>
          </div>

          <h2 className="mt-4 text-2xl font-medium tracking-[-0.03em] text-[#111111] sm:text-3xl">
            <Link
              href="/blog/we-tried-5-ai-video-editors"
              className="transition hover:opacity-70"
            >
              We Tried 5 AI Video Editors So You Don’t Have To
            </Link>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#111111]/65 sm:text-base">
            We tested Claude, VEED, InVideo AI and Canva for video editing. See
            where each falls short and why HeavenClip AI finishes a full edit
            from one prompt.
          </p>

          <Link
            href="/blog/we-tried-5-ai-video-editors"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#27272A]"
          >
            <span>Read article</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </article>
      </main>

      <Footer />
    </div>
  );
}
