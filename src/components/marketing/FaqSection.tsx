"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "What is HeavenClip?",
    a: "HeavenClip is an AI video editor that helps you create polished short-form videos with one prompt.",
  },
  {
    q: "Do I need editing skills to use HeavenClip?",
    a: "No. Describe the edit you want, and AI helps handle the editing.",
  },
  {
    q: "Do I need extra plugins or AI tools?",
    a: "No. Edit videos with captions, motion graphics, and AI visuals in one place.",
  },
  {
    q: "What types of videos can I create?",
    a: "Create vertical 9:16 short-form videos up to 3 minutes long for Instagram Reels, TikTok, and YouTube Shorts, plus branded product launch videos from any website link.",
  },
  {
    q: "Can I customize my AI-edited videos?",
    a: "Yes. Ask for changes using simple text instructions and refine your edit anytime.",
  },
  {
    q: "Which languages does HeavenClip support?",
    a: "HeavenClip automatically detects the language spoken in your video, so there is nothing to choose. It supports 90+ languages, including English, Hindi, Hinglish, Urdu, Arabic, Spanish, French and Portuguese. Captions, AI templates and motion graphics follow the same language.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <div className="text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
          FAQ
        </p>
        <h2 className="mt-2 text-3xl font-medium leading-[1.0] tracking-[-0.045em] text-[#111111] sm:text-[48px]">
          Frequently asked <span className="font-normal">(questions)</span>
        </h2>
        <p className="mt-2.5 text-sm text-[#111111]/60">
          Everything you need to know about editing with HeavenClip.
        </p>
      </div>

      <div className="mt-10 divide-y divide-black/[0.07] rounded-[28px] border border-black/[0.08] bg-white px-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:px-8">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="py-5">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-base font-medium tracking-[-0.015em] text-[#111111]">
                  {item.q}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-[#111111]/45 transition-transform duration-200",
                    isOpen && "rotate-180 text-[#111111]"
                  )}
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm leading-relaxed text-[#111111]/65">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
