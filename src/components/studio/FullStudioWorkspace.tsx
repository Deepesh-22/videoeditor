"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  CornerDownLeft,
  Download,
  Edit3,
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
  Volume2,
  VolumeX,
  Wand2,
  X,
} from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";
import { StageRenderer } from "./StageRenderer";
import {
  applyLanguageSampleToSpec,
  exportSpecToSrt,
  type CaptionStyleId,
  type ColorGradePreset,
  type MotionGraphicType,
  type ProjectSpec,
  type WordToken,
} from "@/lib/project-spec";
import { LAUNCH_STYLE_PRESETS, extractBrandFromUrl } from "@/lib/launch-styles";
import { useStudioStore } from "@/store/useStudioStore";
import { cn, formatTimecode } from "@/lib/utils";
import { createUploadProject } from "@/lib/upload-project";
import { detectSilence, getRemovedRanges, nextPlayableTime } from "@/lib/timeline";
import { ArrayBufferTarget, Muxer } from "webm-muxer";

type CustomizerTab = "captions" | "visuals" | "transcript" | "launch";
type ScriptClickMode = "jump" | "edit" | "cut";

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
  const [isMuted, setIsMuted] = useState(false);
  const [scriptMode, setScriptMode] = useState<ScriptClickMode>("jump");
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [editingWordVal, setEditingWordVal] = useState("");
  const [fullScriptDraft, setFullScriptDraft] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analysingAudio, setAnalysingAudio] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [renderingWebm, setRenderingWebm] = useState(false);
  const cancelExportRef = useRef(false);
  const progressLabelRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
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

      if (!rawCompare) nextTime = nextPlayableTime(spec, nextTime);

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
    if (activeProject.sourceMedia.kind === "uploaded_video" && /transcrib|caption|subtitl|silence|pause|hinglish|hindi|spanish|french|language|full auto/i.test(clean)) {
      setUploadError("Use Remove silences to analyse quiet audio, or add captions in the Script tab. Automatic transcription and translation are not available.");
      return;
    }
    setUploadError(null);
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
      } else {
        setUploadError("Could not apply that instruction. Please try again.");
      }
    } catch {
      setUploadError("Could not reach the editing service. Please try again.");
    } finally {
      setAiBusy(false);
    }
  };

  const handleUploadFile = async (file: File) => {
    setUploadError(null);
    try {
      const uploadedSpec = await createUploadProject(file, user.name);
      setActiveProject(uploadedSpec, true);
      setIsPlaying(false);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Could not open this video.");
    }
  };

  const handleSyncCustomScript = () => {
    const rawWords = fullScriptDraft
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!rawWords.length) return;

    const start = Math.min(0.2, activeProject.durationSec * 0.1);
    const span = (activeProject.durationSec - 2 * start) / rawWords.length;
    const words: WordToken[] = rawWords.map((w, idx) => ({
      id: `cw-${Date.now()}-${idx}`,
      text: w,
      startSec: Number((start + idx * span).toFixed(2)),
      endSec: Number((start + (idx + 1) * span).toFixed(2)),
    }));

    applySpecMutation(
      {
        ...activeProject,
        captions: {
          ...activeProject.captions,
          enabled: true,
          words,
        },
      },
      "synced custom script"
    );
    setFullScriptDraft("");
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

  // Real-time canvas export of the available video, captions, graphics, and audio.
  const handleBrowserVideoExport = async () => {
    cancelExportRef.current = false;
    setRenderingWebm(true);
    setExportDoneMsg(null);
    setIsPlaying(false);
    let exportVid: HTMLVideoElement | null = null;
    let audioContext: AudioContext | null = null;
    let videoEncoder: VideoEncoder | null = null;
    let audioEncoder: AudioEncoder | null = null;

    try {
      if (typeof VideoEncoder === "undefined" || typeof AudioEncoder === "undefined") {
        throw new Error("Frame-by-frame WebM export requires WebCodecs. Try a recent version of Chrome or Edge.");
      }
      const canvas = document.createElement("canvas");
      const isVertical = activeProject.aspectRatio === "9:16";
      const shortSide = activeProject.resolution === "4K" ? 2160 : activeProject.resolution === "1080p" ? 1080 : 720;
      const longSide = Math.round(shortSide * 16 / 9);
      canvas.width = isVertical ? shortSide : longSide;
      canvas.height = isVertical ? longSide : shortSide;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      // Apply expensive filters on a smaller working surface before scaling to
      // the output. This keeps real-time recording viable on slower browsers.
      const workCanvas = document.createElement("canvas");
      const workingScale = Math.min(1, 540 / Math.min(canvas.width, canvas.height));
      workCanvas.width = Math.round(canvas.width * workingScale);
      workCanvas.height = Math.round(canvas.height * workingScale);
      const workCtx = workCanvas.getContext("2d");
      if (!workCtx) throw new Error("Canvas unavailable");

      // Prepare hidden <video> element if exporting a real user-uploaded video
      if (activeProject.sourceMedia.kind === "uploaded_video" && !activeProject.sourceMedia.videoUrl) {
        throw new Error("Source video is unavailable. Please upload it again.");
      }
      if (
        activeProject.sourceMedia.kind === "uploaded_video" &&
        activeProject.sourceMedia.videoUrl
      ) {
        exportVid = document.createElement("video");
        exportVid.src = activeProject.sourceMedia.videoUrl;
        exportVid.muted = false;
        exportVid.playsInline = true;
        await new Promise<void>((resolve, reject) => {
          if (!exportVid) return reject(new Error("Video unavailable."));
          exportVid.onloadeddata = () => resolve();
          exportVid.onerror = () => reject(new Error("Could not read the source video. Please upload it again."));
          exportVid.load();
        });
        // Upscaling a low-resolution source before filtering only wastes work.
        const sourceShortEdge = Math.min(exportVid.videoWidth, exportVid.videoHeight);
        if (sourceShortEdge < Math.min(workCanvas.width, workCanvas.height)) {
          const scale = sourceShortEdge / Math.min(workCanvas.width, workCanvas.height);
          workCanvas.width = Math.max(1, Math.round(workCanvas.width * scale));
          workCanvas.height = Math.max(1, Math.round(workCanvas.height * scale));
        }
      }

      // Prepare creator portrait image if exporting a sample creator reel
      let exportPosterImg: HTMLImageElement | null = null;
      if (activeProject.sourceMedia.posterUrl) {
        exportPosterImg = new Image();
        exportPosterImg.crossOrigin = "anonymous";
        await new Promise<void>((resolve) => {
          if (!exportPosterImg) return resolve();
          exportPosterImg.onload = () => resolve();
          exportPosterImg.onerror = () => resolve();
          exportPosterImg.src = activeProject.sourceMedia.posterUrl!;
        });
      }

      const cuts = getRemovedRanges(activeProject);
      const kept: { start: number; end: number }[] = [];
      let cursor = 0;
      for (const cut of cuts) {
        if (cut.startSec > cursor) kept.push({ start: cursor, end: cut.startSec });
        cursor = Math.max(cursor, cut.endSec);
      }
      if (cursor < activeProject.durationSec) kept.push({ start: cursor, end: activeProject.durationSec });
      const outputDuration = kept.reduce((sum, range) => sum + range.end - range.start, 0);
      if (outputDuration < 0.05) throw new Error("The edits remove the entire video.");

      let decodedAudio: AudioBuffer | null = null;
      if (exportVid && activeProject.sourceMedia.videoUrl) {
        // Audio is decoded locally. Do not silently drop it if the browser
        // cannot decode a video that contains an audio track.
        const capture = exportVid as HTMLVideoElement & { captureStream?: () => MediaStream };
        const probe = capture.captureStream?.();
        const hasAudio = probe ? probe.getAudioTracks().length > 0 : true;
        probe?.getTracks().forEach(track => track.stop());
        if (hasAudio) {
          audioContext = new AudioContext({ sampleRate: 48000 });
          const response = await fetch(activeProject.sourceMedia.videoUrl);
          if (!response.ok) throw new Error("Could not read source audio.");
          try { decodedAudio = await audioContext.decodeAudioData(await response.arrayBuffer()); }
          catch { throw new Error("This browser could not decode the source audio for export."); }
        }
      }

      const target = new ArrayBufferTarget();
      const channels = decodedAudio ? Math.min(2, decodedAudio.numberOfChannels) : 0;
      const muxer = new Muxer({
        target,
        video: { codec: "V_VP8", width: canvas.width, height: canvas.height, frameRate: 30 },
        ...(decodedAudio ? { audio: { codec: "A_OPUS", numberOfChannels: channels, sampleRate: decodedAudio.sampleRate } } : {}),
        firstTimestampBehavior: "offset",
      });
      let encodeError: Error | null = null;
      videoEncoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: error => { encodeError = error; } });
      const videoConfig: VideoEncoderConfig = { codec: "vp8", width: canvas.width, height: canvas.height, bitrate: isVertical ? 4_000_000 : 5_000_000, framerate: 30 };
      if (!(await VideoEncoder.isConfigSupported(videoConfig)).supported) throw new Error("This browser cannot encode the selected video resolution.");
      videoEncoder.configure(videoConfig);

      if (decodedAudio) {
        const rate = decodedAudio.sampleRate;
        const config: AudioEncoderConfig = { codec: "opus", sampleRate: rate, numberOfChannels: channels, bitrate: 128_000 };
        if (!(await AudioEncoder.isConfigSupported(config)).supported) throw new Error("This browser cannot encode the source audio.");
        audioEncoder = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: error => { encodeError = error; } });
        audioEncoder.configure(config);
        let audioFrames = 0;
        for (const range of kept) {
          const first = Math.round(range.start * rate);
          const last = Math.round(range.end * rate);
          for (let offset = first; offset < last; offset += 960) {
            if (cancelExportRef.current) throw new Error("Export cancelled.");
            const count = Math.min(960, last - offset);
            const samples = new Float32Array(count * channels);
            for (let ch = 0; ch < channels; ch++) {
              const source = decodedAudio.getChannelData(ch);
              samples.set(source.subarray(Math.min(offset, source.length), Math.min(offset + count, source.length)), ch * count);
            }
            const audioData = new AudioData({ format: "f32-planar", sampleRate: rate, numberOfFrames: count, numberOfChannels: channels, timestamp: Math.round(audioFrames * 1_000_000 / rate), data: samples });
            try { audioEncoder.encode(audioData); } finally { audioData.close(); }
            audioFrames += count;
            if (audioEncoder.encodeQueueSize > 32) await audioEncoder.flush();
          }
        }
        await audioEncoder.flush();
      }

      const scaleFactor = canvas.width / 720;
      const totalFrames = Math.ceil(outputDuration * 30);
      for (let f = 0; f < totalFrames; f++) {
        if (cancelExportRef.current) throw new Error("Export cancelled.");
        const outputTime = f / 30;
        let remainder = outputTime;
        let t = kept[kept.length - 1].end;
        for (const range of kept) {
          const length = range.end - range.start;
          if (remainder < length) { t = range.start + remainder; break; }
          remainder -= length;
        }
        if (exportVid && Math.abs(exportVid.currentTime - t) > 0.001) {
          const video = exportVid;
          await new Promise<void>((resolve, reject) => {
            const timer = window.setTimeout(() => { video.removeEventListener("seeked", done); reject(new Error("Timed out seeking the source video.")); }, 10000);
            const done = () => { window.clearTimeout(timer); resolve(); };
            video.addEventListener("seeked", done, { once: true });
            video.currentTime = Math.min(t, Math.max(0, activeProject.durationSec - 0.001));
          });
        }

        ctx.save();
        // Color grading filter
        const filterParts = [
          `contrast(${activeProject.fx.contrast}%)`,
          `saturate(${activeProject.fx.saturation}%)`,
        ];
        if (activeProject.fx.warmth > 0) {
          filterParts.push(`sepia(${Math.min(30, activeProject.fx.warmth)}%)`);
        } else if (activeProject.fx.warmth < 0) {
          filterParts.push(`hue-rotate(${activeProject.fx.warmth * 1.4}deg)`);
        }
        ctx.filter = activeProject.sourceMedia.kind === "uploaded_video" ? "none" : filterParts.join(" ");

        // Auto-zoom transform
        const activeZoom = activeProject.zoomKeyframes.find(
          (z) => t >= z.startSec && t <= z.endSec
        );
        if (activeZoom) {
          const zScale = activeZoom.scale;
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.scale(zScale, zScale);
          ctx.translate(-canvas.width / 2, -canvas.height / 2);
        }

        // 1. Background / Media Layer
        if (exportVid && exportVid.readyState >= 2) {
          const sourceRatio = exportVid.videoWidth / exportVid.videoHeight;
          const targetRatio = canvas.width / canvas.height;
          const cropW = sourceRatio > targetRatio ? exportVid.videoHeight * targetRatio : exportVid.videoWidth;
          const cropH = sourceRatio > targetRatio ? exportVid.videoHeight : exportVid.videoWidth / targetRatio;
          if (activeProject.fx.colorPreset === "neutral") {
            ctx.drawImage(exportVid, (exportVid.videoWidth - cropW) / 2, (exportVid.videoHeight - cropH) / 2, cropW, cropH, 0, 0, canvas.width, canvas.height);
          } else {
            workCtx.filter = filterParts.join(" ");
            workCtx.drawImage(exportVid, (exportVid.videoWidth - cropW) / 2, (exportVid.videoHeight - cropH) / 2, cropW, cropH, 0, 0, workCanvas.width, workCanvas.height);
            ctx.drawImage(workCanvas, 0, 0, canvas.width, canvas.height);
          }
        } else if (
          activeProject.mode === "launch_video" &&
          activeProject.launchConfig
        ) {
          const { brandKit, scenes } = activeProject.launchConfig;
          ctx.fillStyle = brandKit.surfaceHex;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          let cursor = 0;
          let activeScene = scenes[scenes.length - 1];
          for (const sc of scenes) {
            if (t >= cursor && t < cursor + sc.durationSec) {
              activeScene = sc;
              break;
            }
            cursor += sc.durationSec;
          }

          ctx.fillStyle = `${brandKit.primaryHex}33`;
          ctx.beginPath();
          ctx.arc(canvas.width / 2, canvas.height * 0.25, 180 * scaleFactor, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = brandKit.textHex;
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(46 * scaleFactor)}px sans-serif`;
          ctx.fillText(
            activeScene.headline.slice(0, 40),
            canvas.width / 2,
            canvas.height * 0.46
          );

          ctx.fillStyle = brandKit.mutedHex;
          ctx.font = `${Math.round(24 * scaleFactor)}px sans-serif`;
          ctx.fillText(
            activeScene.subheadline.slice(0, 56),
            canvas.width / 2,
            canvas.height * 0.55
          );
        } else if (exportPosterImg && exportPosterImg.complete && exportPosterImg.naturalWidth > 0) {
          ctx.drawImage(exportPosterImg, 0, 0, canvas.width, canvas.height);
          const vig = ctx.createLinearGradient(0, 0, 0, canvas.height);
          vig.addColorStop(0, "rgba(0,0,0,0.32)");
          vig.addColorStop(0.5, "rgba(0,0,0,0.04)");
          vig.addColorStop(1, "rgba(0,0,0,0.62)");
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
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
            (120 + Math.sin(f * 0.2) * 16) * scaleFactor,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.restore();

        // 2. Decorative visual cards (not generated footage).
        const activeVisual = activeProject.brollVisuals.find(v => t >= v.startSec && t <= v.endSec);
        if (activeVisual) {
          const x = canvas.width * 0.42, y = canvas.height * 0.12;
          const width = canvas.width * 0.53, height = 100 * scaleFactor;
          const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
          gradient.addColorStop(0, activeVisual.gradientFrom);
          gradient.addColorStop(1, activeVisual.gradientTo);
          ctx.fillStyle = gradient; ctx.fillRect(x, y, width, height);
          ctx.fillStyle = "#fff"; ctx.textAlign = "left";
          ctx.font = `bold ${Math.round(19 * scaleFactor)}px sans-serif`;
          ctx.fillText("VISUAL CARD", x + 12 * scaleFactor, y + 30 * scaleFactor);
          ctx.font = `bold ${Math.round(24 * scaleFactor)}px sans-serif`;
          ctx.fillText(activeVisual.title.slice(0, 32), x + 12 * scaleFactor, y + 68 * scaleFactor, width - 24 * scaleFactor);
        }

        // 3. Motion Graphics Overlay
        const activeMg = activeProject.motionGraphics.find(
          (m) => t >= m.startSec && t <= m.endSec
        );
        if (activeMg) {
          const boxW = canvas.width * 0.82;
          const boxH = 110 * scaleFactor;
          const boxX = (canvas.width - boxW) / 2;
          const boxY = canvas.height * 0.1;
          ctx.fillStyle = "rgba(9, 9, 11, 0.88)";
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.strokeStyle = activeMg.accentColor;
          ctx.lineWidth = 3;
          ctx.strokeRect(boxX, boxY, boxW, boxH);

          ctx.fillStyle = "#FFFFFF";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(30 * scaleFactor)}px sans-serif`;
          ctx.fillText(
            activeMg.title.slice(0, 32),
            canvas.width / 2,
            boxY + 64 * scaleFactor
          );
        }

        // 3. Synchronized Word-by-Word Captions
        if (activeProject.captions.enabled && activeProject.captions.words.length) {
          const words = activeProject.captions.words.filter((w) => !w.deleted);
          const perLine = activeProject.captions.wordsPerLine || 3;
          for (let i = 0; i < words.length; i += perLine) {
            const slice = words.slice(i, i + perLine);
            if (t >= slice[0].startSec && t <= slice[slice.length - 1].endSec + 0.25) {
              const capY = (activeProject.captions.positionY / 100) * canvas.height;
              const style = activeProject.captions.style;
              const labels = slice.map(w => style === "hormozi_pop" ? w.text.toUpperCase() : w.text);
              ctx.textAlign = "left";
              ctx.font = `${style === "minimal_clean" ? 500 : 800} ${Math.round(42 * scaleFactor)}px sans-serif`;
              const gap = 12 * scaleFactor;
              const widths = labels.map(label => ctx.measureText(label).width);
              const lineWidth = widths.reduce((sum, width) => sum + width, 0) + gap * (labels.length - 1);
              let x = (canvas.width - lineWidth) / 2;
              if (style === "glass_pill" || style === "minimal_clean") {
                ctx.fillStyle = style === "glass_pill" ? "rgba(0,0,0,0.72)" : "rgba(0,0,0,0.45)";
                ctx.fillRect(x - 12 * scaleFactor, capY - 43 * scaleFactor, lineWidth + 24 * scaleFactor, 56 * scaleFactor);
              }
              labels.forEach((label, index) => {
                ctx.lineWidth = 4 * scaleFactor;
                ctx.strokeStyle = "rgba(0,0,0,0.75)";
                ctx.strokeText(label, x, capY);
                ctx.fillStyle = t >= slice[index].startSec && t <= slice[index].endSec + 0.08
                  ? activeProject.captions.highlightColor : activeProject.captions.primaryColor;
                ctx.fillText(label, x, capY);
                x += widths[index] + gap;
              });
              break;
            }
          }
        }

        const frame = new VideoFrame(canvas, { timestamp: Math.round(f * 1_000_000 / 30), duration: Math.round(1_000_000 / 30) });
        try { videoEncoder.encode(frame, { keyFrame: f % 60 === 0 }); } finally { frame.close(); }
        if (videoEncoder.encodeQueueSize > 4) await videoEncoder.flush();
        if (encodeError) throw encodeError;
        const percent = Math.min(99, Math.round((f + 1) / totalFrames * 100));
        if (progressLabelRef.current) progressLabelRef.current.textContent = `${percent}%`;
        if (progressBarRef.current) progressBarRef.current.style.width = `${percent}%`;
      }
      await videoEncoder.flush();
      if (encodeError) throw encodeError;
      muxer.finalize();
      const blob = new Blob([target.buffer], { type: "video/webm" });
      if (blob.size < 1024) throw new Error("The browser produced an empty recording. Try a different browser or quality.");
      spendCredits(25);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}-${activeProject.resolution.toLowerCase()}.webm`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      setExportDoneMsg(`Downloaded ${activeProject.resolution} video (.webm)!`);
    } catch (error) {
      setExportDoneMsg(error instanceof Error ? `Export failed: ${error.message}` : "Export failed. Please try again.");
    } finally {
      if (videoEncoder && videoEncoder.state !== "closed") videoEncoder.close();
      if (audioEncoder && audioEncoder.state !== "closed") audioEncoder.close();
      if (exportVid) { exportVid.pause(); exportVid.removeAttribute("src"); exportVid.load(); }
      if (audioContext) void audioContext.close();
      setRenderingWebm(false);
    }
  };

  // All 6 HeavenClip 1-Click AI Toggles
  const toggleSilences = async () => {
    const nextVal = !activeProject.silencesRemoved;
    if (nextVal && activeProject.sourceMedia.kind === "uploaded_video" && !activeProject.segments.some(s => s.isSilence)) {
      setAnalysingAudio(true);
      setUploadError(null);
      let context: AudioContext | null = null;
      try {
        if (!activeProject.sourceMedia.videoUrl) throw new Error("Upload the video again before analysing audio.");
        const response = await fetch(activeProject.sourceMedia.videoUrl);
        if (!response.ok) throw new Error("Could not read the uploaded video.");
        context = new AudioContext();
        const audio = await context.decodeAudioData(await response.arrayBuffer());
        const channels = Array.from({length: audio.numberOfChannels}, (_, i) => audio.getChannelData(i));
        const segments = detectSilence(channels, audio.sampleRate, activeProject.durationSec);
        if (!segments.some(s => s.isSilence)) {
          setUploadError("No quiet intervals longer than half a second were found.");
          return;
        }
        if (useStudioStore.getState().activeProject.id !== activeProject.id) return;
        applySpecMutation({ ...activeProject, silencesRemoved: true, segments }, "removed detected quiet intervals");
      } catch (error) {
        setUploadError(error instanceof Error ? `Could not analyse audio: ${error.message}` : "Could not analyse this video's audio in your browser.");
      } finally {
        if (context) void context.close();
        setAnalysingAudio(false);
      }
      return;
    }
    applySpecMutation({ ...activeProject, silencesRemoved: nextVal,
      segments: activeProject.segments.map(s => s.isSilence ? { ...s, kept: !nextVal } : s),
    }, nextVal ? "removed silences" : "restored silences");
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

  const hasHookCard = activeProject.motionGraphics.some(
    (m) => m.type === "HookHeadline"
  );
  const toggleHooks = () => {
    if (hasHookCard) {
      applySpecMutation(
        {
          ...activeProject,
          hookOptimized: false,
          motionGraphics: activeProject.motionGraphics.filter(
            (m) => m.type !== "HookHeadline"
          ),
        },
        "removed opening hook"
      );
    } else {
      applySpecMutation(
        {
          ...activeProject,
          hookOptimized: true,
          motionGraphics: [
            {
              id: `mg-hook-${Date.now()}`,
              type: "HookHeadline",
              title: "WATCH THIS FIRST",
              subtitle: "Hook locked at 0:00",
              badge: "HOOK",
              accentColor: "#A855F7",
              startSec: 0.2,
              endSec: Math.min(activeProject.durationSec, 3.8),
            },
            ...activeProject.motionGraphics,
          ],
        },
        "added opening hook"
      );
    }
  };

  const nonHookGraphics = activeProject.motionGraphics.filter(
    (m) => m.type !== "HookHeadline"
  );
  const toggleMotionGraphics = () => {
    if (nonHookGraphics.length > 0) {
      applySpecMutation(
        {
          ...activeProject,
          motionGraphics: activeProject.motionGraphics.filter(
            (m) => m.type === "HookHeadline"
          ),
        },
        "turned off motion graphics"
      );
    } else {
      const start = Number((activeProject.durationSec * 0.35).toFixed(1));
      applySpecMutation(
        {
          ...activeProject,
          motionGraphics: [
            ...activeProject.motionGraphics,
            {
              id: `mg-stat-${Date.now()}`,
              type: "StatCounterCard",
              title: "10× Faster Editing",
              subtitle: "Synced to key moment",
              badge: "MOTION",
              accentColor: "#34D399",
              startSec: start,
              endSec: Math.min(activeProject.durationSec, Number((start + 3.8).toFixed(1))),
            },
          ],
        },
        "added motion graphic"
      );
    }
  };

  const toggleAiVisuals = () => {
    if (activeProject.brollVisuals.length > 0) {
      applySpecMutation(
        { ...activeProject, brollVisuals: [] },
        "removed AI visuals"
      );
    } else {
      const start = Number((activeProject.durationSec * 0.62).toFixed(1));
      applySpecMutation(
        {
          ...activeProject,
          brollVisuals: [
            {
              id: `br-${Date.now()}`,
              title: "AI Visual Cutaway",
              prompt: "High-impact vertical cutaway",
              startSec: start,
              endSec: Math.min(activeProject.durationSec, Number((start + 3.2).toFixed(1))),
              layout: "floating_card",
              gradientFrom: "#7C3AED",
              gradientTo: "#2563EB",
              motif: "editorial",
            },
          ],
        },
        "added AI visual"
      );
    }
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
    <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#111111]">
      {/* SIMPLE TOP BAR */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] bg-white/90 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Link href="/" className="focus:outline-none">
            <HeavenClipLogo size={26} variant="light" textClassName="text-base" />
          </Link>

          <span className="text-[#111111]/40">/</span>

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
            className="w-40 rounded-lg bg-transparent px-2 py-1 text-sm font-semibold text-[#111111] hover:bg-black/[0.06] focus:bg-[#F1F1EF] focus:outline-none sm:w-56"
          />

          <select
            value={activeProject.id}
            onChange={(e) => selectProjectById(e.target.value)}
            aria-label="Switch sample or project"
            className="hidden md:block rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1.5 text-xs font-medium text-[#111111]/70 focus:outline-none"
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
              e.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#F7F7F5] px-3.5 py-1.5 text-xs font-medium text-[#111111]/80 transition hover:bg-black/10"
          >
            <Upload className="h-3.5 w-3.5 text-[#D9232E]" />
            <span>Upload Video</span>
          </button>

          <div className="inline-flex items-center rounded-full border border-black/10 bg-[#F7F7F5] p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={!undoStack.length}
              title="Undo"
              className="rounded-full px-2.5 py-1 text-xs text-[#111111]/80 hover:bg-black/10 disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!redoStack.length}
              title="Redo"
              className="rounded-full px-2.5 py-1 text-xs text-[#111111]/80 hover:bg-black/10 disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1.5 text-xs font-medium text-[#111111]/70 hover:text-[#111111]"
          >
            <Sparkles className="h-3 w-3 text-[#D9232E]" />
            <span>{user.credits} cr</span>
          </Link>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#333333]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export {activeProject.resolution}</span>
          </button>
        </div>
      </header>

      {uploadError && <div role="alert" className="mx-4 mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-800">{uploadError}</div>}
      {activeProject.sourceMedia.kind === "uploaded_video" && <div className="mx-4 mt-3 rounded-2xl bg-white p-3 text-xs text-[#111111]/70">Your video stays in this browser session. Add captions manually in Script; automatic transcription and translation are not available. Remove silences analyses quiet audio locally. Visual cards are decorative, not generated footage. Export before refreshing or closing this tab.</div>}
      {/* CLEAN 3-COLUMN WORKSPACE */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* LEFT COLUMN: ALL 6 HEAVENCLIP 1-CLICK AI OPTIONS + CHAT */}
        <aside className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-4 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="h-4 w-4 text-[#D9232E]" />
                <h2 className="text-sm font-bold text-[#111111]">AI Quick Edit</h2>
              </div>
              <span className="text-[11px] text-[#111111]/55">One-click switches</span>
            </div>

            {activeProject.mode !== "launch_video" && (
              <div className="mt-3 flex flex-wrap gap-1.5 border-b border-black/[0.08] pb-3.5">
                {[
                  {
                    label: analysingAudio ? "Analysing audio…" : "Remove silences",
                    active: activeProject.silencesRemoved,
                    onClick: toggleSilences,
                  },
                  {
                    label: "Captions",
                    active: activeProject.captions.enabled,
                    onClick: toggleCaptions,
                  },
                  {
                    label: "Hooks",
                    active: hasHookCard,
                    onClick: toggleHooks,
                  },
                  {
                    label: "Motion graphics",
                    active: nonHookGraphics.length > 0,
                    onClick: toggleMotionGraphics,
                  },
                  {
                    label: "AI visuals",
                    active: activeProject.brollVisuals.length > 0,
                    onClick: toggleAiVisuals,
                  },
                  {
                    label: "Auto zooms",
                    active: activeProject.zoomKeyframes.length > 0,
                    onClick: toggleAutoZooms,
                  },
                ].map((sw) => (
                  <button
                    key={sw.label}
                    type="button"
                    onClick={sw.onClick}
                    disabled={analysingAudio}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                      sw.active
                        ? "border-black/40 bg-[#111111] text-white"
                        : "border-black/10 bg-[#F7F7F5] text-[#111111]/55 hover:text-[#111111]"
                    )}
                  >
                    {sw.active ? "✓ " : ""}
                    {sw.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chat Conversation History */}
          <div className="my-3 max-h-[340px] flex-1 space-y-3 overflow-y-auto pr-1 lg:max-h-[410px]">
            {chatTurns.map((turn) => (
              <div
                key={turn.id}
                className={cn(
                  "rounded-2xl p-3 text-xs leading-relaxed",
                  turn.role === "user"
                    ? "ml-6 bg-[#111111] text-white"
                    : "mr-2 border border-black/10 bg-[#F1F1EF] text-[#111111]/80"
                )}
              >
                <p>{turn.content}</p>

                {turn.changes && turn.changes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {turn.changes.map((c, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-800"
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
                    className="mt-2 inline-flex items-center gap-1 rounded-full border border-black/15 bg-black/[0.06] px-2.5 py-0.5 text-[10px] font-semibold text-[#111111]/80 hover:bg-black/15"
                  >
                    <RotateCcw className="h-2.5 w-2.5" /> Undo
                  </button>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Prompt Suggestions + Input */}
          <div className="border-t border-black/[0.08] pt-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_PROMPTS.filter((qp) => activeProject.sourceMedia.kind !== "uploaded_video" || !/captions|hinglish/i.test(qp)).map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendPrompt(qp)}
                  className="shrink-0 rounded-full border border-black/10 bg-[#F7F7F5] px-2.5 py-1 text-[11px] font-medium text-[#111111]/70 transition hover:border-black/40 hover:text-[#111111]"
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
              className="flex items-center gap-2 rounded-2xl border border-black/15 bg-[#F7F7F5] px-3 py-2 focus-within:border-[#111111]"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask AI to change anything…"
                className="w-full bg-transparent text-xs text-[#111111] placeholder:text-[#111111]/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiBusy}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#111111] p-1.5 text-white transition hover:bg-[#333333] disabled:opacity-50"
                aria-label="Send instruction"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </aside>

        {/* CENTER COLUMN: VIDEO PREVIEW + SIMPLE SCRUB BAR */}
        <main className="flex flex-col items-center justify-between rounded-3xl border border-black/10 bg-white p-4 lg:col-span-4">
          {/* Top Bar: Before / After Switch */}
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-xs text-[#111111]/55">
              {formatTimecode(currentTimeSec)} /{" "}
              {formatTimecode(activeProject.durationSec)}
            </span>

            {activeProject.mode !== "launch_video" ? (
              <div className="inline-flex rounded-full border border-black/10 bg-[#F7F7F5] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setRawCompare(true)}
                  className={cn(
                    "rounded-full px-2.5 py-1 transition",
                    rawCompare ? "bg-[#111111] text-white" : "text-[#111111]/55"
                  )}
                >
                  Before
                </button>
                <button
                  type="button"
                  onClick={() => setRawCompare(false)}
                  className={cn(
                    "rounded-full px-2.5 py-1 transition",
                    !rawCompare ? "bg-[#111111] text-white" : "text-[#111111]/55"
                  )}
                >
                  After
                </button>
              </div>
            ) : (
              <span className="rounded-full bg-black/[0.06] px-3 py-1 text-[11px] font-semibold text-[#111111]">
                Launch Video · 16:9
              </span>
            )}
          </div>

          {/* Video Stage */}
          <div className="my-4 flex w-full flex-1 items-center justify-center rounded-[24px] bg-[#050506] p-4">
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
                isMuted={isMuted}
                rawBeforeMode={rawCompare}
              />
            </div>
          </div>

          {/* Simple Play/Pause + Audio Toggle + Single-Bar Scrubber */}
          <div className="w-full space-y-2.5 border-t border-black/[0.08] pt-3">
            <div
              role="slider"
              tabIndex={0}
              aria-label="Video position"
              aria-valuemin={0}
              aria-valuemax={activeProject.durationSec}
              aria-valuenow={currentTimeSec}
              aria-valuetext={formatTimecode(currentTimeSec)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  setCurrentTimeSec(Math.max(0, Math.min(activeProject.durationSec, currentTimeSec + (e.key === "ArrowRight" ? 1 : -1))));
                } else if (e.key === "Home" || e.key === "End") {
                  e.preventDefault();
                  setCurrentTimeSec(e.key === "Home" ? 0 : activeProject.durationSec);
                }
              }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(
                  0,
                  Math.min(1, (e.clientX - rect.left) / rect.width)
                );
                setCurrentTimeSec(ratio * activeProject.durationSec);
              }}
              className="relative h-3 w-full cursor-pointer overflow-hidden rounded-full bg-[#F7F7F5]"
              title="Click anywhere to scrub"
            >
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

              <div
                style={{
                  width: `${Math.min(
                    100,
                    (currentTimeSec / Math.max(1, activeProject.durationSec)) * 100
                  )}%`,
                }}
                className="h-full rounded-full bg-[#111111]"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-white transition hover:bg-[#333333]"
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
                  className="rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1 text-xs font-medium text-[#111111]/70 hover:text-[#111111]"
                >
                  Restart
                </button>
                <button
                  type="button"
                  onClick={() => setIsMuted((v) => !v)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-[#F7F7F5] text-[#111111]/70 hover:text-[#111111]"
                  aria-label={isMuted ? "Unmute" : "Mute"}
                  title={isMuted ? "Unmute audio" : "Mute audio"}
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-[#111111]/55" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#D9232E]" />
                  )}
                </button>
              </div>

              <span className="text-xs text-[#111111]/55">
                {activeProject.aspectRatio} · {activeProject.resolution}
              </span>
            </div>
          </div>
        </main>

        {/* RIGHT COLUMN: SIMPLE CUSTOMIZER */}
        <aside className="flex flex-col rounded-3xl border border-black/10 bg-white p-4 lg:col-span-4">
          <div className="flex gap-1 overflow-x-auto border-b border-black/[0.08] pb-3">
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
                    ? "bg-[#111111] text-white"
                    : "text-[#111111]/55 hover:bg-black/[0.06] hover:text-[#111111]"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 max-h-[500px] flex-1 space-y-5 overflow-y-auto pr-1 text-xs">
            {tab === "captions" && (
              <>
                <div>
                  <p className="mb-2 font-semibold text-[#111111]/70">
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
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-black/10 bg-[#F7F7F5] text-[#111111]/70 hover:border-black/25"
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-[#111111]/70">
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
                    <input
                      type="color"
                      value={activeProject.captions.highlightColor}
                      onChange={(e) =>
                        applySpecMutation(
                          {
                            ...activeProject,
                            captions: {
                              ...activeProject.captions,
                              highlightColor: e.target.value,
                            },
                          },
                          `caption color → ${e.target.value}`
                        )
                      }
                      title="Custom highlight color"
                      className="h-7 w-9 cursor-pointer rounded border border-black/20 bg-transparent"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-[#111111]/70">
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
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-black/10 bg-[#F7F7F5] text-[#111111]/55"
                        )}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeProject.sourceMedia.kind !== "uploaded_video" && <div>
                  <p className="mb-2 font-semibold text-[#111111]/70">
                    Sample Caption Language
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
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-black/10 bg-[#F7F7F5] text-[#111111]/55 hover:text-[#111111]"
                        )}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>}
              </>
            )}

            {tab === "visuals" && (
              <>
                {activeProject.mode !== "launch_video" && (
                  <>
                    <div className="space-y-2.5 rounded-2xl border border-black/10 bg-[#F7F7F5] p-3.5">
                      <p className="font-semibold text-[#111111]">
                        Add Motion Graphic at {currentTimeSec.toFixed(1)}s
                      </p>
                      <div className="flex gap-1.5">
                        <select
                          value={newGraphicType}
                          onChange={(e) =>
                            setNewGraphicType(e.target.value as MotionGraphicType)
                          }
                          className="rounded-xl border border-black/10 bg-[#F7F7F5] px-2.5 py-1.5 text-xs text-[#111111] focus:outline-none"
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
                          className="flex-1 rounded-xl border border-black/10 bg-[#F7F7F5] px-2.5 py-1.5 text-xs text-[#111111] focus:outline-none"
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
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#111111] py-2 font-semibold text-white hover:bg-[#333333]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Motion Graphic
                      </button>
                    </div>

                    {activeProject.motionGraphics.length > 0 && (
                      <div className="space-y-2">
                        <p className="font-semibold text-[#111111]/70">
                          Motion Graphics ({activeProject.motionGraphics.length})
                        </p>
                        {activeProject.motionGraphics.map((mg) => (
                          <div
                            key={mg.id}
                            className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#F7F7F5] px-3 py-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => setCurrentTimeSec(mg.startSec + 0.1)}
                              className="text-left"
                            >
                              <p className="font-semibold text-[#111111]">{mg.title}</p>
                              <p className="text-[11px] text-[#111111]/50">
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
                              className="rounded-lg p-1.5 text-[#111111]/50 hover:bg-red-500/15 hover:text-red-400"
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
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-black/20 bg-black/[0.06] py-2.5 font-semibold text-[#111111] transition hover:bg-black/10"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Add AI Visual B-Roll
                    </button>
                  </>
                )}

                <div>
                  <p className="mb-2 font-semibold text-[#111111]/70">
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
                                  preset.id === "vibrant_reel"
                                    ? 122
                                    : preset.id === "neutral"
                                    ? 100
                                    : 108,
                                contrast:
                                  preset.id === "crisp_contrast"
                                    ? 114
                                    : preset.id === "neutral"
                                    ? 100
                                    : 106,
                              },
                            },
                            `filter → ${preset.label}`
                          )
                        }
                        className={cn(
                          "rounded-2xl border px-3 py-2.5 text-left font-medium transition",
                          activeProject.fx.colorPreset === preset.id
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-black/10 bg-[#F7F7F5] text-[#111111]/70 hover:border-black/25"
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
                <p className="text-[#111111]/60">Cut Interval removes the time assigned to a caption word from playback and export. Manually entered words are evenly spaced, not speech-aligned.</p>
                {/* Script modes */}
                <div className="grid grid-cols-3 gap-1 rounded-2xl border border-black/10 bg-[#F7F7F5] p-1">
                  {(
                    [
                      { id: "jump", label: "Jump" },
                      { id: "edit", label: "Edit Word" },
                      { id: "cut", label: "Cut Interval" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setScriptMode(m.id);
                        setEditingWordId(null);
                      }}
                      className={cn(
                        "rounded-xl py-1.5 font-semibold transition",
                        scriptMode === m.id
                          ? m.id === "cut"
                            ? "bg-red-500 text-white"
                            : "bg-[#111111] text-white"
                          : "text-[#111111]/55 hover:text-[#111111]"
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {editingWordId && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const nextWords = activeProject.captions.words.map((w) =>
                        w.id === editingWordId
                          ? { ...w, text: editingWordVal.trim() || w.text }
                          : w
                      );
                      applySpecMutation(
                        {
                          ...activeProject,
                          captions: {
                            ...activeProject.captions,
                            words: nextWords,
                          },
                        },
                        `edited word "${editingWordVal}"`
                      );
                      setEditingWordId(null);
                    }}
                    className="flex gap-1.5 rounded-2xl border border-black/20 bg-[#F7F7F5] p-2"
                  >
                    <input
                      type="text"
                      value={editingWordVal}
                      onChange={(e) => setEditingWordVal(e.target.value)}
                      autoFocus
                      className="flex-1 rounded-xl bg-[#F7F7F5] px-2.5 py-1.5 text-xs text-[#111111] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111111] px-3 py-1.5 font-semibold text-white"
                    >
                      Save
                    </button>
                  </form>
                )}

                <div className="flex flex-wrap gap-1.5 rounded-2xl border border-black/10 bg-[#F7F7F5] p-3.5">
                  {activeProject.captions.words.map((w) => {
                    const activeNow =
                      currentTimeSec >= w.startSec && currentTimeSec <= w.endSec;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          if (scriptMode === "cut") {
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
                              `${w.deleted ? "restored" : "cut"} interval for "${w.text}"`
                            );
                          } else if (scriptMode === "edit") {
                            setEditingWordId(w.id);
                            setEditingWordVal(w.text);
                          } else {
                            setCurrentTimeSec(w.startSec);
                          }
                        }}
                        className={cn(
                          "rounded-lg px-2 py-1 text-xs transition",
                          w.deleted
                            ? "bg-red-500/15 text-red-400 line-through opacity-50"
                            : activeNow
                            ? "bg-[#111111] font-semibold text-white"
                            : "bg-[#F1F1EF] text-[#111111]/80 hover:bg-black/15"
                        )}
                      >
                        {w.text}
                      </button>
                    );
                  })}
                </div>

                {/* Replace / Sync Custom Script for Uploaded Videos */}
                <div className="space-y-2 rounded-2xl border border-black/10 bg-[#F7F7F5] p-3">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-[#111111]/70">
                    <Edit3 className="h-3.5 w-3.5 text-[#D9232E]" />
                    Paste or Replace Full Caption Script
                  </p>
                  <textarea
                    rows={2}
                    value={fullScriptDraft}
                    onChange={(e) => setFullScriptDraft(e.target.value)}
                    placeholder="Type or paste captions to space evenly across this video…"
                    className="w-full resize-none rounded-xl border border-black/10 bg-[#F7F7F5] p-2 text-xs text-[#111111] placeholder:text-[#111111]/50 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!fullScriptDraft.trim()}
                    onClick={handleSyncCustomScript}
                    className="w-full rounded-xl bg-[#111111] py-1.5 font-semibold text-white transition hover:bg-[#333333] disabled:opacity-40"
                  >
                    Spread Script Across Video
                  </button>
                </div>
              </>
            )}

            {tab === "launch" && (
              <>
                <div className="rounded-2xl border border-black/10 bg-[#F7F7F5] p-3.5">
                  <p className="font-semibold text-[#111111]">Launch Style</p>
                  <p className="mt-0.5 text-[11px] text-[#111111]/55">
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
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-black/10 bg-[#F7F7F5] text-[#111111]/70 hover:text-[#111111]"
                        )}
                      >
                        {st.name.replace(" Launch", "")}
                      </button>
                    ))}
                  </div>
                </div>

                {activeProject.launchConfig && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#F7F7F5] px-3.5 py-2.5">
                      <span className="font-semibold text-[#111111]/80">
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
                        className="h-7 w-11 cursor-pointer rounded border border-black/20 bg-transparent"
                      />
                    </div>

                    {activeProject.launchConfig.scenes.map((sc, idx) => (
                      <div
                        key={sc.id}
                        className="rounded-2xl border border-black/10 bg-[#F7F7F5] p-3"
                      >
                        <p className="text-[10px] font-semibold text-[#111111]/50">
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
                          className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#F7F7F5] px-2.5 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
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
          <div className="w-full max-w-md rounded-3xl border border-black/12 bg-white p-6 text-[#111111] shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Export Video</h3>
              <button
                type="button"
                disabled={renderingWebm}
                onClick={() => {
                  setExportOpen(false);
                  setExportDoneMsg(null);
                }}
                className="rounded-full p-1.5 text-[#111111]/55 hover:bg-black/10 hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-[#111111]/55">
              WebM export encodes frame by frame; keep this tab open. Sample reels are still-image demonstrations. Visual cards are decorative, not generated footage. Filtered footage may be downsampled and overlays may look different from the preview.
            </p>

            {/* Quality Picker */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["720p", "1080p", "4K"] as const).map((res) => (
                <button
                  key={res}
                  type="button"
                  disabled={renderingWebm}
                  onClick={() =>
                    applySpecMutation(
                      { ...activeProject, resolution: res },
                      `quality → ${res}`
                    )
                  }
                  className={cn(
                    "rounded-2xl border py-2.5 text-xs font-semibold transition",
                    activeProject.resolution === res
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-black/10 bg-[#F7F7F5] text-[#111111]/55"
                  )}
                >
                  {res === "4K" ? "4K Ultra HD" : res === "720p" ? "720p HD" : "1080p Full HD"}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={renderingWebm}
                onClick={handleBrowserVideoExport}
                className="flex w-full items-center justify-between rounded-2xl bg-[#111111] px-4 py-3.5 text-left text-sm font-semibold text-white transition hover:bg-[#333333] disabled:opacity-60"
              >
                <div>
                  <p>
                    {renderingWebm ? <>Rendering video… <span ref={progressLabelRef}>0%</span></> : `Download Video (${activeProject.resolution})`}
                  </p>
                  <p className="text-[11px] font-normal text-white/70">
                    Ready to post on Reels, TikTok & Shorts
                  </p>
                </div>
                <Download className="h-4 w-4" />
              </button>

              {renderingWebm && <button type="button" onClick={() => { cancelExportRef.current = true; }} className="w-full rounded-full border border-black/10 py-2 text-xs font-medium">Cancel export</button>}
              {renderingWebm && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div
                    ref={progressBarRef}
                    style={{ width: "0%" }}
                    className="h-full rounded-full bg-[#111111] transition-all"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const srt = exportSpecToSrt(activeProject);
                  if (!srt) {
                    setExportDoneMsg("No captions to download. Add a script first.");
                    return;
                  }
                  downloadTextFile(
                    `${activeProject.id}-captions.srt`,
                    srt,
                    "text/plain"
                  );
                  setExportDoneMsg("Subtitles (.srt) downloaded!");
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-black/10 bg-[#F7F7F5] px-4 py-3 text-left text-xs font-semibold text-[#111111]/80 hover:bg-black/[0.06]"
              >
                <span>Download Subtitles (.srt)</span>
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>

            {exportDoneMsg && (
              <div role="status" className={cn("mt-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-medium", exportDoneMsg.startsWith("Export failed") ? "border-red-300 bg-red-50 text-red-800" : "border-emerald-500/30 bg-emerald-500/15 text-emerald-800")}>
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
