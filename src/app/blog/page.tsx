import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <div className="text-center">
          <span className="font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
            Editorial & Benchmarks
          </span>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.048em] text-[#0D0D0F] sm:text-6xl">
            The HeavenClip (Blog)
          </h1>
          <p className="mt-3 text-sm text-[#52525B] sm:text-base">
            Guides, workflow comparisons, and motion engineering notes for modern creators.
          </p>
        </div>

        <article className="mt-12 rounded-[30px] border border-black/[0.06] bg-white p-8 shadow-sm transition hover:shadow-md sm:p-10">
          <div className="flex items-center gap-3 font-mono text-xs text-[#6E6E73]">
            <span className="rounded-full bg-violet-100 px-3 py-0.5 font-semibold text-violet-800">
              Comparisons
            </span>
            <span>November 22, 2026 · 4 min read</span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#0D0D0F] sm:text-4xl">
            <Link
              href="/blog/we-tried-5-ai-video-editors"
              className="hover:underline"
            >
              We Tried 5 AI Video Editors So You Don’t Have To
            </Link>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base">
            We tested Claude code-motion workflows, VEED, InVideo AI, and Canva
            on real creator raw footage. See where each falls short and why a
            declarative ProjectSpec + One-Prompt engine finishes the full edit.
          </p>

          <Link
            href="/blog/we-tried-5-ai-video-editors"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0D0D0F] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
          >
            <span>Read full breakdown</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </article>
      </main>

      <ObsidianFooter />
    </div>
  );
}
