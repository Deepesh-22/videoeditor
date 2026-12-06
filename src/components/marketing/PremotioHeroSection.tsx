"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, Pause, Play, Upload } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
import { SAMPLE_PROJECTS } from "@/lib/project-spec";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

interface PremotioHeroSectionProps {
  onUploadFile: (file: File) => void;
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
  | "prism-obsidian"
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
    angleOffsetDeg: 214,
    baseTiltDeg: 18,
    sizeClass: "w-[112px] h-[112px] sm:w-[154px] sm:h-[154px]",
    depthScale: 1.04,
    creatorLabel: "Elena Rostova",
    durationLabel: "0:42",
    projectIdx: 0,
  },
  {
    id: "card-2",
    kind: "prism-streak-top",
    angleOffsetDeg: 244,
    baseTiltDeg: -36,
    sizeClass: "w-[108px] h-[126px] sm:w-[148px] sm:h-[168px]",
    depthScale: 0.96,
    isBlurred: true,
  },
  {
    id: "card-3",
    kind: "prism-ghost",
    angleOffsetDeg: 272,
    baseTiltDeg: -6,
    sizeClass: "w-[96px] h-[64px] sm:w-[132px] sm:h-[82px]",
    depthScale: 0.84,
    isBlurred: true,
  },
  {
    id: "card-4",
    kind: "noir-scarlet",
    angleOffsetDeg: 304,
    baseTiltDeg: -42,
    sizeClass: "w-[112px] h-[112px] sm:w-[150px] sm:h-[150px]",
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
    sizeClass: "w-[104px] h-[108px] sm:w-[138px] sm:h-[142px]",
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
    sizeClass: "w-[108px] h-[104px] sm:w-[148px] sm:h-[140px]",
    depthScale: 0.95,
    isBlurred: true,
  },
  {
    id: "card-7",
    kind: "prism-silver",
    angleOffsetDeg: 32,
    baseTiltDeg: 14,
    sizeClass: "w-[114px] h-[120px] sm:w-[156px] sm:h-[162px]",
    depthScale: 1.02,
    isBlurred: true,
  },
  {
    id: "card-8",
    kind: "cerulean-ledge",
    angleOffsetDeg: 62,
    baseTiltDeg: 36,
    sizeClass: "w-[96px] h-[104px] sm:w-[132px] sm:h-[142px]",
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
    sizeClass: "w-[108px] h-[132px] sm:w-[144px] sm:h-[176px]",
    depthScale: 1.06,
    creatorLabel: "Launch Video",
    durationLabel: "0:20",
    isLaunchCard: true,
  },
  {
    id: "card-10",
    kind: "modern-essentials",
    angleOffsetDeg: 124,
    baseTiltDeg: 28,
    sizeClass: "w-[104px] h-[120px] sm:w-[140px] sm:h-[160px]",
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
    sizeClass: "w-[118px] h-[126px] sm:w-[164px] sm:h-[172px]",
    depthScale: 1.08,
    creatorLabel: "Elena Rostova",
    durationLabel: "0:42",
    projectIdx: 0,
  },
  {
    id: "card-12",
    kind: "paper-flight",
    angleOffsetDeg: 184,
    baseTiltDeg: -7,
    sizeClass: "w-[96px] h-[108px] sm:w-[130px] sm:h-[144px]",
    depthScale: 0.92,
    creatorLabel: "Julian Sterling",
    durationLabel: "0:28",
    projectIdx: 2,
  },
];

const PAREN_WORDS = ["move", "viral", "pop", "shine"];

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
          {/* Architectural perspective corridors */}
          <div className="absolute inset-2 border border-[#E15B64]/35 rotate-6" />
          <div className="absolute inset-5 border border-[#F87171]/25 -rotate-3" />
          <div
            className="absolute right-2 top-2 bottom-2 w-1/2"
            style={{
              background:
                "repeating-linear-gradient(18deg, rgba(15,5,7,0.85) 0px, rgba(15,5,7,0.85) 6px, rgba(220,58,68,0.45) 6px, rgba(220,58,68,0.45) 11px)",
            }}
          />
          <span className="absolute bottom-2.5 left-2 font-serif text-[18px] sm:text-[24px] font-bold tracking-tight text-white/90 [writing-mode:vertical-rl] rotate-180">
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
              background:
                "linear-gradient(135deg, #DC2626 0%, #450A0A 80%)",
            }}
          />
          <div className="absolute inset-3 border border-white/15" />
          <span className="absolute top-2.5 right-2.5 text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
            01 · REEL
          </span>
          <span className="absolute bottom-2.5 left-2.5 text-[13px] sm:text-[16px] font-semibold tracking-tight text-white">
            Studio Cut
          </span>
        </div>
      );

    case "paper-flight":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#EAE9E4] select-none">
          <div className="absolute left-2 top-2.5 text-[#141416] leading-[0.95] font-semibold text-[10px] sm:text-[12px] tracking-tight [writing-mode:vertical-rl] rotate-180">
            Paper Takes Flight
          </div>
          {/* Vivid crimson geometric wing */}
          <div
            className="absolute right-3 top-1/2 -translate-y-1/2 h-16 w-9 sm:h-20 sm:w-11"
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
          {/* Architectural figure silhouette on sunlit ledge */}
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
          {/* Giant bold "H" cutout matching Premotio's bottom-center editorial poster */}
          <div className="absolute inset-x-3 top-2 bottom-2 flex items-center justify-between">
            <div className="h-full w-[28%] bg-[#EAE8E3]/90 blur-[0.4px]" />
            <div className="h-[20%] w-[44%] bg-[#EAE8E3]/90 blur-[0.4px]" />
            <div className="h-full w-[28%] bg-[#EAE8E3]/90 blur-[0.4px]" />
          </div>
          {/* Inset creator frame */}
          <div className="absolute right-2.5 bottom-2.5 h-[48%] w-[42%] overflow-hidden bg-[#CBD5E1] shadow-md">
            <div className="mx-auto mt-2.5 h-3.5 w-3.5 rounded-full bg-[#1E293B]" />
            <div className="mx-auto mt-1 h-9 w-7 rounded-t-lg bg-[#DC2626]" />
          </div>
        </div>
      );

    case "modern-essentials":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#ECEBE6] p-2.5 select-none">
          <div className="text-[10px] sm:text-[12px] font-bold leading-[0.98] tracking-tight text-[#141416]">
            Modern
            <br />
            Essentials
          </div>
          <div className="mt-1.5 h-2 w-7 bg-[#DC2626]" />
          <div
            className="absolute right-2 bottom-0 h-[62%] w-[52%] rounded-t-full"
            style={{
              background:
                "linear-gradient(180deg, #18181B 0%, #09090B 100%)",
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

    case "prism-obsidian":
    default:
      return (
        <div
          className="h-full w-full select-none"
          style={{
            background:
              "linear-gradient(120deg, rgba(56,189,248,0.75) 0%, #18181B 34%, #7F1D1D 72%, rgba(251,191,36,0.75) 100%)",
            filter: "blur(3px)",
          }}
        />
      );
  }
}

export function PremotioHeroSection({
  onUploadFile,
}: PremotioHeroSectionProps) {
  const router = useRouter();
  const { setActiveProject } = useStudioStore();

  const stageRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Snappy once-per-session Premotio app-icon loader (0 -> 100 -> burst)
  const [introState, setIntroState] = useState<"loading" | "ready">("ready");
  const [counter, setCounter] = useState(100);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [parenIdx, setParenIdx] = useState(0);

  const mouseOffsetRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const angleRef = useRef(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = orbitPaused;
  }, [orbitPaused]);

  // Once-per-session quick 0->100 loader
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
      const duration = 680;
      let raf = 0;

      const step = (now: number) => {
        const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
        setCounter(pct);
        if (pct < 100) {
          raf = requestAnimationFrame(step);
        } else {
          window.setTimeout(() => setIntroState("ready"), 110);
        }
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    } catch {
      setIntroState("ready");
    }
  }, []);

  // Continuous 60fps 3D elliptical ring orbit (updates DOM transforms directly for zero React re-renders)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current) {
        // Gentle editorial orbital rotation (~8.5 deg/sec)
        angleRef.current = (angleRef.current + dt * 8.5) % 360;
      }

      // Smooth cursor parallax damping
      const m = mouseOffsetRef.current;
      m.x += (m.targetX - m.x) * 0.07;
      m.y += (m.targetY - m.y) * 0.07;

      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const isMobile = w < 640;

        const rx = w * (isMobile ? 0.36 : 0.365);
        const ry = h * (isMobile ? 0.31 : 0.335);
        // Slight -8 deg axis tilt matching Premotio's swept diagonal ring
        const tiltAxisRad = (-8 * Math.PI) / 180;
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

          // Rotate ellipse by -8deg + apply subtle cursor parallax
          const x =
            rawX * cosTilt -
            rawY * sinTilt +
            m.x * 22 * card.depthScale;
          const y =
            rawX * sinTilt +
            rawY * cosTilt +
            m.y * 16 * card.depthScale;

          // Subtle breathing scale along depth wave
          const depthWave = 0.92 + 0.14 * ((Math.sin(theta + 0.8) + 1) / 2);
          const scale = card.depthScale * depthWave;
          const rot =
            card.baseTiltDeg + Math.sin(theta * 1.5) * 9;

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
      className="relative min-h-[93vh] sm:min-h-[96vh] w-full overflow-hidden rounded-b-[32px] sm:rounded-b-[44px] bg-[#F7F7F5] pt-24 pb-10 sm:pt-28 sm:pb-12 flex flex-col justify-between"
    >
      {/* Once-per-session Premotio App-Icon Counter Overlay (0 -> 100) */}
      <AnimatePresence>
        {introState === "loading" && (
          <motion.div
            key="premotio-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
            onClick={() => setIntroState("ready")}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#F7F7F5] cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ y: -220, scale: 0.62, opacity: 0 }}
              transition={{ duration: 0.32 }}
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
                "group absolute left-1/2 top-[52%] -ml-[56px] -mt-[56px] sm:-ml-[75px] sm:-mt-[75px] will-change-transform focus:outline-none",
                card.sizeClass,
                clickable
                  ? "pointer-events-auto cursor-pointer shadow-[0_18px_42px_-16px_rgba(0,0,0,0.28)] transition-shadow hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.42)]"
                  : "pointer-events-none opacity-90"
              )}
            >
              <OrbitCardArtwork kind={card.kind} />

              {/* Subtle creator pill on hover for sharp cards */}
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
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1380px] px-5 pt-2 sm:px-10 sm:pt-6 mix-blend-difference text-white select-none">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Split Block: "Filmed / already" */}
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={
              introState === "ready"
                ? { y: 0, opacity: 1 }
                : { y: 28, opacity: 0 }
            }
            transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <h1 className="text-[clamp(3.25rem,8.4vw,7.6rem)] font-medium leading-[0.93] tracking-[-0.048em]">
              <span className="block">Filmed</span>
              <span className="block">already</span>
            </h1>
          </motion.div>

          {/* Right Split Block: "Now make / it (move)" */}
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={
              introState === "ready"
                ? { y: 0, opacity: 1 }
                : { y: 28, opacity: 0 }
            }
            transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 lg:text-right pl-12 sm:pl-24 lg:pl-0"
          >
            <div
              aria-hidden="true"
              className="text-[clamp(3.25rem,8.4vw,7.6rem)] font-medium leading-[0.93] tracking-[-0.048em]"
            >
              <span className="block">Now make</span>
              <span className="block">
                it{" "}
                <button
                  type="button"
                  onClick={() =>
                    setParenIdx((idx) => (idx + 1) % PAREN_WORDS.length)
                  }
                  title="Click to cycle motion style"
                  className="pointer-events-auto inline-block font-normal tracking-[-0.045em] transition-transform hover:scale-[1.03] focus:outline-none"
                >
                  ({PAREN_WORDS[parenIdx]})
                </button>
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* LAYER 3 (z-20 + z-30): Bottom Staggered 3-Step Micro-Copy + Clean Action Pills */}
      <div className="relative z-20 mx-auto w-full max-w-[1380px] px-5 sm:px-10 pt-24 sm:pt-32">
        {/* Staggered 3-Column Copy with `mix-blend-difference` matching Premotio's bottom layout */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={
            introState === "ready"
              ? { y: 0, opacity: 1 }
              : { y: 20, opacity: 0 }
          }
          transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none grid grid-cols-1 gap-5 sm:grid-cols-3 lg:ml-[24%] lg:max-w-[780px] mix-blend-difference text-white select-none"
        >
          <p className="text-[13px] sm:text-[14px] font-medium leading-[1.32] tracking-[-0.015em]">
            HeavenClip turns raw footage into
            <br />
            polished motion — without hours
            <br />
            inside a complex timeline
          </p>

          <p className="text-[13px] sm:text-[14px] font-medium leading-[1.32] tracking-[-0.015em] sm:mt-7">
            Drop in your clip. Pick a starting
            <br />
            prompt. Take it as far as you want
          </p>

          <p className="text-[13px] sm:text-[14px] font-medium leading-[1.32] tracking-[-0.015em] sm:mt-14">
            No setup required
          </p>
        </motion.div>

        {/* Minimal Floating Studio Dock (Bottom Bar) */}
        <div className="relative z-30 mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs sm:text-[13px] font-medium text-white transition hover:bg-zinc-800"
            >
              <span>Open HeavenClip</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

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
              className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-white/80 px-3.5 py-2 text-xs sm:text-[13px] font-medium text-[#111111] backdrop-blur-md transition hover:bg-white"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Drop in your video</span>
            </button>

            <a
              href="#one-prompt-studio"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-[13px] font-medium text-zinc-600 transition hover:text-[#111111]"
            >
              <span>Prompt & capabilities</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setOrbitPaused((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/75 px-3 py-1.5 text-[11px] font-medium text-zinc-700 backdrop-blur-md transition hover:bg-white hover:text-[#111111]"
          >
            {orbitPaused ? (
              <>
                <Play className="h-3 w-3 fill-current" />
                <span>Resume motion</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" />
                <span>Pause ring</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Drag & Drop Video Overlay */}
      {isDragging && (
        <div className="pointer-events-none absolute inset-4 z-40 flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-[#111111]/40 bg-white/85 backdrop-blur-md">
          <HeavenClipMark size={44} monochrome />
          <p className="mt-3 text-lg font-semibold tracking-tight text-[#111111]">
            Drop your video to make it (move)
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            MP4, MOV, AVI, or WEBM · Opens immediately in HeavenClip Studio
          </p>
        </div>
      )}
    </section>
  );
}
