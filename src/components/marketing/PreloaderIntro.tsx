"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";

export function PreloaderIntro() {
  const prefersReduced = useReducedMotion();
  const { hasSeenIntro, setHasSeenIntro } = useStudioStore();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (hasSeenIntro || prefersReduced) {
      setHasSeenIntro(true);
      return;
    }
    setVisible(true);
    let current = 0;
    const interval = window.setInterval(() => {
      current += Math.floor(Math.random() * 16) + 11;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        window.clearInterval(interval);
        window.setTimeout(() => {
          setVisible(false);
          setHasSeenIntro(true);
        }, 280);
      } else {
        setProgress(current);
      }
    }, 65);

    return () => window.clearInterval(interval);
  }, [hasSeenIntro, prefersReduced, setHasSeenIntro]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="premotio-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#F5F5F7] p-6 sm:p-10"
        >
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#6E6E73]">
            <span>heavenclip studio</span>
            <button
              type="button"
              onClick={() => {
                setVisible(false);
                setHasSeenIntro(true);
              }}
              className="rounded-full border border-black/10 px-3 py-1 text-[11px] text-[#0D0D0F] hover:bg-black/5"
            >
              Skip
            </button>
          </div>

          <div className="my-auto flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0.72, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.45, y: -240, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="prism-card-shadow rounded-[22px]"
            >
              <HeavenClipMark size={76} />
            </motion.div>
            <p className="mt-4 text-xs font-medium tracking-tight text-[#6E6E73]">
              Loading motion engine & 90+ language models
            </p>
          </div>

          <div className="flex items-end justify-between">
            <span className="font-mono text-6xl font-semibold tracking-[-0.06em] text-[#0D0D0F] sm:text-8xl">
              {progress}
            </span>
            <div className="h-1 w-40 overflow-hidden rounded-full bg-black/10 sm:w-64">
              <motion.div
                className="h-full bg-[#0D0D0F]"
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.12 }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
