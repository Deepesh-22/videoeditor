"use client";

import React, { useEffect, useState } from "react";
import { KineticScrollHeading } from "./KineticScrollHeading";
import { StageRenderer } from "@/components/studio/StageRenderer";
import {
  SAMPLE_PROJECTS,
  type ColorGradePreset,
  type DistortionMode,
} from "@/lib/project-spec";
import { cn } from "@/lib/utils";

const DISTORT_MODES: Array<{ id: DistortionMode; label: string }> = [
  { id: "off", label: "Off" },
  { id: "flare", label: "Flare" },
  { id: "prism", label: "Prism" },
  { id: "bend", label: "Bend" },
];

const GRADE_MODES: Array<{ id: ColorGradePreset; label: string }> = [
  { id: "crisp_contrast", label: "Crisp Studio" },
  { id: "cinema_warm", label: "Cinema Warm" },
  { id: "moody_teal", label: "Moody Teal" },
  { id: "vibrant_reel", label: "Vibrant Pop" },
  { id: "editorial_mono", label: "Swiss Mono" },
];

export function DistortAndGradePlayground() {
  const [mode, setMode] = useState<DistortionMode>("prism");
  const [amount, setAmount] = useState<number>(48);
  const [grade, setGrade] = useState<ColorGradePreset>("crisp_contrast");
  const [tick, setTick] = useState(1.4);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((v) => (v + 0.14 >= 18 ? 0.5 : v + 0.14));
    }, 140);
    return () => window.clearInterval(timer);
  }, []);

  const previewSpec = {
    ...SAMPLE_PROJECTS[0],
    aspectRatio: "16:9" as const,
    fx: {
      ...SAMPLE_PROJECTS[0].fx,
      distortion: mode,
      distortionAmount: mode === "off" ? 0 : amount,
      colorPreset: grade,
      contrast: grade === "editorial_mono" ? 118 : 110,
      saturation: grade === "vibrant_reel" ? 132 : grade === "editorial_mono" ? 0 : 112,
      warmth: grade === "cinema_warm" ? 18 : grade === "moody_teal" ? -14 : 0,
    },
  };

  return (
    <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <KineticScrollHeading
        showArrow
        beforeText="Start from something finished then make it unmistakably"
        accentParenthetical="yours"
      />

      <div className="mt-16 rounded-[30px] border border-black/[0.06] bg-white p-6 shadow-[0_20px_70px_-28px_rgba(13,13,15,0.08)] sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
              Real-Time Optical Shaders & Color LUTs
            </span>
            <h3 className="mt-1 text-3xl font-semibold tracking-[-0.045em] text-[#0D0D0F] sm:text-5xl">
              Distort anything
            </h3>
          </div>

          {/* Premotio Segmented Pill Bar: Off | Flare | Prism | Bend */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-black/[0.08] bg-[#F5F5F7] p-1">
              {DISTORT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    if (m.id !== "off" && amount === 0) setAmount(45);
                  }}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                    mode === m.id
                      ? "bg-[#0D0D0F] text-white shadow-sm"
                      : "text-[#52525B] hover:text-[#0D0D0F]"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Amount 0% - 100% Scrubber */}
            <div className="flex items-center gap-3 rounded-full border border-black/[0.08] bg-[#F5F5F7] px-4 py-2">
              <span className="font-mono text-xs text-[#52525B]">Amount</span>
              <input
                type="range"
                min={0}
                max={100}
                value={mode === "off" ? 0 : amount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setAmount(val);
                  if (val > 0 && mode === "off") setMode("prism");
                }}
                className="premotio-slider w-28 sm:w-36"
              />
              <span className="w-9 text-right font-mono text-xs font-semibold text-[#0D0D0F]">
                {mode === "off" ? 0 : amount}%
              </span>
            </div>
          </div>
        </div>

        {/* Live Widescreen Shader Stage */}
        <div className="mt-8">
          <StageRenderer
            spec={previewSpec}
            currentTimeSec={tick}
            className="mx-auto max-w-4xl"
          />
        </div>

        {/* Bottom Color Grade LUT Selector */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-2 font-mono text-xs text-[#6E6E73]">Color Grade LUT:</span>
          {GRADE_MODES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGrade(g.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                grade === g.id
                  ? "bg-[#0D0D0F] text-white"
                  : "border border-black/10 bg-[#F5F5F7] text-[#3F3F46] hover:bg-black/[0.06]"
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
