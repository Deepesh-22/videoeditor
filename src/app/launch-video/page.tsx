"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronDown, Globe, Sparkles, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StageRenderer } from "@/components/studio/StageRenderer";
import {
  extractBrandFromUrl,
  LAUNCH_STYLE_PRESETS,
} from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

const LAUNCH_FAQS = [
  {
    q: "How does HeavenClip Launch work?",
    a: "Just paste your website link. Our AI agent studies your brand, including its colours, fonts, logo, and content, then builds a launch video using your website as the starting point.",
  },
  {
    q: "Do I need to write prompts or connect AI tools?",
    a: "No. HeavenClip Launch handles the process for you. You don't need to connect an AI account, configure plugins, or write long prompts. Just paste your link and choose a launch style.",
  },
  {
    q: "Can I customize the generated video?",
    a: "Yes. You can edit scenes, text, colours, fonts, pictures, music, and sound effects. You stay in control of the final video.",
  },
  {
    q: "How much does a launch video cost?",
    a: "Each launch video costs $5, with a one-time payment and no subscription. Your finished video can be downloaded in HD, ready to share.",
  },
];

export default function LaunchVideoPage() {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();

  const [url, setUrl] = useState("linear.app");
  const [selectedStyle, setSelectedStyle] = useState("bold");
  const [customHeadline, setCustomHeadline] = useState(
    "Launch your product like it matters"
  );
  const [customMutedHex, setCustomMutedHex] = useState("#A1A1AA");
  const [analyzing, setAnalyzing] = useState(false);
  const [playhead, setPlayhead] = useState(3.8);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const spec = useMemo(
    () =>
      extractBrandFromUrl(url, selectedStyle, {
        headlineOverride: customHeadline,
        mutedHexOverride: customMutedHex,
        stableId: true,
      }),
    [url, selectedStyle, customHeadline, customMutedHex]
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlayhead((t) => (t + 0.16 >= spec.durationSec ? 0.2 : t + 0.16));
    }, 150);
    return () => window.clearInterval(id);
  }, [spec.durationSec]);

  const handleGenerateAndOpen = async (
    e?: React.FormEvent,
    overrideStyle?: string
  ) => {
    e?.preventDefault();
    setAnalyzing(true);
    const chosen = overrideStyle || selectedStyle;
    try {
      const res = await fetch("/api/launch-video/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          styleId: chosen,
          customHeadline,
          customMutedHex,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveProject(data.projectSpec, true);
      } else {
        setActiveProject(
          extractBrandFromUrl(url, chosen, {
            headlineOverride: customHeadline,
            mutedHexOverride: customMutedHex,
          }),
          true
        );
      }
      router.push("/editor");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="heaven-hero-glow mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        {/* 1. HERO */}
        <section className="text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ready in minutes · No setup · Your brand, automatic</span>
          </div>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Paste your link.{" "}
            <span className="bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
              Get your launch video.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base text-zinc-400 sm:text-lg">
            Our agent reads your website. Then it builds a launch video that
            looks like you.
          </p>

          <form
            onSubmit={(e) => handleGenerateAndOpen(e)}
            className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/15 bg-[#121216] p-2 sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
              <Globe className="h-4 w-4 shrink-0 text-violet-400" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="yourwebsite.com"
                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
            >
              <span>
                {analyzing ? "Studying site…" : "Make my launch video"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-zinc-500">
            <span>Try sample:</span>
            {["linear.app", "stripe.com", "vercel.com", "figma.com"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setUrl(d)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 transition",
                  url === d
                    ? "border-violet-500/50 bg-violet-500/20 text-violet-200"
                    : "border-white/10 bg-[#121216] text-zinc-400 hover:text-white"
                )}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl">
            <StageRenderer spec={spec} currentTimeSec={playhead} />
          </div>
        </section>

        {/* 2. HOW IT WORKS (4 STEPS) */}
        <section className="mt-24">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              A link in. A launch video out.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                n: "01",
                t: "Paste your link",
                d: "Drop your website address. That is all we need to start.",
              },
              {
                n: "02",
                t: "Our agent studies your site",
                d: "It reads your colours, fonts, words and logo, the way a designer would.",
              },
              {
                n: "03",
                t: "Pick a launch style",
                d: "Choose from 25 styles. Your brand is already inside every one.",
              },
              {
                n: "04",
                t: "Fine-tune and export",
                d: "Change any scene, word, colour or sound. Then export your video.",
              },
            ].map((s) => (
              <div
                key={s.n}
                className="rounded-3xl border border-white/10 bg-[#121216] p-6"
              >
                <span className="font-mono text-xs font-bold text-violet-400">
                  {s.n}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {s.d}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ZERO SETUP COMPARISON */}
        <section className="mt-24">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Zero setup
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              No Claude to connect. Nothing to set up.
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Other tools make you connect accounts first. We skip all of it.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-[#121216] p-7">
              <p className="text-sm font-semibold text-zinc-400">
                Other AI video tools
              </p>
              <ul className="mt-5 space-y-3 text-sm text-zinc-400">
                {[
                  "Connect an AI account first",
                  "Set up plugins and tools",
                  "Write long prompts",
                  "Record or upload your own footage",
                  "Fix colours and fonts by hand",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-3">
                    <X className="h-4 w-4 shrink-0 text-red-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-violet-500/40 bg-gradient-to-b from-[#1B1630] to-[#121216] p-7">
              <p className="text-sm font-semibold text-violet-300">
                HeavenClip Launch
              </p>
              <ul className="mt-5 space-y-3 text-sm text-white">
                {[
                  "Paste a link. That is it",
                  "No AI account to connect",
                  "No prompt to write",
                  "We handle the visuals for you",
                  "Your brand is picked up for you",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-3">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 4. AUTO BRAND EXTRACTION */}
        <section className="mt-24">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Your brand, automatic
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              It already knows how you look.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-[#121216] p-6">
              <div className="flex gap-2">
                <span
                  className="h-6 w-6 rounded-full border border-white/20"
                  style={{
                    backgroundColor:
                      spec.launchConfig?.brandKit.primaryHex || "#8B5CF6",
                  }}
                />
                <span
                  className="h-6 w-6 rounded-full border border-white/20"
                  style={{
                    backgroundColor:
                      spec.launchConfig?.brandKit.surfaceHex || "#09090B",
                  }}
                />
                <span
                  className="h-6 w-6 rounded-full border border-white/20"
                  style={{ backgroundColor: customMutedHex }}
                />
              </div>
              <h3 className="mt-4 text-lg font-bold text-white">Colours</h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Your real brand colours, picked from your site and ready to edit
                with hex codes.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#121216] p-6">
              <span className="text-2xl font-extrabold text-violet-400">Aa</span>
              <h3 className="mt-3 text-lg font-bold text-white">Fonts</h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                The typefaces your site uses, matched in your video. Swap them
                any time.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#121216] p-6">
              <Sparkles className="h-6 w-6 text-violet-400" />
              <h3 className="mt-4 text-lg font-bold text-white">Content</h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Your headline, benefits, numbers and logo, turned into scenes
                automatically.
              </p>
            </div>
          </div>
        </section>

        {/* 5. ALL 25 LAUNCH STYLES */}
        <section className="mt-24">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Your idea, in its launch era.
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Click any of the 25 styles to preview or launch straight into the
              editor.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {LAUNCH_STYLE_PRESETS.map((st) => {
              const active = selectedStyle === st.id;
              return (
                <div
                  key={st.id}
                  onClick={() => setSelectedStyle(st.id)}
                  className={cn(
                    "cursor-pointer rounded-2xl border p-4 transition",
                    active
                      ? "border-violet-500 bg-violet-500/15"
                      : "border-white/10 bg-[#121216] hover:border-white/25"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: st.accentHex }}
                    />
                    <span className="text-[10px] font-medium text-zinc-400">
                      {st.tag}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-white">
                    {st.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] text-zinc-400">
                    {st.vibe}
                  </p>
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      handleGenerateAndOpen(undefined, st.id);
                    }}
                    className="mt-3 w-full rounded-full border border-white/15 bg-white/[0.06] py-1.5 text-[11px] font-semibold text-white transition hover:bg-white hover:text-[#09090B]"
                  >
                    Use this style
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. FULL CONTROL SCENE PREVIEW */}
        <section className="mt-24 grid grid-cols-1 items-center gap-8 rounded-3xl border border-white/10 bg-[#121216] p-7 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Full control
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              You stay in control.
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Every word, colour, font, picture and sound can be changed. Or
              leave it as it is. It’s your call.
            </p>

            <ul className="mt-5 space-y-2 text-sm text-zinc-300">
              {[
                "Edit any scene in one click",
                "Any colour, with a hex code",
                "Your own fonts and pictures",
                "Music and sound effects, built in",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-violet-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#09090B] p-5 lg:col-span-6">
            <p className="font-mono text-xs text-zinc-400">
              Scene 2 · Big headline
            </p>
            <input
              type="text"
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#14141A] px-3.5 py-2.5 text-sm font-semibold text-white focus:border-violet-500 focus:outline-none"
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Subheadline hex</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-zinc-300">
                  {customMutedHex}
                </span>
                <input
                  type="color"
                  value={customMutedHex}
                  onChange={(e) => setCustomMutedHex(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded border border-white/20 bg-transparent"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 7. ONE-TIME $5 LAUNCH VIDEO PRICING */}
        <section className="mx-auto mt-24 max-w-md text-center">
          <div className="rounded-3xl border border-violet-500/50 bg-gradient-to-b from-[#1B1630] to-[#121216] p-8 shadow-[0_0_50px_-15px_rgba(139,92,246,0.35)]">
            <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-300">
              50% OFF · Limited Offer
            </span>
            <h3 className="mt-4 text-2xl font-bold text-white">Launch Video</h3>
            <p className="mt-1 text-xs text-zinc-400">
              Pay once for each video. No subscription.
            </p>

            <div className="mt-5 flex items-baseline justify-center gap-2">
              <span className="text-xl text-zinc-500 line-through">$10</span>
              <span className="text-5xl font-extrabold text-white">$5</span>
              <span className="text-sm text-zinc-400">/ per launch video</span>
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-left text-sm text-zinc-200">
              {[
                "AI builds your launch video for you",
                "Built from your website link",
                "Edit every word, colour, font and picture",
                "Music and sound effects included",
                "Download in HD, ready to post",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-violet-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => handleGenerateAndOpen()}
              className="mt-7 w-full rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
            >
              Make my launch video
            </button>
          </div>
        </section>

        {/* 8. LAUNCH FAQ */}
        <section className="mx-auto mt-24 max-w-3xl">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white">
            Questions, answered.
          </h2>
          <div className="mt-8 divide-y divide-white/10 rounded-3xl border border-white/10 bg-[#121216] px-6">
            {LAUNCH_FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="text-base font-semibold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-zinc-400 transition-transform",
                        open && "rotate-180 text-white"
                      )}
                    />
                  </button>
                  {open && (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
