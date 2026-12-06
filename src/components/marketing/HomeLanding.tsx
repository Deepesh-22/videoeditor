"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Globe, Upload } from "lucide-react";
import { StageRenderer } from "@/components/studio/StageRenderer";
import { PremotioHeroSection } from "@/components/marketing/PremotioHeroSection";
import { ScrollableReelsShowcase } from "@/components/marketing/ScrollableReelsShowcase";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { SAMPLE_PROJECTS, type ProjectSpec } from "@/lib/project-spec";
import { extractBrandFromUrl } from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn, formatTimecode } from "@/lib/utils";

const STEP_TWO_CHIPS = [
  "Remove silences",
  "Find hooks",
  "Add captions",
  "AI b-roll",
  "Motion graphics",
  "Auto zooms",
  "Filters & color grading",
  "Full auto edit",
];

export function HomeLanding() {
  const router = useRouter();
  const { setActiveProject, applySpecMutation } = useStudioStore();

  // Hero state
  const [heroPrompt, setHeroPrompt] = useState(
    "Turn my video into an engaging short with bold captions, hooks, and motion graphics"
  );
  const [heroPills, setHeroPills] = useState<string[]>([
    "Captions",
    "Hooks",
    "Full Auto Editing",
    "Motion Graphics",
  ]);
  const [startingHero, setStartingHero] = useState(false);

  // Before / After playback timer
  const [reelTime, setReelTime] = useState(1.2);
  const [showBeforeRaw, setShowBeforeRaw] = useState(false);

  // 3-Step Workflow state
  const [stepPrompt, setStepPrompt] = useState(
    "Remove silences, add bold captions, find hooks, and insert motion graphics"
  );
  const [selectedStepChips, setSelectedStepChips] = useState<string[]>([
    "Remove silences",
    "Find hooks",
    "Add captions",
    "Motion graphics",
    "Auto zooms",
  ]);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [generatingStep, setGeneratingStep] = useState(false);

  // Launch Video quick link state
  const [quickLaunchUrl, setQuickLaunchUrl] = useState("");

  const stepFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setReelTime((t) => (t + 0.18 >= 16 ? 0.3 : t + 0.18));
    }, 150);
    return () => window.clearInterval(id);
  }, []);

  const handleVideoFileToStudio = async (
    file: File,
    promptToApply: string,
    chipsToApply: string[]
  ) => {
    const objectUrl = URL.createObjectURL(file);
    let detectedDuration = 18;
    try {
      detectedDuration = await new Promise<number>((resolve) => {
        const v = document.createElement("video");
        v.preload = "metadata";
        v.onloadedmetadata = () =>
          resolve(
            Number.isFinite(v.duration) && v.duration > 1
              ? Math.min(180, Number(v.duration.toFixed(1)))
              : 18
          );
        v.onerror = () => resolve(18);
        v.src = objectUrl;
      });
    } catch {
      detectedDuration = 18;
    }

    const base = structuredClone(SAMPLE_PROJECTS[0]);
    const scale = detectedDuration / Math.max(1, base.durationSec);

    const uploadedSpec: ProjectSpec = {
      ...base,
      id: `upload-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      creatorName: "Your Upload",
      displayDuration: formatTimecode(detectedDuration),
      durationSec: detectedDuration,
      segments: base.segments.map((s) => ({
        ...s,
        startSec: Number((s.startSec * scale).toFixed(2)),
        endSec: Number((s.endSec * scale).toFixed(2)),
      })),
      captions: {
        ...base.captions,
        words: base.captions.words.map((w) => ({
          ...w,
          startSec: Number((w.startSec * scale).toFixed(2)),
          endSec: Number((w.endSec * scale).toFixed(2)),
        })),
      },
      sourceMedia: {
        ...base.sourceMedia,
        kind: "uploaded_video",
        videoUrl: objectUrl,
        fileName: file.name,
        detectedLanguage: "Auto-Detected (90+ Langs)",
      },
    };
    setUploadedName(file.name);
    setActiveProject(uploadedSpec, true);

    try {
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptToApply,
          selectedChips: chipsToApply,
          strictCapabilities: chipsToApply.length > 0,
          currentSpec: uploadedSpec,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applySpecMutation(data.updatedSpec, data.changeSummary);
      }
    } catch {
      // Keep uploaded spec ready
    }
    router.push("/editor");
  };

  const handleStartFromHero = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setStartingHero(true);
    try {
      const trimmed = heroPrompt.trim();
      const looksLikeWebsiteUrl =
        trimmed.length > 3 &&
        !/\s/.test(trimmed) &&
        (/^(https?:\/\/)/i.test(trimmed) ||
          /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed));

      if (looksLikeWebsiteUrl) {
        const res = await fetch("/api/launch-video/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: trimmed, styleId: "bold" }),
        });
        if (res.ok) {
          const data = await res.json();
          setActiveProject(data.projectSpec, true);
        } else {
          const fallback = extractBrandFromUrl(trimmed, "bold");
          setActiveProject(fallback, true);
        }
        router.push("/editor");
        return;
      }

      const baseSpec = structuredClone(SAMPLE_PROJECTS[0]);
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt:
            trimmed ||
            "Turn my video into an engaging short with bold captions, hooks, and motion graphics",
          selectedChips: heroPills,
          strictCapabilities: heroPills.length > 0,
          currentSpec: baseSpec,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveProject(data.updatedSpec, true);
      } else {
        setActiveProject(baseSpec, true);
      }
      router.push("/editor");
    } finally {
      setStartingHero(false);
    }
  };

  const handleGenerateFromSteps = async () => {
    setGeneratingStep(true);
    try {
      const current = structuredClone(useStudioStore.getState().activeProject);
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: stepPrompt,
          selectedChips: selectedStepChips,
          strictCapabilities: selectedStepChips.length > 0,
          currentSpec: current,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveProject(data.updatedSpec, true);
      }
      router.push("/editor");
    } finally {
      setGeneratingStep(false);
    }
  };

  const toggleHeroPill = (pill: string) => {
    setHeroPills((prev) =>
      prev.includes(pill) ? prev.filter((p) => p !== pill) : [...prev, pill]
    );
  };

  const toggleStepChip = (chip: string) => {
    setSelectedStepChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  return (
    <div className="bg-[#F7F7F5] text-[#111111]">
      {/* 1. UNIFIED PREMOTIO HERO INTEGRATED WITH HEAVENCLIP SEARCH ENGINE */}
      <PremotioHeroSection
        prompt={heroPrompt}
        onPromptChange={setHeroPrompt}
        selectedPills={heroPills}
        onTogglePill={toggleHeroPill}
        onSubmitSearch={handleStartFromHero}
        onUploadFile={(file) =>
          handleVideoFileToStudio(file, heroPrompt, heroPills)
        }
        isSubmitting={startingHero}
      />

      {/* 2. 3D CURVED SCROLLABLE REELS SHOWCASE ("Edited with HeavenClip") */}
      <ScrollableReelsShowcase />

      {/* 3. LAUNCH VIDEO EDITORIAL BANNER */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-[32px] border border-black/[0.08] bg-white p-7 shadow-[0_20px_60px_-28px_rgba(0,0,0,0.08)] sm:p-11">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1 text-[11px] font-medium tracking-[-0.01em] text-[#111111]">
                <Globe className="h-3.5 w-3.5 text-[#D9232E]" />
                <span>HeavenClip Launch</span>
              </span>

              <h2 className="mt-4 text-3xl font-medium leading-[1.02] tracking-[-0.045em] text-[#111111] sm:text-[44px]">
                Create launch videos
                <br />
                from any <span className="font-normal">(link)</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#111111]/60 sm:text-[15px]">
                Turn your website into a branded launch video in minutes. Paste
                your domain, pick a motion style, and let the agent extract your
                colours, fonts, and copy automatically.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={quickLaunchUrl}
                  onChange={(e) => setQuickLaunchUrl(e.target.value)}
                  placeholder="Paste your website link (e.g. linear.app)"
                  className="flex-1 rounded-full border border-black/12 bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#111111]/40 focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (quickLaunchUrl.trim()) {
                      try {
                        const res = await fetch("/api/launch-video/analyze", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            url: quickLaunchUrl.trim(),
                            styleId: "bold",
                          }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setActiveProject(data.projectSpec, true);
                        } else {
                          setActiveProject(
                            extractBrandFromUrl(quickLaunchUrl, "bold"),
                            true
                          );
                        }
                      } catch {
                        setActiveProject(
                          extractBrandFromUrl(quickLaunchUrl, "bold"),
                          true
                        );
                      }
                      router.push("/editor");
                    } else {
                      router.push("/launch-video");
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#27272A]"
                >
                  <span>
                    {quickLaunchUrl.trim() ? "Make launch video" : "Explore launch"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[24px] border border-black/[0.07] bg-[#F7F7F5] p-5">
                <div className="flex items-center justify-between text-xs text-[#111111]/60">
                  <span>Zero setup · 25 motion styles</span>
                  <Link
                    href="/launch-video"
                    className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-70"
                  >
                    View all styles →
                  </Link>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2.5 text-left text-xs">
                  <div className="rounded-2xl border border-black/[0.07] bg-white p-3.5">
                    <span className="font-mono text-[10px] text-[#111111]/40">
                      01
                    </span>
                    <p className="mt-1 font-semibold text-[#111111]">Colours</p>
                    <p className="mt-0.5 text-[11px] text-[#111111]/55">
                      Auto hex
                    </p>
                  </div>
                  <div className="rounded-2xl border border-black/[0.07] bg-white p-3.5">
                    <span className="font-mono text-[10px] text-[#111111]/40">
                      02
                    </span>
                    <p className="mt-1 font-semibold text-[#111111]">Aa Fonts</p>
                    <p className="mt-0.5 text-[11px] text-[#111111]/55">
                      Matched
                    </p>
                  </div>
                  <div className="rounded-2xl border border-black/[0.07] bg-white p-3.5">
                    <span className="font-mono text-[10px] text-[#111111]/40">
                      03
                    </span>
                    <p className="mt-1 font-semibold text-[#111111]">Content</p>
                    <p className="mt-0.5 text-[11px] text-[#111111]/55">
                      6 scenes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BEFORE / AFTER INTERACTIVE SHOWCASE */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
                All-in-one studio
              </p>
              <h2 className="mt-2 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[52px]">
                No plugins.
                <br />
                No extra <span className="font-normal">(tools)</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#111111]/60 sm:text-[15.5px]">
                Your footage gets a whole new feel — captions, motion graphics,
                and AI visuals brought together automatically in one clean
                workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  num: "01",
                  title: "Dynamic Captions",
                  desc: "Make every word effortless to follow across 90+ auto-detected languages.",
                },
                {
                  num: "02",
                  title: "Motion Graphics",
                  desc: "Bring key moments, numbers, and hooks into crisp kinetic focus.",
                },
                {
                  num: "03",
                  title: "AI Visuals & B-Roll",
                  desc: "Give important spoken moments extra visual impact without stock hunting.",
                },
                {
                  num: "04",
                  title: "Chat-to-Edit Control",
                  desc: "Want a change? Describe it in plain words and refine instantly.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-black/[0.08] bg-white p-5 shadow-[0_12px_36px_-22px_rgba(0,0,0,0.08)]"
                >
                  <span className="font-mono text-[11px] text-[#111111]/40">
                    {item.num}
                  </span>
                  <h3 className="mt-2 text-base font-semibold tracking-[-0.02em] text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#111111]/60">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center lg:col-span-5">
            <div className="mb-5 inline-flex items-center rounded-full border border-black/[0.08] bg-white p-1 shadow-[0_6px_20px_rgba(0,0,0,0.04)]">
              <button
                type="button"
                onClick={() => setShowBeforeRaw(true)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition",
                  showBeforeRaw
                    ? "bg-[#111111] text-white"
                    : "text-[#111111]/60 hover:text-[#111111]"
                )}
              >
                BEFORE (Raw)
              </button>
              <button
                type="button"
                onClick={() => setShowBeforeRaw(false)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition",
                  !showBeforeRaw
                    ? "bg-[#111111] text-white"
                    : "text-[#111111]/60 hover:text-[#111111]"
                )}
              >
                AFTER (HeavenClip)
              </button>
            </div>

            <div className="w-full max-w-[276px] rounded-[34px] border border-black/[0.1] bg-[#050506] p-2 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.32)]">
              <StageRenderer
                spec={SAMPLE_PROJECTS[0]}
                currentTimeSec={reelTime}
                rawBeforeMode={showBeforeRaw}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. THREE-STEP INTERACTIVE WORKFLOW */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[54px]">
            Your video, finished in three{" "}
            <span className="font-normal">(steps)</span>
          </h2>
          <p className="mt-3 text-sm text-[#111111]/60 sm:text-[15.5px]">
            Upload raw camera footage, pick what you want done, and export in
            4K.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Step 1: Drop your video */}
          <div className="flex flex-col justify-between rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)]">
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-medium text-white">
                01
              </span>
              <h3 className="mt-4 text-xl font-medium tracking-[-0.03em] text-[#111111]">
                Drop your video
              </h3>
              <p className="mt-1 text-xs text-[#111111]/60">
                Upload raw vertical or camera footage directly from your device.
              </p>

              <input
                ref={stepFileRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f)
                    handleVideoFileToStudio(f, stepPrompt, selectedStepChips);
                }}
              />
              <button
                type="button"
                onClick={() => stepFileRef.current?.click()}
                className="mt-5 flex w-full flex-col items-center justify-center rounded-[22px] border border-dashed border-black/20 bg-[#F7F7F5] px-4 py-10 text-center transition hover:border-[#111111] hover:bg-black/[0.03]"
              >
                <Upload className="h-6 w-6 text-[#111111]" />
                <span className="mt-3 text-sm font-medium text-[#111111]">
                  {uploadedName || "Drop your video here"}
                </span>
                <span className="mt-1 text-xs text-[#111111]/50">
                  or click to upload
                </span>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5 text-[10px] font-medium uppercase text-[#111111]/65">
                  <span className="rounded-full border border-black/10 bg-white px-2.5 py-0.5">
                    MP4
                  </span>
                  <span className="rounded-full border border-black/10 bg-white px-2.5 py-0.5">
                    MOV
                  </span>
                  <span className="rounded-full border border-black/10 bg-white px-2.5 py-0.5">
                    AVI
                  </span>
                  <span className="rounded-full border border-black/10 bg-white px-2.5 py-0.5">
                    WEBM
                  </span>
                  <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-white">
                    up to 4K
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Describe what to edit */}
          <div className="flex flex-col justify-between rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)]">
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-medium text-white">
                02
              </span>
              <h3 className="mt-4 text-xl font-medium tracking-[-0.03em] text-[#111111]">
                Describe what to edit
              </h3>
              <p className="mt-1 text-xs text-[#111111]/60">
                Type a short instruction or toggle quick AI options.
              </p>

              <div className="mt-5 rounded-[20px] border border-black/[0.08] bg-[#F7F7F5] p-3.5">
                <textarea
                  rows={2}
                  value={stepPrompt}
                  onChange={(e) => setStepPrompt(e.target.value)}
                  className="w-full resize-none bg-transparent text-xs leading-relaxed text-[#111111] focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between border-t border-black/[0.07] pt-2.5">
                  <span className="text-[11px] font-medium text-[#111111]/60">
                    Auto mode
                  </span>
                  <button
                    type="button"
                    disabled={generatingStep}
                    onClick={handleGenerateFromSteps}
                    className="rounded-full bg-[#111111] px-3.5 py-1 text-xs font-medium text-white transition hover:bg-[#27272A]"
                  >
                    {generatingStep ? "Generating…" : "Generate"}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {STEP_TWO_CHIPS.map((chip) => {
                  const active = selectedStepChips.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => toggleStepChip(chip)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                        active
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-black/10 bg-[#F7F7F5] text-[#111111]/65 hover:text-[#111111]"
                      )}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 3: Get a fully edited video */}
          <div className="flex flex-col justify-between rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)]">
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-medium text-white">
                03
              </span>
              <h3 className="mt-4 text-xl font-medium tracking-[-0.03em] text-[#111111]">
                Get a fully edited video
              </h3>
              <p className="mt-1 text-xs text-[#111111]/60">
                Review your finished short-form edit and export in up to 4K.
              </p>

              <ul className="mt-5 space-y-2.5 rounded-[20px] border border-black/[0.07] bg-[#F7F7F5] p-4 text-xs text-[#111111]">
                {[
                  {
                    label: "Silences removed",
                    on:
                      selectedStepChips.includes("Remove silences") ||
                      selectedStepChips.includes("Full auto edit"),
                  },
                  {
                    label: "Hooks found",
                    on:
                      selectedStepChips.includes("Find hooks") ||
                      selectedStepChips.includes("Full auto edit"),
                  },
                  {
                    label: "Captions added",
                    on:
                      selectedStepChips.includes("Add captions") ||
                      selectedStepChips.includes("Full auto edit"),
                  },
                  {
                    label: "AI b-roll and motion graphics added",
                    on:
                      selectedStepChips.includes("AI b-roll") ||
                      selectedStepChips.includes("Motion graphics") ||
                      selectedStepChips.includes("Full auto edit"),
                  },
                  {
                    label: "Auto zooms and filter applied",
                    on:
                      selectedStepChips.includes("Auto zooms") ||
                      selectedStepChips.includes("Filters & color grading") ||
                      selectedStepChips.includes("Full auto edit"),
                  },
                ].map((line) => (
                  <li key={line.label} className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                        line.on
                          ? "bg-[#111111] text-white"
                          : "bg-black/10 text-[#111111]/35"
                      )}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                    <span className={cn(!line.on && "text-[#111111]/40")}>
                      {line.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleGenerateFromSteps}
              className="mt-6 flex w-full items-center justify-between rounded-full bg-[#111111] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#27272A]"
            >
              <span>Ready to export · Open Editor</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#111111]">
                4K
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 6. PRICING */}
      <PricingSection />

      {/* 7. FAQ */}
      <FaqSection />
    </div>
  );
}
