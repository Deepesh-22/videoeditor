"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Globe, Sparkles, X } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";
import { StageRenderer } from "@/components/studio/StageRenderer";
import {
  extractBrandFromUrl,
  LAUNCH_STYLE_PRESETS,
} from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

export default function LaunchVideoPage() {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();

  const [url, setUrl] = useState("linear.app");
  const [selectedStyle, setSelectedStyle] = useState("studio");
  const [customHeadline, setCustomHeadline] = useState(
    "Launch your product like it matters."
  );
  const [customMutedHex, setCustomMutedHex] = useState("#A1A1AA");
  const [analyzing, setAnalyzing] = useState(false);
  const [playhead, setPlayhead] = useState(3.8);

  const spec = extractBrandFromUrl(url, selectedStyle);
  if (spec.launchConfig) {
    spec.launchConfig.brandKit.mutedHex = customMutedHex;
    if (spec.launchConfig.scenes[1]) {
      spec.launchConfig.scenes[1].headline = customHeadline;
    }
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlayhead((t) => (t + 0.16 >= spec.durationSec ? 0.2 : t + 0.16));
    }, 150);
    return () => window.clearInterval(id);
  }, [spec.durationSec]);

  const handleGenerateAndOpen = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setAnalyzing(true);
    try {
      const res = await fetch("/api/launch-video/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, styleId: selectedStyle }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveProject(data.projectSpec, true);
      } else {
        setActiveProject(spec, true);
      }
      router.push("/editor");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
        {/* HERO */}
        <section className="rounded-[30px] border border-black/[0.06] bg-white p-6 text-center shadow-sm sm:p-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#0D0D0F]">
            <Sparkles className="h-3 w-3 text-violet-600" />
            Ready in minutes · Zero setup · Your brand automatic
          </span>

          <h1 className="mx-auto mt-5 max-w-4xl text-[clamp(2.5rem,6vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-[#0D0D0F]">
            Paste your link.
            <br />
            Get your (launch) video.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm font-medium text-[#52525B] sm:text-base">
            Our agent reads your website — colours, typefaces, copy, and metrics
            — then builds a 60 FPS launch film that looks unmistakably like you.
          </p>

          <form
            onSubmit={handleGenerateAndOpen}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-black/15 bg-[#F5F5F7] p-2 sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2 px-3 py-2">
              <Globe className="h-4 w-4 text-[#52525B]" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://yourwebsite.com"
                className="w-full bg-transparent text-sm font-medium text-[#0D0D0F] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D0D0F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
            >
              <span>
                {analyzing ? "Studying brand…" : "Make my launch video"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Live Stage Preview */}
          <div className="mx-auto mt-10 max-w-3xl">
            <StageRenderer spec={spec} currentTimeSec={playhead} />
          </div>
        </section>

        {/* 4-STEP HOW IT WORKS */}
        <section className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              n: "01",
              t: "Paste your link",
              d: "Drop your website address. That is all we need to start.",
            },
            {
              n: "02",
              t: "Agent studies your site",
              d: "Reads your hex colours, fonts (Aa), words and logo like a motion designer.",
            },
            {
              n: "03",
              t: "Pick from 25 launch styles",
              d: "Your brand kit is already injected inside every single style.",
            },
            {
              n: "04",
              t: "Fine-tune & export HD/4K",
              d: "Change any scene, word, hex colour or sound, then export.",
            },
          ].map((s) => (
            <div
              key={s.n}
              className="rounded-[26px] border border-black/[0.06] bg-white p-6"
            >
              <span className="font-mono text-xs text-[#86868B]">{s.n}</span>
              <h3 className="mt-4 text-lg font-semibold text-[#0D0D0F]">
                {s.t}
              </h3>
              <p className="mt-1.5 text-sm text-[#52525B]">{s.d}</p>
            </div>
          ))}
        </section>

        {/* NO CLAUDE TO CONNECT COMPARISON */}
        <section className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[28px] border border-black/[0.06] bg-white p-8">
            <p className="font-mono text-xs uppercase text-[#86868B]">
              Other AI Video Tools
            </p>
            <ul className="mt-5 space-y-3 text-sm text-[#52525B]">
              {[
                "Connect an external Claude / API account first",
                "Set up Remotion plugins and local CLI tools",
                "Write 400-word motion prompts by hand",
                "Record and crop screenshots manually",
                "Fix mismatched brand colours & fonts by hand",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <X className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[28px] bg-[#0D0D0F] p-8 text-white">
            <p className="font-mono text-xs uppercase text-violet-300">
              HeavenClip Launch
            </p>
            <ul className="mt-5 space-y-3 text-sm text-white/90">
              {[
                "Paste a link. That is it.",
                "No external AI account to connect",
                "Zero prompts required to get started",
                "Visuals, copy & metrics structured automatically",
                "Exact brand hex codes & fonts picked up for you",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ALL 25 LAUNCH STYLES INTERACTIVE GALLERY */}
        <section className="mt-24">
          <div className="text-center">
            <span className="font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
              25 Handcrafted Brand Presets
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#0D0D0F] sm:text-5xl">
              Your idea, in its launch era
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              Click any style below to preview your URL live above, or open
              straight in the Studio.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {LAUNCH_STYLE_PRESETS.map((style) => {
              const isSelected = selectedStyle === style.id;
              return (
                <div
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={cn(
                    "group cursor-pointer rounded-[22px] border p-4 transition-all hover:-translate-y-0.5",
                    isSelected
                      ? "border-[#0D0D0F] bg-white ring-2 ring-[#0D0D0F] shadow-lg"
                      : "border-black/[0.07] bg-white hover:shadow-md"
                  )}
                >
                  <div
                    className="flex h-24 flex-col justify-between rounded-2xl p-3 border border-black/10"
                    style={{
                      backgroundColor: style.bgHex,
                      color: style.textHex,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: style.accentHex }}
                      />
                      <span className="font-mono text-[9px] opacity-70">
                        {style.tempoBpm} BPM
                      </span>
                    </div>
                    <p className="text-xs font-bold tracking-tight">
                      {style.name}
                    </p>
                  </div>

                  <p className="mt-3 text-xs font-medium text-[#52525B]">
                    {style.vibe}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const chosen = extractBrandFromUrl(url, style.id);
                      setActiveProject(chosen, true);
                      router.push("/editor");
                    }}
                    className="mt-3 w-full rounded-full bg-[#F5F5F7] py-1.5 text-[11px] font-semibold text-[#0D0D0F] transition group-hover:bg-[#0D0D0F] group-hover:text-white"
                  >
                    Use this style →
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* FULL CONTROL SCENE TWEAKER + $5 ONE-TIME PRICING */}
        <section className="mt-24 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-[28px] border border-black/[0.06] bg-white p-8 lg:col-span-7">
            <span className="font-mono text-xs uppercase text-[#6E6E73]">
              Scene 2 · Big Headline Control
            </span>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#0D0D0F]">
              You stay in control of every word & hex code
            </h3>
            <p className="mt-1 text-sm text-[#52525B]">
              Try editing Scene 2’s headline or secondary hex colour right here
              — the preview stage above updates live.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-xs text-[#6E6E73]">
                  Headline Copy
                </label>
                <input
                  type="text"
                  value={customHeadline}
                  onChange={(e) => setCustomHeadline(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-sm font-semibold text-[#0D0D0F] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <label className="block font-mono text-xs text-[#6E6E73]">
                    Subheadline Hex
                  </label>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-black/15 bg-[#F5F5F7] px-3 py-1.5">
                    <input
                      type="color"
                      value={customMutedHex}
                      onChange={(e) => setCustomMutedHex(e.target.value)}
                      className="h-6 w-6 cursor-pointer rounded border-0"
                    />
                    <span className="font-mono text-xs font-semibold">
                      {customMutedHex.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] border border-[#0D0D0F] bg-white p-8 shadow-xl lg:col-span-5">
            <div>
              <span className="rounded-full bg-violet-100 px-3 py-1 font-mono text-[11px] font-semibold text-violet-800">
                50% OFF · Pay Once, No Subscription
              </span>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-2xl text-[#86868B] line-through">$10</span>
                <span className="text-5xl font-bold tracking-tight text-[#0D0D0F]">
                  $5
                </span>
                <span className="text-xs text-[#6E6E73]">/ launch video</span>
              </div>
              <ul className="mt-6 space-y-2.5 text-sm text-[#27272A]">
                {[
                  "AI builds your launch video from your website URL",
                  "All 25 Launch Styles unlocked",
                  "Edit every word, hex colour, font & screenshot",
                  "Royalty-free music & transition SFX included",
                  "Download in HD / 4K, ready to post",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#0D0D0F]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleGenerateAndOpen()}
              className="mt-8 w-full rounded-full bg-[#0D0D0F] py-3.5 text-sm font-semibold text-white transition hover:bg-black"
            >
              Make my launch video →
            </button>
          </div>
        </section>
      </main>

      <ObsidianFooter />
    </div>
  );
}
