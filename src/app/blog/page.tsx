import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="heaven-hero-glow mx-auto max-w-4xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Blog
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            The HeavenClip Blog
          </h1>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">
            Guides, comparisons and tips for editing videos faster with AI.
          </p>
        </div>

        <article className="mt-12 rounded-3xl border border-white/10 bg-[#121216] p-7 sm:p-10">
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span className="rounded-full bg-violet-500/20 px-3 py-0.5 font-semibold text-violet-300">
              Comparisons
            </span>
            <span>November 22, 2026 · 4 min read</span>
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            <Link
              href="/blog/we-tried-5-ai-video-editors"
              className="hover:text-violet-300 transition"
            >
              We Tried 5 AI Video Editors So You Don’t Have To
            </Link>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            We tested Claude, VEED, InVideo AI and Canva for video editing. See
            where each falls short and why HeavenClip AI finishes a full edit
            from one prompt.
          </p>

          <Link
            href="/blog/we-tried-5-ai-video-editors"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-zinc-200"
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
