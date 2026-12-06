import type { BrandKit, LaunchScene, ProjectSpec } from "./project-spec";

export interface LaunchStylePreset {
  id: string;
  name: string;
  vibe: string;
  tempoBpm: number;
  bgHex: string;
  cardHex: string;
  accentHex: string;
  textHex: string;
  motionCurve: "spring_snappy" | "editorial_glide" | "kinetic_whip" | "cinema_slow";
  tag: string;
}

export interface LiveBrandOverrides {
  brandName?: string;
  tagline?: string;
  primaryHex?: string;
  headlineOverride?: string;
  mutedHexOverride?: string;
  stableId?: boolean;
}

// All 25 Launch Video Styles from HeavenClip's /launch-video specification
export const LAUNCH_STYLE_PRESETS: LaunchStylePreset[] = [
  { id: "classic", name: "Classic Launch", vibe: "Crisp Silicon Valley keynote", tempoBpm: 118, bgHex: "#F5F5F7", cardHex: "#FFFFFF", accentHex: "#0D0D0F", textHex: "#0D0D0F", motionCurve: "editorial_glide", tag: "Popular" },
  { id: "bold", name: "Bold Launch", vibe: "Oversized kinetic typography", tempoBpm: 128, bgHex: "#0D0D0F", cardHex: "#18181B", accentHex: "#A855F7", textHex: "#FFFFFF", motionCurve: "spring_snappy", tag: "High Impact" },
  { id: "minimal", name: "Minimal Launch", vibe: "Pure gallery whitespace & calm motion", tempoBpm: 104, bgHex: "#FAFAFA", cardHex: "#F0F0F3", accentHex: "#18181B", textHex: "#111113", motionCurve: "editorial_glide", tag: "Designer Pick" },
  { id: "cinematic", name: "Cinematic Launch", vibe: "Anamorphic depth & warm glow", tempoBpm: 96, bgHex: "#090A0F", cardHex: "#131620", accentHex: "#F59E0B", textHex: "#F8FAFC", motionCurve: "cinema_slow", tag: "Film" },
  { id: "neon", name: "Neon Launch", vibe: "Electric cyber glow & fast beat cuts", tempoBpm: 134, bgHex: "#07060E", cardHex: "#120F24", accentHex: "#22D3EE", textHex: "#FFFFFF", motionCurve: "kinetic_whip", tag: "AI / Dev" },
  { id: "dark", name: "Dark Launch", vibe: "Obsidian SaaS product polish", tempoBpm: 116, bgHex: "#0A0A0C", cardHex: "#141418", accentHex: "#8B5CF6", textHex: "#F4F4F5", motionCurve: "editorial_glide", tag: "SaaS" },
  { id: "clean", name: "Clean Launch", vibe: "Soft daylight bento cards", tempoBpm: 112, bgHex: "#F8FAFC", cardHex: "#FFFFFF", accentHex: "#2563EB", textHex: "#0F172A", motionCurve: "spring_snappy", tag: "B2B" },
  { id: "fast", name: "Fast Launch", vibe: "Rapid percussion & match-cut type", tempoBpm: 140, bgHex: "#111113", cardHex: "#1E1E22", accentHex: "#F43F5E", textHex: "#FFFFFF", motionCurve: "kinetic_whip", tag: "Social" },
  { id: "smooth", name: "Smooth Launch", vibe: "Velvet spring curves & subtle parallax", tempoBpm: 108, bgHex: "#F3F2EE", cardHex: "#FFFFFF", accentHex: "#4F46E5", textHex: "#18181B", motionCurve: "editorial_glide", tag: "Fluid" },
  { id: "showcase", name: "Showcase Launch", vibe: "3D angled product screens front & center", tempoBpm: 120, bgHex: "#0F1117", cardHex: "#1A1D27", accentHex: "#38BDF8", textHex: "#F8FAFC", motionCurve: "spring_snappy", tag: "Product Hunt" },
  { id: "pop", name: "Pop Launch", vibe: "Playful sticker badges & punchy contrast", tempoBpm: 130, bgHex: "#FFFBEB", cardHex: "#FFFFFF", accentHex: "#EC4899", textHex: "#18181B", motionCurve: "spring_snappy", tag: "Consumer" },
  { id: "midnight", name: "Midnight Launch", vibe: "Deep indigo glass & starlight highlights", tempoBpm: 110, bgHex: "#060919", cardHex: "#0F1631", accentHex: "#6366F1", textHex: "#E2E8F0", motionCurve: "cinema_slow", tag: "Pro" },
  { id: "sunrise", name: "Sunrise Launch", vibe: "Warm amber-coral gradients & optimism", tempoBpm: 118, bgHex: "#FFF7ED", cardHex: "#FFFFFF", accentHex: "#EA580C", textHex: "#1C1917", motionCurve: "editorial_glide", tag: "Warm" },
  { id: "brand", name: "Brand Launch", vibe: "100% locked to your exact scraped hex colors", tempoBpm: 120, bgHex: "#121215", cardHex: "#1C1C21", accentHex: "#A855F7", textHex: "#FFFFFF", motionCurve: "spring_snappy", tag: "Auto-Brand" },
  { id: "rapid", name: "Rapid Launch", vibe: "15-second scroll-stopper for X & Reels", tempoBpm: 144, bgHex: "#09090B", cardHex: "#18181B", accentHex: "#10B981", textHex: "#FFFFFF", motionCurve: "kinetic_whip", tag: "15s Sprint" },
  { id: "studio", name: "Studio Launch", vibe: "Crisp architectural grid & motion cards", tempoBpm: 122, bgHex: "#F5F5F7", cardHex: "#FFFFFF", accentHex: "#7C3AED", textHex: "#0D0D0F", motionCurve: "editorial_glide", tag: "Studio" },
  { id: "premium", name: "Premium Launch", vibe: "Champagne metallic accents on carbon", tempoBpm: 102, bgHex: "#0B0B0C", cardHex: "#161618", accentHex: "#D4AF37", textHex: "#FAFAF9", motionCurve: "cinema_slow", tag: "Luxury" },
  { id: "loud", name: "Loud Launch", vibe: "High-contrast display type & fast cuts", tempoBpm: 138, bgHex: "#FACC15", cardHex: "#0D0D0F", accentHex: "#0D0D0F", textHex: "#0D0D0F", motionCurve: "kinetic_whip", tag: "Bold" },
  { id: "motion", name: "Motion Launch", vibe: "Orbital rings & continuous seamless loop", tempoBpm: 124, bgHex: "#EFEFF3", cardHex: "#FFFFFF", accentHex: "#0D0D0F", textHex: "#0D0D0F", motionCurve: "spring_snappy", tag: "Seamless Loop" },
  { id: "white", name: "White Launch", vibe: "Architectural pure white studio stage", tempoBpm: 110, bgHex: "#FFFFFF", cardHex: "#F4F4F6", accentHex: "#18181B", textHex: "#09090B", motionCurve: "editorial_glide", tag: "Cleanest" },
  { id: "focus", name: "Focus Launch", vibe: "Macro cursor zoom & single-feature spotlight", tempoBpm: 115, bgHex: "#101214", cardHex: "#191C20", accentHex: "#06B6D4", textHex: "#F1F5F9", motionCurve: "editorial_glide", tag: "Demo" },
  { id: "colorful", name: "Colorful Launch", vibe: "Vibrant multi-swatch celebration", tempoBpm: 128, bgHex: "#FDF4FF", cardHex: "#FFFFFF", accentHex: "#9333EA", textHex: "#1E1B4B", motionCurve: "spring_snappy", tag: "Vibrant" },
  { id: "grand", name: "Grand Launch", vibe: "Monumental title reveal & riser SFX", tempoBpm: 100, bgHex: "#070709", cardHex: "#121217", accentHex: "#E11D48", textHex: "#FFFFFF", motionCurve: "cinema_slow", tag: "Keynote" },
  { id: "next-gen", name: "Next-Gen Launch", vibe: "Spatial glass layers & AI accents", tempoBpm: 126, bgHex: "#080B12", cardHex: "#111827", accentHex: "#818CF8", textHex: "#F9FAFB", motionCurve: "spring_snappy", tag: "AI Native" },
  { id: "ultimate", name: "Ultimate Launch", vibe: "Full multi-scene narrative + social proof", tempoBpm: 122, bgHex: "#0D0D0F", cardHex: "#18181C", accentHex: "#C084FC", textHex: "#FFFFFF", motionCurve: "spring_snappy", tag: "All-In-One" },
];

const CURATED_BRANDS: Record<string, Partial<BrandKit> & { metric?: string }> = {
  "linear.app": {
    brandName: "Linear",
    tagline: "Plan and build products with magical speed.",
    primaryHex: "#5E6AD2",
    secondaryHex: "#8A8F98",
    surfaceHex: "#08090A",
    textHex: "#F7F8F8",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "2× Faster Cycles",
  },
  "stripe.com": {
    brandName: "Stripe",
    tagline: "Financial infrastructure to grow your internet revenue.",
    primaryHex: "#635BFF",
    secondaryHex: "#00D4B6",
    surfaceHex: "#0A2540",
    textHex: "#FFFFFF",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "135+ Currencies",
  },
  "vercel.com": {
    brandName: "Vercel",
    tagline: "Develop. Preview. Ship. Your AI Cloud frontend platform.",
    primaryHex: "#0070F3",
    secondaryHex: "#38BDF8",
    surfaceHex: "#000000",
    textHex: "#FFFFFF",
    mutedHex: "#A1A1AA",
    headingFont: "Inter Variable",
    bodyFont: "JetBrains Mono Variable",
    metric: "99.99% Edge Uptime",
  },
  "notion.so": {
    brandName: "Notion",
    tagline: "Your connected workspace for wiki, docs, and projects.",
    primaryHex: "#8B5CF6",
    secondaryHex: "#38BDF8",
    surfaceHex: "#111113",
    textHex: "#FFFFFF",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "All-in-One Workspace",
  },
  "figma.com": {
    brandName: "Figma",
    tagline: "How modern teams design, prototype, and ship together.",
    primaryHex: "#A259FF",
    secondaryHex: "#0ACF83",
    surfaceHex: "#0C0C0E",
    textHex: "#FFFFFF",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "Real-Time Co-Design",
  },
  "supabase.com": {
    brandName: "Supabase",
    tagline: "Build in a weekend. Scale to millions with Postgres.",
    primaryHex: "#3ECF8E",
    secondaryHex: "#24B47E",
    surfaceHex: "#121212",
    textHex: "#EDEDED",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "100% Open Source",
  },
  "shopify.com": {
    brandName: "Shopify",
    tagline: "The global commerce platform built for independent brands.",
    primaryHex: "#95BF47",
    secondaryHex: "#5E8E3E",
    surfaceHex: "#081A14",
    textHex: "#FFFFFF",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "Global Checkout",
  },
  "heavenclip.com": {
    brandName: "HeavenClip",
    tagline: "One prompt turns raw footage into polished Reels, Shorts & Launch Videos.",
    primaryHex: "#8B5CF6",
    secondaryHex: "#A855F7",
    surfaceHex: "#09090B",
    textHex: "#FAFAFA",
    mutedHex: "#A1A1AA",
    headingFont: "Plus Jakarta Sans Variable",
    bodyFont: "Inter Variable",
    metric: "90+ Languages Auto",
  },
};

export function extractBrandFromUrl(
  rawUrl: string,
  styleId = "bold",
  overrides?: LiveBrandOverrides
): ProjectSpec {
  let cleanHost = rawUrl
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0]
    .toLowerCase();

  if (!cleanHost || !cleanHost.includes(".")) {
    cleanHost = `${(cleanHost || "heavenclip").replace(/[^a-z0-9-]/g, "")}.com`;
  }

  const preset =
    LAUNCH_STYLE_PRESETS.find((s) => s.id === styleId) || LAUNCH_STYLE_PRESETS[0];
  const curated = CURATED_BRANDS[cleanHost];

  const baseName =
    overrides?.brandName ||
    curated?.brandName ||
    cleanHost
      .split(".")[0]
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

  let hash = 0;
  for (let i = 0; i < cleanHost.length; i++) {
    hash = (hash * 31 + cleanHost.charCodeAt(i)) % 360;
  }
  const paletteChoices = ["#8B5CF6", "#2563EB", "#10B981", "#F43F5E", "#EA580C", "#0EA5E9"];
  const autoAccent = paletteChoices[hash % paletteChoices.length];

  const resolvedPrimary =
    overrides?.primaryHex ||
    curated?.primaryHex ||
    (styleId === "brand"
      ? autoAccent
      : preset.accentHex === "#0D0D0F"
      ? autoAccent
      : preset.accentHex);

  const brandKit: BrandKit = {
    sourceUrl: `https://${cleanHost}`,
    brandName: baseName,
    tagline:
      overrides?.tagline ||
      curated?.tagline ||
      `${baseName} helps modern teams move faster without manual busywork.`,
    primaryHex: resolvedPrimary,
    secondaryHex: curated?.secondaryHex || "#38BDF8",
    surfaceHex: preset.bgHex,
    textHex: preset.textHex,
    mutedHex:
      overrides?.mutedHexOverride ||
      (preset.textHex === "#0D0D0F" || preset.textHex === "#111113" || preset.textHex === "#09090B"
        ? "#52525B"
        : curated?.mutedHex || "#A1A1AA"),
    headingFont: curated?.headingFont || "Plus Jakarta Sans Variable",
    bodyFont: curated?.bodyFont || "Inter Variable",
  };

  const scenes: LaunchScene[] = [
    {
      id: "sc-1",
      type: "intro_logo",
      label: "Scene 1 · Brand Reveal",
      headline: `Meet ${brandKit.brandName}`,
      subheadline: cleanHost,
      accentHex: brandKit.primaryHex,
      durationSec: 3.5,
    },
    {
      id: "sc-2",
      type: "big_headline",
      label: "Scene 2 · Big Headline",
      headline:
        overrides?.headlineOverride || "Launch your product like it matters",
      subheadline: brandKit.tagline,
      accentHex: brandKit.mutedHex,
      durationSec: 4.0,
    },
    {
      id: "sc-3",
      type: "ui_showcase",
      label: "Scene 3 · Product Showcase",
      headline: "Built around your real brand",
      subheadline: "Colours, fonts, words, and visuals matched automatically.",
      accentHex: brandKit.primaryHex,
      durationSec: 4.5,
    },
    {
      id: "sc-4",
      type: "feature_bento",
      label: "Scene 4 · Why It Stands Out",
      headline: "No setup. Ready in minutes.",
      subheadline: "Music & sound effects included · HD download ready to share",
      accentHex: brandKit.secondaryHex,
      durationSec: 4.0,
    },
    {
      id: "sc-5",
      type: "metrics_proof",
      label: "Scene 5 · Momentum",
      headline: curated?.metric || "10× Faster Launch",
      subheadline: `Crafted for ${brandKit.brandName} across X, Product Hunt, Reels & LinkedIn.`,
      metricValue: curated?.metric || "10×",
      accentHex: brandKit.primaryHex,
      durationSec: 4.0,
    },
    {
      id: "sc-6",
      type: "cta_outro",
      label: "Scene 6 · Call to Action",
      headline: `Visit ${cleanHost}`,
      subheadline: brandKit.brandName,
      accentHex: brandKit.primaryHex,
      durationSec: 4.0,
    },
  ];

  const totalDuration = scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const slug = cleanHost.replace(/[^a-z0-9]/g, "-");
  const idSuffix = overrides?.stableId
    ? styleId
    : `${styleId}-${Date.now().toString().slice(-5)}`;

  return {
    id: `launch-${slug}-${idSuffix}`,
    title: `${brandKit.brandName} — ${preset.name}`,
    creatorName: brandKit.brandName,
    displayDuration: `0:${totalDuration}`,
    mode: "launch_video",
    durationSec: totalDuration,
    aspectRatio: "16:9",
    resolution: "4K",
    fps: 60,
    exportFormat: "MP4",
    silencesRemoved: true,
    hookOptimized: true,
    speakerLayout: "center_studio",
    sourceMedia: {
      kind: "launch_canvas",
      fileName: `${cleanHost}-launch.json`,
      proceduralTheme: {
        bgPrimary: brandKit.surfaceHex,
        bgSecondary: preset.cardHex,
        accent: brandKit.primaryHex,
        subjectLabel: `${brandKit.brandName} · ${preset.name}`,
        categoryTag: "LAUNCH VIDEO",
      },
      waveform: [
        0.5, 0.72, 0.88, 0.65, 0.94, 0.78, 0.84, 0.91, 0.68, 0.89, 0.96, 0.74,
        0.82, 0.9, 0.76, 0.85,
      ],
      detectedLanguage: "Brand Sync",
    },
    segments: scenes.map((sc, i) => {
      const startSec = scenes.slice(0, i).reduce((a, b) => a + b.durationSec, 0);
      return {
        id: sc.id,
        label: sc.label,
        startSec,
        endSec: startSec + sc.durationSec,
        isSilence: false,
        kept: true,
      };
    }),
    captions: {
      enabled: false,
      style: "minimal_clean",
      language: "English",
      primaryColor: brandKit.textHex,
      highlightColor: brandKit.primaryHex,
      positionY: 82,
      wordsPerLine: 4,
      words: [],
    },
    motionGraphics: [],
    brollVisuals: [],
    zoomKeyframes: [{ id: "zl-1", startSec: 3.5, endSec: 7.5, scale: 1.06, easing: "smooth" }],
    fx: {
      colorPreset: "neutral",
      contrast: 104,
      saturation: 105,
      warmth: 0,
      vignette: 12,
    },
    audio: {
      loudnormLufs: true,
      musicTrack: "swiss_pulse",
      musicVolume: 40,
      sfxTransitions: true,
    },
    launchConfig: {
      styleId: preset.id,
      brandKit,
      scenes,
    },
  };
}
