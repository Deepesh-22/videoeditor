"use client";

import React, { useEffect, useId, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Check, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectSpec } from "@/lib/project-spec";

interface StageRendererProps {
  spec: ProjectSpec;
  currentTimeSec: number;
  isPlaying?: boolean;
  rawBeforeMode?: boolean;
  onTimeUpdate?: (sec: number) => void;
  className?: string;
  compact?: boolean;
}

export function StageRenderer({
  spec,
  currentTimeSec,
  isPlaying = false,
  rawBeforeMode = false,
  className,
  compact = false,
}: StageRendererProps) {
  const filterUid = useId().replace(/:/g, "");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync real uploaded HTML5 video if present
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || spec.sourceMedia.kind !== "uploaded_video" || !spec.sourceMedia.videoUrl) return;
    if (Math.abs(vid.currentTime - currentTimeSec) > 0.28) {
      vid.currentTime = currentTimeSec;
    }
    if (isPlaying && vid.paused) {
      vid.play().catch(() => {});
    } else if (!isPlaying && !vid.paused) {
      vid.pause();
    }
  }, [currentTimeSec, isPlaying, spec.sourceMedia.kind, spec.sourceMedia.videoUrl]);

  // Compute active zoom scale
  const activeZoom = useMemo(() => {
    if (rawBeforeMode) return 1;
    const kf = spec.zoomKeyframes.find(
      (z) => currentTimeSec >= z.startSec && currentTimeSec <= z.endSec
    );
    if (!kf) return 1;
    if (kf.easing === "punch") return kf.scale;
    const progress = (currentTimeSec - kf.startSec) / Math.max(0.1, kf.endSec - kf.startSec);
    const bell = Math.sin(progress * Math.PI);
    return 1 + (kf.scale - 1) * bell;
  }, [currentTimeSec, rawBeforeMode, spec.zoomKeyframes]);

  // Compute active caption line & current highlighted word
  const captionGroup = useMemo(() => {
    if (rawBeforeMode || !spec.captions.enabled || !spec.captions.words.length) return null;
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

  // Active Motion Graphic cards
  const activeGraphics = useMemo(() => {
    if (rawBeforeMode) return [];
    return spec.motionGraphics.filter(
      (m) => currentTimeSec >= m.startSec && currentTimeSec <= m.endSec
    );
  }, [currentTimeSec, rawBeforeMode, spec.motionGraphics]);

  // Active B-Roll Visuals
  const activeBrolls = useMemo(() => {
    if (rawBeforeMode) return [];
    return spec.brollVisuals.filter(
      (b) => currentTimeSec >= b.startSec && currentTimeSec <= b.endSec
    );
  }, [currentTimeSec, rawBeforeMode, spec.brollVisuals]);

  // Active Launch Video Scene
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

  // CSS Color Grade + SVG Distortion Filter string
  const distortionMode = rawBeforeMode ? "off" : spec.fx.distortion;
  const distAmt = rawBeforeMode ? 0 : spec.fx.distortionAmount;
  const prismShift = Number(((distAmt / 100) * 9).toFixed(2));
  const bendScale = Number(((distAmt / 100) * 34).toFixed(1));
  const flareBlur = Number(((distAmt / 100) * 8).toFixed(2));

  const cssFilter = useMemo(() => {
    if (rawBeforeMode) return "contrast(94%) saturate(82%) brightness(96%)";
    const parts: string[] = [
      `contrast(${spec.fx.contrast}%)`,
      `saturate(${spec.fx.saturation}%)`,
    ];
    if (spec.fx.warmth > 0) {
      parts.push(`sepia(${Math.min(35, spec.fx.warmth)}%)`);
    } else if (spec.fx.warmth < 0) {
      parts.push(`hue-rotate(${spec.fx.warmth * 1.4}deg)`);
    }
    if (spec.fx.colorPreset === "editorial_mono") {
      parts.push("grayscale(100%)");
    }
    if (distortionMode !== "off" && distAmt > 0) {
      parts.push(`url(#${filterUid}-${distortionMode})`);
    }
    return parts.join(" ");
  }, [distAmt, distortionMode, filterUid, rawBeforeMode, spec.fx]);

  const aspectClass = {
    "9:16": "aspect-[9/16]",
    "4:5": "aspect-[4/5]",
    "1:1": "aspect-square",
    "3:4": "aspect-[3/4]",
    "4:3": "aspect-[4/3]",
    "16:9": "aspect-video",
  }[spec.aspectRatio];

  const theme = spec.sourceMedia.proceduralTheme;
  const inSilentGap = spec.segments.some(
    (s) => s.isSilence && currentTimeSec >= s.startSec && currentTimeSec < s.endSec
  );

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[22px] bg-[#0D0D0F] select-none shadow-2xl border border-black/10",
        aspectClass,
        className
      )}
    >
      {/* Real-time SVG Shaders for Premotio Flare / Prism / Bend */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          {/* Chromatic RGB Prism Separation */}
          <filter id={`${filterUid}-prism`} x="-10%" y="-10%" width="120%" height="120%">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="red"
            />
            <feOffset in="red" dx={-prismShift} dy="0" result="redShift" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="green"
            />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blue"
            />
            <feOffset in="blue" dx={prismShift} dy="0" result="blueShift" />
            <feBlend mode="screen" in="redShift" in2="green" result="rg" />
            <feBlend mode="screen" in="rg" in2="blueShift" />
          </filter>

          {/* Optical Halation / Flare */}
          <filter id={`${filterUid}-flare`} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={flareBlur} result="glow" />
            <feColorMatrix
              in="glow"
              type="matrix"
              values="1.25 0 0 0 0.04  0 1.05 0 0 0  0 0 1.2 0 0.05  0 0 0 0.85 0"
              result="tintedGlow"
            />
            <feBlend mode="screen" in="SourceGraphic" in2="tintedGlow" />
          </filter>

          {/* Liquid Lens Bend */}
          <filter id={`${filterUid}-bend`} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="turbulence"
              baseFrequency="0.014 0.022"
              numOctaves="2"
              seed="7"
              result="warpNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="warpNoise"
              scale={bendScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Main Zoomable & Graded Media Layer */}
      <motion.div
        animate={{ scale: activeZoom }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        style={{ filter: cssFilter }}
        className="relative h-full w-full"
      >
        {/* CASE A: Real User-Uploaded Video */}
        {spec.sourceMedia.kind === "uploaded_video" && spec.sourceMedia.videoUrl ? (
          <video
            ref={videoRef}
            src={spec.sourceMedia.videoUrl}
            muted={false}
            playsInline
            loop
            className="h-full w-full object-cover"
          />
        ) : spec.mode === "launch_video" && spec.launchConfig && activeLaunchScene ? (
          /* CASE B: HeavenClip Launch Branded Motion Stage */
          <div
            className="relative flex h-full w-full flex-col justify-between p-6 md:p-8"
            style={{
              backgroundColor: spec.launchConfig.brandKit.surfaceHex,
              color: spec.launchConfig.brandKit.textHex,
            }}
          >
            {/* Ambient radial brand aura */}
            <div
              className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-30 blur-3xl"
              style={{ backgroundColor: spec.launchConfig.brandKit.primaryHex }}
            />

            <div className="relative z-10 flex items-center justify-between text-[11px] font-mono uppercase tracking-widest opacity-70">
              <span>{spec.launchConfig.brandKit.brandName}</span>
              <span>{activeLaunchScene.scene.label}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeLaunchScene.scene.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 1.02 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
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
                    "font-semibold tracking-editorial leading-[0.98]",
                    compact ? "text-xl" : "text-2xl md:text-4xl"
                  )}
                >
                  {activeLaunchScene.scene.headline}
                </h3>

                <p
                  className="mt-3 max-w-md text-xs md:text-sm leading-relaxed"
                  style={{ color: spec.launchConfig.brandKit.mutedHex }}
                >
                  {activeLaunchScene.scene.subheadline}
                </p>

                {/* Stylized UI / Metric card preview */}
                <div
                  className="mt-5 flex items-center gap-3 rounded-2xl px-4 py-2.5 backdrop-blur-md"
                  style={{
                    backgroundColor: `${spec.launchConfig.brandKit.textHex}0D`,
                    border: `1px solid ${spec.launchConfig.brandKit.textHex}18`,
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: spec.launchConfig.brandKit.primaryHex }}
                  />
                  <span className="font-mono text-xs font-medium">
                    {spec.launchConfig.brandKit.primaryHex} · Aa {spec.launchConfig.brandKit.headingFont.split(" ")[0]}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="relative z-10 flex items-center justify-between text-[10px] font-mono opacity-60">
              <span>{spec.launchConfig.styleId.toUpperCase()} PRESET</span>
              <span>{spec.resolution} · {spec.fps} FPS</span>
            </div>
          </div>
        ) : (
          /* CASE C: Procedural 60fps Creator Studio Footage */
          <div
            className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5"
            style={{
              background: `radial-gradient(120% 90% at 50% 18%, ${theme.bgSecondary} 0%, ${theme.bgPrimary} 72%)`,
            }}
          >
            {/* Architectural Swiss studio grid lines */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
                backgroundSize: "38px 38px",
              }}
            />

            {/* Animated kinetic light orb reacting to playback time */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/3 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl transition-transform duration-300"
              style={{
                backgroundColor: theme.accent,
                transform: `translate(-50%, -50%) scale(${
                  1 + Math.sin(currentTimeSec * 3.2) * 0.14
                })`,
              }}
            />

            {/* Speaker Split-Two Layout vs Active Speaker Portrait */}
            {spec.speakerLayout === "split_two" ? (
              <div className="relative z-10 my-auto grid h-[74%] grid-rows-2 gap-2">
                {["Host · Cam A", "Guest · Cam B"].map((cam, idx) => (
                  <div
                    key={cam}
                    className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black/35 backdrop-blur-sm"
                  >
                    <div
                      className="h-14 w-14 rounded-full border border-white/25 shadow-inner"
                      style={{
                        background:
                          idx === 0
                            ? `linear-gradient(135deg, ${theme.accent}, #1E1B4B)`
                            : "linear-gradient(135deg, #38BDF8, #0F172A)",
                      }}
                    />
                    <span className="mt-2 font-mono text-[10px] uppercase tracking-wider text-white/75">
                      {cam}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              /* Active Creator Frame Silhouette + Live Audio Pulse */
              <div className="relative z-10 my-auto flex flex-col items-center justify-center">
                <div className="relative flex h-32 w-32 md:h-36 md:w-36 items-center justify-center">
                  {/* Speaking voice ring */}
                  <div
                    className="absolute inset-0 rounded-full border transition-transform duration-150"
                    style={{
                      borderColor: `${theme.accent}66`,
                      transform: `scale(${
                        inSilentGap && rawBeforeMode
                          ? 0.96
                          : 1.04 + Math.abs(Math.sin(currentTimeSec * 7.5)) * 0.14
                      })`,
                    }}
                  />
                  <div
                    className="relative flex h-24 w-24 md:h-28 md:w-28 flex-col items-center justify-end overflow-hidden rounded-[28px] border border-white/20 shadow-2xl"
                    style={{
                      background: `linear-gradient(160deg, ${theme.accent}55 0%, rgba(15,15,20,0.92) 85%)`,
                    }}
                  >
                    {/* Minimalist editorial creator bust */}
                    <div className="mb-1.5 h-8 w-8 rounded-full bg-white/90 shadow-md" />
                    <div className="h-10 w-16 rounded-t-2xl bg-white/80" />
                  </div>
                </div>

                {/* Live Audio Waveform Strip */}
                <div className="mt-4 flex h-6 items-center gap-[3px]">
                  {spec.sourceMedia.waveform.slice(0, 18).map((val, idx) => {
                    const waveActive =
                      !inSilentGap &&
                      Math.abs(((currentTimeSec * 5 + idx) % 18) - idx) < 18;
                    const barH =
                      rawBeforeMode && inSilentGap
                        ? 3
                        : Math.max(
                            4,
                            Math.round(
                              val *
                                20 *
                                (0.65 + 0.35 * Math.abs(Math.sin(currentTimeSec * 8 + idx)))
                            )
                          );
                    return (
                      <span
                        key={idx}
                        className="w-[3px] rounded-full transition-all duration-100"
                        style={{
                          height: `${barH}px`,
                          backgroundColor: waveActive ? "#FFFFFF" : "rgba(255,255,255,0.28)",
                        }}
                      />
                    );
                  })}
                </div>

                {rawBeforeMode && inSilentGap && (
                  <span className="mt-2 rounded-full bg-red-500/25 border border-red-400/40 px-2.5 py-0.5 font-mono text-[10px] text-red-200">
                    RAW DEAD AIR · UNCUT PAUSE
                  </span>
                )}
              </div>
            )}

            {/* Top metadata HUD */}
            <div className="pointer-events-none absolute left-3.5 right-3.5 top-3.5 z-20 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 font-mono text-[10px] font-medium text-white/90 backdrop-blur-md border border-white/10">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: rawBeforeMode ? "#EF4444" : "#34D399" }}
                />
                {rawBeforeMode ? "RAW FOOTAGE" : theme.categoryTag}
              </span>
              {!compact && (
                <span className="rounded-full bg-black/45 px-2.5 py-1 font-mono text-[10px] text-white/75 backdrop-blur-md border border-white/10">
                  {spec.sourceMedia.detectedLanguage}
                </span>
              )}
            </div>
          </div>
        )}

        {/* AI B-Roll / Visual Overlays */}
        <AnimatePresence>
          {activeBrolls.map((br) => (
            <motion.div
              key={br.id}
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "pointer-events-none z-20 overflow-hidden border border-white/25 shadow-2xl backdrop-blur-xl",
                br.layout === "fullscreen"
                  ? "absolute inset-0"
                  : "absolute right-3.5 top-14 w-[54%] rounded-2xl p-3"
              )}
              style={{
                background: `linear-gradient(135deg, ${br.gradientFrom}EE, ${br.gradientTo}DD)`,
              }}
            >
              <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-white/85">
                <span>AI VISUAL</span>
                <span>FLUX</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-tight text-white">
                {br.title}
              </p>
              <div className="mt-2 flex gap-1">
                <span className="h-1.5 w-6 rounded-full bg-white/80" />
                <span className="h-1.5 w-3 rounded-full bg-white/40" />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Programmatic Motion Graphics Overlays */}
        <AnimatePresence>
          {activeGraphics.map((mg) => (
            <motion.div
              key={mg.id}
              initial={{ opacity: 0, y: -14, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="pointer-events-none absolute left-3.5 right-3.5 top-12 z-30"
            >
              <div className="rounded-2xl border border-white/20 bg-[#0D0D0F]/85 p-3 text-white shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  {mg.badge && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-black"
                      style={{ backgroundColor: mg.accentColor }}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                      {mg.badge}
                    </span>
                  )}
                  <span className="font-mono text-[9px] text-white/50">{mg.type}</span>
                </div>
                <p
                  className={cn(
                    "mt-1.5 font-bold tracking-tight text-white",
                    compact ? "text-sm" : "text-base md:text-lg"
                  )}
                >
                  {mg.title}
                </p>
                {mg.subtitle && (
                  <p className="text-[11px] text-white/70">{mg.subtitle}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Vignette Overlay */}
      {!rawBeforeMode && spec.fx.vignette > 0 && (
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background: `radial-gradient(circle at center, transparent 52%, rgba(0,0,0,${
              spec.fx.vignette / 100
            }) 100%)`,
          }}
        />
      )}

      {/* Word-by-Word Synchronized Captions Layer */}
      {captionGroup && (
        <div
          className="pointer-events-none absolute inset-x-3 z-40 flex justify-center"
          style={{ top: `${spec.captions.positionY}%` }}
        >
          <motion.div
            key={captionGroup[0].id}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.14 }}
            className={cn(
              "flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3.5 py-2 text-center",
              spec.captions.style === "glass_pill" &&
                "rounded-2xl border border-white/20 bg-black/65 backdrop-blur-xl",
              spec.captions.style === "swiss_editorial" &&
                "rounded-xl bg-white px-4 py-1.5 shadow-xl",
              spec.captions.style === "minimal_clean" && "bg-black/40 rounded-lg"
            )}
          >
            {captionGroup.map((w) => {
              const isSpokenNow =
                currentTimeSec >= w.startSec && currentTimeSec <= w.endSec + 0.08;
              const isSwiss = spec.captions.style === "swiss_editorial";
              return (
                <span
                  key={w.id}
                  className={cn(
                    "inline-block transition-transform duration-100",
                    compact ? "text-xs md:text-sm" : "text-base md:text-xl",
                    spec.captions.style === "hormozi_pop" &&
                      "font-extrabold uppercase tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]",
                    spec.captions.style === "neon_karaoke" &&
                      "font-bold tracking-tight drop-shadow-[0_0_12px_rgba(250,204,21,0.55)]",
                    spec.captions.style === "swiss_editorial" &&
                      "font-semibold tracking-editorial",
                    spec.captions.style === "glass_pill" && "font-semibold",
                    spec.captions.style === "minimal_clean" && "font-medium",
                    isSpokenNow && "scale-110"
                  )}
                  style={{
                    color: isSpokenNow
                      ? spec.captions.highlightColor
                      : isSwiss
                      ? "#0D0D0F"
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

      {/* Bottom Audio / Distortion Status Pill */}
      {!compact && !rawBeforeMode && (
        <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 z-30 flex items-center justify-between text-[10px] font-mono text-white/75">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 backdrop-blur-md border border-white/10">
            <Volume2 className="h-3 w-3 text-emerald-400" />
            {spec.audio.loudnormLufs ? "-14 LUFS" : "RAW AUDIO"}
          </span>
          {distortionMode !== "off" && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-semibold uppercase text-black">
              {distortionMode} {distAmt}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
