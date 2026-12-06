"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CornerDownLeft, RotateCcw, ArrowRight, Terminal } from "lucide-react";
import { KineticScrollHeading } from "./KineticScrollHeading";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

type AgentVendor = "Claude" | "ChatGPT" | "Cursor";

interface DemoTrace {
  id: string;
  userPrompt: string;
  toolCall: string;
  toolArgs: string;
  resultText: string;
  undoSummary: string;
}

const INITIAL_TRACES: DemoTrace[] = [
  {
    id: "tr-1",
    userPrompt: "Start with my raw 4K clip, remove all silences, and pull the revenue hook to 0:00.",
    toolCall: "heavenclip / trim_silences + set_hook",
    toolArgs: "VAD -38dB, 65ms buffer, hook @ 0:00",
    resultText: "Removed 14 silent pauses · Hook locked at 0:00 (20.0 s)",
    undoSummary: "trimmed silences & set hook",
  },
  {
    id: "tr-2",
    userPrompt: "Add word-by-word Hinglish captions and two stat callout shots.",
    toolCall: "heavenclip / add_shot ×2",
    toolArgs: "Hinglish Karaoke, StatCard 03, Checklist 04",
    resultText: "Synced 90+ lang captions + added 2 motion cards",
    undoSummary: "added Hinglish captions & 2 cards",
  },
  {
    id: "tr-3",
    userPrompt: "Whip between the cuts and add 35% Prism flare on the intro.",
    toolCall: "heavenclip / update_shot",
    toolArgs: "Whip transition 0.4s, Prism 35%",
    resultText: "All joins are a Whip now · Prism shader active",
    undoSummary: "2 whip joins + Prism 35%",
  },
  {
    id: "tr-4",
    userPrompt: "Put my upbeat soundtrack under it at -14 LUFS.",
    toolCall: "heavenclip / set_sound",
    toolArgs: "swiss_pulse.mp3, 0:00–0:20, -14 LUFS",
    resultText: "Added swiss_pulse.mp3 · Mastered to -14 LUFS",
    undoSummary: "added a sound (-14 LUFS)",
  },
];

export function AgentMcpShowcase() {
  const router = useRouter();
  const { activeProject, applySpecMutation } = useStudioStore();
  const [vendor, setVendor] = useState<AgentVendor>("Claude");
  const [traces, setTraces] = useState<DemoTrace[]>(INITIAL_TRACES);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSendTrace = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setInput("");

    try {
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          currentSpec: activeProject,
          agentName: vendor,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applySpecMutation(data.updatedSpec, data.changeSummary, {
          role: "assistant",
          agentName: vendor,
          content: data.assistantMessage,
          toolCalls: data.toolCalls,
        });
        const firstTool = data.toolCalls?.[0];
        setTraces((prev) => [
          ...prev.slice(-3),
          {
            id: `tr-${Date.now()}`,
            userPrompt: text,
            toolCall: firstTool?.tool || "heavenclip / edit_sequence",
            toolArgs: firstTool?.argsSummary || text.slice(0, 28),
            resultText: firstTool?.resultSummary || data.changeSummary,
            undoSummary: data.changeSummary,
          },
        ]);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUndoTrace = (id: string) => {
    if (traces.length <= 1) return;
    setTraces((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <section id="agent-mcp" className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <KineticScrollHeading
        eyebrow="Chat-to-Edit + Model Context Protocol"
        beforeText="Connect your AI agent through"
        showArrow
        accentParenthetical="Chat & MCP"
      />

      <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-4 text-center sm:grid-cols-2 sm:text-left">
        <p className="text-sm font-medium leading-relaxed text-[#3F3F46]">
          Our built-in Chat-to-Edit agent — or Claude, ChatGPT, and Cursor via
          MCP — builds the sequence inside the studio while you stay in charge.
        </p>
        <p className="text-sm font-medium leading-relaxed text-[#3F3F46]">
          Give it raw footage, the brief, and your brand constraints. Every
          single change comes with one-click Undo.
        </p>
      </div>

      {/* Agent Vendor Switcher Pills (Premotio style) */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        {(["Claude", "ChatGPT", "Cursor"] as AgentVendor[]).map((v) => {
          const active = vendor === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => setVendor(v)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                active
                  ? "border-[#0D0D0F] bg-white text-[#0D0D0F] shadow-md"
                  : "border-black/[0.08] bg-white/60 text-[#6E6E73] hover:bg-white hover:text-[#0D0D0F]"
              )}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor:
                    v === "Claude" ? "#D97757" : v === "ChatGPT" ? "#10A37F" : "#0D0D0F",
                }}
              />
              <span>{v}</span>
            </button>
          );
        })}
      </div>

      {/* Premotio-Inspired Connected Agent Window */}
      <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-[28px] border border-black/10 bg-[#121214] text-white shadow-[0_32px_80px_-24px_rgba(13,13,15,0.45)]">
        {/* Window Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <HeavenClipMark size={24} inverted />
            <span className="text-sm font-semibold tracking-tight">heavenclip</span>
            <span className="text-white/35">×</span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    vendor === "Claude"
                      ? "#D97757"
                      : vendor === "ChatGPT"
                      ? "#10A37F"
                      : "#38BDF8",
                }}
              />
              {vendor}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] text-emerald-300 border border-emerald-500/25">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Connected
          </span>
        </div>

        {/* Conversational Tool-Call Stream */}
        <div className="space-y-4 p-5 sm:p-7">
          <AnimatePresence initial={false}>
            {traces.map((tr) => (
              <motion.div
                key={tr.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4"
              >
                <p className="text-sm font-medium text-white/95">“{tr.userPrompt}”</p>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/50 px-3 py-2 font-mono text-xs">
                  <div className="flex items-center gap-2 text-violet-300">
                    <Terminal className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-semibold">{tr.toolCall}</span>
                    <span className="text-white/45">{tr.toolArgs}</span>
                  </div>
                  <span className="text-emerald-300">{tr.resultText}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Interactive Live Command Input ("Describe a change… ↵") */}
          <form
            onSubmit={handleSendTrace}
            className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 focus-within:border-white/40"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe a change… (e.g. 'Make captions yellow #FACC15' or 'Add 40% prism')"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#0D0D0F] transition hover:bg-white/90 disabled:opacity-50"
            >
              <span>{busy ? "Running…" : "Apply"}</span>
              <CornerDownLeft className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Premotio Signature Undo History Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {traces.map((tr) => (
              <div
                key={`undo-${tr.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-white/70"
              >
                <span>
                  {vendor} changed “Creator Reel”: {tr.undoSummary}
                </span>
                <button
                  type="button"
                  onClick={() => handleUndoTrace(tr.id)}
                  className="inline-flex items-center gap-0.5 font-semibold text-white underline-offset-2 hover:underline"
                >
                  <RotateCcw className="h-2.5 w-2.5" /> Undo
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer CTA bar inside terminal */}
        <div className="flex items-center justify-between border-t border-white/10 bg-black/40 px-5 py-3 text-xs text-white/60">
          <span>Every command mutates ProjectSpec JSON at 60 FPS</span>
          <button
            type="button"
            onClick={() => router.push("/editor")}
            className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
          >
            Continue in full Studio <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </section>
  );
}
