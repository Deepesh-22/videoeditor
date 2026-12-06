"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SAMPLE_PROJECTS } from "@/lib/project-spec";
import { useStudioStore } from "@/store/useStudioStore";

interface ReelCardItem {
  id: string;
  projectId: string;
  posterUrl: string;
  creatorName: string;
  overlayStyle:
    | "doctor-tilted-boxes"
    | "founder-product-card"
    | "realestate-3d-cyan"
    | "creator-karaoke-pop"
    | "filmmaker-cinema"
    | "storyteller-wind";
}

const REEL_ITEMS: ReelCardItem[] = [
  {
    id: "reel-doctor",
    projectId: "dr-armen-clinic",
    posterUrl: "/reels/reel-doctor.jpg",
    creatorName: "Dr. Armen K.",
    overlayStyle: "doctor-tilted-boxes",
  },
  {
    id: "reel-founder",
    projectId: "marcus-vance",
    posterUrl: "/reels/reel-founder.jpg",
    creatorName: "Marcus Vance",
    overlayStyle: "founder-product-card",
  },
  {
    id: "reel-realestate",
    projectId: "sarah-jenkins",
    posterUrl: "/reels/reel-realestate.jpg",
    creatorName: "Sarah Jenkins",
    overlayStyle: "realestate-3d-cyan",
  },
  {
    id: "reel-creator",
    projectId: "elena-rostova",
    posterUrl: "/reels/reel-creator.jpg",
    creatorName: "Elena Rostova",
    overlayStyle: "creator-karaoke-pop",
  },
  {
    id: "reel-filmmaker",
    projectId: "aerolens-films",
    posterUrl: "/reels/reel-filmmaker.jpg",
    creatorName: "AeroLens Films",
    overlayStyle: "filmmaker-cinema",
  },
  {
    id: "reel-storyteller",
    projectId: "julian-sterling",
    posterUrl: "/reels/reel-storyteller.jpg",
    creatorName: "Julian Sterling",
    overlayStyle: "storyteller-wind",
  },
];

// Render 12 virtual slots (2x loop of the 6 creator reels) for seamless infinite wrap-around
const VIRTUAL_CARDS = [...REEL_ITEMS, ...REEL_ITEMS];

function ReelOverlay({ style }: { style: ReelCardItem["overlayStyle"] }) {
  switch (style) {
    case "doctor-tilted-boxes":
      return (
        <div className="pointer-events-none absolute inset-x-3 bottom-[20%] flex flex-col items-center gap-1 -rotate-2">
          <span className="bg-white px-3 py-0.5 text-[14px] sm:text-[16px] font-black italic uppercase tracking-tight text-[#0B0F17] shadow-lg">
            APPLICATION.
          </span>
          <span className="bg-[#1D63DC] px-3 py-0.5 text-[14px] sm:text-[16px] font-black italic uppercase tracking-tight text-white shadow-lg">
            TOGETHER,
          </span>
        </div>
      );

    case "founder-product-card":
      return (
        <div className="pointer-events-none absolute inset-x-5 top-[48%] flex flex-col items-center">
          <span className="z-10 -mb-2 rounded-md bg-[#1D4ED8] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
            20% OFF
          </span>
          <div className="w-full rounded-xl border border-black/10 bg-white/95 px-3 py-2.5 text-left text-[#09090B] shadow-[0_14px_30px_rgba(0,0,0,0.35)] backdrop-blur-md">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[16px] font-extrabold tracking-tight">
                $79
              </span>
              <span className="text-[10px] font-medium text-zinc-400 line-through">
                $99
              </span>
            </div>
            <p className="mt-0.5 text-[9.5px] font-bold leading-tight text-zinc-800">
              wireless mechanical keyboard
            </p>
            <p className="mt-0.5 text-[8px] leading-tight text-zinc-500">
              low-profile aluminum build
            </p>
          </div>
        </div>
      );

    case "realestate-3d-cyan":
      return (
        <>
          <div className="pointer-events-none absolute inset-x-2 top-[13%] text-center">
            <span
              className="inline-block text-[30px] sm:text-[36px] font-black uppercase tracking-[-0.04em] text-[#38BDF8]"
              style={{
                textShadow:
                  "0 2px 0 #0284C7, 0 4px 0 #075985, 0 8px 18px rgba(0,0,0,0.65)",
              }}
            >
              LISTED
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-[16%] text-center">
            <span className="rounded-md bg-black/65 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
              Tour in 30 seconds
            </span>
          </div>
        </>
      );

    case "creator-karaoke-pop":
      return (
        <>
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-violet-400/40 bg-black/65 px-2.5 py-1 text-[10px] font-bold text-violet-200 backdrop-blur-md">
            +312% Retention
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-[19%] text-center">
            <p className="text-[15px] sm:text-[17px] font-black uppercase leading-tight tracking-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              EDIT IN{" "}
              <span className="rounded bg-[#FACC15] px-1.5 py-0.5 text-[#09090B]">
                ONE PROMPT
              </span>
            </p>
          </div>
        </>
      );

    case "filmmaker-cinema":
      return (
        <>
          <div className="pointer-events-none absolute inset-x-3 top-3.5 flex justify-center">
            <span className="rounded-full border border-amber-400/40 bg-black/60 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-300 backdrop-blur-md">
              4K Cinema Grade
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-[18%] text-center">
            <p className="text-[13px] sm:text-[14px] font-bold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              AI visuals <span className="text-amber-300">&amp; motion</span>
            </p>
          </div>
        </>
      );

    case "storyteller-wind":
    default:
      return (
        <>
          <div className="pointer-events-none absolute inset-x-2 top-[5%] text-center">
            <span
              className="inline-block text-[42px] sm:text-[52px] font-normal italic leading-none tracking-[-0.03em] text-[#DC2626]/95 -rotate-3"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              wind
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-4 bottom-[22%] text-center">
            <span
              className="text-[12px] sm:text-[13px] font-normal tracking-tight text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              out of you.
            </span>
          </div>
        </>
      );
  }
}

export function ScrollableReelsShowcase() {
  const router = useRouter();
  const { setActiveProject, projects } = useStudioStore();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const scrollPosRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const lastPointerXRef = useRef(0);
  const dragDistanceRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const viewport = viewportRef.current;
      if (viewport) {
        const vw = viewport.clientWidth;
        const isMobile = vw < 640;
        const cardW = isMobile ? 168 : 226;
        const gap = isMobile ? 18 : 26;
        const stride = cardW + gap;
        const totalTrack = VIRTUAL_CARDS.length * stride;

        if (!isDraggingRef.current) {
          // Smooth momentum decay + gentle auto-scroll when idle
          velocityRef.current *= 0.93;
          const autoSpeed = isHoveredRef.current ? 0 : 28;
          scrollPosRef.current += (autoSpeed + velocityRef.current) * dt;
        }

        // Seamless modular wrap
        scrollPosRef.current =
          ((scrollPosRef.current % totalTrack) + totalTrack) % totalTrack;

        const halfTrack = totalTrack / 2;

        for (let i = 0; i < VIRTUAL_CARDS.length; i++) {
          const el = slotRefs.current[i];
          if (!el) continue;

          // Signed offset from viewport center in [-halfTrack, +halfTrack]
          let relX = i * stride - scrollPosRef.current;
          relX = ((((relX + halfTrack) % totalTrack) + totalTrack) % totalTrack) - halfTrack;

          // Normalized horizontal coordinate u across visible half-width
          const normSpan = Math.max(320, vw * 0.46);
          const u = relX / normSpan;
          const absU = Math.abs(u);

          if (absU > 1.55) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
            continue;
          }

          // Concave 3D cylindrical curve matching heavenclip.com screenshot:
          // - Center cards (u ≈ 0) sit deeper in Z (-210px) and face straight (rotateY ≈ 0deg)
          // - Outer left/right cards (|u| ≈ 0.85..1.15) curve forward (+Z) and angle inward
          const clampedU = Math.max(-1.25, Math.min(1.25, u));
          const rotateY = -clampedU * (isMobile ? 24 : 33);
          const translateZ =
            (clampedU * clampedU - 0.58) * (isMobile ? 150 : 255);
          const translateY = (1 - Math.min(1, clampedU * clampedU)) * 10;

          const edgeFade =
            absU > 1.22 ? Math.max(0, 1 - (absU - 1.22) / 0.32) : 1;

          el.style.opacity = edgeFade.toFixed(3);
          el.style.pointerEvents = edgeFade > 0.25 ? "auto" : "none";
          el.style.zIndex = String(Math.round(300 + translateZ));
          el.style.transform = `translate3d(${relX.toFixed(
            1
          )}px, ${translateY.toFixed(1)}px, ${translateZ.toFixed(
            1
          )}px) rotateY(${rotateY.toFixed(2)}deg)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    pointerStartXRef.current = e.clientX;
    lastPointerXRef.current = e.clientX;
    dragDistanceRef.current = 0;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerXRef.current;
    lastPointerXRef.current = e.clientX;
    dragDistanceRef.current += Math.abs(dx);
    scrollPosRef.current -= dx * 1.15;
    velocityRef.current = -dx * 42;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Capture horizontal trackpad swipe or Shift + wheel without blocking vertical page scroll
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
      scrollPosRef.current += delta * 0.95;
      velocityRef.current = delta * 8;
    }
  };

  const openReelInStudio = (projectId: string) => {
    if (dragDistanceRef.current > 7) return;
    const found =
      projects.find((p) => p.id === projectId) || SAMPLE_PROJECTS.find((p) => p.id === projectId);
    if (found) {
      setActiveProject(found, true);
      router.push("/editor");
    }
  };

  return (
    <section className="mx-auto w-full max-w-[1440px] px-3 pb-6 sm:px-6 select-none">
      <div className="relative w-full overflow-hidden rounded-[32px] border border-black/[0.08] bg-[#040406] py-16 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.45)] sm:py-24">
      {/* Centered Editorial Serif Heading ("Edited with HeavenClip") */}
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2
          className="text-4xl sm:text-[54px] font-normal leading-[1.05] tracking-[-0.03em] text-white"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          Edited with HeavenClip
        </h2>
        <p className="mt-2.5 text-sm sm:text-[15px] text-zinc-400">
          Explore sample edits in the studio.
        </p>
      </div>

      {/* 3D Concave Cylindrical Scrollable Reels Stage */}
      <div
        ref={viewportRef}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          isDraggingRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        style={{
          perspective: "1180px",
          perspectiveOrigin: "50% 50%",
        }}
        className="relative mt-10 sm:mt-14 flex h-[340px] sm:h-[450px] w-full items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
      >
        {/* Subtle edge vignette fade matching screenshot */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[260] w-12 sm:w-24 bg-gradient-to-r from-[#040406] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[260] w-12 sm:w-24 bg-gradient-to-l from-[#040406] to-transparent" />

        <div
          style={{ transformStyle: "preserve-3d" }}
          className="pointer-events-none relative flex h-full w-full items-center justify-center"
        >
          {VIRTUAL_CARDS.map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => openReelInStudio(item.projectId)}
              aria-label={`Open ${item.creatorName} reel in HeavenClip Editor`}
              style={{ backfaceVisibility: "hidden" }}
              className="group absolute left-1/2 top-1/2 -ml-[84px] -mt-[150px] h-[300px] w-[168px] sm:-ml-[113px] sm:-mt-[200px] sm:h-[400px] sm:w-[226px] overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#101014] shadow-[0_24px_60px_rgba(0,0,0,0.75)] will-change-transform focus:outline-none"
            >
              {/* Photorealistic 9:16 Creator Video Frame */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.posterUrl}
                alt={item.creatorName}
                draggable={false}
                className="pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />

              {/* Subtle top/bottom depth gradient for crisp caption contrast */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.06) 65%, rgba(0,0,0,0.58) 100%)",
                }}
              />

              {/* HeavenClip Captions / Motion Graphics Overlay */}
              <ReelOverlay style={item.overlayStyle} />

              {/* Bottom-Right White Badge Icon (exact match to screenshot) */}
              <span className="pointer-events-none absolute bottom-3 right-3 flex h-6 w-6 items-center justify-center rounded-[6px] bg-white/95 text-[#09090B] shadow-md">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="8"
                    cy="8"
                    r="6.2"
                    stroke="#09090B"
                    strokeWidth="1.5"
                  />
                  <path d="M5.6 5.4V10.6" stroke="#09090B" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M8.1 6.1L11 8L8.1 9.9V6.1Z" fill="#09090B" />
                </svg>
              </span>
            </button>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
