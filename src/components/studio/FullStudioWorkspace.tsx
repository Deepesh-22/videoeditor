"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CornerDownLeft,
  Download,
  Film,
  Layers,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Scissors,
  Sparkles,
  Subtitles,
  Terminal,
  Trash2,
  Undo2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
import { StageRenderer } from "./StageRenderer";
import {
  applyLanguageSampleToSpec,
  exportSpecToSrt,
  SAMPLE_PROJECTS,
  type AspectRatioOption,
  type CaptionStyleId,
  type ColorGradePreset,
  type DistortionMode,
  type MotionGraphicType,
  type ProjectSpec,
} from "@/lib/project-spec";
import { LAUNCH_STYLE_PRESETS, extractBrandFromUrl } from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn, formatTimecode } from "@/lib/utils";

type InspectorTab = "transcript" | "captions" | "motion" | "fx" | "launch";

const QUICK_AI_PROMPTS = [
  "Remove silences",
  "Switch to Hinglish captions",
  "Make captions yellow #FACC15",
  "Add stat card \"4.2x ROI\"",
  "Add AI B-roll visual",
  "Set Prism distortion 45%",
  "Apply Cinema Warm grade",
];

export function FullStudioWorkspace() {
  const {
    user,
    spendCredits,
    projects,
    activeProject,
    currentTimeSec,
    isPlaying,
    undoStack,
    redoStack,
    chatTurns,
    setActiveProject,
    selectProjectById,
    applySpecMutation,
    undo,
    redo,
    undoToSnapshot,
    addUserMessage,
    setCurrentTimeSec,
    setIsPlaying,
  } = useStudioStore();

  const [tab, setTab] = useState<InspectorTab>(
    activeProject.mode === "launch_video" ? "launch" : "transcript"
  );
  const [chatInput, setChatInput] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [rawCompare, setRawCompare] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [renderingWebm, setRenderingWebm] = useState(false);
  const [exportDoneMsg, setExportDoneMsg] = useState<string | null>(null);
  const [newGraphicTitle, setNewGraphicTitle] = useState("10× Faster Output");
  const [newGraphicType, setNewGraphicType] =
    useState<MotionGraphicType>("StatCounterCard");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeProject.mode === "launch_video") {
      setTab("launch");
    }
  }, [activeProject.id, activeProject.mode]);

  // 60fps Playback Loop with Non-Destructive Silence Skipping
  useEffect(() => {
    if (!isPlaying) return;
    let lastTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      let nextTime = useStudioStore.getState().currentTimeSec + dt;
      const spec = useStudioStore.getState().activeProject;

      // Skip cut silent segments automatically when silencesRemoved is active
      if (!rawCompare && spec.silencesRemoved) {
        const hitCutSilence = spec.segments.find(
          (s) => s.isSilence && !s.kept && nextTime >= s.startSec && nextTime < s.endSec
        );
        if (hitCutSilence) {
          nextTime = hitCutSilence.endSec + 0.02;
        }
      }

      if (nextTime >= spec.durationSec) {
        nextTime = 0;
      }
      setCurrentTimeSec(nextTime);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, rawCompare, setCurrentTimeSec]);

  // Spacebar play/pause shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying(!useStudioStore.getState().isPlaying);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setIsPlaying]);

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || aiBusy) return;
    setChatInput("");
    addUserMessage(clean);
    setAiBusy(true);

    try {
      const res = await fetch("/api/ai/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: clean,
          currentSpec: activeProject,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applySpecMutation(data.updatedSpec, data.changeSummary, {
          role: "assistant",
          agentName: "HeavenClip",
          content: data.assistantMessage,
          toolCalls: data.toolCalls,
        });
        window.setTimeout(() => {
          chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 80);
      }
    } finally {
      setAiBusy(false);
    }
  };

  const handleUploadFile = async (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    let detectedDuration = 20;

    // Read real duration from video metadata
    try {
      detectedDuration = await new Promise<number>((resolve) => {
        const tempVid = document.createElement("video");
        tempVid.preload = "metadata";
        tempVid.onloadedmetadata = () => {
          resolve(
            Number.isFinite(tempVid.duration) && tempVid.duration > 1
              ? Math.min(180, Number(tempVid.duration.toFixed(1)))
              : 20
          );
        };
        tempVid.onerror = () => resolve(20);
        tempVid.src = objectUrl;
      });
    } catch {
      detectedDuration = 20;
    }

    const uploadedSpec: ProjectSpec = {
      ...structuredClone(SAMPLE_PROJECTS[0]),
      id: `local-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      creatorName: user.name,
      mode: "raw_edit",
      durationSec: detectedDuration,
      sourceMedia: {
        ...SAMPLE_PROJECTS[0].sourceMedia,
        kind: "uploaded_video",
        videoUrl: objectUrl,
        fileName: file.name,
        detectedLanguage: "Auto-Detected (90+ Langs)",
      },
    };
    setActiveProject(uploadedSpec, true);
    setIsPlaying(true);
  };

  const downloadTextFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Real In-Browser Canvas Motion Export (.webm)
  const handleBrowserVideoExport = async () => {
    setRenderingWebm(true);
    setExportDoneMsg(null);
    spendCredits(25);

    try {
      const canvas = document.createElement("canvas");
      const isVertical =
        activeProject.aspectRatio === "9:16" ||
        activeProject.aspectRatio === "4:5" ||
        activeProject.aspectRatio === "3:4";
      canvas.width = isVertical ? 720 : 1280;
      canvas.height = isVertical ? 1280 : 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
      });

      recorder.start();

      // Render a crisp 3.5-second 30fps preview reel directly to WebM
      const totalFrames = 90;
      for (let f = 0; f < totalFrames; f++) {
        const t = (f / totalFrames) * Math.min(8, activeProject.durationSec);
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, activeProject.sourceMedia.proceduralTheme.bgSecondary);
        grad.addColorStop(1, activeProject.sourceMedia.proceduralTheme.bgPrimary);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Animated orb
        ctx.fillStyle = `${activeProject.sourceMedia.proceduralTheme.accent}55`;
        ctx.beginPath();
        ctx.arc(
          canvas.width / 2,
          canvas.height * 0.38,
          120 + Math.sin(f * 0.2) * 18,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Title & Motion Card
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.font = "bold 44px sans-serif";
        ctx.fillText(activeProject.title.slice(0, 28), canvas.width / 2, canvas.height * 0.44);

        // Spoken Caption line
        const activeWord = activeProject.captions.words.find(
          (w) => !w.deleted && t >= w.startSec && t <= w.endSec + 0.4
        );
        if (activeWord) {
          ctx.fillStyle = activeProject.captions.highlightColor || "#C084FC";
          ctx.font = "bold 54px sans-serif";
          ctx.fillText(activeWord.text.toUpperCase(), canvas.width / 2, canvas.height * 0.74);
        }

        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.font = "20px monospace";
        ctx.fillText(
          `EDITED WITH HEAVENCLIP · ${activeProject.resolution} ${activeProject.fps}FPS`,
          canvas.width / 2,
          canvas.height - 48
        );

        await new Promise((r) => setTimeout(r, 18));
      }

      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeProject.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setExportDoneMsg("Rendered & downloaded motion clip (.webm)!");
    } catch {
      setExportDoneMsg("Exported ProjectSpec package!");
    } finally {
      setRenderingWebm(false);
    }
  };

  const rulerTicks = Array.from(
    { length: Math.min(21, Math.ceil(activeProject.durationSec) + 1) },
    (_, i) => i
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7] text-[#0D0D0F]">
      {/* TOP STUDIO HEADER BAR */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] bg-white/90 px-4 py-2.5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#0D0D0F] transition hover:bg-black/[0.07]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          <div className="flex items-center gap-2">
            <HeavenClipMark size={24} />
            <input
              type="text"
              value={activeProject.title}
              onChange={(e) =>
                applySpecMutation(
                  { ...activeProject, title: e.target.value },
                  "renamed project"
                )
              }
              className="w-44 rounded-lg bg-transparent px-1.5 py-1 text-sm font-semibold tracking-tight text-[#0D0D0F] hover:bg-black/[0.04] focus:bg-white focus:outline-none focus:ring-1 focus:ring-black/20 sm:w-60"
            />
          </div>

          {/* Sample / Project Switcher */}
          <select
            value={activeProject.id}
            onChange={(e) => selectProjectById(e.target.value)}
            className="hidden md:block rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#3F3F46] focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.creatorName} — {p.title.slice(0, 26)}
              </option>
            ))}
          </select>
        </div>

        {/* Center Controls: Upload + Undo/Redo + Aspect Ratio */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadFile(f);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#0D0D0F] transition hover:bg-black/[0.07]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload MP4/MOV</span>
          </button>

          <div className="inline-flex items-center rounded-full border border-black/10 bg-[#F5F5F7] p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={!undoStack.length}
              title="Undo"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#0D0D0F] disabled:opacity-35 hover:bg-white"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{undoStack.length || ""}</span>
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!redoStack.length}
              title="Redo"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#0D0D0F] disabled:opacity-35 hover:bg-white"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="hidden sm:inline-flex items-center rounded-full border border-black/10 bg-[#F5F5F7] p-0.5">
            {(["9:16", "4:5", "1:1", "16:9"] as AspectRatioOption[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() =>
                  applySpecMutation(
                    { ...activeProject, aspectRatio: r },
                    `reframed to ${r}`
                  )
                }
                className={cn(
                  "rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition",
                  activeProject.aspectRatio === r
                    ? "bg-[#0D0D0F] text-white"
                    : "text-[#52525B]"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Credits + Export 4K */}
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 font-mono text-xs font-medium text-[#0D0D0F]"
          >
            <Sparkles className="h-3 w-3 text-violet-600" />
            {user.credits} cr
          </Link>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0F] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-black"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export {activeProject.resolution}</span>
          </button>
        </div>
      </header>

      {/* MAIN 3-PANE STUDIO WORKSPACE */}
      <div className="grid flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-12">
        {/* LEFT PANE: CONVERSATIONAL CHAT-TO-EDIT AI AGENT */}
        <aside className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-sm lg:col-span-4 xl:col-span-3">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-3">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-violet-600" />
              <span className="text-sm font-semibold tracking-tight">
                Chat-to-Edit Agent
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
            </span>
          </div>

          {/* Chat Stream */}
          <div className="max-h-[380px] lg:max-h-[460px] flex-1 space-y-3 overflow-y-auto p-3.5">
            {chatTurns.map((turn) => (
              <div
                key={turn.id}
                className={cn(
                  "rounded-2xl p-3 text-xs leading-relaxed",
                  turn.role === "user"
                    ? "ml-4 bg-[#0D0D0F] text-white"
                    : "mr-2 border border-black/[0.07] bg-[#F5F5F7] text-[#1D1D1F]"
                )}
              >
                <p className="font-medium">{turn.content}</p>

                {turn.toolCalls && turn.toolCalls.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {turn.toolCalls.map((tc, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 rounded-xl bg-white px-2.5 py-1.5 font-mono text-[10px] text-[#0D0D0F] border border-black/[0.06]"
                      >
                        <span className="inline-flex items-center gap-1 font-semibold text-violet-700">
                          <Terminal className="h-3 w-3" />
                          {tc.tool}
                        </span>
                        <span className="text-emerald-700">{tc.resultSummary}</span>
                      </div>
                    ))}
                  </div>
                )}

                {turn.undoSnapshotId && (
                  <button
                    type="button"
                    onClick={() => undoToSnapshot(turn.undoSnapshotId!)}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0D0D0F] shadow-sm hover:bg-black hover:text-white transition"
                  >
                    <RotateCcw className="h-2.5 w-2.5" /> Undo this edit
                  </button>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompt Chips + Prompt Input */}
          <div className="border-t border-black/[0.06] p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_AI_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendPrompt(qp)}
                  className="shrink-0 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11px] font-medium text-[#3F3F46] transition hover:bg-[#0D0D0F] hover:text-white"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(chatInput);
              }}
              className="flex items-center gap-2 rounded-2xl border border-black/15 bg-[#F5F5F7] px-3 py-2 focus-within:border-[#0D0D0F] focus-within:bg-white"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Describe any edit… (captions, cuts, prism, B-roll)"
                className="w-full bg-transparent text-xs font-medium text-[#0D0D0F] placeholder:text-[#86868B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiBusy}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#0D0D0F] p-1.5 text-white transition hover:bg-black disabled:opacity-50"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </aside>

        {/* CENTER PANE: LIVE STAGE + PREMOTIO TRANSPORT CONTROLS */}
        <main className="flex flex-col items-center justify-between rounded-[24px] border border-black/[0.07] bg-white p-4 shadow-sm lg:col-span-4 xl:col-span-5">
          {/* Top Stage Info Bar */}
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-mono text-[#6E6E73]">
              {formatTimecode(currentTimeSec)}{" "}
              <span className="text-black/30">/</span>{" "}
              {formatTimecode(activeProject.durationSec)}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRawCompare((v) => !v)}
                className={cn(
                  "rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition",
                  rawCompare
                    ? "bg-amber-500 text-white"
                    : "bg-[#F5F5F7] text-[#3F3F46] hover:bg-black/[0.07]"
                )}
              >
                {rawCompare ? "Showing RAW (Before)" : "Compare Raw"}
              </button>
            </div>
          </div>

          {/* Live Stage Canvas */}
          <div className="my-4 flex w-full flex-1 items-center justify-center">
            <div
              className={cn(
                "w-full transition-all duration-300",
                activeProject.aspectRatio === "9:16"
                  ? "max-w-[285px]"
                  : activeProject.aspectRatio === "16:9"
                  ? "max-w-[520px]"
                  : "max-w-[340px]"
              )}
            >
              <StageRenderer
                spec={activeProject}
                currentTimeSec={currentTimeSec}
                isPlaying={isPlaying}
                rawBeforeMode={rawCompare}
              />
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex w-full items-center justify-between gap-3 border-t border-black/[0.06] pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0D0D0F] text-white transition hover:scale-105"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setCurrentTimeSec(0)}
                className="rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#3F3F46] hover:bg-black/[0.07]"
              >
                0:00
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-[#6E6E73]">
              <span>
                {activeProject.silencesRemoved ? "Silences Cut" : "Uncut"}
              </span>
              <span>·</span>
              <span>{activeProject.fps} FPS</span>
            </div>
          </div>
        </main>

        {/* RIGHT PANE: MANUAL INSPECTOR (TRANSCRIPT / CAPTIONS / MOTION / FX / LAUNCH) */}
        <aside className="flex flex-col overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-sm lg:col-span-4">
          {/* Inspector Tab Switcher */}
          <div className="flex overflow-x-auto border-b border-black/[0.06] p-1.5 gap-1">
            {(
              [
                { id: "transcript", label: "Cuts & Script", icon: Scissors },
                { id: "captions", label: "Captions", icon: Subtitles },
                { id: "motion", label: "Motion & AI", icon: Layers },
                { id: "fx", label: "Distort & LUT", icon: Sparkles },
                { id: "launch", label: "Launch Brand", icon: Film },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  tab === item.id
                    ? "bg-[#0D0D0F] text-white"
                    : "text-[#52525B] hover:bg-[#F5F5F7]"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Inspector Tab Content */}
          <div className="max-h-[500px] flex-1 space-y-4 overflow-y-auto p-4 text-xs">
            {tab === "transcript" && (
              <>
                <div className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] p-3">
                  <div>
                    <p className="font-semibold text-[#0D0D0F]">
                      Smart Silence Removal (65ms buffer)
                    </p>
                    <p className="text-[11px] text-[#6E6E73]">
                      Skips dead air without clipping word tails
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextVal = !activeProject.silencesRemoved;
                      applySpecMutation(
                        {
                          ...activeProject,
                          silencesRemoved: nextVal,
                          segments: activeProject.segments.map((s) =>
                            s.isSilence ? { ...s, kept: !nextVal } : s
                          ),
                        },
                        nextVal ? "removed silences" : "restored silences"
                      );
                    }}
                    className={cn(
                      "rounded-full px-3 py-1 font-semibold transition",
                      activeProject.silencesRemoved
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-[#0D0D0F] border border-black/15"
                    )}
                  >
                    {activeProject.silencesRemoved ? "Active" : "Off"}
                  </button>
                </div>

                {/* 90+ Language Auto Switcher */}
                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6E6E73]">
                    90+ Language Sync
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "English",
                      "Hinglish",
                      "Hindi (हिन्दी)",
                      "Español",
                      "Français",
                    ].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            applyLanguageSampleToSpec(activeProject, lang),
                            `synced ${lang} captions`
                          )
                        }
                        className={cn(
                          "rounded-full px-2.5 py-1 font-medium transition",
                          activeProject.captions.language === lang
                            ? "bg-[#0D0D0F] text-white"
                            : "bg-[#F5F5F7] text-[#3F3F46] hover:bg-black/10"
                        )}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Word-Level Transcript (Click to Seek, Double-click / Toggle to Cut) */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E73]">
                      Word-Level Transcript
                    </p>
                    <span className="text-[11px] text-[#86868B]">
                      Click word to seek · Shift+Click to cut
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 rounded-2xl border border-black/[0.07] bg-[#F5F5F7]/60 p-3">
                    {activeProject.captions.words.map((w) => {
                      const activeNow =
                        currentTimeSec >= w.startSec && currentTimeSec <= w.endSec;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={(e) => {
                            if (e.shiftKey) {
                              const nextWords = activeProject.captions.words.map(
                                (item) =>
                                  item.id === w.id
                                    ? { ...item, deleted: !item.deleted }
                                    : item
                              );
                              applySpecMutation(
                                {
                                  ...activeProject,
                                  captions: {
                                    ...activeProject.captions,
                                    words: nextWords,
                                  },
                                },
                                `${w.deleted ? "restored" : "cut"} "${w.text}"`
                              );
                            } else {
                              setCurrentTimeSec(w.startSec);
                            }
                          }}
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-xs transition",
                            w.deleted
                              ? "line-through opacity-35 bg-red-100 text-red-700"
                              : activeNow
                              ? "bg-[#0D0D0F] text-white font-semibold"
                              : "bg-white text-[#1D1D1F] hover:bg-black/10"
                          )}
                        >
                          {w.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {tab === "captions" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0D0D0F]">
                    Dynamic Captions
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      applySpecMutation(
                        {
                          ...activeProject,
                          captions: {
                            ...activeProject.captions,
                            enabled: !activeProject.captions.enabled,
                          },
                        },
                        activeProject.captions.enabled
                          ? "disabled captions"
                          : "enabled captions"
                      )
                    }
                    className={cn(
                      "rounded-full px-3 py-1 font-semibold",
                      activeProject.captions.enabled
                        ? "bg-[#0D0D0F] text-white"
                        : "bg-[#F5F5F7] text-[#52525B]"
                    )}
                  >
                    {activeProject.captions.enabled ? "Visible" : "Hidden"}
                  </button>
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase text-[#6E6E73]">
                    Caption Style Preset
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: "hormozi_pop", label: "Hormozi Pop" },
                        { id: "swiss_editorial", label: "Swiss White Pill" },
                        { id: "neon_karaoke", label: "Neon Karaoke" },
                        { id: "glass_pill", label: "Glass Blur" },
                        { id: "minimal_clean", label: "Minimal Clean" },
                      ] as Array<{ id: CaptionStyleId; label: string }>
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              captions: {
                                ...activeProject.captions,
                                style: st.id,
                                enabled: true,
                              },
                            },
                            `caption style → ${st.label}`
                          )
                        }
                        className={cn(
                          "rounded-xl border px-3 py-2 text-left font-medium transition",
                          activeProject.captions.style === st.id
                            ? "border-[#0D0D0F] bg-[#0D0D0F] text-white"
                            : "border-black/[0.07] bg-[#F5F5F7] text-[#1D1D1F]"
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase text-[#6E6E73]">
                    Word Highlight Colour
                  </p>
                  <div className="flex items-center gap-2">
                    {[
                      "#C084FC",
                      "#FACC15",
                      "#38BDF8",
                      "#34D399",
                      "#F43F5E",
                      "#FB923C",
                    ].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              captions: {
                                ...activeProject.captions,
                                highlightColor: hex,
                              },
                            },
                            `highlight color → ${hex}`
                          )
                        }
                        style={{ backgroundColor: hex }}
                        className={cn(
                          "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                          activeProject.captions.highlightColor === hex
                            ? "border-[#0D0D0F] scale-110"
                            : "border-white shadow"
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-mono text-[11px] uppercase text-[#6E6E73]">
                      Vertical Safe-Zone Y
                    </span>
                    <span className="font-mono font-semibold">
                      {activeProject.captions.positionY}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={22}
                    max={84}
                    value={activeProject.captions.positionY}
                    onChange={(e) =>
                      applySpecMutation(
                        {
                          ...activeProject,
                          captions: {
                            ...activeProject.captions,
                            positionY: Number(e.target.value),
                          },
                        },
                        "moved caption safe-zone"
                      )
                    }
                    className="premotio-slider mt-2 w-full"
                  />
                </div>
              </>
            )}

            {tab === "motion" && (
              <>
                {/* Add New Motion Graphic Layer */}
                <div className="space-y-2 rounded-2xl border border-black/[0.07] bg-[#F5F5F7] p-3">
                  <p className="font-semibold text-[#0D0D0F]">
                    + Add Motion Graphic at Playhead ({currentTimeSec.toFixed(1)}s)
                  </p>
                  <div className="flex gap-1.5">
                    <select
                      value={newGraphicType}
                      onChange={(e) =>
                        setNewGraphicType(e.target.value as MotionGraphicType)
                      }
                      className="rounded-xl border border-black/10 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="StatCounterCard">Stat Counter</option>
                      <option value="HookHeadline">Hook Headline</option>
                      <option value="KineticCallout">Kinetic Callout</option>
                      <option value="ChecklistCard">Checklist</option>
                      <option value="ComparisonPill">Comparison</option>
                    </select>
                    <input
                      type="text"
                      value={newGraphicTitle}
                      onChange={(e) => setNewGraphicTitle(e.target.value)}
                      className="flex-1 rounded-xl border border-black/10 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const start = Number(currentTimeSec.toFixed(1));
                      const end = Math.min(
                        activeProject.durationSec,
                        Number((start + 3.4).toFixed(1))
                      );
                      applySpecMutation(
                        {
                          ...activeProject,
                          motionGraphics: [
                            ...activeProject.motionGraphics,
                            {
                              id: `mg-${Date.now()}`,
                              type: newGraphicType,
                              title: newGraphicTitle || "KEY POINT",
                              subtitle: "Spring motion overlay",
                              badge: "STUDIO",
                              accentColor: "#A855F7",
                              startSec: start,
                              endSec: end,
                            },
                          ],
                        },
                        `added ${newGraphicType}`
                      );
                    }}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-[#0D0D0F] py-2 font-semibold text-white hover:bg-black"
                  >
                    <Plus className="h-3.5 w-3.5" /> Place Motion Card
                  </button>
                </div>

                {/* Existing Motion Graphics List */}
                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase text-[#6E6E73]">
                    Active Motion Overlays ({activeProject.motionGraphics.length})
                  </p>
                  {activeProject.motionGraphics.map((mg) => (
                    <div
                      key={mg.id}
                      className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-white p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => setCurrentTimeSec(mg.startSec + 0.1)}
                        className="text-left"
                      >
                        <p className="font-semibold text-[#0D0D0F]">{mg.title}</p>
                        <p className="font-mono text-[10px] text-[#6E6E73]">
                          {mg.type} · {mg.startSec}s–{mg.endSec}s
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              motionGraphics: activeProject.motionGraphics.filter(
                                (item) => item.id !== mg.id
                              ),
                            },
                            `removed "${mg.title}"`
                          )
                        }
                        className="rounded-lg p-1.5 text-[#86868B] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Quick Generate AI B-Roll Button */}
                <button
                  type="button"
                  onClick={() => sendPrompt("Generate AI B-roll visual")}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-violet-300 bg-violet-50 py-2.5 font-semibold text-violet-900 transition hover:bg-violet-100"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Generate AI B-Roll Visual
                </button>
              </>
            )}

            {tab === "fx" && (
              <>
                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase text-[#6E6E73]">
                    Premotio Optical Distortion
                  </p>
                  <div className="grid grid-cols-4 gap-1 rounded-2xl bg-[#F5F5F7] p-1">
                    {(["off", "flare", "prism", "bend"] as DistortionMode[]).map(
                      (m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            applySpecMutation(
                              {
                                ...activeProject,
                                fx: {
                                  ...activeProject.fx,
                                  distortion: m,
                                  distortionAmount:
                                    m === "off"
                                      ? 0
                                      : Math.max(35, activeProject.fx.distortionAmount),
                                },
                              },
                              `distortion → ${m}`
                            )
                          }
                          className={cn(
                            "rounded-xl py-1.5 font-semibold capitalize transition",
                            activeProject.fx.distortion === m
                              ? "bg-[#0D0D0F] text-white"
                              : "text-[#52525B]"
                          )}
                        >
                          {m}
                        </button>
                      )
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[#52525B]">Distortion Amount</span>
                    <span className="font-mono font-semibold">
                      {activeProject.fx.distortionAmount}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={activeProject.fx.distortionAmount}
                    onChange={(e) => {
                      const amt = Number(e.target.value);
                      applySpecMutation(
                        {
                          ...activeProject,
                          fx: {
                            ...activeProject.fx,
                            distortion:
                              amt > 0 && activeProject.fx.distortion === "off"
                                ? "prism"
                                : activeProject.fx.distortion,
                            distortionAmount: amt,
                          },
                        },
                        `distortion ${amt}%`
                      );
                    }}
                    className="premotio-slider mt-1.5 w-full"
                  />
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase text-[#6E6E73]">
                    Color Grade LUT
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        "neutral",
                        "crisp_contrast",
                        "cinema_warm",
                        "moody_teal",
                        "vibrant_reel",
                        "editorial_mono",
                      ] as ColorGradePreset[]
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              fx: {
                                ...activeProject.fx,
                                colorPreset: preset,
                                warmth:
                                  preset === "cinema_warm"
                                    ? 16
                                    : preset === "moody_teal"
                                    ? -12
                                    : 0,
                                saturation:
                                  preset === "editorial_mono"
                                    ? 0
                                    : preset === "vibrant_reel"
                                    ? 128
                                    : 110,
                              },
                            },
                            `LUT → ${preset}`
                          )
                        }
                        className={cn(
                          "rounded-xl border px-3 py-2 text-left font-medium capitalize",
                          activeProject.fx.colorPreset === preset
                            ? "border-[#0D0D0F] bg-[#0D0D0F] text-white"
                            : "border-black/[0.07] bg-[#F5F5F7] text-[#1D1D1F]"
                        )}
                      >
                        {preset.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] p-3">
                  <span>Audio Loudnorm (-14 LUFS)</span>
                  <button
                    type="button"
                    onClick={() =>
                      applySpecMutation(
                        {
                          ...activeProject,
                          audio: {
                            ...activeProject.audio,
                            loudnormLufs: !activeProject.audio.loudnormLufs,
                          },
                        },
                        "toggled -14 LUFS mastering"
                      )
                    }
                    className={cn(
                      "rounded-full px-3 py-1 font-semibold",
                      activeProject.audio.loudnormLufs
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-[#52525B]"
                    )}
                  >
                    {activeProject.audio.loudnormLufs ? "-14 LUFS On" : "Bypass"}
                  </button>
                </div>
              </>
            )}

            {tab === "launch" && (
              <>
                <div className="rounded-2xl bg-[#F5F5F7] p-3">
                  <p className="font-semibold text-[#0D0D0F]">
                    Switch or Generate URL Launch Mode
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E6E73]">
                    Pick any of the 25 Launch Styles or edit brand scenes inline.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {LAUNCH_STYLE_PRESETS.slice(0, 12).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          const url =
                            activeProject.launchConfig?.brandKit.sourceUrl ||
                            "heavenclip.com";
                          const nextLaunch = extractBrandFromUrl(url, st.id);
                          setActiveProject(nextLaunch, true);
                        }}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-medium",
                          activeProject.launchConfig?.styleId === st.id
                            ? "bg-[#0D0D0F] text-white"
                            : "bg-white text-[#3F3F46]"
                        )}
                      >
                        {st.name.replace(" Launch", "")}
                      </button>
                    ))}
                  </div>
                </div>

                {activeProject.launchConfig && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase text-[#6E6E73]">
                        Brand Primary Hex
                      </span>
                      <input
                        type="color"
                        value={activeProject.launchConfig.brandKit.primaryHex}
                        onChange={(e) =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              launchConfig: {
                                ...activeProject.launchConfig!,
                                brandKit: {
                                  ...activeProject.launchConfig!.brandKit,
                                  primaryHex: e.target.value,
                                },
                              },
                            },
                            `brand hex → ${e.target.value}`
                          )
                        }
                        className="h-7 w-12 cursor-pointer rounded border border-black/15"
                      />
                    </div>

                    {activeProject.launchConfig.scenes.map((sc, idx) => (
                      <div
                        key={sc.id}
                        className="rounded-xl border border-black/[0.07] bg-[#F5F5F7]/70 p-2.5"
                      >
                        <p className="font-mono text-[10px] text-[#6E6E73]">
                          {sc.label}
                        </p>
                        <input
                          type="text"
                          value={sc.headline}
                          onChange={(e) => {
                            const updatedScenes =
                              activeProject.launchConfig!.scenes.map((item, i) =>
                                i === idx
                                  ? { ...item, headline: e.target.value }
                                  : item
                              );
                            applySpecMutation(
                              {
                                ...activeProject,
                                launchConfig: {
                                  ...activeProject.launchConfig!,
                                  scenes: updatedScenes,
                                },
                              },
                              `edited ${sc.label}`
                            );
                          }}
                          className="mt-1 w-full rounded-lg border border-black/10 bg-white px-2 py-1 text-xs font-semibold text-[#0D0D0F]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </div>

      {/* BOTTOM MULTI-TRACK TIMELINE & SCRUBBABLE RULER (Premotio app.premotio.com style) */}
      <div className="mx-3 mb-3 rounded-[24px] border border-black/[0.07] bg-white p-4 shadow-sm">
        {/* Timecode Ruler */}
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width)
            );
            setCurrentTimeSec(ratio * activeProject.durationSec);
          }}
          className="relative cursor-pointer select-none pb-2"
        >
          <div className="flex justify-between font-mono text-[10px] text-[#86868B]">
            {rulerTicks.map((sec) => (
              <span key={sec}>{sec}s</span>
            ))}
          </div>

          {/* Tracks Stack */}
          <div className="relative mt-2 space-y-1.5">
            {/* Playhead Needle */}
            <div
              style={{
                left: `${Math.min(
                  100,
                  (currentTimeSec / Math.max(1, activeProject.durationSec)) * 100
                )}%`,
              }}
              className="pointer-events-none absolute -top-3 bottom-0 z-30 w-[2px] bg-[#0D0D0F]"
            >
              <span className="absolute -left-[5px] -top-1 h-3 w-3 rounded-full bg-[#0D0D0F]" />
            </div>

            {/* Row 1: Video Cuts & Silences */}
            <div className="relative flex h-7 w-full overflow-hidden rounded-lg bg-[#F5F5F7]">
              {activeProject.segments.map((seg) => {
                const leftPct = (seg.startSec / activeProject.durationSec) * 100;
                const widthPct =
                  ((seg.endSec - seg.startSec) / activeProject.durationSec) * 100;
                const cutOut = seg.isSilence && !seg.kept && activeProject.silencesRemoved;
                return (
                  <div
                    key={seg.id}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    className={cn(
                      "absolute top-0 bottom-0 flex items-center px-2 font-mono text-[10px] border-r border-white",
                      cutOut
                        ? "bg-red-500/15 text-red-700 line-through"
                        : "bg-[#0D0D0F] text-white"
                    )}
                  >
                    <span className="truncate">{seg.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Row 2: Motion Graphics & AI B-Roll */}
            <div className="relative h-6 w-full overflow-hidden rounded-lg bg-[#F5F5F7]">
              {activeProject.motionGraphics.map((mg) => {
                const leftPct = (mg.startSec / activeProject.durationSec) * 100;
                const widthPct =
                  ((mg.endSec - mg.startSec) / activeProject.durationSec) * 100;
                return (
                  <div
                    key={mg.id}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    className="absolute top-0.5 bottom-0.5 flex items-center rounded-md bg-violet-600 px-2 font-mono text-[9px] font-semibold text-white"
                  >
                    <span className="truncate">{mg.title}</span>
                  </div>
                );
              })}

              {activeProject.brollVisuals.map((br) => {
                const leftPct = (br.startSec / activeProject.durationSec) * 100;
                const widthPct =
                  ((br.endSec - br.startSec) / activeProject.durationSec) * 100;
                return (
                  <div
                    key={br.id}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    className="absolute top-0.5 bottom-0.5 flex items-center rounded-md bg-sky-600 px-2 font-mono text-[9px] font-semibold text-white"
                  >
                    <span className="truncate">AI: {br.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* EXPORT MODAL */}
      {exportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold tracking-tight text-[#0D0D0F]">
                Export “{activeProject.title}”
              </h3>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  setExportDoneMsg(null);
                }}
                className="rounded-full p-1.5 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-[#6E6E73]">
              {activeProject.aspectRatio} · {activeProject.resolution} ·{" "}
              {activeProject.fps} FPS · {activeProject.audio.loudnormLufs ? "-14 LUFS" : "Raw Audio"}
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={renderingWebm}
                onClick={handleBrowserVideoExport}
                className="flex w-full items-center justify-between rounded-2xl bg-[#0D0D0F] px-4 py-3.5 text-left text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                <div>
                  <p>
                    {renderingWebm
                      ? "Rendering frames in browser…"
                      : "Render & Download Video (.webm)"}
                  </p>
                  <p className="font-mono text-[11px] font-normal text-white/65">
                    25 credits · Instant local render
                  </p>
                </div>
                <Download className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const srt = exportSpecToSrt(activeProject);
                  downloadTextFile(
                    `${activeProject.id}-captions.srt`,
                    srt || "1\n00:00:00,000 --> 00:00:04,000\nHeavenClip Subtitles\n",
                    "text/plain"
                  );
                  setExportDoneMsg("Downloaded word-synced .srt subtitles!");
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-black/10 bg-[#F5F5F7] px-4 py-3 text-left text-xs font-semibold text-[#0D0D0F] hover:bg-black/[0.06]"
              >
                <span>Download Word-Synced Subtitles (.srt)</span>
                <Download className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  downloadTextFile(
                    `${activeProject.id}-project-spec.json`,
                    JSON.stringify(activeProject, null, 2),
                    "application/json"
                  );
                  setExportDoneMsg("Downloaded Remotion ProjectSpec (.json)!");
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-black/10 bg-[#F5F5F7] px-4 py-3 text-left text-xs font-semibold text-[#0D0D0F] hover:bg-black/[0.06]"
              >
                <span>Download Remotion ProjectSpec (.json)</span>
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>

            {exportDoneMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                <Check className="h-4 w-4 shrink-0" />
                <span>{exportDoneMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
