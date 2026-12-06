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
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
        {/* 1. HERO */}
        <section className="text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-4 py-1 text-xs font-medium text-[#111111] shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
            <Sparkles className="h-3.5 w-3.5 text-[#D9232E]" />
            <span>Ready in minutes · No setup · Your brand, automatic</span>
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-medium leading-[0.96] tracking-[-0.045em] text-[#111111] sm:text-[68px]">
            Paste your link.
            <br />
            Get your <span className="font-normal">(launch)</span> video.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base text-[#111111]/60 sm:text-lg">
            Our agent reads your website. Then it builds a launch video that
            looks like you.
          </p>

          <form
            onSubmit={(e) => handleGenerateAndOpen(e)}
            className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-[24px] border border-black/[0.08] bg-white p-2 shadow-[0_18px_50px_-22px_rgba(0,0,0,0.1)] sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3.5 py-2">
              <Globe className="h-4 w-4 shrink-0 text-[#111111]/55" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="yourwebsite.com"
                className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#111111]/40 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#27272A]"
            >
              <span>
                {analyzing ? "Studying site…" : "Make my launch video"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#111111]/50">
            <span>Try sample:</span>
            {["linear.app", "stripe.com", "vercel.com", "figma.com"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setUrl(d)}
                className={cn(
                  "rounded-full border px-3 py-0.5 font-medium transition",
                  url === d
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-black/10 bg-white text-[#111111]/70 hover:text-[#111111]"
                )}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-[28px] border border-black/[0.1] bg-[#050506] p-2.5 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.35)]">
            <StageRenderer spec={spec} currentTimeSec={playhead} />
          </div>
        </section>

        {/* 2. HOW IT WORKS (4 STEPS) */}
        <section className="mt-24">
          <div className="text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[48px]">
              A link in. A launch video <span className="font-normal">(out)</span>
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
                className="rounded-[26px] border border-black/[0.08] bg-white p-6 shadow-[0_16px_45px_-24px_rgba(0,0,0,0.08)]"
              >
                <span className="font-mono text-xs font-medium text-[#111111]/45">
                  {s.n}
                </span>
                <h3 className="mt-3 text-lg font-medium tracking-[-0.025em] text-[#111111]">
                  {s.t}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#111111]/60">
                  {s.d}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ZERO SETUP COMPARISON */}
        <section className="mt-24">
          <div className="text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
              Zero setup
            </p>
            <h2 className="mt-2 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[48px]">
              No Claude to connect. Nothing to <span className="font-normal">(set up)</span>
            </h2>
            <p className="mt-2.5 text-sm text-[#111111]/60">
              Other tools make you connect accounts first. We skip all of it.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border border-black/[0.08] bg-white p-7 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)]">
              <p className="text-sm font-medium text-[#111111]/55">
                Other AI video tools
              </p>
              <ul className="mt-5 space-y-3 text-sm text-[#111111]/65">
                {[
                  "Connect an AI account first",
                  "Set up plugins and tools",
                  "Write long prompts",
                  "Record or upload your own footage",
                  "Fix colours and fonts by hand",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-3">
                    <X className="h-4 w-4 shrink-0 text-[#D9232E]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[28px] border border-black bg-[#050506] p-7 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.35)]">
              <p className="text-sm font-medium text-white/60">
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
                    <Check className="h-4 w-4 shrink-0 text-white" />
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
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
              Your brand, automatic
            </p>
            <h2 className="mt-2 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[48px]">
              It already knows how you <span className="font-normal">(look)</span>
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[26px] border border-black/[0.08] bg-white p-6 shadow-[0_16px_45px_-24px_rgba(0,0,0,0.08)]">
              <div className="flex gap-2">
                <span
                  className="h-6 w-6 rounded-full border border-black/15"
                  style={{
                    backgroundColor:
                      spec.launchConfig?.brandKit.primaryHex || "#111111",
                  }}
                />
                <span
                  className="h-6 w-6 rounded-full border border-black/15"
                  style={{
                    backgroundColor:
                      spec.launchConfig?.brandKit.surfaceHex || "#09090B",
                  }}
                />
                <span
                  className="h-6 w-6 rounded-full border border-black/15"
                  style={{ backgroundColor: customMutedHex }}
                />
              </div>
              <h3 className="mt-4 text-lg font-medium tracking-[-0.025em] text-[#111111]">
                Colours
              </h3>
              <p className="mt-1.5 text-sm text-[#111111]/60">
                Your real brand colours, picked from your site and ready to edit
                with hex codes.
              </p>
            </div>

            <div className="rounded-[26px] border border-black/[0.08] bg-white p-6 shadow-[0_16px_45px_-24px_rgba(0,0,0,0.08)]">
              <span className="text-2xl font-semibold tracking-[-0.04em] text-[#111111]">
                Aa
              </span>
              <h3 className="mt-3 text-lg font-medium tracking-[-0.025em] text-[#111111]">
                Fonts
              </h3>
              <p className="mt-1.5 text-sm text-[#111111]/60">
                The typefaces your site uses, matched in your video. Swap them
                any time.
              </p>
            </div>

            <div className="rounded-[26px] border border-black/[0.08] bg-white p-6 shadow-[0_16px_45px_-24px_rgba(0,0,0,0.08)]">
              <Sparkles className="h-6 w-6 text-[#D9232E]" />
              <h3 className="mt-4 text-lg font-medium tracking-[-0.025em] text-[#111111]">
                Content
              </h3>
              <p className="mt-1.5 text-sm text-[#111111]/60">
                Your headline, benefits, numbers and logo, turned into scenes
                automatically.
              </p>
            </div>
          </div>
        </section>

        {/* 5. ALL 25 LAUNCH STYLES */}
        <section className="mt-24">
          <div className="text-center">
            <h2 className="text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[48px]">
              Your idea, in its launch <span className="font-normal">(era)</span>
            </h2>
            <p className="mt-2.5 text-sm text-[#111111]/60">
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
                    "cursor-pointer rounded-[22px] border p-4 transition",
                    active
                      ? "border-[#111111] bg-[#050506] text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)]"
                      : "border-black/[0.08] bg-white text-[#111111] hover:border-black/25"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: st.accentHex }}
                    />
                    <span
                      className={cn(
                        "text-[10px] font-medium",
                        active ? "text-white/60" : "text-[#111111]/50"
                      )}
                    >
                      {st.tag}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold tracking-[-0.02em]">
                    {st.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-1 line-clamp-2 text-[11px]",
                      active ? "text-white/65" : "text-[#111111]/55"
                    )}
                  >
                    {st.vibe}
                  </p>
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      handleGenerateAndOpen(undefined, st.id);
                    }}
                    className={cn(
                      "mt-3 w-full rounded-full py-1.5 text-[11px] font-medium transition",
                      active
                        ? "bg-white text-[#111111] hover:bg-zinc-200"
                        : "bg-[#F7F7F5] text-[#111111] hover:bg-[#111111] hover:text-white"
                    )}
                  >
                    Use this style
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. FULL CONTROL SCENE PREVIEW */}
        <section className="mt-24 grid grid-cols-1 items-center gap-8 rounded-[32px] border border-black/[0.08] bg-white p-7 shadow-[0_20px_60px_-28px_rgba(0,0,0,0.08)] sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
              Full control
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-[-0.04em] text-[#111111] sm:text-4xl">
              You stay in <span className="font-normal">(control)</span>
            </h2>
            <p className="mt-2.5 text-sm text-[#111111]/60">
              Every word, colour, font, picture and sound can be changed. Or
              leave it as it is. It’s your call.
            </p>

            <ul className="mt-5 space-y-2 text-sm text-[#111111]/80">
              {[
                "Edit any scene in one click",
                "Any colour, with a hex code",
                "Your own fonts and pictures",
                "Music and sound effects, built in",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#111111]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] border border-black/[0.08] bg-[#F7F7F5] p-5 lg:col-span-6">
            <p className="font-mono text-xs text-[#111111]/55">
              Scene 2 · Big headline
            </p>
            <input
              type="text"
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              className="mt-2 w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-[#111111]/60">Subheadline hex</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#111111]">
                  {customMutedHex}
                </span>
                <input
                  type="color"
                  value={customMutedHex}
                  onChange={(e) => setCustomMutedHex(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded border border-black/15 bg-white"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 7. ONE-TIME $5 LAUNCH VIDEO PRICING */}
        <section className="mx-auto mt-24 max-w-md text-center">
          <div className="rounded-[28px] border border-black bg-[#050506] p-8 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.38)]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#111111]">
              50% OFF · Limited Offer
            </span>
            <h3 className="mt-4 text-2xl font-medium tracking-[-0.03em] text-white">
              Launch Video
            </h3>
            <p className="mt-1 text-xs text-white/60">
              Pay once for each video. No subscription.
            </p>

            <div className="mt-5 flex items-baseline justify-center gap-2">
              <span className="text-xl text-white/35 line-through">$10</span>
              <span className="text-5xl font-semibold tracking-[-0.04em] text-white">
                $5
              </span>
              <span className="text-sm text-white/60">/ per launch video</span>
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-white/12 pt-5 text-left text-sm text-white/85">
              {[
                "AI builds your launch video for you",
                "Built from your website link",
                "Edit every word, colour, font and picture",
                "Music and sound effects included",
                "Download in HD, ready to post",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => handleGenerateAndOpen()}
              className="mt-7 w-full rounded-full bg-white py-3 text-sm font-medium text-[#111111] transition hover:bg-zinc-200"
            >
              Make my launch video
            </button>
          </div>
        </section>

        {/* 8. LAUNCH FAQ */}
        <section className="mx-auto mt-24 max-w-3xl">
          <h2 className="text-center text-3xl font-medium tracking-[-0.045em] text-[#111111] sm:text-[44px]">
            Questions, <span className="font-normal">(answered)</span>
          </h2>
          <div className="mt-8 divide-y divide-black/[0.07] rounded-[28px] border border-black/[0.08] bg-white px-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:px-8">
            {LAUNCH_FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="text-base font-medium tracking-[-0.015em] text-[#111111]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#111111]/45 transition-transform",
                        open && "rotate-180 text-[#111111]"
                      )}
                    />
                  </button>
                  {open && (
                    <p className="mt-3 text-sm leading-relaxed text-[#111111]/65">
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
