"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const FAQS = [
  {
    q: "What is HeavenClip?",
    a: "HeavenClip is a One-Prompt & Chat-to-Edit AI video studio that turns raw creator footage into polished short-form videos — complete with silence cuts, viral hooks, dynamic captions, motion graphics, AI visuals, and color grading.",
  },
  {
    q: "Do I need video editing or After Effects skills?",
    a: "Not at all. Upload your raw clip (or paste your website link for a Launch Video), describe the look you want in plain English, and our AI Director builds the entire ProjectSpec. You can tweak anything by chatting or clicking directly on the timeline.",
  },
  {
    q: "Do I need extra plugins or separate AI subscriptions?",
    a: "No. Transcription, silence trimming, motion graphic cards, FLUX AI B-roll visuals, optical shaders (Flare, Prism, Bend), and 4K rendering are all unified inside one browser workspace.",
  },
  {
    q: "What video formats and lengths are supported?",
    a: "Import MP4, MOV, AVI, or WebM up to 4K resolution. Create vertical 9:16 Reels, TikToks, and YouTube Shorts up to 3 minutes long — or reframe in 1 click to 4:5, 1:1, 3:4, 4:3, and 16:9.",
  },
  {
    q: "Which languages does HeavenClip support?",
    a: "HeavenClip automatically detects the spoken language in your footage with nothing to configure. Over 90+ languages are supported — including English, Hindi, Hinglish, Urdu, Arabic, Spanish, French, and Portuguese — with captions and motion cards matching automatically.",
  },
  {
    q: "Can I undo or manually customize AI edits?",
    a: "Yes. Every Chat-to-Edit command creates a non-destructive snapshot with instant Undo/Redo, plus full manual control over transcript words, colors, fonts, zoom beats, and audio loudness.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto mt-32 max-w-4xl px-4 sm:px-6">
      <div className="text-center">
        <span className="font-mono text-xs uppercase tracking-wider text-[#6E6E73]">
          Questions, Answered
        </span>
        <h2 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#0D0D0F] sm:text-5xl">
          Frequently asked questions
        </h2>
      </div>

      <div className="mt-10 divide-y divide-black/[0.08] rounded-[28px] border border-black/[0.06] bg-white px-6 py-2 shadow-sm sm:px-8">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="py-5">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-base font-semibold tracking-tight text-[#0D0D0F] sm:text-lg">
                  {item.q}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5F5F7] text-[#0D0D0F]">
                  {isOpen ? (
                    <Minus className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pt-3 text-sm leading-relaxed text-[#52525B] sm:text-[15px]">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
