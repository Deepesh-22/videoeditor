"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Pause,
  Play,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { SAMPLE_PROJECTS, type ProjectSpec } from "@/lib/project-spec";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

interface OrbitalCardItem {
  id: string;
  creator: string;
  duration: string;
  tag: string;
  xPct: number;
  yPct: number;
  rotate: number;
  widthClass: string;
  bgGradient: string;
  accent: string;
  projectIndex: number;
  depth: number;
}

const ORBITAL_CARDS: OrbitalCardItem[] = [
  {
    id: "orb-1",
    creator: "Elena Rostova",
    duration: "0:42",
    tag: "Kinetic Hook",
    xPct: 18,
    yPct: 14,
    rotate: 16,
    widthClass: "w-28 sm:w-36",
    bgGradient: "linear-gradient(145deg, #6D1D26 0%, #1F0B12 100%)",
    accent: "#F43F5E",
    projectIndex: 0,
    depth: 1.2,
  },
  {
    id: "orb-2",
    creator: "Marcus Vance",
    duration: "0:38",
    tag: "SaaS Launch",
    xPct: 35,
    yPct: 15,
    rotate: -28,
    widthClass: "w-28 sm:w-36",
    bgGradient: "linear-gradient(145deg, #EF4444 0%, #18181B 68%, #38BDF8 100%)",
    accent: "#38BDF8",
    projectIndex: 1,
    depth: 1.5,
  },
  {
    id: "orb-3",
    creator: "Julian Sterling",
    duration: "0:28",
    tag: "4K Color LUT",
    xPct: 62,
    yPct: 12,
    rotate: -38,
    widthClass: "w-28 sm:w-36",
    bgGradient: "linear-gradient(145deg, #111827 0%, #7C2D12 100%)",
    accent: "#FB923C",
    projectIndex: 0,
    depth: 1.35,
  },
  {
    id: "orb-4",
    creator: "Sarah Jenkins",
    duration: "0:45",
    tag: "Auto Reframe",
    xPct: 75,
    yPct: 24,
    rotate: -14,
    widthClass: "w-24 sm:w-32",
    bgGradient: "linear-gradient(145deg, #E5E7EB 0%, #27272A 100%)",
    accent: "#A855F7",
    projectIndex: 2,
    depth: 0.9,
  },
  {
    id: "orb-5",
    creator: "AeroLens Films",
    duration: "0:31",
    tag: "Prism Motion",
    xPct: 24,
    yPct: 48,
    rotate: -8,
    widthClass: "w-24 sm:w-32",
    bgGradient: "linear-gradient(155deg, #F8FAFC 0%, #DC2626 88%)",
    accent: "#EF4444",
    projectIndex: 1,
    depth: 0.85,
  },
  {
    id: "orb-6",
    creator: "Aarav Studio",
    duration: "0:16",
    tag: "90+ Langs",
    xPct: 62,
    yPct: 45,
    rotate: 6,
    widthClass: "w-28 sm:w-36",
    bgGradient: "linear-gradient(135deg, #991B1B 0%, #1E1B4B 100%)",
    accent: "#FACC15",
    projectIndex: 2,
    depth: 1.4,
  },
  {
    id: "orb-7",
    creator: "Upward Reel",
    duration: "0:34",
    tag: "AI B-Roll",
    xPct: 9,
    yPct: 65,
    rotate: -22,
    widthClass: "w-32 sm:w-40",
    bgGradient: "linear-gradient(145deg, #09090B 0%, #B91C1C 100%)",
    accent: "#F87171",
    projectIndex: 0,
    depth: 1.1,
  },
  {
    id: "orb-8",
    creator: "Skyline Cut",
    duration: "0:24",
    tag: "Punch Zoom",
    xPct: 67,
    yPct: 64,
    rotate: 34,
    widthClass: "w-24 sm:w-32",
    bgGradient: "linear-gradient(145deg, #0284C7 0%, #0F172A 100%)",
    accent: "#38BDF8",
    projectIndex: 1,
    depth: 1.25,
  },
  {
    id: "orb-9",
    creator: "Launch Loop",
    duration: "0:20",
    tag: "URL → Video",
    xPct: 86,
    yPct: 58,
    rotate: 10,
    widthClass: "w-28 sm:w-36",
    bgGradient: "linear-gradient(145deg, #F1F5F9 0%, #EA580C 95%)",
    accent: "#EA580C",
    projectIndex: 1,
    depth: 1.0,
  },
];

const QUICK_CHIPS = [
  "Remove silences",
  "Find hooks",
  "90+ lang captions",
  "Motion graphics",
  "AI b-roll",
  "Auto zooms",
  "Cinema grade",
];

export function HeroOrbitalStage() {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { activeProject, setActiveProject, applySpecMutation } = useStudioStore();

  const [prompt, setPrompt] = useState("");
  const [selectedChips, setSelectedChips] = useState<string[]>([
    "Remove silences",
    "90+ lang captions",
    "Motion graphics",
  ]);
  const [pausedReels, setPausedReels] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMovingFast, setIsMovingFast] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const parallaxX = useTransform(smoothX, [-0.5, 0.5], [-26, 26]);
  const parallaxY = useTransform(smoothY, [-0.5, 0.5], [-20, 20]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (pausedReels || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (Math.abs(nx - mouseX.get()) > 0.05 || Math.abs(ny - mouseY.get()) > 0.05) {
      setIsMovingFast(true);
      window.setTimeout(() => setIsMovingFast(false), 260);
    }
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const toggleChip = (chip: string) => {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleOnePromptLaunch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt:
            prompt ||
            "Remove silences, optimize opening hook, add kinetic captions and motion graphics",
          selectedChips,
          currentSpec: activeProject,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applySpecMutation(data.updatedSpec, data.changeSummary, {
          role: "assistant",
          agentName: "HeavenClip",
          content: data.assistantMessage,
          toolCalls: data.toolCalls,
        });
      }
      router.push("/editor");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLocalFileUpload = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    const customSpec: ProjectSpec = {
      ...structuredClone(SAMPLE_PROJECTS[0]),
      id: `upload-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      creatorName: "Your Upload",
      sourceMedia: {
        ...SAMPLE_PROJECTS[0].sourceMedia,
        kind: "uploaded_video",
        videoUrl: objectUrl,
        fileName: file.name,
        detectedLanguage: "Auto-Detected (90+ Langs)",
      },
    };
    setActiveProject(customSpec, true);
    router.push("/editor");
  };

  return (
    <section className="mx-auto mt-3 w-full max-w-[1440px] px-3 sm:px-6">
      {/* Main Premotio Pure White Gallery Stage */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith("video/")) {
            handleLocalFileUpload(f);
          }
        }}
        className="relative min-h-[84vh] overflow-hidden rounded-[30px] border border-black/[0.06] bg-white px-5 pb-8 pt-10 shadow-[0_20px_70px_-25px_rgba(13,13,15,0.08)] sm:px-10 sm:pt-14"
      >
        {/* Top-Right Pause / Inspect Orbital Reels Control */}
        <div className="relative z-30 mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-[#F5F5F7]/90 px-3 py-1 font-mono text-[11px] text-[#52525B] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            ONE PROMPT · FULL VIDEO EDIT
          </span>

          <button
            type="button"
            onClick={() => setPausedReels((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#F5F5F7]/90 px-3 py-1 text-xs font-medium text-[#3F3F46] backdrop-blur-md transition hover:bg-black/[0.07]"
          >
            {pausedReels ? (
              <>
                <Play className="h-3 w-3 fill-current" /> Resume reels
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" /> Pause reels to inspect
              </>
            )}
          </button>
        </div>

        {/* FLOATING ORBITAL CREATOR CARDS LAYER (Behind Mix-Blend-Difference Headline!) */}
        <motion.div
          style={{ x: parallaxX, y: parallaxY }}
          className="pointer-events-none absolute inset-0 z-10 hidden md:block"
        >
          {ORBITAL_CARDS.map((card, idx) => (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => {
                setActiveProject(SAMPLE_PROJECTS[card.projectIndex], false);
                router.push("/editor");
              }}
              initial={{ opacity: 0, scale: 0.65, rotate: card.rotate - 12 }}
              animate={{
                opacity: 1,
                scale: 1,
                rotate: pausedReels
                  ? card.rotate
                  : [card.rotate - 2.5, card.rotate + 2.5, card.rotate - 2.5],
                y: pausedReels ? 0 : [0, -9 * card.depth, 0],
              }}
              transition={{
                opacity: { duration: 0.6, delay: idx * 0.05 },
                scale: { duration: 0.65, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] },
                rotate: {
                  duration: 6 + idx * 0.7,
                  repeat: pausedReels ? 0 : Infinity,
                  ease: "easeInOut",
                },
                y: {
                  duration: 4.8 + idx * 0.5,
                  repeat: pausedReels ? 0 : Infinity,
                  ease: "easeInOut",
                },
              }}
              style={{
                left: `${card.xPct}%`,
                top: `${card.yPct}%`,
                background: card.bgGradient,
              }}
              className={cn(
                "pointer-events-auto group absolute aspect-[4/5] rounded-[14px] p-2.5 text-left text-white transition-shadow duration-300 hover:z-30 hover:scale-110 focus:outline-none",
                card.widthClass,
                isMovingFast ? "prism-trail-active" : "prism-card-shadow"
              )}
            >
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: card.accent }}
                  />
                  <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[9px] text-white/90 backdrop-blur-sm">
                    {card.duration}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-white/70">
                    {card.tag}
                  </p>
                  <p className="truncate text-[11px] font-semibold leading-tight text-white">
                    {card.creator}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* MONUMENTAL PREMOTIO SPLIT HEADLINE WITH MIX-BLEND-DIFFERENCE CHROMATIC INVERSION */}
        <div className="relative z-20 pointer-events-none grid grid-cols-1 gap-6 pt-2 md:grid-cols-2 md:gap-4">
          <h1 className="text-[clamp(3.1rem,7.5vw,6.8rem)] font-medium leading-[0.93] tracking-[-0.05em] text-white mix-blend-difference">
            Shot raw
            <br />
            already
          </h1>

          <div className="md:text-right">
            <p
              aria-hidden="true"
              className="text-[clamp(3.1rem,7.5vw,6.8rem)] font-medium leading-[0.93] tracking-[-0.05em] text-white mix-blend-difference"
            >
              Now make
              <br />
              it (move)
            </p>
          </div>
        </div>

        {/* CENTER INTERACTIVE ONE-PROMPT COMPOSER & DROP VIDEO DOCK */}
        <div className="relative z-30 mx-auto mt-12 max-w-2xl md:mt-24">
          <form
            onSubmit={handleOnePromptLaunch}
            className="rounded-[26px] border border-black/[0.09] bg-white/90 p-3 shadow-[0_24px_60px_-15px_rgba(13,13,15,0.16)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-2 px-2 pt-1">
              <Wand2 className="h-4 w-4 shrink-0 text-violet-600" />
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Turn my raw video into a punchy 9:16 Reel with Hinglish captions & stat cards…"
                className="w-full bg-transparent py-2 text-sm font-medium text-[#0D0D0F] placeholder:text-[#86868B] focus:outline-none sm:text-[15px]"
              />
            </div>

            {/* Toggleable HeavenClip Capability Chips */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 px-1.5">
              {QUICK_CHIPS.map((chip) => {
                const active = selectedChips.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleChip(chip)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all",
                      active
                        ? "bg-[#0D0D0F] text-white shadow-sm"
                        : "bg-[#F5F5F7] text-[#52525B] hover:bg-black/[0.07] hover:text-[#0D0D0F]"
                    )}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Bottom Composer Bar: Upload 4K Video + Auto Badge + Start Editing */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5 px-1">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleLocalFileUpload(file);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:bg-black/[0.07]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Drop raw video (up to 4K)</span>
                </button>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-700">
                  <Sparkles className="h-3 w-3" /> Auto 90+ langs
                </span>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="group inline-flex items-center gap-2 rounded-full bg-[#0D0D0F] px-5 py-2 text-xs font-semibold text-white transition hover:bg-black disabled:opacity-60 sm:text-sm"
              >
                <span>{isGenerating ? "Building edit…" : "Start editing"}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </form>
        </div>

        {/* BOTTOM ASYMMETRIC 3-COLUMN SWISS EDITORIAL MICRO-COPY (Exact Premotio Layout) */}
        <div className="relative z-20 mt-14 grid grid-cols-1 gap-6 pt-6 text-[13.5px] leading-[1.38] text-[#1D1D1F] sm:grid-cols-3 md:mt-20 md:px-12">
          <p className="max-w-[270px] font-medium">
            HeavenClip turns raw footage into polished motion — without sending
            you into a manual timeline.
          </p>
          <p className="max-w-[260px] font-medium">
            Drop in your clip. Describe the edit in one prompt. Take it as far
            as you want.
          </p>
          <div className="flex items-end sm:justify-end">
            <span className="font-medium text-[#0D0D0F]">
              No account required · MP4, MOV & WebM
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
