"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import { KineticScrollHeading } from "./KineticScrollHeading";
import type {
  AspectRatioOption,
  FpsOption,
  ResolutionOption,
} from "@/lib/project-spec";
import { cn } from "@/lib/utils";

const ASPECTS: AspectRatioOption[] = ["3:4", "4:5", "9:16", "1:1", "4:3", "16:9"];
const RESOLUTIONS: ResolutionOption[] = ["720p", "1080p", "2K", "4K"];
const FPS_LIST: FpsOption[] = [24, 25, 30, 60];

const ASPECT_DIMENSIONS: Record<AspectRatioOption, { w: number; h: number }> = {
  "9:16": { w: 152, h: 270 },
  "4:5": { w: 192, h: 240 },
  "3:4": { w: 186, h: 248 },
  "1:1": { w: 224, h: 224 },
  "4:3": { w: 264, h: 198 },
  "16:9": { w: 304, h: 171 },
};

export function FormatAndDeviceMatrix() {
  const [ratio, setRatio] = useState<AspectRatioOption>("9:16");
  const [res, setRes] = useState<ResolutionOption>("4K");
  const [fps, setFps] = useState<FpsOption>(60);
  const [container, setContainer] = useState<"MP4" | "WebM">("MP4");

  const dims = ASPECT_DIMENSIONS[ratio];

  return (
    <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6 space-y-24">
      {/* Part A: On every -> device */}
      <div>
        <KineticScrollHeading
          beforeText="On every"
          showArrow
          accentParenthetical="device"
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: Laptop,
              title: "Start on desktop",
              body: "Drop heavy 4K camera files, inspect multi-track cuts, and prompt big structural edits.",
            },
            {
              icon: Tablet,
              title: "Pick it up on tablet",
              body: "Scrub frame-accurate 720p proxies without lag — your ProjectSpec syncs in milliseconds.",
            },
            {
              icon: Smartphone,
              title: "Finish on your phone",
              body: "Review safe zones for Reels, TikTok & Shorts on the go and export straight to camera roll.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-[26px] border border-black/[0.06] bg-white p-7 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5F5F7] text-[#0D0D0F]">
                <card.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#0D0D0F]">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Part B: Make it once. -> Send it out (Interactive Aspect/Res/FPS Matrix) */}
      <div>
        <KineticScrollHeading
          beforeText="Make it once."
          showArrow
          accentParenthetical="Send it out"
        />

        <div className="mt-12 grid grid-cols-1 items-center gap-8 rounded-[30px] border border-black/[0.06] bg-white p-6 shadow-[0_20px_70px_-28px_rgba(13,13,15,0.08)] sm:p-10 lg:grid-cols-12">
          {/* Interactive Pill Matrix */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="mb-2 font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
                Aspect Ratio
              </p>
              <div className="flex flex-wrap gap-2">
                {ASPECTS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRatio(r)}
                    className={cn(
                      "rounded-full px-4 py-2 font-mono text-xs font-semibold transition sm:text-sm",
                      ratio === r
                        ? "bg-[#0D0D0F] text-white shadow-sm"
                        : "bg-[#F5F5F7] text-[#3F3F46] hover:bg-black/[0.08]"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
                  Resolution
                </p>
                <div className="flex flex-wrap gap-2">
                  {RESOLUTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setRes(item)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition",
                        res === item
                          ? "bg-[#0D0D0F] text-white"
                          : "bg-[#F5F5F7] text-[#3F3F46] hover:bg-black/[0.08]"
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
                  Frame Rate (FPS)
                </p>
                <div className="flex flex-wrap gap-2">
                  {FPS_LIST.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFps(item)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition",
                        fps === item
                          ? "bg-[#0D0D0F] text-white"
                          : "bg-[#F5F5F7] text-[#3F3F46] hover:bg-black/[0.08]"
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-5">
              <div>
                <p className="text-sm font-semibold text-[#0D0D0F]">
                  Built for the places creators get seen — Reels, Shorts, TikTok, X & Product Hunt.
                </p>
                <p className="mt-0.5 text-xs text-[#6E6E73]">
                  Export social-ready formats up to 4K at 60 FPS with -14 LUFS audio normalization.
                </p>
              </div>

              <div className="inline-flex rounded-full border border-black/10 bg-[#F5F5F7] p-0.5">
                {(["MP4", "WebM"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setContainer(fmt)}
                    className={cn(
                      "rounded-full px-3.5 py-1 font-mono text-xs font-semibold transition",
                      container === fmt
                        ? "bg-[#0D0D0F] text-white"
                        : "text-[#52525B]"
                    )}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Morphing Frame Stage */}
          <div className="flex h-[320px] items-center justify-center rounded-[24px] bg-[#F5F5F7] p-6 lg:col-span-5">
            <motion.div
              animate={{ width: dims.w, height: dims.h }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className="prism-card-shadow relative flex flex-col items-center justify-between overflow-hidden rounded-[20px] bg-[#0D0D0F] p-4 text-white"
            >
              <div className="flex w-full items-center justify-between font-mono text-[10px] text-white/60">
                <span>{ratio}</span>
                <span>{container}</span>
              </div>

              <div className="text-center">
                <p className="text-2xl font-bold tracking-tight">{res}</p>
                <p className="font-mono text-[11px] text-violet-300">{fps} FPS</p>
              </div>

              <div className="w-full rounded-full bg-white/15 px-2.5 py-1 text-center font-mono text-[9px] text-white/80">
                SAFE ZONE LOCKED
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
