import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

const CONTENDERS = [
  {
    num: "01",
    name: "Claude Motion Workflows — Great for Code, Clumsy on Raw Footage",
    verdict: "No direct 4K raw upload; clips word tails without VAD buffers.",
    points: [
      "Code-only motion scripts generate short animations rather than cutting real talking-head camera files.",
      "Without Silero VAD phoneme padding (65ms pre / 85ms post), scripted FFmpeg cuts clip spoken word endings.",
      "Creators end up re-watching timelines to fix subtitle drift and off-center vertical crops.",
    ],
  },
  {
    num: "02",
    name: "VEED — Heavy Browser Lag & No True Motion Graphics",
    verdict: "Separate manual tools instead of a single unified prompt.",
    points: [
      "Lacks dynamic spring-driven motion graphic cards triggered by spoken metrics and comparisons.",
      "Large 4K files bog down desktop browser timelines without an instant 720p GOP-15 proxy architecture.",
      "Requires clicking through multiple disconnected panels instead of describing the edit in one prompt.",
    ],
  },
  {
    num: "03",
    name: "InVideo AI — Unpredictable Credit Burn & Stock Slideshows",
    verdict: "Replaces your authentic creator presence with generic stock clips.",
    points: [
      "Credits drain rapidly on minor prompt tweaks and failed generations.",
      "Outputs lean heavily on stock-video compilations rather than elevating your actual camera footage.",
      "Manual edits after generation frequently knock voiceover and on-screen subtitles out of sync.",
    ],
  },
  {
    num: "04",
    name: "Canva — Built for Static Slides, Not Modern 60fps Reels",
    verdict: "Manual frame-by-frame work with rigid transitions.",
    points: [
      "You still chop silences by hand, align word captions manually, and drag layers one by one.",
      "Rigid slide transitions lack optical shaders, beat-synced punch zooms, and -14 LUFS loudness mastering.",
    ],
  },
  {
    num: "05",
    name: "HeavenClip — True One-Prompt & Chat-to-Edit Motion Studio",
    verdict: "One prompt builds the full non-destructive ProjectSpec.",
    points: [
      "Upload raw MP4, MOV, AVI, or WebM up to 4K: silences cut cleanly, hooks move to 0:00, and auto-zooms land on emphasis.",
      "Built-in motion graphics, FLUX AI B-roll visuals, optical Prism/Flare/Bend shaders, and 90+ auto-detected languages (including English, Hinglish, Hindi, Urdu, Arabic, and Spanish).",
      "Predictable creator pricing starting at $3/month (up to 5 full edits) with instant Undo on every Chat-to-Edit turn.",
    ],
  },
];

export default function BlogComparisonArticle() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#0D0D0F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <article className="mt-6 rounded-[30px] border border-black/[0.06] bg-white p-7 shadow-sm sm:p-12">
          <span className="rounded-full bg-violet-100 px-3 py-1 font-mono text-[11px] font-semibold text-violet-800">
            Comparisons · November 22, 2026 · 4 min read
          </span>

          <h1 className="mt-4 text-3xl font-semibold leading-[1.04] tracking-[-0.045em] text-[#0D0D0F] sm:text-5xl">
            We Tried 5 AI Video Editors So You Don’t Have To
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#52525B]">
            AI promises to cut video editing from three hours to sixty seconds —
            yet most tools still leave creators fighting laggy timelines,
            clipped words, and generic stock slideshows. Here is what happened
            when we tested all five side by side.
          </p>

          <div className="mt-10 space-y-8">
            {CONTENDERS.map((c) => (
              <section
                key={c.num}
                className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7]/70 p-6"
              >
                <span className="font-mono text-xs text-[#6E6E73]">{c.num}</span>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0D0D0F]">
                  {c.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-violet-700">
                  {c.verdict}
                </p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#3F3F46]">
                  {c.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-3xl bg-[#0D0D0F] p-8 text-center text-white">
            <h3 className="text-2xl font-semibold tracking-tight">
              Ready to stop fighting your timeline?
            </h3>
            <p className="mt-2 text-sm text-white/70">
              Try the full HeavenClip Studio right in your browser — no signup
              required.
            </p>
            <Link
              href="/editor"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#0D0D0F] transition hover:bg-white/90"
            >
              <span>Open HeavenClip Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      </main>

      <ObsidianFooter />
    </div>
  );
}
