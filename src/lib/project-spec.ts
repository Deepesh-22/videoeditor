export type AspectRatioOption = "9:16" | "4:5" | "1:1" | "3:4" | "4:3" | "16:9";
export type ResolutionOption = "720p" | "1080p" | "2K" | "4K";
export type FpsOption = 24 | 25 | 30 | 60;
export type DistortionMode = "off" | "flare" | "prism" | "bend";
export type ColorGradePreset =
  | "neutral"
  | "cinema_warm"
  | "crisp_contrast"
  | "moody_teal"
  | "editorial_mono"
  | "vibrant_reel";

export type CaptionStyleId =
  | "hormozi_pop"
  | "swiss_editorial"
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
  mode: "raw_edit" | "launch_video" | "clipper_short";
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
    distortion: DistortionMode;
    distortionAmount: number;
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
    id: "elena-rostova-reel",
    title: "Why Timeline Editing Is Dead in 2026",
    creatorName: "Elena Rostova",
    mode: "raw_edit",
    durationSec: 20,
    aspectRatio: "9:16",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "active_speaker",
    sourceMedia: {
      kind: "procedural_reel",
      fileName: "elena_raw_4k_take03.mov",
      proceduralTheme: {
        bgPrimary: "#15131D",
        bgSecondary: "#321C4A",
        accent: "#A855F7",
        subjectLabel: "Elena Rostova · Creative Director",
        categoryTag: "ONE-PROMPT EDIT",
      },
      waveform: [
        0.12, 0.82, 0.91, 0.76, 0.06, 0.04, 0.88, 0.95, 0.72, 0.68, 0.84, 0.05,
        0.04, 0.92, 0.87, 0.79, 0.94, 0.81, 0.65, 0.08, 0.89, 0.96, 0.85, 0.74,
        0.91, 0.78, 0.05, 0.86, 0.93, 0.88, 0.77, 0.64,
      ],
      detectedLanguage: "English (Auto)",
    },
    segments: [
      { id: "seg-1", label: "Hook punchline", startSec: 0, endSec: 4.2, isSilence: false, kept: true },
      { id: "seg-sil-1", label: "Breath / dead air", startSec: 4.2, endSec: 5.4, isSilence: true, kept: false },
      { id: "seg-2", label: "The old timeline trap", startSec: 5.4, endSec: 10.6, isSilence: false, kept: true },
      { id: "seg-sil-2", label: "Retake pause", startSec: 10.6, endSec: 11.7, isSilence: true, kept: false },
      { id: "seg-3", label: "One prompt workflow", startSec: 11.7, endSec: 16.4, isSilence: false, kept: true },
      { id: "seg-4", label: "4K export payoff", startSec: 16.4, endSec: 20.0, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "hormozi_pop",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#C084FC",
      positionY: 74,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "Stop dragging clips on a timeline for three hours.",
          startSec: 0.1,
          endSec: 4.1,
          emph: ["Stop", "three", "hours"],
        },
        {
          text: "Drop raw 4K footage and type one single prompt.",
          startSec: 5.5,
          endSec: 10.4,
          emph: ["4K", "one", "prompt"],
        },
        {
          text: "Silences cut, motion graphics built, captions locked in.",
          startSec: 11.8,
          endSec: 16.2,
          emph: ["Silences", "motion", "locked"],
        },
        {
          text: "Ready to ship in sixty seconds flat.",
          startSec: 16.5,
          endSec: 19.8,
          emph: ["ship", "sixty"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-1",
        type: "HookHeadline",
        title: "KILL THE TIMELINE",
        subtitle: "03 HRS → 60 SEC",
        badge: "HOOK · 98 SCORE",
        accentColor: "#A855F7",
        startSec: 0.1,
        endSec: 3.6,
      },
      {
        id: "mg-2",
        type: "StatCounterCard",
        title: "10× Faster",
        subtitle: "Zero plugins · 90+ languages",
        badge: "BENCHMARK",
        accentColor: "#38BDF8",
        startSec: 6.2,
        endSec: 10.2,
      },
      {
        id: "mg-3",
        type: "ChecklistCard",
        title: "Auto-Pass Complete",
        subtitle: "Silences · Hooks · B-Roll · -14 LUFS",
        badge: "4K READY",
        accentColor: "#34D399",
        startSec: 12.2,
        endSec: 16.0,
      },
    ],
    brollVisuals: [
      {
        id: "br-1",
        title: "Motion Layers Visual",
        prompt: "Editorial Swiss 3D glass motion cards floating over studio grid",
        startSec: 7.4,
        endSec: 9.8,
        layout: "floating_card",
        gradientFrom: "#4F46E5",
        gradientTo: "#EC4899",
        motif: "rings",
      },
      {
        id: "br-2",
        title: "4K Export Frame",
        prompt: "Minimalist cinema color grade waveform and prism lens flare",
        startSec: 16.8,
        endSec: 19.4,
        layout: "floating_card",
        gradientFrom: "#0EA5E9",
        gradientTo: "#8B5CF6",
        motif: "prism",
      },
    ],
    zoomKeyframes: [
      { id: "zk-1", startSec: 0.0, endSec: 2.4, scale: 1.16, easing: "punch" },
      { id: "zk-2", startSec: 11.8, endSec: 14.8, scale: 1.14, easing: "smooth" },
    ],
    fx: {
      distortion: "off",
      distortionAmount: 24,
      colorPreset: "crisp_contrast",
      contrast: 108,
      saturation: 112,
      warmth: 4,
      vignette: 22,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "swiss_pulse",
      musicVolume: 28,
      sfxTransitions: true,
    },
  },
  {
    id: "marcus-vance-saas",
    title: "How We Turned a Landing Page Into 400K Views",
    creatorName: "Marcus Vance",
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
      fileName: "marcus_launch_breakdown.mp4",
      proceduralTheme: {
        bgPrimary: "#0C141C",
        bgSecondary: "#16354D",
        accent: "#38BDF8",
        subjectLabel: "Marcus Vance · Founder",
        categoryTag: "GROWTH BREAKDOWN",
      },
      waveform: [
        0.75, 0.88, 0.92, 0.05, 0.81, 0.85, 0.9, 0.77, 0.62, 0.04, 0.94, 0.89,
        0.84, 0.72, 0.91, 0.87, 0.06, 0.79, 0.95, 0.88, 0.83, 0.7, 0.86, 0.9,
      ],
      detectedLanguage: "English (Auto)",
    },
    segments: [
      { id: "m-1", label: "400K views hook", startSec: 0, endSec: 5.5, isSilence: false, kept: true },
      { id: "m-s1", label: "Silence gap", startSec: 5.5, endSec: 6.4, isSilence: true, kept: false },
      { id: "m-2", label: "Paste URL secret", startSec: 6.4, endSec: 12.5, isSilence: false, kept: true },
      { id: "m-3", label: "Ship everywhere", startSec: 12.5, endSec: 18.0, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "swiss_editorial",
      language: "English",
      primaryColor: "#FFFFFF",
      highlightColor: "#38BDF8",
      positionY: 75,
      wordsPerLine: 3,
      words: buildWordsFromScript([
        {
          text: "Our product launch video hit four hundred thousand views.",
          startSec: 0.2,
          endSec: 5.2,
          emph: ["launch", "four", "hundred"],
        },
        {
          text: "We didn't hire an agency — we pasted our URL.",
          startSec: 6.5,
          endSec: 12.2,
          emph: ["agency", "URL"],
        },
        {
          text: "Brand colors, fonts, and motion synced in two minutes.",
          startSec: 12.6,
          endSec: 17.8,
          emph: ["colors", "motion", "two"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-m1",
        type: "StatCounterCard",
        title: "412,800 Views",
        subtitle: "Launch Day Reach · $5 Video",
        badge: "CASE STUDY",
        accentColor: "#38BDF8",
        startSec: 0.4,
        endSec: 4.8,
      },
      {
        id: "mg-m2",
        type: "ComparisonPill",
        title: "$4,000 Agency vs $5 Link",
        subtitle: "Zero After Effects · Instant Brand Kit",
        badge: "ROI",
        accentColor: "#F59E0B",
        startSec: 6.8,
        endSec: 11.8,
      },
    ],
    brollVisuals: [
      {
        id: "br-m1",
        title: "Brand Palette Extraction",
        prompt: "Clean UI browser frame extracting hex swatches and typography",
        startSec: 13.0,
        endSec: 17.0,
        layout: "floating_card",
        gradientFrom: "#0284C7",
        gradientTo: "#22D3EE",
        motif: "grid",
      },
    ],
    zoomKeyframes: [{ id: "zm-1", startSec: 0.2, endSec: 3.0, scale: 1.15, easing: "punch" }],
    fx: {
      distortion: "flare",
      distortionAmount: 18,
      colorPreset: "moody_teal",
      contrast: 106,
      saturation: 108,
      warmth: -4,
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
    id: "sarah-hinglish-creator",
    title: "Hinglish Creator Workflow — 90+ Languages Auto",
    creatorName: "Sarah & Aarav Studio",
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
      fileName: "aarav_hinglish_reel_raw.mp4",
      proceduralTheme: {
        bgPrimary: "#1B120C",
        bgSecondary: "#432010",
        accent: "#FB923C",
        subjectLabel: "Aarav & Sarah · Creator Lab",
        categoryTag: "90+ LANG AUTO",
      },
      waveform: [
        0.65, 0.91, 0.84, 0.77, 0.05, 0.88, 0.93, 0.82, 0.79, 0.04, 0.9, 0.86,
        0.95, 0.74, 0.81, 0.89,
      ],
      detectedLanguage: "Hinglish / Hindi (Auto)",
    },
    segments: [
      { id: "h-1", label: "Hinglish intro hook", startSec: 0, endSec: 5.2, isSilence: false, kept: true },
      { id: "h-s1", label: "Pause", startSec: 5.2, endSec: 6.0, isSilence: true, kept: false },
      { id: "h-2", label: "Auto language sync", startSec: 6.0, endSec: 11.2, isSilence: false, kept: true },
      { id: "h-3", label: "Export CTA", startSec: 11.2, endSec: 16.0, isSilence: false, kept: true },
    ],
    captions: {
      enabled: true,
      style: "neon_karaoke",
      language: "Hinglish",
      primaryColor: "#FFFFFF",
      highlightColor: "#FACC15",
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
          text: "Bas ek prompt likho — Hinglish captions auto detect hote hain!",
          startSec: 6.1,
          endSec: 11.0,
          emph: ["ek", "prompt", "Hinglish"],
        },
        {
          text: "Motion graphics aur 4K colour grade ek click mein ready.",
          startSec: 11.3,
          endSec: 15.8,
          emph: ["Motion", "4K", "ready"],
        },
      ]),
    },
    motionGraphics: [
      {
        id: "mg-h1",
        type: "KineticCallout",
        title: "90+ LANGUAGES",
        subtitle: "English · Hinglish · हिन्दी · Español · العربية",
        badge: "ZERO SETUP",
        accentColor: "#FB923C",
        startSec: 6.1,
        endSec: 10.8,
      },
    ],
    brollVisuals: [],
    zoomKeyframes: [{ id: "zh-1", startSec: 6.1, endSec: 8.8, scale: 1.18, easing: "punch" }],
    fx: {
      distortion: "off",
      distortionAmount: 0,
      colorPreset: "cinema_warm",
      contrast: 105,
      saturation: 114,
      warmth: 12,
      vignette: 20,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "velvet_synth",
      musicVolume: 22,
      sfxTransitions: true,
    },
  },
];

export const MULTILINGUAL_SAMPLE_LINES: Record<string, string[]> = {
  English: [
    "Stop dragging clips on a timeline for three hours.",
    "Drop raw 4K footage and type one single prompt.",
    "Silences cut, motion graphics built, captions locked in.",
    "Ready to ship in sixty seconds flat.",
  ],
  Hinglish: [
    "Teen ghante timeline pe clips drag karna band karo.",
    "Raw 4K video drop karo aur bas ek prompt likho.",
    "Silences gayab, motion graphics aur captions ekdum sync.",
    "Sirf 60 seconds mein 4K Reel export ready!",
  ],
  "Hindi (हिन्दी)": [
    "तीन घंटे टाइमलाइन पर क्लिप्स ड्रैग करना बंद करें।",
    "अपना 4K वीडियो अपलोड करें और बस एक प्रॉम्प्ट लिखें।",
    "साइलेंस कट, मोशन ग्राफ़िक्स और कैप्शन अपने आप तैयार।",
    "सिर्फ़ साठ सेकंड में शानदार शॉर्ट्स एक्सपोर्ट करें।",
  ],
  Español: [
    "Deja de arrastrar clips en una línea de tiempo por horas.",
    "Sube tu video en 4K y escribe un solo comando.",
    "Silencios cortados, gráficos animados y subtítulos listos.",
    "Listo para publicar en sesenta segundos.",
  ],
  Français: [
    "Arrêtez de couper vos plans à la main pendant trois heures.",
    "Déposez votre rush 4K et décrivez le montage en une phrase.",
    "Silences supprimés, motion design et sous-titres synchronisés.",
    "Prêt à exporter en soixante secondes.",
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
      startSec: Number((idx * segSpan + 0.15).toFixed(2)),
      endSec: Number(((idx + 1) * segSpan - 0.2).toFixed(2)),
      emph: text.split(" ").filter((w) => w.length > 5).slice(0, 2),
    }))
  );
  return {
    ...spec,
    sourceMedia: {
      ...spec.sourceMedia,
      detectedLanguage: `${language} (Auto)`,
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
    const start = toSrtTime(chunk[0].startSec);
    const end = toSrtTime(chunk[chunk.length - 1].endSec);
    const text = chunk.map((w) => w.text).join(" ");
    blocks.push(`${index++}\n${start} --> ${end}\n${text}\n`);
  }

  return blocks.join("\n");
}
