"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, Sparkles } from "lucide-react";
import { KineticScrollHeading } from "./KineticScrollHeading";
import { StageRenderer } from "@/components/studio/StageRenderer";
import {
  extractBrandFromUrl,
  LAUNCH_STYLE_PRESETS,
} from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

const QUICK_URLS = [
  "linear.app",
  "stripe.com",
  "premotio.com",
  "vercel.com",
  "heavenclip.com",
];

export function LaunchVideoSection() {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();
  const [urlInput, setUrlInput] = useState("linear.app");
  const [styleId, setStyleId] = useState("studio");
  const [playhead, setPlayhead] = useState(1.0);

  const previewSpec = extractBrandFromUrl(urlInput, styleId);
  const brand = previewSpec.launchConfig?.brandKit;

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlayhead((t) => (t + 0.16 >= previewSpec.durationSec ? 0.2 : t + 0.16));
    }, 150);
    return () => window.clearInterval(id);
  }, [previewSpec.durationSec]);

  const handleOpenInStudio = () => {
    setActiveProject(previewSpec, true);
    router.push("/editor");
  };

  return (
    <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <KineticScrollHeading
        eyebrow="HeavenClip Launch · Zero Setup"
        beforeText="Paste your link. Get your"
        accentParenthetical="launch"
        afterText="video"
      />

      <div className="mt-12 rounded-[30px] border border-black/[0.06] bg-white p-6 shadow-[0_20px_70px_-28px_rgba(13,13,15,0.08)] sm:p-10">
        {/* Top URL Bar + Demo Domain Chips */}
        <div className="mx-auto max-w-2xl">
          <div className="flex flex-col gap-2 rounded-2xl border border-black/10 bg-[#F5F5F7] p-2 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2 px-3 py-1.5">
              <Globe className="h-4 w-4 shrink-0 text-[#52525B]" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste any website URL (e.g. yourstartup.com)"
                className="w-full bg-transparent text-sm font-medium text-[#0D0D0F] placeholder:text-[#86868B] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleOpenInStudio}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D0D0F] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black sm:text-sm"
            >
              <span>Make my launch video</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <span className="font-mono text-[11px] text-[#6E6E73]">Try sample URL:</span>
            {QUICK_URLS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUrlInput(u)}
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-mono text-[11px] transition",
                  urlInput === u
                    ? "bg-[#0D0D0F] text-white"
                    : "bg-[#F5F5F7] text-[#52525B] hover:bg-black/[0.08]"
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Live Extracted Brand Kit + 16:9 Launch Stage */}
        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Automatic Brand Kit Cards (Colours, Fonts Aa, Content) */}
          <div className="space-y-3 lg:col-span-4">
            <div className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E73]">
                01 · Extracted Colours
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[brand?.primaryHex, brand?.surfaceHex, brand?.mutedHex].map(
                  (hex, idx) =>
                    hex && (
                      <span
                        key={`${hex}-${idx}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#0D0D0F] shadow-sm"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    )
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7] p-4">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E73]">
                  02 · Matched Typography
                </p>
                <span className="text-xl font-bold tracking-tight text-[#0D0D0F]">
                  Aa
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-[#0D0D0F]">
                {brand?.headingFont.replace(" Variable", "")}
              </p>
              <p className="text-xs text-[#6E6E73]">
                Picked from your site — swap any time in 1 click.
              </p>
            </div>

            <div className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E73]">
                03 · 25 Launch Styles Included
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {LAUNCH_STYLE_PRESETS.slice(0, 8).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setStyleId(preset.id)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium transition",
                      styleId === preset.id
                        ? "bg-[#0D0D0F] text-white"
                        : "bg-white text-[#3F3F46] hover:bg-black/5"
                    )}
                  >
                    {preset.name.replace(" Launch", "")}
                  </button>
                ))}
              </div>
              <Link
                href="/launch-video"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0D0D0F] hover:underline"
              >
                Explore all 25 Launch Styles ($5 or included) <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Right: Live Branded Launch Video Stage */}
          <div className="lg:col-span-8">
            <StageRenderer spec={previewSpec} currentTimeSec={playhead} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6E73]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                No Claude account to connect · No plugins · Ready in minutes
              </span>
              <Link
                href="/launch-video"
                className="font-semibold text-[#0D0D0F] hover:underline"
              >
                Full Launch Video Builder →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
