import { toEditedTime } from "./timeline";

export type AspectRatioOption = "9:16" | "16:9";
export type ResolutionOption = "720p" | "1080p" | "4K";
export type FpsOption = 30 | 60;
export type ColorGradePreset =
  | "neutral"
  | "vibrant_reel"
  | "cinema_warm"
  | "crisp_contrast"
  | "moody_teal";

export type CaptionStyleId =
  | "hormozi_pop"
  | "neon_karaoke"
  | "glass_pill"
  | "minimal_clean";

export type MotionGraphicType =
  | "HookHeadline"
  | "StatCounterCard"
  | "KineticCallout"
  | "ChecklistCard"
  | "ComparisonPill"
  | "LowerThird";

export interface WordToken {
  id: string;
  text: string;
  startSec: number;
  endSec: number;
  emphasized?: boolean;
  deleted?: boolean;
}

export interface VideoSegment {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  isSilence: boolean;
  kept: boolean;
  speaker?: string;
}

export interface MotionGraphicLayer {
  id: string;
  type: MotionGraphicType;
  title: string;
  subtitle?: string;
  badge?: string;
  accentColor: string;
  startSec: number;
  endSec: number;
}

export interface BrollVisualLayer {
  id: string;
  title: string;
  prompt: string;
  startSec: number;
  endSec: number;
  layout: "fullscreen" | "floating_card" | "split_top";
  gradientFrom: string;
  gradientTo: string;
  motif: "grid" | "rings" | "waveform" | "prism" | "editorial";
}

export interface ZoomKeyframe {
  id: string;
  startSec: number;
  endSec: number;
  scale: number;
  easing: "punch" | "smooth";
}

export interface LaunchScene {
  id: string;
  type:
    | "intro_logo"
    | "big_headline"
    | "ui_showcase"
    | "feature_bento"
    | "metrics_proof"
    | "cta_outro";
  label: string;
  headline: string;
  subheadline: string;
  metricValue?: string;
  accentHex?: string;
  durationSec: number;
}

export interface BrandKit {
  sourceUrl: string;
  brandName: string;
  tagline: string;
  primaryHex: string;
  secondaryHex: string;
  surfaceHex: string;
  textHex: string;
  mutedHex: string;
  headingFont: string;
  bodyFont: string;
}

export interface ProjectSpec {
  id: string;
  title: string;
  creatorName: string;
  displayDuration?: string;
  mode: "raw_edit" | "launch_video";
  durationSec: number;
  aspectRatio: AspectRatioOption;
  resolution: ResolutionOption;
  fps: FpsOption;
  exportFormat: "MP4" | "WebM";
  silencesRemoved: boolean;
  hookOptimized: boolean;
  speakerLayout: "active_speaker" | "split_two" | "center_studio";
  sourceMedia: {
    kind: "procedural_reel" | "uploaded_video" | "launch_canvas";
    videoUrl?: string;
    posterUrl?: string;
    fileName?: string;
    proceduralTheme: {
      bgPrimary: string;
      bgSecondary: string;
      accent: string;
      subjectLabel: string;
      categoryTag: string;
    };
    waveform: number[];
    detectedLanguage: string;
  };
  segments: VideoSegment[];
  captions: {
    enabled: boolean;
    style: CaptionStyleId;
    language: string;
    primaryColor: string;
    highlightColor: string;
    positionY: number;
    wordsPerLine: 2 | 3 | 4;
    words: WordToken[];
  };
  motionGraphics: MotionGraphicLayer[];
  brollVisuals: BrollVisualLayer[];
  zoomKeyframes: ZoomKeyframe[];
  fx: {
    colorPreset: ColorGradePreset;
    contrast: number;
    saturation: number;
    warmth: number;
    vignette: number;
  };
  audio: {
    loudnormLufs: boolean;
    musicTrack: "none" | "swiss_pulse" | "kinetic_drums" | "velvet_synth" | "clean_minimal";
    musicVolume: number;
    sfxTransitions: boolean;
  };
  launchConfig?: {
    styleId: string;
    brandKit: BrandKit;
    scenes: LaunchScene[];
  };
}

function buildWordsFromScript(
  sentences: Array<{ text: string; startSec: number; endSec: number; emph?: string[] }>
): WordToken[] {
  const tokens: WordToken[] = [];
  let idx = 0;
  for (const s of sentences) {
    const rawWords = s.text.trim().split(/\s+/);
    const span = (s.endSec - s.startSec) / Math.max(1, rawWords.length);
    rawWords.forEach((w, i) => {
      const clean = w.replace(/[.,!?—]/g, "").toLowerCase();
      tokens.push({
        id: `w-${idx++}`,
        text: w,
        startSec: Number((s.startSec + i * span).toFixed(2)),
        endSec: Number((s.startSec + (i + 1) * span).toFixed(2)),
        emphasized: s.emph?.some((e) => clean.includes(e.toLowerCase())) ?? false,
      });
    });
  }
  return tokens;
}

export const SAMPLE_PROJECTS: ProjectSpec[] = [
  {
    id: "elena-rostova",
    title: "How I Edit Short-Form Videos in One Prompt",
    creatorName: "Elena Rostova",
    displayDuration: "0:42",
    mode: "raw_edit",
    durationSec: 18,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      posterUrl: "/reels/reel-creator.jpg",
      fileName: "elena_rostova_raw_4k.mov",
      proceduralTheme: {
        bgPrimary: "#0F0C1D",
        bgSecondary: "#2B184E",
        accent: "#A855F7",
        subjectLabel: "Elena Rostova",
        categoryTag: "EDITED WITH HEAVENCLIP",
      },
      waveform: [
        0.18, 0.85, 0.92, 0.78, 0.06, 0.05, 0.89, 0.95, 0.74, 0.82, 0.05, 0.91,
        0.87, 0.79, 0.94, 0.81, 0.68, 0.92,
      ],
      detectedLanguage: "English",
    },
    segments: [
      { id: "s1", label: "Hook", startSec: 0, endSec: 4.5, isSilence: false, kept: true },
      { id: "s-gap1", label: "Silence", startSec: 4.5, endSec: 5.5, isSilence: true, kept: false },
      { id: "s2", label: "Motion graphics", startSec: 5.5, endSec: 11.5, isSilence: false, kept: true },
      { id: "s-gap2", label: "Pause", startSec: 11.5, endSec: 12.3, isSilence: true, kept: false },
      { id: "s3", label: "4K Export", startSec: 12.3, endSec: 18, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "hormozi_pop",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#FACC15",
      positionY: 74,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "Stop spending three hours cutting every single pause.",
          startSec: 0.2,
          endSec: 4.4,
          emph: ["three", "hours"],
        },
        {
          text: "Drop your raw clip and type one simple prompt.",
          startSec: 5.6,
          endSec: 11.2,
          emph: ["one", "prompt"],
        },
        {
          text: "Captions, motion graphics, and AI visuals — ready in 4K.",
          startSec: 12.4,
          endSec: 17.8,
          emph: ["Captions", "4K"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-1",
        type: "HookHeadline",
        title: "ONE PROMPT = FULL EDIT",
        subtitle: "Silences removed · Captions & visuals synced",
        badge: "HOOK",
        accentColor: "#A855F7",
        startSec: 0.3,
        endSec: 4.2,
      },
      {
        id: "mg-2",
        type: "StatCounterCard",
        title: "10× Faster Editing",
        subtitle: "No timeline dragging or extra plugins",
        badge: "RESULTS",
        accentColor: "#34D399",
        startSec: 6.2,
        endSec: 10.8,
      },
    ],
    brollVisuals: [
      {
        id: "br-1",
        title: "AI Visual B-Roll",
        prompt: "High-impact vertical visual cutaway",
        startSec: 12.8,
        endSec: 16.4,
        layout: "floating_card",
        gradientFrom: "#7C3AED",
        gradientTo: "#2563EB",
        motif: "editorial",
      },
    ],
    zoomKeyframes: [
      { id: "z1", startSec: 0.2, endSec: 2.6, scale: 1.14, easing: "punch" },
      { id: "z2", startSec: 6.0, endSec: 9.2, scale: 1.12, easing: "smooth" },
    ],
    fx: {
      colorPreset: "vibrant_reel",
      contrast: 108,
      saturation: 116,
      warmth: 4,
      vignette: 16,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "swiss_pulse",
      musicVolume: 22,
      sfxTransitions: true,
    },
  },
  {
    id: "marcus-vance",
    title: "3 Retention Hooks That Doubled Our Views",
    creatorName: "Marcus Vance",
    displayDuration: "0:38",
    mode: "raw_edit",
    durationSec: 16,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      posterUrl: "/reels/reel-founder.jpg",
      fileName: "marcus_vance_hooks.mp4",
      proceduralTheme: {
        bgPrimary: "#0A141E",
        bgSecondary: "#123452",
        accent: "#38BDF8",
        subjectLabel: "Marcus Vance",
        categoryTag: "HOOKS + MOTION",
      },
      waveform: [
        0.78, 0.92, 0.84, 0.65, 0.05, 0.88, 0.94, 0.79, 0.86, 0.04, 0.91, 0.85,
        0.77, 0.93, 0.82, 0.74,
      ],
      detectedLanguage: "English",
    },
    segments: [
      { id: "m1", label: "Opening hook", startSec: 0, endSec: 5.0, isSilence: false, kept: true },
      { id: "m-s1", label: "Silence", startSec: 5.0, endSec: 5.8, isSilence: true, kept: false },
      { id: "m2", label: "Breakdown", startSec: 5.8, endSec: 16, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "neon_karaoke",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#38BDF8",
      positionY: 74,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "First three seconds decide if viewers stay or scroll.",
          startSec: 0.2,
          endSec: 4.8,
          emph: ["three", "seconds"],
        },
        {
          text: "HeavenClip finds your strongest hook and adds motion callouts.",
          startSec: 5.9,
          endSec: 11.2,
          emph: ["strongest", "hook"],
        },
        {
          text: "Same raw footage, completely new retention curve.",
          startSec: 11.4,
          endSec: 15.6,
          emph: ["retention"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-m1",
        type: "StatCounterCard",
        title: "+214% Watch Time",
        subtitle: "Auto hook + beat-synced zooms",
        badge: "GROWTH",
        accentColor: "#38BDF8",
        startSec: 6.0,
        endSec: 10.6,
      },
    ],
    brollVisuals: [],
    zoomKeyframes: [{ id: "zm-1", startSec: 0.2, endSec: 3.0, scale: 1.15, easing: "punch" }],
    fx: {
      colorPreset: "moody_teal",
      contrast: 106,
      saturation: 110,
      warmth: -6,
      vignette: 18,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "kinetic_drums",
      musicVolume: 24,
      sfxTransitions: true,
    },
  },
  {
    id: "julian-sterling",
    title: "Founder Product Update in 60 Seconds",
    creatorName: "Julian Sterling",
    displayDuration: "0:28",
    mode: "raw_edit",
    durationSec: 15,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      posterUrl: "/reels/reel-storyteller.jpg",
      fileName: "julian_founder_reel.mov",
      proceduralTheme: {
        bgPrimary: "#0E1714",
        bgSecondary: "#134E3A",
        accent: "#34D399",
        subjectLabel: "Julian Sterling",
        categoryTag: "FOUNDER REEL",
      },
      waveform: [
        0.72, 0.89, 0.93, 0.78, 0.05, 0.86, 0.91, 0.84, 0.79, 0.88, 0.94, 0.76,
      ],
      detectedLanguage: "English",
    },
    segments: [
      { id: "j1", label: "Intro", startSec: 0, endSec: 6.5, isSilence: false, kept: true },
      { id: "j-s1", label: "Dead air", startSec: 6.5, endSec: 7.3, isSilence: true, kept: false },
      { id: "j2", label: "Takeaway", startSec: 7.3, endSec: 15, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "glass_pill",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#34D399",
      positionY: 74,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "No plugins, no complex timelines, just clean storytelling.",
          startSec: 0.2,
          endSec: 6.2,
          emph: ["clean", "storytelling"],
        },
        {
          text: "Describe any tweak in plain English and export in 4K.",
          startSec: 7.4,
          endSec: 14.6,
          emph: ["plain", "4K"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-j1",
        type: "ChecklistCard",
        title: "Zero Setup Required",
        subtitle: "Captions · Motion · AI Visuals in one place",
        badge: "CLEAN",
        accentColor: "#34D399",
        startSec: 1.0,
        endSec: 5.8,
      },
    ],
    brollVisuals: [],
    zoomKeyframes: [{ id: "zj-1", startSec: 7.4, endSec: 10.2, scale: 1.13, easing: "smooth" }],
    fx: {
      colorPreset: "crisp_contrast",
      contrast: 110,
      saturation: 108,
      warmth: 0,
      vignette: 14,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "clean_minimal",
      musicVolume: 20,
      sfxTransitions: true,
    },
  },
  {
    id: "sarah-jenkins",
    title: "90+ Languages Auto-Detected (Hinglish & Global)",
    creatorName: "Sarah Jenkins",
    displayDuration: "0:45",
    mode: "raw_edit",
    durationSec: 16,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      posterUrl: "/reels/reel-realestate.jpg",
      fileName: "sarah_jenkins_creator.mp4",
      proceduralTheme: {
        bgPrimary: "#1B1117",
        bgSecondary: "#4C1D3D",
        accent: "#F472B6",
        subjectLabel: "Sarah Jenkins",
        categoryTag: "90+ LANGUAGES",
      },
      waveform: [
        0.68, 0.91, 0.85, 0.77, 0.05, 0.88, 0.93, 0.82, 0.79, 0.04, 0.9, 0.86,
        0.95, 0.74,
      ],
      detectedLanguage: "Hinglish (Auto)",
    },
    segments: [
      { id: "sj-1", label: "Hook", startSec: 0, endSec: 5.2, isSilence: false, kept: true },
      { id: "sj-s1", label: "Pause", startSec: 5.2, endSec: 6.0, isSilence: true, kept: false },
      { id: "sj-2", label: "Language sync", startSec: 6.0, endSec: 16.0, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "hormozi_pop",
      language: "Hinglish",
      primaryColor: "#FFFFFF",
      highlightColor: "#F472B6",
      positionY: 74,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "Abhi bhi manually captions aur cuts laga rahe ho?",
          startSec: 0.2,
          endSec: 5.0,
          emph: ["manually", "captions"],
        },
        {
          text: "Bas ek prompt likho — 90+ languages auto detect hoti hain!",
          startSec: 6.1,
          endSec: 11.2,
          emph: ["ek", "prompt"],
        },
        {
          text: "Motion graphics aur 4K export ekdum ready.",
          startSec: 11.4,
          endSec: 15.8,
          emph: ["Motion", "4K"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-sj1",
        type: "KineticCallout",
        title: "90+ LANGUAGES AUTO",
        subtitle: "English · Hinglish · Hindi · Spanish · Arabic",
        badge: "AUTO",
        accentColor: "#F472B6",
        startSec: 6.1,
        endSec: 10.8,
      },
    ],
    brollVisuals: [],
    zoomKeyframes: [{ id: "zsj-1", startSec: 6.1, endSec: 8.8, scale: 1.15, easing: "punch" }],
    fx: {
      colorPreset: "cinema_warm",
      contrast: 106,
      saturation: 114,
      warmth: 10,
      vignette: 18,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "velvet_synth",
      musicVolume: 22,
      sfxTransitions: true,
    },
  },
  {
    id: "aerolens-films",
    title: "Cinema B-Roll & Color Grading in Seconds",
    creatorName: "AeroLens Films",
    displayDuration: "0:31",
    mode: "raw_edit",
    durationSec: 16,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      posterUrl: "/reels/reel-filmmaker.jpg",
      fileName: "aerolens_4k_reel.mov",
      proceduralTheme: {
        bgPrimary: "#18130B",
        bgSecondary: "#462B0E",
        accent: "#F59E0B",
        subjectLabel: "AeroLens Films",
        categoryTag: "CINEMA GRADE",
      },
      waveform: [
        0.74, 0.88, 0.95, 0.81, 0.05, 0.91, 0.86, 0.78, 0.93, 0.84, 0.72, 0.89,
      ],
      detectedLanguage: "English",
    },
    segments: [
      { id: "a1", label: "Visual hook", startSec: 0, endSec: 7.0, isSilence: false, kept: true },
      { id: "a-s1", label: "Silence", startSec: 7.0, endSec: 7.8, isSilence: true, kept: false },
      { id: "a2", label: "Color finish", startSec: 7.8, endSec: 16.0, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "minimal_clean",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#FBBF24",
      positionY: 75,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "Your camera footage deserves a distinctive professional finish.",
          startSec: 0.3,
          endSec: 6.8,
          emph: ["distinctive", "finish"],
        },
        {
          text: "AI visuals and warm cinema grading shaped around your style.",
          startSec: 7.9,
          endSec: 15.6,
          emph: ["cinema", "style"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-a1",
        type: "HookHeadline",
        title: "4K CINEMA FINISH",
        subtitle: "AI Visuals + Color Grading",
        badge: "STUDIO",
        accentColor: "#F59E0B",
        startSec: 0.4,
        endSec: 4.6,
      },
    ],
    brollVisuals: [
      {
        id: "br-a1",
        title: "Golden Hour Visual Cutaway",
        prompt: "Warm cinema lighting cutaway",
        startSec: 8.4,
        endSec: 12.6,
        layout: "floating_card",
        gradientFrom: "#D97706",
        gradientTo: "#7C2D12",
        motif: "editorial",
      },
    ],
    zoomKeyframes: [{ id: "za-1", startSec: 0.3, endSec: 3.2, scale: 1.12, easing: "smooth" }],
    fx: {
      colorPreset: "cinema_warm",
      contrast: 110,
      saturation: 112,
      warmth: 14,
      vignette: 20,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "velvet_synth",
      musicVolume: 24,
      sfxTransitions: true,
    },
  },
  {
    id: "dr-armen-clinic",
    title: "Clinic Patient Education Reel",
    creatorName: "Dr. Armen K.",
    displayDuration: "0:36",
    mode: "raw_edit",
    durationSec: 16,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      posterUrl: "/reels/reel-doctor.jpg",
      fileName: "clinic_explanation_4k.mov",
      proceduralTheme: {
        bgPrimary: "#0A1220",
        bgSecondary: "#1D4ED8",
        accent: "#3B82F6",
        subjectLabel: "Dr. Armen K.",
        categoryTag: "MEDICAL REEL",
      },
      waveform: [
        0.72, 0.88, 0.94, 0.81, 0.05, 0.89, 0.92, 0.76, 0.85, 0.91, 0.79, 0.88,
      ],
      detectedLanguage: "English",
    },
    segments: [
      { id: "dr-1", label: "Hook", startSec: 0, endSec: 6.2, isSilence: false, kept: true },
      { id: "dr-s1", label: "Pause", startSec: 6.2, endSec: 7.0, isSilence: true, kept: false },
      { id: "dr-2", label: "Explanation", startSec: 7.0, endSec: 16.0, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "hormozi_pop",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#2563EB",
      positionY: 72,
      wordsPerLine: 2,
      words: buildWordsFromScript([
        {
          text: "Put every application together in one clear step.",
          startSec: 0.2,
          endSec: 6.0,
          emph: ["application", "together"],
        },
        {
          text: "Your patients understand faster with clean visual captions.",
          startSec: 7.1,
          endSec: 15.6,
          emph: ["faster", "captions"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-dr1",
        type: "KineticCallout",
        title: "STEP-BY-STEP PROTOCOL",
        subtitle: "Auto silences cut · Bold medical captions",
        badge: "CLINIC",
        accentColor: "#2563EB",
        startSec: 7.2,
        endSec: 12.4,
      },
    ],
    brollVisuals: [],
    zoomKeyframes: [{ id: "zdr-1", startSec: 0.2, endSec: 3.0, scale: 1.12, easing: "punch" }],
    fx: {
      colorPreset: "crisp_contrast",
      contrast: 108,
      saturation: 108,
      warmth: 2,
      vignette: 14,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "clean_minimal",
      musicVolume: 18,
      sfxTransitions: true,
    },
  },
];

export const MULTILINGUAL_SAMPLE_LINES: Record<string, string[]> = {
  English: [
    "Stop spending three hours cutting every single pause.",
    "Drop your raw clip and type one simple prompt.",
    "Captions, motion graphics, and AI visuals — ready in 4K.",
  ],
  Hinglish: [
    "Abhi bhi manually captions aur cuts laga rahe ho?",
    "Bas ek prompt likho — Hinglish captions auto detect hote hain!",
    "Motion graphics aur 4K video ek click mein ready.",
  ],
  "Hindi (हिन्दी)": [
    "घंटों टाइमलाइन पर क्लिप्स काटना अब बंद करें।",
    "अपना वीडियो अपलोड करें और बस एक प्रॉम्प्ट लिखें।",
    "कैप्शन, मोशन ग्राफ़िक्स और 4K वीडियो तुरंत तैयार।",
  ],
  Español: [
    "Deja de cortar silencios a mano durante horas.",
    "Sube tu video y describe la edición en una frase.",
    "Subtítulos dinámicos y gráficos listos para publicar.",
  ],
  Français: [
    "Ne passez plus des heures à monter vos vidéos.",
    "Importez votre clip et décrivez le style souhaité.",
    "Sous-titres, motion design et export 4K automatiques.",
  ],
};

export function applyLanguageSampleToSpec(spec: ProjectSpec, language: string): ProjectSpec {
  const lines = MULTILINGUAL_SAMPLE_LINES[language];
  if (!lines) {
    return {
      ...spec,
      captions: { ...spec.captions, language },
    };
  }
  const segSpan = spec.durationSec / lines.length;
  const words = buildWordsFromScript(
    lines.map((text, idx) => ({
      text,
      startSec: Number((idx * segSpan + 0.2).toFixed(2)),
      endSec: Number(((idx + 1) * segSpan - 0.2).toFixed(2)),
      emph: text.split(" ").filter((w) => w.length > 5).slice(0, 2),
    }))
  );
  return {
    ...spec,
    sourceMedia: {
      ...spec.sourceMedia,
      detectedLanguage: language,
    },
    captions: {
      ...spec.captions,
      enabled: true,
      language,
      words,
    },
  };
}

export function exportSpecToSrt(spec: ProjectSpec): string {
  const activeWords = spec.captions.words.filter((w) => !w.deleted);
  const groupSize = spec.captions.wordsPerLine || 3;
  const blocks: string[] = [];
  let index = 1;

  const toSrtTime = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec - Math.floor(sec)) * 1000);
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(
      s
    ).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
  };

  for (let i = 0; i < activeWords.length; i += groupSize) {
    const chunk = activeWords.slice(i, i + groupSize);
    if (!chunk.length) continue;
    const start = toSrtTime(toEditedTime(spec, chunk[0].startSec));
    const end = toSrtTime(toEditedTime(spec, chunk[chunk.length - 1].endSec));
    const text = chunk.map((w) => w.text).join(" ");
    blocks.push(`${index++}\n${start} --> ${end}\n${text}\n`);
  }

  return blocks.join("\n");
}
