"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Flame, Scissors, Sparkles, Video } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";
import { StageRenderer } from "@/components/studio/StageRenderer";
import type { RankedClipResult } from "@/app/api/clipper/analyze/route";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

export default function ClipperPage() {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();

  const [sourceInput, setSourceInput] = useState(
    "https://youtube.com/watch?v=founder-podcast-ep42"
  );
  const [layout, setLayout] = useState<"active_speaker" | "split_two">(
    "active_speaker"
  );
  const [loading, setLoading] = useState(false);
  const [clips, setClips] = useState<RankedClipResult[]>([]);

  const runClipper = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/clipper/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceUrlOrName: sourceInput,
          speakerLayout: layout,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setClips(data.clips || []);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
        <section className="rounded-[30px] border border-black/[0.06] bg-white p-6 text-center shadow-sm sm:p-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#0D0D0F]">
            <Scissors className="h-3 w-3 text-violet-600" />
            HeavenClip AI Clipper · Long Video → Ranked 9:16 Shorts
          </span>

          <h1 className="mx-auto mt-5 max-w-4xl text-[clamp(2.4rem,5.8vw,5.1rem)] font-semibold leading-[0.96] tracking-[-0.048em] text-[#0D0D0F]">
            One long video in.
            <br />
            Viral (shorts) out.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm font-medium text-[#52525B] sm:text-base">
            Paste a podcast, interview, or webinar link. Our agent scores hooks
            from 0–99, reframes active speakers into 9:16, and adds dynamic
            captions in 90+ languages.
          </p>

          <form
            onSubmit={runClipper}
            className="mx-auto mt-8 max-w-2xl space-y-3"
          >
            <div className="flex flex-col gap-2 rounded-2xl border border-black/15 bg-[#F5F5F7] p-2 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 px-3 py-2">
                <Video className="h-4 w-4 text-[#52525B]" />
                <input
                  type="text"
                  value={sourceInput}
                  onChange={(e) => setSourceInput(e.target.value)}
                  placeholder="Paste YouTube / podcast link or recording title…"
                  className="w-full bg-transparent text-sm font-medium text-[#0D0D0F] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D0D0F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
              >
                <span>
                  {loading ? "Scoring viral moments…" : "Find viral clips"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Reframe Layout Toggle */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="font-mono text-[#6E6E73]">9:16 Framing:</span>
              {(
                [
                  { id: "active_speaker", label: "Active Speaker Face-Track" },
                  { id: "split_two", label: "Podcast Split Two-Up" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLayout(opt.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 font-medium transition",
                    layout === opt.id
                      ? "bg-[#0D0D0F] text-white"
                      : "bg-[#F5F5F7] text-[#3F3F46]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </form>
        </section>

        {/* GENERATED RANKED CLIPS */}
        {clips.length > 0 && (
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {clips.map((clip) => (
              <div
                key={clip.id}
                className="flex flex-col justify-between rounded-[28px] border border-black/[0.07] bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                      <Flame className="h-3.5 w-3.5 text-emerald-600" />
                      {clip.viralityScore} / 100 Virality
                    </span>
                    <span className="font-mono text-xs text-[#6E6E73]">
                      {clip.timeRangeLabel}
                    </span>
                  </div>

                  <div className="mx-auto my-5 max-w-[220px]">
                    <StageRenderer
                      spec={clip.projectSpec}
                      currentTimeSec={1.2}
                      compact
                    />
                  </div>

                  <h3 className="text-lg font-semibold tracking-tight text-[#0D0D0F]">
                    {clip.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#52525B]">{clip.reason}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(clip.projectSpec, true);
                    router.push("/editor");
                  }}
                  className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0D0D0F] py-2.5 text-xs font-semibold text-white transition hover:bg-black"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Customize in Studio →</span>
                </button>
              </div>
            ))}
          </section>
        )}
      </main>

      <ObsidianFooter />
    </div>
  );
}
