"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Globe,
  Pause,
  Play,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { StageRenderer } from "@/components/studio/StageRenderer";
import { PremotioHeroSection } from "@/components/marketing/PremotioHeroSection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { SAMPLE_PROJECTS, type ProjectSpec } from "@/lib/project-spec";
import { extractBrandFromUrl } from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn, formatTimecode } from "@/lib/utils";

const HERO_CAPABILITIES = [
  "Captions",
  "Hooks",
  "Full Auto Editing",
  "Motion Graphics",
  "AI Visuals",
];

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

  // Featured Creator Reels state
  const [pauseReels, setPauseReels] = useState(false);
  const [reelTime, setReelTime] = useState(1.2);

  // Before / After Interactive Showcase state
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

  const heroFileRef = useRef<HTMLInputElement | null>(null);
  const stepFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (pauseReels) return;
    const id = window.setInterval(() => {
      setReelTime((t) => (t + 0.18 >= 16 ? 0.3 : t + 0.18));
    }, 150);
    return () => window.clearInterval(id);
  }, [pauseReels]);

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
      const baseSpec = structuredClone(SAMPLE_PROJECTS[0]);
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: heroPrompt,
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
    <div>
      {/* 1. PREMOTIO-STYLE ORBITAL MOTION HERO */}
      <PremotioHeroSection
        onUploadFile={(file) =>
          handleVideoFileToStudio(file, heroPrompt, heroPills)
        }
      />

      <div className="heaven-hero-glow">
        {/* 1B. ONE-PROMPT AI COMPOSER & CAPABILITY PILLS */}
        <section
          id="one-prompt-studio"
          className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Video Editor & Motion Graphics · 90+ Languages Auto</span>
          </div>

          <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
            One prompt.{" "}
            <span className="bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
              A fully edited video.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Drop your raw clip, describe the edit you want, and let HeavenClip
            add captions, hooks, motion graphics, and AI visuals automatically.
          </p>

          {/* Interactive Prompt Composer Box */}
          <form
            onSubmit={handleStartFromHero}
            className="mx-auto mt-8 max-w-2xl rounded-3xl border border-white/12 bg-[#121216] p-3 text-left shadow-[0_24px_80px_-20px_rgba(139,92,246,0.28)]"
          >
            <textarea
              rows={2}
              value={heroPrompt}
              onChange={(e) => setHeroPrompt(e.target.value)}
              placeholder="Turn my video into a polished vertical Reel..."
              className="w-full resize-none rounded-2xl bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none sm:text-base"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
                  <Wand2 className="h-3 w-3" />
                  Auto
                </span>

                <input
                  ref={heroFileRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleVideoFileToStudio(f, heroPrompt, heroPills);
                  }}
                />
                <button
                  type="button"
                  onClick={() => heroFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload video</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={startingHero}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200 disabled:opacity-60"
              >
                <span>{startingHero ? "Preparing…" : "Start editing"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Capability Pills from heavenclip.com */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {HERO_CAPABILITIES.map((cap) => {
              const active = heroPills.includes(cap);
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => toggleHeroPill(cap)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                    active
                      ? "border-violet-500/50 bg-violet-500/15 text-violet-200"
                      : "border-white/10 bg-[#121216] text-zinc-400 hover:text-white"
                  )}
                >
                  {active ? "✓ " : ""}
                  {cap}
                </button>
              );
            })}
          </div>
        </section>

      {/* 2. FEATURED CREATOR OUTPUTS ("Edited with HeavenClip") */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Video Edited by HeavenClip
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Edited with HeavenClip
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Watch raw clips become polished short-form videos. Top creators.
              Real results. Click any reel to customize in the editor.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPauseReels((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#121216] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
          >
            {pauseReels ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current text-violet-400" />
                <span>Resume reels</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-violet-400" />
                <span>Pause reels to inspect</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SAMPLE_PROJECTS.map((proj, idx) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                setActiveProject(proj, true);
                router.push("/editor");
              }}
              className="group flex flex-col rounded-3xl border border-white/10 bg-[#121216] p-2.5 text-left transition hover:border-violet-500/50 hover:bg-[#17171D]"
            >
              <StageRenderer
                spec={proj}
                currentTimeSec={(reelTime + idx * 2.1) % proj.durationSec}
                compact
              />
              <div className="mt-2.5 flex items-center justify-between px-1 pb-0.5">
                <span className="truncate text-xs font-semibold text-white group-hover:text-violet-300">
                  {proj.creatorName}
                </span>
                <span className="font-mono text-[11px] text-zinc-400">
                  {proj.displayDuration || `0:${proj.durationSec}`}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. LAUNCH VIDEO CROSS-SELL BANNER */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-violet-500/25 bg-gradient-to-r from-[#161326] via-[#121218] to-[#121216] p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
                <Globe className="h-3.5 w-3.5" />
                HeavenClip Launch
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Create launch videos with HeavenClip, too.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                Turn your website into a branded launch video in minutes. Just
                paste your link, choose a style, and let AI do the rest.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={quickLaunchUrl}
                  onChange={(e) => setQuickLaunchUrl(e.target.value)}
                  placeholder="Paste your website link (e.g. linear.app)"
                  className="flex-1 rounded-full border border-white/12 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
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
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
                >
                  <span>
                    {quickLaunchUrl.trim() ? "Make launch video" : "Learn more"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#09090B]/80 p-4">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Zero setup · 25 launch styles</span>
                  <Link
                    href="/launch-video"
                    className="font-semibold text-violet-400 hover:underline"
                  >
                    Explore styles →
                  </Link>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
                    <p className="font-bold text-white">Colours</p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">Auto hex</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
                    <p className="font-bold text-white">Aa Fonts</p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">Matched</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
                    <p className="font-bold text-white">Content</p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">6 scenes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BEFORE / AFTER INTERACTIVE SHOWCASE */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                No plugins. No extra AI tools.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Your footage gets a whole new feel — captions, motion graphics,
                and AI visuals brought together automatically in one clean
                workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Dynamic Captions",
                  desc: "Make every word easier to follow across 90+ auto-detected languages.",
                },
                {
                  title: "Motion Graphics",
                  desc: "Bring key moments, numbers, and hooks to life automatically.",
                },
                {
                  title: "AI Visuals & B-Roll",
                  desc: "Give important spoken moments extra visual impact without stock hunting.",
                },
                {
                  title: "Chat-to-Edit Control",
                  desc: "Want a change? Just describe it in plain words and refine instantly.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-[#121216] p-5"
                >
                  <h3 className="text-base font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center lg:col-span-5">
            <div className="mb-4 inline-flex items-center rounded-full border border-white/10 bg-[#121216] p-1">
              <button
                type="button"
                onClick={() => setShowBeforeRaw(true)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                  showBeforeRaw
                    ? "bg-white text-[#09090B]"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                BEFORE (Raw)
              </button>
              <button
                type="button"
                onClick={() => setShowBeforeRaw(false)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                  !showBeforeRaw
                    ? "bg-violet-600 text-white"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                AFTER (HeavenClip)
              </button>
            </div>

            <div className="w-full max-w-[270px]">
              <StageRenderer
                spec={SAMPLE_PROJECTS[0]}
                currentTimeSec={reelTime}
                rawBeforeMode={showBeforeRaw}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. THREE-STEP INTERACTIVE WORKFLOW ("Your video, fully edited in three steps.") */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Your video, fully edited in three steps.
          </h2>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">
            Upload raw camera footage, pick what you want done, and export in
            4K.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Step 1: Drop your video */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121216] p-6">
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/20 text-sm font-bold text-violet-300">
                1
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">
                Drop your video
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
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
                className="mt-5 flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#09090B] px-4 py-10 text-center transition hover:border-violet-500/60 hover:bg-white/[0.02]"
              >
                <Upload className="h-7 w-7 text-violet-400" />
                <span className="mt-3 text-sm font-semibold text-white">
                  {uploadedName || "Drop your video here"}
                </span>
                <span className="mt-1 text-xs text-zinc-500">
                  or click to upload
                </span>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5 text-[10px] font-semibold uppercase text-zinc-400">
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5">
                    MP4
                  </span>
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5">
                    MOV
                  </span>
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5">
                    AVI
                  </span>
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5">
                    WEBM
                  </span>
                  <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-violet-300">
                    up to 4K
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Describe what to edit */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121216] p-6">
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/20 text-sm font-bold text-violet-300">
                2
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">
                Describe what to edit
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Type a short instruction or toggle quick AI options.
              </p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#09090B] p-3">
                <textarea
                  rows={2}
                  value={stepPrompt}
                  onChange={(e) => setStepPrompt(e.target.value)}
                  className="w-full resize-none bg-transparent text-xs text-white focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between border-t border-white/[0.07] pt-2">
                  <span className="text-[11px] font-medium text-violet-300">
                    Auto mode
                  </span>
                  <button
                    type="button"
                    disabled={generatingStep}
                    onClick={handleGenerateFromSteps}
                    className="rounded-full bg-violet-600 px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-violet-500"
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
                          ? "border-violet-500/50 bg-violet-500/20 text-violet-200"
                          : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-white"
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
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121216] p-6">
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/20 text-sm font-bold text-violet-300">
                3
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">
                Get a fully edited video
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Review your finished short-form edit and export in up to 4K.
              </p>

              <ul className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-[#09090B] p-4 text-xs text-zinc-200">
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
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-white/10 text-zinc-500"
                      )}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                    <span className={cn(!line.on && "text-zinc-500")}>
                      {line.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleGenerateFromSteps}
              className="mt-6 flex w-full items-center justify-between rounded-full bg-white px-5 py-3 text-xs font-bold text-[#09090B] transition hover:bg-zinc-200"
            >
              <span>Ready to export · Open Editor</span>
              <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white">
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
    </div>
  );
}
