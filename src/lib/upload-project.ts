import { SAMPLE_PROJECTS, type ProjectSpec } from "@/lib/project-spec";
import { formatTimecode } from "@/lib/utils";

/** Build a clean project from browser-readable media, not a sample transcript. */
export async function createUploadProject(file: File, creatorName: string): Promise<ProjectSpec> {
  const url = URL.createObjectURL(file);
  try {
    const metadata = await new Promise<{ duration: number; width: number; height: number }>((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      const finish = () => {
        if (!Number.isFinite(video.duration) || video.duration <= 0 || !video.videoWidth || !video.videoHeight) {
          reject(new Error("This video has no usable duration or video track."));
        } else {
          resolve({ duration: video.duration, width: video.videoWidth, height: video.videoHeight });
        }
        video.removeAttribute("src");
        video.load();
      };
      video.onloadedmetadata = () => {
        // Some browser-recorded WebM files don't declare duration until the end is sought.
        if (!Number.isFinite(video.duration)) {
          video.onseeked = finish;
          video.currentTime = 1e101;
        } else finish();
      };
      video.onerror = () => reject(new Error("Your browser could not read this video. Try an MP4 or WebM file."));
      video.src = url;
    });
    const base = structuredClone(SAMPLE_PROJECTS[0]);
    return {
      ...base,
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      creatorName,
      mode: "raw_edit",
      durationSec: metadata.duration,
      displayDuration: formatTimecode(metadata.duration),
      aspectRatio: metadata.width > metadata.height ? "16:9" : "9:16",
      resolution: "1080p",
      exportFormat: "WebM",
      silencesRemoved: false,
      hookOptimized: false,
      segments: [{ id: "source", label: "Original video", startSec: 0, endSec: metadata.duration, isSilence: false, kept: true }],
      captions: { ...base.captions, enabled: false, words: [] },
      motionGraphics: [], brollVisuals: [], zoomKeyframes: [],
      fx: { colorPreset: "neutral", contrast: 100, saturation: 100, warmth: 0, vignette: 0 },
      sourceMedia: { ...base.sourceMedia, kind: "uploaded_video", videoUrl: url, posterUrl: undefined, fileName: file.name, detectedLanguage: "Not transcribed" },
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
