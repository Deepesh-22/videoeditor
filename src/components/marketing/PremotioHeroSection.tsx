"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Upload, Wand2 } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
import { SAMPLE_PROJECTS } from "@/lib/project-spec";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

export const HERO_CAPABILITIES = [
  "Captions",
  "Hooks",
  "Full Auto Editing",
  "Motion Graphics",
  "AI Visuals",
];

const TYPEWRITER_HINTS = [
  "Turn my video into an engaging Reel with bold captions, hooks, and motion graphics...",
  "Turn my raw talking-head clip into a viral Hinglish Short with auto zooms...",
  "Remove silences, add yellow karaoke captions, and insert AI B-roll visuals...",
  "Paste a website link (e.g. stripe.com) or describe how to edit your video...",
];

interface PremotioHeroSectionProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  selectedPills: string[];
  onTogglePill: (pill: string) => void;
  onSubmitSearch: (e?: React.FormEvent) => void;
  onUploadFile: (file: File) => void;
  isSubmitting: boolean;
}

type CardVisualKind =
  | "upward-crimson"
  | "prism-streak-top"
  | "noir-scarlet"
  | "prism-ghost"
  | "paper-flight"
  | "vermilion-smear"
  | "monochrome-studio"
  | "prism-silver"
  | "cerulean-ledge"
  | "vermilion-h"
  | "modern-essentials";

interface OrbitCardDef {
  id: string;
  kind: CardVisualKind;
  angleOffsetDeg: number;
  baseTiltDeg: number;
  sizeClass: string;
  depthScale: number;
  isBlurred?: boolean;
  creatorLabel?: string;
  durationLabel?: string;
  projectIdx?: number;
  isLaunchCard?: boolean;
}

const ORBIT_CARDS: OrbitCardDef[] = [
  {
    id: "card-1",
    kind: "upward-crimson",
    angleOffsetDeg: 212,
    baseTiltDeg: 18,
    sizeClass: "w-[104px] h-[104px] sm:w-[148px] sm:h-[148px]",
    depthScale: 1.04,
    creatorLabel: "Elena Rostova",
    durationLabel: "0:42",
    projectIdx: 0,
  },
  {
    id: "card-2",
    kind: "prism-streak-top",
    angleOffsetDeg: 242,
    baseTiltDeg: -36,
    sizeClass: "w-[100px] h-[118px] sm:w-[142px] sm:h-[162px]",
    depthScale: 0.96,
    isBlurred: true,
  },
  {
    id: "card-3",
    kind: "prism-ghost",
    angleOffsetDeg: 272,
    baseTiltDeg: -6,
    sizeClass: "w-[92px] h-[58px] sm:w-[128px] sm:h-[78px]",
    depthScale: 0.84,
    isBlurred: true,
  },
  {
    id: "card-4",
    kind: "noir-scarlet",
    angleOffsetDeg: 304,
    baseTiltDeg: -42,
    sizeClass: "w-[104px] h-[104px] sm:w-[146px] sm:h-[146px]",
    depthScale: 1.05,
    creatorLabel: "Marcus Vance",
    durationLabel: "0:38",
    projectIdx: 1,
  },
  {
    id: "card-5",
    kind: "monochrome-studio",
    angleOffsetDeg: 334,
    baseTiltDeg: -15,
    sizeClass: "w-[98px] h-[102px] sm:w-[134px] sm:h-[138px]",
    depthScale: 0.98,
    creatorLabel: "Sarah Jenkins",
    durationLabel: "0:45",
    projectIdx: 3,
  },
  {
    id: "card-6",
    kind: "vermilion-smear",
    angleOffsetDeg: 4,
    baseTiltDeg: 6,
    sizeClass: "w-[102px] h-[98px] sm:w-[142px] sm:h-[136px]",
    depthScale: 0.95,
    isBlurred: true,
  },
  {
    id: "card-7",
    kind: "prism-silver",
    angleOffsetDeg: 34,
    baseTiltDeg: 14,
    sizeClass: "w-[108px] h-[114px] sm:w-[150px] sm:h-[156px]",
    depthScale: 1.02,
    isBlurred: true,
  },
  {
    id: "card-8",
    kind: "cerulean-ledge",
    angleOffsetDeg: 64,
    baseTiltDeg: 36,
    sizeClass: "w-[92px] h-[100px] sm:w-[128px] sm:h-[138px]",
    depthScale: 0.96,
    creatorLabel: "AeroLens Films",
    durationLabel: "0:31",
    projectIdx: 4,
  },
  {
    id: "card-9",
    kind: "vermilion-h",
    angleOffsetDeg: 94,
    baseTiltDeg: -3,
    sizeClass: "w-[102px] h-[124px] sm:w-[138px] sm:h-[168px]",
    depthScale: 1.04,
    creatorLabel: "Launch Video",
    durationLabel: "0:20",
    isLaunchCard: true,
  },
  {
    id: "card-10",
    kind: "modern-essentials",
    angleOffsetDeg: 124,
    baseTiltDeg: 28,
    sizeClass: "w-[98px] h-[114px] sm:w-[136px] sm:h-[154px]",
    depthScale: 0.96,
    creatorLabel: "Julian Sterling",
    durationLabel: "0:28",
    projectIdx: 2,
  },
  {
    id: "card-11",
    kind: "upward-crimson",
    angleOffsetDeg: 154,
    baseTiltDeg: -18,
    sizeClass: "w-[110px] h-[118px] sm:w-[156px] sm:h-[164px]",
    depthScale: 1.06,
    creatorLabel: "Elena Rostova",
    durationLabel: "0:42",
    projectIdx: 0,
  },
  {
    id: "card-12",
    kind: "paper-flight",
    angleOffsetDeg: 184,
    baseTiltDeg: -7,
    sizeClass: "w-[92px] h-[104px] sm:w-[126px] sm:h-[140px]",
    depthScale: 0.92,
    creatorLabel: "Julian Sterling",
    durationLabel: "0:28",
    projectIdx: 2,
  },
];

function OrbitCardArtwork({ kind }: { kind: CardVisualKind }) {
  switch (kind) {
    case "upward-crimson":
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(140deg, #88161C 0%, #580D12 52%, #0D0507 100%)",
          }}
        >
          <div className="absolute inset-2 border border-[#E15B64]/35 rotate-6" />
          <div className="absolute inset-5 border border-[#F87171]/25 -rotate-3" />
          <div
            className="absolute right-2 top-2 bottom-2 w-1/2"
            style={{
              background:
                "repeating-linear-gradient(18deg, rgba(15,5,7,0.85) 0px, rgba(15,5,7,0.85) 6px, rgba(220,58,68,0.45) 6px, rgba(220,58,68,0.45) 11px)",
            }}
          />
          <span className="absolute bottom-2.5 left-2 font-serif text-[17px] sm:text-[23px] font-bold tracking-tight text-white/90 [writing-mode:vertical-rl] rotate-180">
            Upward
          </span>
        </div>
      );

    case "noir-scarlet":
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(155deg, #0D0D10 0%, #171215 54%, #991B1B 100%)",
          }}
        >
          <div
            className="absolute -left-4 top-3 h-24 w-28 rotate-12"
            style={{
              background: "linear-gradient(135deg, #DC2626 0%, #450A0A 80%)",
            }}
          />
          <div className="absolute inset-3 border border-white/15" />
          <span className="absolute top-2.5 right-2.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
            01 · REEL
          </span>
          <span className="absolute bottom-2.5 left-2.5 text-[12px] sm:text-[15px] font-semibold tracking-tight text-white">
            Studio Cut
          </span>
        </div>
      );

    case "paper-flight":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#EAE9E4] select-none">
          <div className="absolute left-2 top-2.5 text-[#141416] leading-[0.95] font-semibold text-[10px] sm:text-[11px] tracking-tight [writing-mode:vertical-rl] rotate-180">
            Paper Takes Flight
          </div>
          <div
            className="absolute right-3 top-1/2 -translate-y-1/2 h-14 w-8 sm:h-18 sm:w-10"
            style={{
              clipPath: "polygon(50% 0%, 100% 62%, 56% 100%, 0% 72%)",
              background: "linear-gradient(180deg, #EF4444 0%, #991B1B 100%)",
            }}
          />
          <div className="absolute bottom-2 right-2 h-8 w-3 bg-zinc-400/40 blur-[2px]" />
        </div>
      );

    case "monochrome-studio":
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(135deg, #E7E6E1 0%, #CBCAC4 55%, #27272A 100%)",
          }}
        >
          <div
            className="absolute right-0 bottom-0 h-[78%] w-[72%] rounded-tl-[36px]"
            style={{
              background:
                "linear-gradient(160deg, #18181B 0%, #3F3F46 60%, #09090B 100%)",
            }}
          />
          <span className="absolute left-2.5 top-2 text-[9px] font-mono uppercase tracking-widest text-zinc-700">
            9:16
          </span>
        </div>
      );

    case "cerulean-ledge":
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(160deg, #034C81 0%, #0768A9 66%, #E5E5E0 67%, #C7C6BF 100%)",
          }}
        >
          <div className="absolute left-1/2 top-[44%] -translate-x-1/2 h-6 w-5 rounded-sm bg-[#0E1318] rotate-12 shadow-md" />
          <div className="absolute inset-x-0 top-[66%] h-[2px] bg-white/80" />
        </div>
      );

    case "vermilion-h":
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,140,66,0.9) 0%, #D93829 14%, #C82D1F 84%, rgba(59,130,246,0.75) 100%)",
            boxShadow:
              "-10px 0 18px -4px rgba(251,146,60,0.55), 10px 0 18px -4px rgba(56,189,248,0.45)",
          }}
        >
          <div className="absolute inset-x-3 top-2 bottom-2 flex items-center justify-between">
            <div className="h-full w-[28%] bg-[#EAE8E3]/90 blur-[0.4px]" />
            <div className="h-[20%] w-[44%] bg-[#EAE8E3]/90 blur-[0.4px]" />
            <div className="h-full w-[28%] bg-[#EAE8E3]/90 blur-[0.4px]" />
          </div>
          <div className="absolute right-2.5 bottom-2.5 h-[48%] w-[42%] overflow-hidden bg-[#CBD5E1] shadow-md">
            <div className="mx-auto mt-2 h-3.5 w-3.5 rounded-full bg-[#1E293B]" />
            <div className="mx-auto mt-1 h-8 w-6 rounded-t-lg bg-[#DC2626]" />
          </div>
        </div>
      );

    case "modern-essentials":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#ECEBE6] p-2.5 select-none">
          <div className="text-[10px] sm:text-[11px] font-bold leading-[0.98] tracking-tight text-[#141416]">
            Modern
            <br />
            Essentials
          </div>
          <div className="mt-1.5 h-2 w-7 bg-[#DC2626]" />
          <div
            className="absolute right-2 bottom-0 h-[62%] w-[52%] rounded-t-full"
            style={{
              background: "linear-gradient(180deg, #18181B 0%, #09090B 100%)",
            }}
          />
        </div>
      );

    case "prism-streak-top":
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(125deg, #F5F5F2 0%, #F5F5F2 28%, #18181B 30%, #DC2626 54%, #F59E0B 72%, #38BDF8 92%, #6366F1 100%)",
            filter: "blur(2.5px)",
            boxShadow:
              "12px 10px 24px rgba(56,189,248,0.32), -10px -6px 20px rgba(239,68,68,0.22)",
          }}
        />
      );

    case "prism-ghost":
      return (
        <div
          className="h-full w-full select-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(251,146,60,0.45) 0%, rgba(147,197,253,0.65) 45%, rgba(239,68,68,0.58) 65%, rgba(96,165,250,0.45) 100%)",
            filter: "blur(5px)",
          }}
        />
      );

    case "vermilion-smear":
      return (
        <div
          className="relative h-full w-full select-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(251,146,60,0.85) 0%, #991B1B 24%, #450A0A 68%, #7F1D1D 100%)",
            filter: "blur(1.8px)",
            boxShadow: "-14px 0 22px -4px rgba(251,146,60,0.65)",
          }}
        >
          <div className="absolute inset-y-6 left-5 right-6 bg-black/45 blur-[3px]" />
        </div>
      );

    case "prism-silver":
    default:
      return (
        <div
          className="relative h-full w-full select-none"
          style={{
            background:
              "linear-gradient(105deg, #E5E5E0 0%, #D4D4CE 42%, #EF4444 58%, #3B82F6 84%, #DBEAFE 100%)",
            filter: "blur(2.4px)",
            boxShadow: "10px 0 20px rgba(59,130,246,0.28)",
          }}
        />
      );
  }
}

export function PremotioHeroSection({
  prompt,
  onPromptChange,
  selectedPills,
  onTogglePill,
  onSubmitSearch,
  onUploadFile,
  isSubmitting,
}: PremotioHeroSectionProps) {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();

  const stageRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [introState, setIntroState] = useState<"loading" | "ready">("ready");
  const [counter, setCounter] = useState(100);
  const [isDragging, setIsDragging] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);

  const mouseOffsetRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const angleRef = useRef(0);

  // Rotate placeholder hints cleanly
  useEffect(() => {
    const id = window.setInterval(() => {
      setHintIdx((i) => (i + 1) % TYPEWRITER_HINTS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  // Once-per-session quick Premotio app-icon loader (0 -> 100 -> burst)
  useEffect(() => {
    try {
      const seen = window.sessionStorage.getItem("hc-premotio-intro-v1");
      if (seen) {
        setIntroState("ready");
        return;
      }
      window.sessionStorage.setItem("hc-premotio-intro-v1", "1");
      setIntroState("loading");
      setCounter(0);

      const start = performance.now();
      const duration = 650;
      let raf = 0;

      const step = (now: number) => {
        const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
        setCounter(pct);
        if (pct < 100) {
          raf = requestAnimationFrame(step);
        } else {
          window.setTimeout(() => setIntroState("ready"), 100);
        }
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    } catch {
      setIntroState("ready");
    }
  }, []);

  // Continuous 60fps 3D elliptical ring orbit around the HeavenClip Search Engine
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      angleRef.current = (angleRef.current + dt * 8.0) % 360;

      const m = mouseOffsetRef.current;
      m.x += (m.targetX - m.x) * 0.07;
      m.y += (m.targetY - m.y) * 0.07;

      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const isMobile = w < 640;

        // Wide ring framing the central HeavenClip search/prompt box
        const rx = w * (isMobile ? 0.41 : 0.405);
        const ry = h * (isMobile ? 0.36 : 0.375);
        const tiltAxisRad = (-7 * Math.PI) / 180;
        const cosTilt = Math.cos(tiltAxisRad);
        const sinTilt = Math.sin(tiltAxisRad);

        for (let i = 0; i < ORBIT_CARDS.length; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;
          const card = ORBIT_CARDS[i];
          const theta =
            ((card.angleOffsetDeg + angleRef.current) * Math.PI) / 180;

          const rawX = Math.cos(theta) * rx;
          const rawY = Math.sin(theta) * ry;

          const x =
            rawX * cosTilt - rawY * sinTilt + m.x * 20 * card.depthScale;
          const y =
            rawX * sinTilt + rawY * cosTilt + m.y * 14 * card.depthScale;

          const depthWave = 0.92 + 0.14 * ((Math.sin(theta + 0.8) + 1) / 2);
          const scale = card.depthScale * depthWave;
          const rot = card.baseTiltDeg + Math.sin(theta * 1.5) * 9;

          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
            1
          )}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseOffsetRef.current.targetX =
      ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseOffsetRef.current.targetY =
      ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleCardSelect = (card: OrbitCardDef) => {
    if (card.isLaunchCard) {
      router.push("/launch-video");
      return;
    }
    const idx = card.projectIdx ?? 0;
    const proj = SAMPLE_PROJECTS[idx] || SAMPLE_PROJECTS[0];
    setActiveProject(proj, true);
    router.push("/editor");
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("video/")) {
      onUploadFile(file);
    }
  };

  return (
    <section
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        mouseOffsetRef.current.targetX = 0;
        mouseOffsetRef.current.targetY = 0;
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      style={{ isolation: "isolate" }}
      className="relative min-h-[95vh] w-full overflow-hidden rounded-b-[32px] sm:rounded-b-[44px] bg-[#F7F7F5] pt-24 pb-10 sm:pt-28 sm:pb-12 flex flex-col justify-between"
    >
      {/* Once-per-session Premotio App-Icon Counter Overlay (0 -> 100) */}
      <AnimatePresence>
        {introState === "loading" && (
          <motion.div
            key="premotio-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.32, ease: "easeOut" } }}
            onClick={() => setIntroState("ready")}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#F7F7F5] cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ y: -220, scale: 0.62, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-3"
            >
              <HeavenClipMark size={54} monochrome />
              <span className="font-mono text-xs font-semibold tabular-nums tracking-tight text-[#111111]">
                {counter}
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LAYER 1 (z-10): 3D Spinning Ring of Editorial & Chromatic Motion-Streak Cards */}
      <motion.div
        initial={{ scale: 0.35, opacity: 0 }}
        animate={
          introState === "ready"
            ? { scale: 1, opacity: 1 }
            : { scale: 0.35, opacity: 0 }
        }
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
      >
        {ORBIT_CARDS.map((card, i) => {
          const clickable = !card.isBlurred;
          return (
            <button
              key={card.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && handleCardSelect(card)}
              aria-label={
                card.creatorLabel
                  ? `Open ${card.creatorLabel} reel in HeavenClip Studio`
                  : "Motion streak frame"
              }
              className={cn(
                "group absolute left-1/2 top-[52%] -ml-[52px] -mt-[52px] sm:-ml-[72px] sm:-mt-[72px] will-change-transform focus:outline-none",
                card.sizeClass,
                clickable
                  ? "pointer-events-auto cursor-pointer shadow-[0_18px_42px_-16px_rgba(0,0,0,0.28)] transition-shadow hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.42)]"
                  : "pointer-events-none opacity-90"
              )}
            >
              <OrbitCardArtwork kind={card.kind} />

              {clickable && card.creatorLabel && (
                <span className="pointer-events-none absolute inset-x-1.5 bottom-1.5 flex items-center justify-between rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-medium text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                  <span className="truncate">{card.creatorLabel}</span>
                  <span className="ml-1 font-mono text-[9px] text-zinc-300">
                    {card.durationLabel}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </motion.div>

      {/* LAYER 2 (z-20): Premotio Optical `mix-blend-mode: difference` Split Display Headline */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1380px] px-5 pt-1 sm:px-10 sm:pt-4 mix-blend-difference text-white select-none">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ y: 26, opacity: 0 }}
            animate={
              introState === "ready"
                ? { y: 0, opacity: 1 }
                : { y: 26, opacity: 0 }
            }
            transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <h1 className="text-[clamp(3.1rem,7.8vw,7.1rem)] font-medium leading-[0.93] tracking-[-0.048em]">
              <span className="block">Filmed</span>
              <span className="block">already</span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ y: 26, opacity: 0 }}
            animate={
              introState === "ready"
                ? { y: 0, opacity: 1 }
                : { y: 26, opacity: 0 }
            }
            transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 lg:text-right pl-10 sm:pl-24 lg:pl-0"
          >
            <div
              aria-hidden="true"
              className="text-[clamp(3.1rem,7.8vw,7.1rem)] font-medium leading-[0.93] tracking-[-0.048em]"
            >
              <span className="block">Now make</span>
              <span className="block">
                it <span className="font-normal">(move)</span>
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* LAYER 3 (z-30): INTEGRATED HEAVENCLIP PROMPT / SEARCH ENGINE */}
      <motion.div
        initial={{ y: 22, opacity: 0 }}
        animate={
          introState === "ready"
            ? { y: 0, opacity: 1 }
            : { y: 22, opacity: 0 }
        }
        transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-30 mx-auto my-8 w-full max-w-2xl px-4 sm:my-10 sm:px-6"
      >
        <form
          onSubmit={onSubmitSearch}
          className="rounded-[28px] border border-black/[0.09] bg-white/92 p-3 text-left shadow-[0_24px_70px_-16px_rgba(0,0,0,0.16)] backdrop-blur-2xl transition focus-within:border-black/20 focus-within:bg-white"
        >
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSubmitSearch();
              }
            }}
            placeholder={TYPEWRITER_HINTS[hintIdx]}
            className="w-full resize-none rounded-2xl bg-transparent px-3 py-2 text-sm font-medium text-[#111111] placeholder:text-zinc-400 focus:outline-none sm:text-[15px]"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.07] pt-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-700">
                <Wand2 className="h-3.5 w-3.5" />
                Auto
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadFile(f);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-black/[0.07] hover:text-[#111111]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload video</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
            >
              <span>{isSubmitting ? "Preparing…" : "Start editing"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Only HeavenClip's 5 Real Hero Capability Pills */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          {HERO_CAPABILITIES.map((cap) => {
            const active = selectedPills.includes(cap);
            return (
              <button
                key={cap}
                type="button"
                onClick={() => onTogglePill(cap)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-xl transition",
                  active
                    ? "border-[#111111] bg-[#111111] text-white shadow-sm"
                    : "border-black/10 bg-white/85 text-zinc-700 hover:border-black/25 hover:bg-white hover:text-[#111111]"
                )}
              >
                {active && <Check className="h-3 w-3 stroke-[2.5]" />}
                <span>{cap}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* LAYER 4 (z-20): Premotio Staggered 3-Column Bottom Copy (Zero Non-Use Buttons) */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1380px] px-5 sm:px-10">
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={
            introState === "ready"
              ? { y: 0, opacity: 1 }
              : { y: 18, opacity: 0 }
          }
          transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:ml-[22%] lg:max-w-[780px] mix-blend-difference text-white select-none"
        >
          <p className="text-[13px] sm:text-[14px] font-medium leading-[1.32] tracking-[-0.015em]">
            HeavenClip turns raw footage into
            <br />
            polished motion — without hours
            <br />
            inside a timeline editor
          </p>

          <p className="text-[13px] sm:text-[14px] font-medium leading-[1.32] tracking-[-0.015em] sm:mt-6">
            Drop in your video. Describe what
            <br />
            to edit. Export ready in 4K
          </p>

          <p className="text-[13px] sm:text-[14px] font-medium leading-[1.32] tracking-[-0.015em] sm:mt-12">
            90+ languages · Auto
          </p>
        </motion.div>
      </div>

      {/* Drag & Drop Video Overlay */}
      {isDragging && (
        <div className="pointer-events-none absolute inset-4 z-40 flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-[#111111]/40 bg-white/88 backdrop-blur-md">
          <HeavenClipMark size={44} monochrome />
          <p className="mt-3 text-lg font-semibold tracking-tight text-[#111111]">
            Drop your video to start editing
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            MP4, MOV, AVI, or WEBM up to 4K
          </p>
        </div>
      )}
    </section>
  );
}
