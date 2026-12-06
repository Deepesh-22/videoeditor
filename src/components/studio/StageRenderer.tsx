"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectSpec } from "@/lib/project-spec";

interface StageRendererProps {
  spec: ProjectSpec;
  currentTimeSec: number;
  isPlaying?: boolean;
  isMuted?: boolean;
  rawBeforeMode?: boolean;
  className?: string;
  compact?: boolean;
}

export function StageRenderer({
  spec,
  currentTimeSec,
  isPlaying = false,
  isMuted = false,
  rawBeforeMode = false,
  className,
  compact = false,
}: StageRendererProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync uploaded HTML5 video playback & audio mute state
  useEffect(() => {
    const vid = videoRef.current;
    if (
      !vid ||
      spec.sourceMedia.kind !== "uploaded_video" ||
      !spec.sourceMedia.videoUrl
    )
      return;
    vid.muted = isMuted;
    if (Math.abs(vid.currentTime - currentTimeSec) > 0.28) {
      vid.currentTime = currentTimeSec;
    }
    if (isPlaying && vid.paused) {
      vid.play().catch(() => {
        // Fallback to muted play if browser autoplay policy requires gesture
        vid.muted = true;
        vid.play().catch(() => {});
      });
    } else if (!isPlaying && !vid.paused) {
      vid.pause();
    }
  }, [
    currentTimeSec,
    isMuted,
    isPlaying,
    spec.sourceMedia.kind,
    spec.sourceMedia.videoUrl,
  ]);

  // Compute smooth auto-zoom scale
  const activeZoom = useMemo(() => {
    if (rawBeforeMode) return 1;
    const kf = spec.zoomKeyframes.find(
      (z) => currentTimeSec >= z.startSec && currentTimeSec <= z.endSec
    );
    if (!kf) return 1;
    if (kf.easing === "punch") return kf.scale;
    const progress =
      (currentTimeSec - kf.startSec) / Math.max(0.1, kf.endSec - kf.startSec);
    return 1 + (kf.scale - 1) * Math.sin(progress * Math.PI);
  }, [currentTimeSec, rawBeforeMode, spec.zoomKeyframes]);

  // Active caption line
  const captionGroup = useMemo(() => {
    if (rawBeforeMode || !spec.captions.enabled || !spec.captions.words.length)
      return null;
    const activeWords = spec.captions.words.filter((w) => !w.deleted);
    const perLine = spec.captions.wordsPerLine || 3;
    for (let i = 0; i < activeWords.length; i += perLine) {
      const slice = activeWords.slice(i, i + perLine);
      const start = slice[0].startSec;
      const end = slice[slice.length - 1].endSec + 0.25;
      if (currentTimeSec >= start && currentTimeSec <= end) {
        return slice;
      }
    }
    return null;
  }, [currentTimeSec, rawBeforeMode, spec.captions]);

  const activeGraphics = useMemo(() => {
    if (rawBeforeMode) return [];
    return spec.motionGraphics.filter(
      (m) => currentTimeSec >= m.startSec && currentTimeSec <= m.endSec
    );
  }, [currentTimeSec, rawBeforeMode, spec.motionGraphics]);

  const activeBrolls = useMemo(() => {
    if (rawBeforeMode) return [];
    return spec.brollVisuals.filter(
      (b) => currentTimeSec >= b.startSec && currentTimeSec <= b.endSec
    );
  }, [currentTimeSec, rawBeforeMode, spec.brollVisuals]);

  const activeLaunchScene = useMemo(() => {
    if (spec.mode !== "launch_video" || !spec.launchConfig) return null;
    let cursor = 0;
    for (const sc of spec.launchConfig.scenes) {
      if (currentTimeSec >= cursor && currentTimeSec < cursor + sc.durationSec) {
        return { scene: sc, localSec: currentTimeSec - cursor };
      }
      cursor += sc.durationSec;
    }
    const last = spec.launchConfig.scenes[spec.launchConfig.scenes.length - 1];
    return last ? { scene: last, localSec: 0 } : null;
  }, [currentTimeSec, spec.launchConfig, spec.mode]);

  const cssFilter = useMemo(() => {
    if (rawBeforeMode) return "contrast(94%) saturate(80%) brightness(92%)";
    const parts: string[] = [
      `contrast(${spec.fx.contrast}%)`,
      `saturate(${spec.fx.saturation}%)`,
    ];
    if (spec.fx.warmth > 0) {
      parts.push(`sepia(${Math.min(30, spec.fx.warmth)}%)`);
    } else if (spec.fx.warmth < 0) {
      parts.push(`hue-rotate(${spec.fx.warmth * 1.4}deg)`);
    }
    return parts.join(" ");
  }, [rawBeforeMode, spec.fx]);

  const aspectClass =
    spec.aspectRatio === "16:9" ? "aspect-video" : "aspect-[9/16]";
  const theme = spec.sourceMedia.proceduralTheme;
  const inSilentGap = spec.segments.some(
    (s) => s.isSilence && currentTimeSec >= s.startSec && currentTimeSec < s.endSec
  );

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0D0D11] select-none shadow-2xl",
        aspectClass,
        className
      )}
    >
      <motion.div
        animate={{ scale: activeZoom }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        style={{ filter: cssFilter }}
        className="relative h-full w-full"
      >
        {/* CASE A: Uploaded Video */}
        {spec.sourceMedia.kind === "uploaded_video" && spec.sourceMedia.videoUrl ? (
          <video
            ref={videoRef}
            src={spec.sourceMedia.videoUrl}
            muted={isMuted}
            playsInline
            loop
            className="h-full w-full object-cover"
          />
        ) : spec.mode === "launch_video" && spec.launchConfig && activeLaunchScene ? (
          /* CASE B: Launch Video Branded Stage */
          <div
            className="relative flex h-full w-full flex-col justify-between p-6 md:p-8"
            style={{
              backgroundColor: spec.launchConfig.brandKit.surfaceHex,
              color: spec.launchConfig.brandKit.textHex,
            }}
          >
            <div
              className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-35 blur-3xl"
              style={{ backgroundColor: spec.launchConfig.brandKit.primaryHex }}
            />

            <div className="relative z-10 flex items-center justify-between text-[11px] font-medium opacity-75">
              <span>{spec.launchConfig.brandKit.brandName}</span>
              <span className="font-mono">{activeLaunchScene.scene.label}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeLaunchScene.scene.id}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 1.01 }}
                transition={{ duration: 0.3 }}
                className="relative z-10 my-auto flex flex-col items-center text-center"
              >
                <span
                  className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
                  style={{
                    backgroundColor: `${spec.launchConfig.brandKit.primaryHex}22`,
                    color: spec.launchConfig.brandKit.primaryHex,
                    border: `1px solid ${spec.launchConfig.brandKit.primaryHex}44`,
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  {spec.launchConfig.brandKit.sourceUrl.replace(/^https?:\/\//, "")}
                </span>

                <h3
                  className={cn(
                    "font-bold tracking-tight leading-tight",
                    compact ? "text-lg" : "text-2xl md:text-4xl"
                  )}
                >
                  {activeLaunchScene.scene.headline}
                </h3>

                <p
                  className="mt-2.5 max-w-md text-xs md:text-sm leading-relaxed"
                  style={{ color: spec.launchConfig.brandKit.mutedHex }}
                >
                  {activeLaunchScene.scene.subheadline}
                </p>

                <div
                  className="mt-5 flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium backdrop-blur-md"
                  style={{
                    backgroundColor: `${spec.launchConfig.brandKit.textHex}10`,
                    border: `1px solid ${spec.launchConfig.brandKit.textHex}20`,
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: spec.launchConfig.brandKit.primaryHex }}
                  />
                  <span className="font-mono text-[11px]">
                    {spec.launchConfig.brandKit.primaryHex} ·{" "}
                    {spec.launchConfig.brandKit.headingFont.split(" ")[0]}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="relative z-10 flex items-center justify-between text-[10px] font-mono opacity-60">
              <span>{spec.launchConfig.styleId.toUpperCase()} STYLE</span>
              <span>HD · READY TO POST</span>
            </div>
          </div>
        ) : (
          /* CASE C: Creator Vertical Reel Preview */
          <div
            className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4"
            style={{
              background: `radial-gradient(120% 90% at 50% 18%, ${theme.bgSecondary} 0%, ${theme.bgPrimary} 76%)`,
            }}
          >
            {spec.sourceMedia.posterUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.sourceMedia.posterUrl}
                  alt={spec.creatorName}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-300"
                  style={{
                    transform: `scale(${(
                      1.02 +
                      Math.sin(currentTimeSec * 1.4) * 0.015
                    ).toFixed(3)})`,
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.04) 35%, rgba(0,0,0,0.08) 62%, rgba(0,0,0,0.68) 100%)",
                  }}
                />
              </>
            ) : (
              <div
                className="pointer-events-none absolute left-1/2 top-1/3 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
                style={{
                  backgroundColor: theme.accent,
                  transform: `translate(-50%, -50%) scale(${
                    1 + Math.sin(currentTimeSec * 3) * 0.1
                  })`,
                }}
              />
            )}

            {/* Top Creator Badge */}
            <div className="relative z-20 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-md border border-white/10">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: rawBeforeMode ? "#F59E0B" : "#A855F7" }}
                />
                {rawBeforeMode ? "BEFORE (RAW)" : "AFTER · HEAVENCLIP"}
              </span>
              {!compact && (
                <span className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white/75 backdrop-blur-md border border-white/10">
                  {spec.sourceMedia.detectedLanguage}
                </span>
              )}
            </div>

            {/* Center Creator Avatar + Voice Waveform */}
            <div className="relative z-10 my-auto flex flex-col items-center justify-center">
              {!spec.sourceMedia.posterUrl && (
                <>
                  <div className="relative flex h-28 w-28 items-center justify-center">
                    <div
                      className="absolute inset-0 rounded-full border transition-transform duration-150"
                      style={{
                        borderColor: `${theme.accent}66`,
                        transform: `scale(${
                          inSilentGap && rawBeforeMode
                            ? 0.96
                            : 1.03 + Math.abs(Math.sin(currentTimeSec * 7)) * 0.12
                        })`,
                      }}
                    />
                    <div
                      className="relative flex h-[88px] w-[88px] flex-col items-center justify-end overflow-hidden rounded-[26px] border border-white/20 shadow-xl"
                      style={{
                        background: `linear-gradient(160deg, ${theme.accent}66 0%, rgba(12,12,16,0.92) 85%)`,
                      }}
                    >
                      <div className="mb-1.5 h-7 w-7 rounded-full bg-white/90" />
                      <div className="h-9 w-14 rounded-t-2xl bg-white/80" />
                    </div>
                  </div>

                  {/* Clean Voice Waveform */}
                  <div className="mt-3.5 flex h-5 items-center gap-[3px]">
                    {spec.sourceMedia.waveform.slice(0, 16).map((val, idx) => {
                      const barH =
                        rawBeforeMode && inSilentGap
                          ? 3
                          : Math.max(
                              4,
                              Math.round(
                                val *
                                  18 *
                                  (0.65 +
                                    0.35 *
                                      Math.abs(Math.sin(currentTimeSec * 7.5 + idx)))
                              )
                            );
                      return (
                        <span
                          key={idx}
                          className="w-[3px] rounded-full bg-white/85 transition-all duration-100"
                          style={{ height: `${barH}px` }}
                        />
                      );
                    })}
                  </div>
                </>
              )}

              {rawBeforeMode && inSilentGap && (
                <span className="mt-2 rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-[10px] font-medium text-amber-200 backdrop-blur-md">
                  Uncut silence pause…
                </span>
              )}
            </div>

            <div className="h-6" />
          </div>
        )}

        {/* AI Visuals / B-Roll */}
        <AnimatePresence>
          {activeBrolls.map((br) => (
            <motion.div
              key={br.id}
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={{ duration: 0.24 }}
              className="pointer-events-none absolute right-3 top-12 z-20 w-[56%] rounded-2xl border border-white/25 p-3 shadow-2xl backdrop-blur-xl"
              style={{
                background: `linear-gradient(135deg, ${br.gradientFrom}EE, ${br.gradientTo}DD)`,
              }}
            >
              <span className="text-[9px] font-bold uppercase tracking-wider text-white/85">
                AI Visual
              </span>
              <p className="mt-1 text-xs font-semibold leading-snug text-white">
                {br.title}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Motion Graphics Cards */}
        <AnimatePresence>
          {activeGraphics.map((mg) => (
            <motion.div
              key={mg.id}
              initial={{ opacity: 0, y: -12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="pointer-events-none absolute left-3 right-3 top-12 z-30"
            >
              <div className="rounded-2xl border border-white/15 bg-[#09090B]/88 p-3 text-white shadow-2xl backdrop-blur-xl">
                {mg.badge && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-black"
                    style={{ backgroundColor: mg.accentColor }}
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                    {mg.badge}
                  </span>
                )}
                <p
                  className={cn(
                    "mt-1 font-bold tracking-tight text-white",
                    compact ? "text-xs" : "text-sm md:text-base"
                  )}
                >
                  {mg.title}
                </p>
                {mg.subtitle && !compact && (
                  <p className="text-[11px] text-zinc-300">{mg.subtitle}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Word-by-Word Captions */}
      {captionGroup && (
        <div
          className="pointer-events-none absolute inset-x-3 z-40 flex justify-center"
          style={{ top: `${spec.captions.positionY}%` }}
        >
          <motion.div
            key={captionGroup[0].id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.12 }}
            className={cn(
              "flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3 py-1.5 text-center",
              spec.captions.style === "glass_pill" &&
                "rounded-2xl border border-white/15 bg-black/70 backdrop-blur-xl",
              spec.captions.style === "minimal_clean" && "rounded-xl bg-black/45"
            )}
          >
            {captionGroup.map((w) => {
              const isSpokenNow =
                currentTimeSec >= w.startSec && currentTimeSec <= w.endSec + 0.08;
              return (
                <span
                  key={w.id}
                  className={cn(
                    "inline-block transition-transform duration-100",
                    compact ? "text-xs" : "text-base md:text-lg",
                    spec.captions.style === "hormozi_pop" &&
                      "font-extrabold uppercase tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]",
                    spec.captions.style === "neon_karaoke" &&
                      "font-bold tracking-tight drop-shadow-[0_0_12px_rgba(168,85,247,0.6)]",
                    spec.captions.style === "glass_pill" && "font-semibold",
                    spec.captions.style === "minimal_clean" && "font-medium",
                    isSpokenNow && "scale-105"
                  )}
                  style={{
                    color: isSpokenNow
                      ? spec.captions.highlightColor
                      : spec.captions.primaryColor,
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </motion.div>
        </div>
      )}
    </div>
  );
}
