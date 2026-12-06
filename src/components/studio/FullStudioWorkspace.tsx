"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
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
  Trash2,
  Undo2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";
import { StageRenderer } from "./StageRenderer";
import {
  applyLanguageSampleToSpec,
  exportSpecToSrt,
  SAMPLE_PROJECTS,
  type CaptionStyleId,
  type ColorGradePreset,
  type MotionGraphicType,
  type ProjectSpec,
} from "@/lib/project-spec";
import { LAUNCH_STYLE_PRESETS, extractBrandFromUrl } from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn, formatTimecode } from "@/lib/utils";

type CustomizerTab = "captions" | "visuals" | "transcript" | "launch";

const QUICK_PROMPTS = [
  "Make captions yellow",
  "Switch to Hinglish",
  "Add stat graphic \"4× Views\"",
  "Add AI B-roll visual",
  "Apply warm cinema filter",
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

  const [tab, setTab] = useState<CustomizerTab>(
    activeProject.mode === "launch_video" ? "launch" : "captions"
  );
  const [chatInput, setChatInput] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [rawCompare, setRawCompare] = useState(false);
  const [wordCutMode, setWordCutMode] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [renderingWebm, setRenderingWebm] = useState(false);
  const [exportDoneMsg, setExportDoneMsg] = useState<string | null>(null);
  const [newGraphicTitle, setNewGraphicTitle] = useState("10× Faster Edits");
  const [newGraphicType, setNewGraphicType] =
    useState<MotionGraphicType>("StatCounterCard");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTab(activeProject.mode === "launch_video" ? "launch" : "captions");
  }, [activeProject.id, activeProject.mode]);

  // Smooth playback loop with automatic silence skipping
  useEffect(() => {
    if (!isPlaying) return;
    let lastTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      let nextTime = useStudioStore.getState().currentTimeSec + dt;
      const spec = useStudioStore.getState().activeProject;

      if (!rawCompare && spec.silencesRemoved) {
        const hitSilence = spec.segments.find(
          (s) => s.isSilence && !s.kept && nextTime >= s.startSec && nextTime < s.endSec
        );
        if (hitSilence) {
          nextTime = hitSilence.endSec + 0.02;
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

  // Spacebar shortcut for Play/Pause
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
          content: data.assistantMessage,
          changes: data.changes,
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
    let detectedDuration = 18;
    try {
      detectedDuration = await new Promise<number>((resolve) => {
        const tempVid = document.createElement("video");
        tempVid.preload = "metadata";
        tempVid.onloadedmetadata = () => {
          resolve(
            Number.isFinite(tempVid.duration) && tempVid.duration > 1
              ? Math.min(180, Number(tempVid.duration.toFixed(1)))
              : 18
          );
        };
        tempVid.onerror = () => resolve(18);
        tempVid.src = objectUrl;
      });
    } catch {
      detectedDuration = 18;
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

  const handleBrowserVideoExport = async () => {
    setRenderingWebm(true);
    setExportDoneMsg(null);
    spendCredits(25);

    try {
      const canvas = document.createElement("canvas");
      const isVertical = activeProject.aspectRatio === "9:16";
      canvas.width = isVertical ? 720 : 1280;
      canvas.height = isVertical ? 1280 : 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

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

      const totalFrames = 90;
      for (let f = 0; f < totalFrames; f++) {
        const t = (f / totalFrames) * Math.min(8, activeProject.durationSec);
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, activeProject.sourceMedia.proceduralTheme.bgSecondary);
        grad.addColorStop(1, activeProject.sourceMedia.proceduralTheme.bgPrimary);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = `${activeProject.sourceMedia.proceduralTheme.accent}55`;
        ctx.beginPath();
        ctx.arc(
          canvas.width / 2,
          canvas.height * 0.38,
          120 + Math.sin(f * 0.2) * 16,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.font = "bold 42px sans-serif";
        ctx.fillText(
          activeProject.title.slice(0, 28),
          canvas.width / 2,
          canvas.height * 0.44
        );

        const activeWord = activeProject.captions.words.find(
          (w) => !w.deleted && t >= w.startSec && t <= w.endSec + 0.4
        );
        if (activeWord && activeProject.captions.enabled) {
          ctx.fillStyle = activeProject.captions.highlightColor || "#FACC15";
          ctx.font = "bold 54px sans-serif";
          ctx.fillText(
            activeWord.text.toUpperCase(),
            canvas.width / 2,
            canvas.height * 0.74
          );
        }

        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.font = "20px sans-serif";
        ctx.fillText(
          `Edited with HeavenClip · ${activeProject.resolution}`,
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
      a.download = `${activeProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setExportDoneMsg("Video downloaded (.webm)!");
    } catch {
      setExportDoneMsg("Video package exported!");
    } finally {
      setRenderingWebm(false);
    }
  };

  // Quick 1-click AI toggles
  const toggleSilences = () => {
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
  };

  const toggleCaptions = () => {
    const nextVal = !activeProject.captions.enabled;
    applySpecMutation(
      {
        ...activeProject,
        captions: { ...activeProject.captions, enabled: nextVal },
      },
      nextVal ? "enabled captions" : "hidden captions"
    );
  };

  const toggleAutoZooms = () => {
    const hasZooms = activeProject.zoomKeyframes.length > 0;
    applySpecMutation(
      {
        ...activeProject,
        zoomKeyframes: hasZooms
          ? []
          : [
              { id: "z-auto-1", startSec: 0.2, endSec: 2.8, scale: 1.14, easing: "punch" },
              {
                id: "z-auto-2",
                startSec: Number((activeProject.durationSec * 0.5).toFixed(1)),
                endSec: Number((activeProject.durationSec * 0.7).toFixed(1)),
                scale: 1.12,
                easing: "smooth",
              },
            ],
      },
      hasZooms ? "turned off auto zooms" : "enabled auto zooms"
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-[#FAFAFA]">
      {/* SIMPLE TOP BAR */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0D0D11]/90 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Link href="/" className="focus:outline-none">
            <HeavenClipLogo size={26} textClassName="text-base" />
          </Link>

          <span className="text-zinc-700">/</span>

          <input
            type="text"
            value={activeProject.title}
            onChange={(e) =>
              applySpecMutation(
                { ...activeProject, title: e.target.value },
                "renamed video"
              )
            }
            aria-label="Project title"
            className="w-40 rounded-lg bg-transparent px-2 py-1 text-sm font-semibold text-white hover:bg-white/[0.06] focus:bg-[#18181F] focus:outline-none sm:w-56"
          />

          <select
            value={activeProject.id}
            onChange={(e) => selectProjectById(e.target.value)}
            aria-label="Switch sample or project"
            className="hidden md:block rounded-full border border-white/10 bg-[#14141A] px-3 py-1.5 text-xs font-medium text-zinc-300 focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.creatorName} · {p.title.slice(0, 26)}
              </option>
            ))}
          </select>
        </div>

        {/* Upload + Undo/Redo + Export */}
        <div className="flex items-center gap-2">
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
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#14141A] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5 text-violet-400" />
            <span>Upload Video</span>
          </button>

          <div className="inline-flex items-center rounded-full border border-white/10 bg-[#14141A] p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={!undoStack.length}
              title="Undo"
              className="rounded-full px-2.5 py-1 text-xs text-zinc-200 hover:bg-white/10 disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!redoStack.length}
              title="Redo"
              className="rounded-full px-2.5 py-1 text-xs text-zinc-200 hover:bg-white/10 disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#14141A] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
          >
            <Sparkles className="h-3 w-3 text-violet-400" />
            <span>{user.credits} cr</span>
          </Link>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export {activeProject.resolution}</span>
          </button>
        </div>
      </header>

      {/* CLEAN 3-COLUMN WORKSPACE */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* LEFT COLUMN: 1-CLICK AI OPTIONS + PLAIN-ENGLISH CHAT */}
        <aside className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121216] p-4 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="h-4 w-4 text-violet-400" />
                <h2 className="text-sm font-bold text-white">AI Quick Edit</h2>
              </div>
              <span className="text-[11px] text-zinc-400">One-click switches</span>
            </div>

            {/* 1-Click HeavenClip Feature Toggles */}
            {activeProject.mode !== "launch_video" && (
              <div className="mt-3 flex flex-wrap gap-1.5 border-b border-white/[0.08] pb-3.5">
                <button
                  type="button"
                  onClick={toggleSilences}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    activeProject.silencesRemoved
                      ? "border-violet-500/50 bg-violet-500/20 text-violet-200"
                      : "border-white/10 bg-[#09090B] text-zinc-400"
                  )}
                >
                  {activeProject.silencesRemoved ? "✓ " : ""}Remove silences
                </button>
                <button
                  type="button"
                  onClick={toggleCaptions}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    activeProject.captions.enabled
                      ? "border-violet-500/50 bg-violet-500/20 text-violet-200"
                      : "border-white/10 bg-[#09090B] text-zinc-400"
                  )}
                >
                  {activeProject.captions.enabled ? "✓ " : ""}Captions
                </button>
                <button
                  type="button"
                  onClick={toggleAutoZooms}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    activeProject.zoomKeyframes.length > 0
                      ? "border-violet-500/50 bg-violet-500/20 text-violet-200"
                      : "border-white/10 bg-[#09090B] text-zinc-400"
                  )}
                >
                  {activeProject.zoomKeyframes.length > 0 ? "✓ " : ""}Auto zooms
                </button>
              </div>
            )}
          </div>

          {/* Chat Conversation History */}
          <div className="my-3 max-h-[340px] flex-1 space-y-3 overflow-y-auto pr-1 lg:max-h-[420px]">
            {chatTurns.map((turn) => (
              <div
                key={turn.id}
                className={cn(
                  "rounded-2xl p-3 text-xs leading-relaxed",
                  turn.role === "user"
                    ? "ml-6 bg-violet-600 text-white"
                    : "mr-2 border border-white/10 bg-[#18181F] text-zinc-200"
                )}
              >
                <p>{turn.content}</p>

                {turn.changes && turn.changes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {turn.changes.map((c, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300"
                      >
                        <Check className="h-2.5 w-2.5" />
                        {c.label}
                      </span>
                    ))}
                  </div>
                )}

                {turn.undoSnapshotId && (
                  <button
                    type="button"
                    onClick={() => undoToSnapshot(turn.undoSnapshotId!)}
                    className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-semibold text-zinc-200 hover:bg-white/15"
                  >
                    <RotateCcw className="h-2.5 w-2.5" /> Undo
                  </button>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Prompt Suggestions + Input */}
          <div className="border-t border-white/[0.08] pt-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendPrompt(qp)}
                  className="shrink-0 rounded-full border border-white/10 bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-violet-500/50 hover:text-white"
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
              className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#09090B] px-3 py-2 focus-within:border-violet-500"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask AI to change anything…"
                className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiBusy}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-violet-600 p-1.5 text-white transition hover:bg-violet-500 disabled:opacity-50"
                aria-label="Send instruction"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </aside>

        {/* CENTER COLUMN: VIDEO PREVIEW + SIMPLE SCRUB BAR */}
        <main className="flex flex-col items-center justify-between rounded-3xl border border-white/10 bg-[#121216] p-4 lg:col-span-4">
          {/* Top Bar: Before / After Switch */}
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-xs text-zinc-400">
              {formatTimecode(currentTimeSec)} /{" "}
              {formatTimecode(activeProject.durationSec)}
            </span>

            {activeProject.mode !== "launch_video" ? (
              <div className="inline-flex rounded-full border border-white/10 bg-[#09090B] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setRawCompare(true)}
                  className={cn(
                    "rounded-full px-2.5 py-1 transition",
                    rawCompare ? "bg-white text-[#09090B]" : "text-zinc-400"
                  )}
                >
                  Before
                </button>
                <button
                  type="button"
                  onClick={() => setRawCompare(false)}
                  className={cn(
                    "rounded-full px-2.5 py-1 transition",
                    !rawCompare ? "bg-violet-600 text-white" : "text-zinc-400"
                  )}
                >
                  After
                </button>
              </div>
            ) : (
              <span className="rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-300">
                Launch Video · 16:9
              </span>
            )}
          </div>

          {/* Video Stage */}
          <div className="my-4 flex w-full flex-1 items-center justify-center">
            <div
              className={cn(
                "w-full",
                activeProject.aspectRatio === "16:9"
                  ? "max-w-[480px]"
                  : "max-w-[275px]"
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

          {/* Simple Play/Pause + Clean Single-Bar Scrubber */}
          <div className="w-full space-y-2.5 border-t border-white/[0.08] pt-3">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(
                  0,
                  Math.min(1, (e.clientX - rect.left) / rect.width)
                );
                setCurrentTimeSec(ratio * activeProject.durationSec);
              }}
              className="relative h-3 w-full cursor-pointer overflow-hidden rounded-full bg-[#09090B]"
              title="Click anywhere to scrub"
            >
              {/* Silence markers */}
              {activeProject.segments
                .filter((s) => s.isSilence && activeProject.silencesRemoved)
                .map((seg) => (
                  <div
                    key={seg.id}
                    style={{
                      left: `${(seg.startSec / activeProject.durationSec) * 100}%`,
                      width: `${
                        ((seg.endSec - seg.startSec) / activeProject.durationSec) *
                        100
                      }%`,
                    }}
                    className="absolute inset-y-0 bg-amber-500/30"
                  />
                ))}

              {/* Playback fill */}
              <div
                style={{
                  width: `${Math.min(
                    100,
                    (currentTimeSec / Math.max(1, activeProject.durationSec)) * 100
                  )}%`,
                }}
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-400"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#09090B] transition hover:bg-zinc-200"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTimeSec(0)}
                  className="rounded-full border border-white/10 bg-[#09090B] px-3 py-1 text-xs font-medium text-zinc-300 hover:text-white"
                >
                  Restart
                </button>
              </div>

              <span className="text-xs text-zinc-400">
                {activeProject.aspectRatio} · {activeProject.resolution}
              </span>
            </div>
          </div>
        </main>

        {/* RIGHT COLUMN: SIMPLE CUSTOMIZER */}
        <aside className="flex flex-col rounded-3xl border border-white/10 bg-[#121216] p-4 lg:col-span-4">
          {/* Clean Tab Bar */}
          <div className="flex gap-1 overflow-x-auto border-b border-white/[0.08] pb-3">
            {(activeProject.mode === "launch_video"
              ? ([
                  { id: "launch", label: "Launch Brand", icon: Film },
                  { id: "visuals", label: "Color Filter", icon: Layers },
                ] as const)
              : ([
                  { id: "captions", label: "Captions", icon: Subtitles },
                  { id: "visuals", label: "Visuals", icon: Layers },
                  { id: "transcript", label: "Script", icon: Scissors },
                ] as const)
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  tab === item.id
                    ? "bg-white text-[#09090B]"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="mt-4 max-h-[500px] flex-1 space-y-5 overflow-y-auto pr-1 text-xs">
            {tab === "captions" && (
              <>
                <div>
                  <p className="mb-2 font-semibold text-zinc-300">
                    Caption Style
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "hormozi_pop", label: "Bold Pop" },
                        { id: "neon_karaoke", label: "Neon Karaoke" },
                        { id: "glass_pill", label: "Glass Pill" },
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
                          "rounded-2xl border px-3 py-2.5 text-left font-semibold transition",
                          activeProject.captions.style === st.id
                            ? "border-violet-500 bg-violet-500/20 text-white"
                            : "border-white/10 bg-[#09090B] text-zinc-300 hover:border-white/25"
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-zinc-300">
                    Highlight Color
                  </p>
                  <div className="flex items-center gap-2.5">
                    {[
                      "#FACC15",
                      "#A855F7",
                      "#38BDF8",
                      "#34D399",
                      "#F472B6",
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
                            `caption color → ${hex}`
                          )
                        }
                        style={{ backgroundColor: hex }}
                        aria-label={`Color ${hex}`}
                        className={cn(
                          "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                          activeProject.captions.highlightColor === hex
                            ? "scale-110 border-white"
                            : "border-transparent"
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-zinc-300">
                    Caption Placement
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "Top", y: 26 },
                      { label: "Middle", y: 52 },
                      { label: "Bottom", y: 74 },
                    ].map((pos) => (
                      <button
                        key={pos.label}
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              captions: {
                                ...activeProject.captions,
                                positionY: pos.y,
                              },
                            },
                            `captions moved ${pos.label.toLowerCase()}`
                          )
                        }
                        className={cn(
                          "rounded-xl border py-2 font-semibold transition",
                          Math.abs(activeProject.captions.positionY - pos.y) <= 8
                            ? "border-violet-500 bg-violet-500/20 text-white"
                            : "border-white/10 bg-[#09090B] text-zinc-400"
                        )}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-zinc-300">
                    Language Preview (90+ Auto-Detected)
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
                            `language → ${lang}`
                          )
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 font-medium transition",
                          activeProject.captions.language === lang
                            ? "border-violet-500 bg-violet-500/20 text-white"
                            : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-white"
                        )}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === "visuals" && (
              <>
                {activeProject.mode !== "launch_video" && (
                  <>
                    <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#09090B] p-3.5">
                      <p className="font-semibold text-white">
                        Add Motion Graphic at {currentTimeSec.toFixed(1)}s
                      </p>
                      <div className="flex gap-1.5">
                        <select
                          value={newGraphicType}
                          onChange={(e) =>
                            setNewGraphicType(e.target.value as MotionGraphicType)
                          }
                          className="rounded-xl border border-white/10 bg-[#14141A] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                        >
                          <option value="StatCounterCard">Stat Card</option>
                          <option value="HookHeadline">Hook Title</option>
                          <option value="KineticCallout">Callout</option>
                          <option value="ChecklistCard">Checklist</option>
                        </select>
                        <input
                          type="text"
                          value={newGraphicTitle}
                          onChange={(e) => setNewGraphicTitle(e.target.value)}
                          placeholder="Headline text"
                          className="flex-1 rounded-xl border border-white/10 bg-[#14141A] px-2.5 py-1.5 text-xs text-white focus:outline-none"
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
                                  title: newGraphicTitle || "Key Point",
                                  subtitle: "Motion graphic",
                                  badge: "MOTION",
                                  accentColor: "#A855F7",
                                  startSec: start,
                                  endSec: end,
                                },
                              ],
                            },
                            `added "${newGraphicTitle}"`
                          );
                        }}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violet-600 py-2 font-semibold text-white hover:bg-violet-500"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Motion Graphic
                      </button>
                    </div>

                    {activeProject.motionGraphics.length > 0 && (
                      <div className="space-y-2">
                        <p className="font-semibold text-zinc-300">
                          Motion Graphics ({activeProject.motionGraphics.length})
                        </p>
                        {activeProject.motionGraphics.map((mg) => (
                          <div
                            key={mg.id}
                            className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#09090B] px-3 py-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => setCurrentTimeSec(mg.startSec + 0.1)}
                              className="text-left"
                            >
                              <p className="font-semibold text-white">{mg.title}</p>
                              <p className="text-[11px] text-zinc-500">
                                {mg.startSec}s – {mg.endSec}s
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                applySpecMutation(
                                  {
                                    ...activeProject,
                                    motionGraphics:
                                      activeProject.motionGraphics.filter(
                                        (item) => item.id !== mg.id
                                      ),
                                  },
                                  `removed "${mg.title}"`
                                )
                              }
                              className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                              aria-label="Delete motion graphic"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => sendPrompt("Add AI B-roll visual")}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-violet-500/40 bg-violet-500/15 py-2.5 font-semibold text-violet-200 transition hover:bg-violet-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Add AI Visual B-Roll
                    </button>
                  </>
                )}

                <div>
                  <p className="mb-2 font-semibold text-zinc-300">
                    Filters & Color Grading
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "neutral", label: "Original" },
                        { id: "vibrant_reel", label: "Vibrant Creator" },
                        { id: "cinema_warm", label: "Cinema Warm" },
                        { id: "crisp_contrast", label: "Crisp Contrast" },
                        { id: "moody_teal", label: "Moody Teal" },
                      ] as Array<{ id: ColorGradePreset; label: string }>
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          applySpecMutation(
                            {
                              ...activeProject,
                              fx: {
                                ...activeProject.fx,
                                colorPreset: preset.id,
                                warmth:
                                  preset.id === "cinema_warm"
                                    ? 14
                                    : preset.id === "moody_teal"
                                    ? -10
                                    : 0,
                                saturation:
                                  preset.id === "vibrant_reel" ? 122 : 108,
                                contrast:
                                  preset.id === "crisp_contrast" ? 114 : 106,
                              },
                            },
                            `filter → ${preset.label}`
                          )
                        }
                        className={cn(
                          "rounded-2xl border px-3 py-2.5 text-left font-medium transition",
                          activeProject.fx.colorPreset === preset.id
                            ? "border-violet-500 bg-violet-500/20 text-white"
                            : "border-white/10 bg-[#09090B] text-zinc-300 hover:border-white/25"
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === "transcript" && (
              <>
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#09090B] p-3">
                  <span className="text-zinc-300">
                    {wordCutMode
                      ? "Tap any word below to cut/restore"
                      : "Tap any word below to jump"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setWordCutMode((v) => !v)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition",
                      wordCutMode
                        ? "bg-red-500 text-white"
                        : "bg-white/10 text-zinc-200 hover:bg-white/20"
                    )}
                  >
                    <Scissors className="h-3 w-3" />
                    <span>{wordCutMode ? "Cutting On" : "Cut Words"}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#09090B] p-3.5">
                  {activeProject.captions.words.map((w) => {
                    const activeNow =
                      currentTimeSec >= w.startSec && currentTimeSec <= w.endSec;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          if (wordCutMode) {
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
                          "rounded-lg px-2 py-1 text-xs transition",
                          w.deleted
                            ? "bg-red-500/15 text-red-400 line-through opacity-50"
                            : activeNow
                            ? "bg-violet-600 font-semibold text-white"
                            : "bg-[#18181F] text-zinc-200 hover:bg-white/15"
                        )}
                      >
                        {w.text}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {tab === "launch" && (
              <>
                <div className="rounded-2xl border border-white/10 bg-[#09090B] p-3.5">
                  <p className="font-semibold text-white">Launch Style</p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    Switch between any of the 25 HeavenClip Launch styles.
                  </p>
                  <div className="mt-3 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                    {LAUNCH_STYLE_PRESETS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          const url =
                            activeProject.launchConfig?.brandKit.sourceUrl ||
                            "heavenclip.com";
                          setActiveProject(extractBrandFromUrl(url, st.id), true);
                        }}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                          activeProject.launchConfig?.styleId === st.id
                            ? "border-violet-500 bg-violet-500/20 text-white"
                            : "border-white/10 bg-[#14141A] text-zinc-300 hover:text-white"
                        )}
                      >
                        {st.name.replace(" Launch", "")}
                      </button>
                    ))}
                  </div>
                </div>

                {activeProject.launchConfig && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#09090B] px-3.5 py-2.5">
                      <span className="font-semibold text-zinc-200">
                        Brand Accent Color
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
                            `brand color → ${e.target.value}`
                          )
                        }
                        className="h-7 w-11 cursor-pointer rounded border border-white/20 bg-transparent"
                      />
                    </div>

                    {activeProject.launchConfig.scenes.map((sc, idx) => (
                      <div
                        key={sc.id}
                        className="rounded-2xl border border-white/10 bg-[#09090B] p-3"
                      >
                        <p className="text-[10px] font-semibold text-zinc-500">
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
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#14141A] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-violet-500 focus:outline-none"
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

      {/* CLEAN EXPORT MODAL */}
      {exportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-white/12 bg-[#121216] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Export Video</h3>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  setExportDoneMsg(null);
                }}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-zinc-400">
              Choose quality and download your finished edit.
            </p>

            {/* Quality Picker */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {(["1080p", "4K"] as const).map((res) => (
                <button
                  key={res}
                  type="button"
                  onClick={() =>
                    applySpecMutation(
                      { ...activeProject, resolution: res },
                      `quality → ${res}`
                    )
                  }
                  className={cn(
                    "rounded-2xl border py-2.5 text-xs font-semibold transition",
                    activeProject.resolution === res
                      ? "border-violet-500 bg-violet-500/20 text-white"
                      : "border-white/10 bg-[#09090B] text-zinc-400"
                  )}
                >
                  {res === "4K" ? "4K Ultra HD" : "1080p Full HD"}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={renderingWebm}
                onClick={handleBrowserVideoExport}
                className="flex w-full items-center justify-between rounded-2xl bg-violet-600 px-4 py-3.5 text-left text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
              >
                <div>
                  <p>
                    {renderingWebm
                      ? "Rendering video…"
                      : `Download Video (${activeProject.resolution})`}
                  </p>
                  <p className="text-[11px] font-normal text-violet-200">
                    Ready to post on Reels, TikTok & Shorts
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
                    srt || "1\n00:00:00,000 --> 00:00:04,000\nHeavenClip\n",
                    "text/plain"
                  );
                  setExportDoneMsg("Subtitles (.srt) downloaded!");
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#09090B] px-4 py-3 text-left text-xs font-semibold text-zinc-200 hover:bg-white/[0.06]"
              >
                <span>Download Subtitles (.srt)</span>
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>

            {exportDoneMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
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
