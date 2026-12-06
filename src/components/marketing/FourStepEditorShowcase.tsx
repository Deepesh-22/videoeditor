"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { KineticScrollHeading } from "./KineticScrollHeading";
import { StageRenderer } from "@/components/studio/StageRenderer";
import { SAMPLE_PROJECTS } from "@/lib/project-spec";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

const FOUR_STEPS = [
  {
    num: "01",
    title: "Drop raw footage",
    body: "MP4, MOV, AVI or WebM up to 4K. Your framing and lighting stay sharp while silences disappear.",
  },
  {
    num: "02",
    title: "Add kinetic type",
    body: "Word-by-word captions and bold title hooks in 90+ auto-detected languages, animated in and out.",
  },
  {
    num: "03",
    title: "Layer motion & AI visuals",
    body: "Stat counters, checklists, and contextual FLUX B-roll cards land right on your spoken beats.",
  },
  {
    num: "04",
    title: "Stack shots & grade",
    body: "Chain clips, apply punch zooms and cinema LUTs, normalize to -14 LUFS, and export in 4K.",
  },
];

export function FourStepEditorShowcase() {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();
  const [selectedReelIdx, setSelectedReelIdx] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [compareMode, setCompareMode] = useState<"after" | "before">("after");
  const [playhead, setPlayhead] = useState(1.2);

  const currentSpec = SAMPLE_PROJECTS[selectedReelIdx] || SAMPLE_PROJECTS[0];

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlayhead((t) => {
        const next = t + 0.12;
        return next >= currentSpec.durationSec ? 0.2 : next;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [currentSpec.durationSec]);

  return (
    <section id="how-it-works" className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <KineticScrollHeading
        eyebrow="Before & After · Non-Destructive Studio"
        beforeText="Take the shortcut. Kill the"
        accentParenthetical="template"
        afterText="look"
      />

      <div className="mt-14 rounded-[30px] border border-black/[0.06] bg-white p-5 shadow-[0_20px_70px_-28px_rgba(13,13,15,0.08)] sm:p-10">
        {/* Top Bar: Make it your own in the editor + Reel Switcher Pills + Before/After Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
              Live Studio Specimen
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-[-0.035em] text-[#0D0D0F] sm:text-3xl">
              Make it your own in the editor
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_PROJECTS.map((proj, idx) => {
              const names = ["Deck · 20.0s", "Launch · 18.0s", "Hinglish · 16.0s"];
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setSelectedReelIdx(idx);
                    setPlayhead(0.6);
                  }}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition",
                    selectedReelIdx === idx
                      ? "bg-[#0D0D0F] text-white"
                      : "bg-[#F5F5F7] text-[#52525B] hover:bg-black/[0.08]"
                  )}
                >
                  {names[idx] || proj.creatorName}
                </button>
              );
            })}

            {/* BEFORE / AFTER Toggle */}
            <div className="ml-1 inline-flex rounded-full border border-black/10 bg-[#F5F5F7] p-0.5">
              <button
                type="button"
                onClick={() => setCompareMode("before")}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  compareMode === "before"
                    ? "bg-white text-[#0D0D0F] shadow-sm"
                    : "text-[#6E6E73]"
                )}
              >
                BEFORE
              </button>
              <button
                type="button"
                onClick={() => setCompareMode("after")}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  compareMode === "after"
                    ? "bg-[#0D0D0F] text-white shadow-sm"
                    : "text-[#6E6E73]"
                )}
              >
                AFTER
              </button>
            </div>
          </div>
        </div>

        {/* Main Grid: Live 9:16 Stage + Premotio 4-Step Editorial Cards */}
        <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="w-full max-w-[295px]">
              <StageRenderer
                spec={currentSpec}
                currentTimeSec={playhead}
                rawBeforeMode={compareMode === "before"}
              />
            </div>
            <p className="mt-3 font-mono text-[11px] text-[#6E6E73]">
              {compareMode === "before"
                ? "Uncut raw clip · Dead air & flat audio"
                : "Edited by HeavenClip · Captions, Motion, B-Roll & -14 LUFS"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {FOUR_STEPS.map((step, i) => {
              const active = activeStepIdx === i;
              return (
                <button
                  key={step.num}
                  type="button"
                  onMouseEnter={() => setActiveStepIdx(i)}
                  onClick={() => setActiveStepIdx(i)}
                  className={cn(
                    "flex flex-col justify-between rounded-[24px] border p-6 text-left transition-all duration-200",
                    active
                      ? "border-[#0D0D0F] bg-[#0D0D0F] text-white shadow-lg"
                      : "border-black/[0.07] bg-[#F5F5F7]/75 text-[#0D0D0F] hover:bg-[#F5F5F7]"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-xs",
                      active ? "text-white/55" : "text-[#86868B]"
                    )}
                  >
                    {step.num}
                  </span>

                  <div className="mt-8">
                    <h4 className="text-lg font-semibold tracking-tight">{step.title}</h4>
                    <p
                      className={cn(
                        "mt-2 text-sm leading-relaxed",
                        active ? "text-white/75" : "text-[#52525B]"
                      )}
                    >
                      {step.body}
                    </p>
                  </div>
                </button>
              );
            })}

            <div className="sm:col-span-2 mt-2 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-black/[0.07] bg-[#F5F5F7] px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-[#0D0D0F]">
                  Want to tweak this exact creator edit?
                </p>
                <p className="text-xs text-[#6E6E73]">
                  Open {currentSpec.creatorName}’s timeline directly inside the studio — no login needed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveProject(currentSpec, false);
                  router.push("/editor");
                }}
                className="group inline-flex items-center gap-2 rounded-full bg-[#0D0D0F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black"
              >
                <span>Open in Studio</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
