import { NextResponse } from "next/server";
import {
  applyLanguageSampleToSpec,
  type ColorGradePreset,
  type ProjectSpec,
} from "@/lib/project-spec";
import type { AppliedChangeBadge } from "@/store/useStudioStore";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      prompt?: string;
      selectedChips?: string[];
      strictCapabilities?: boolean;
      currentSpec: ProjectSpec;
    };

    if (!body.currentSpec) {
      return NextResponse.json(
        { error: "Missing currentSpec payload" },
        { status: 400 }
      );
    }

    const rawPrompt = (body.prompt || "").trim();
    const chips = body.selectedChips || [];
    const chipsLower = chips.map((c) => c.toLowerCase());
    const promptLower = rawPrompt.toLowerCase();

    let next: ProjectSpec = structuredClone(body.currentSpec);
    const changes: AppliedChangeBadge[] = [];
    const summaries: string[] = [];

    // MODE A: Strict Capability Pills / Step-2 Chips from Home Page
    if (body.strictCapabilities && chips.length > 0) {
      const fullAuto = chipsLower.some((c) => c.includes("full auto"));

      const wantSilences =
        fullAuto || chipsLower.some((c) => c.includes("silence"));
      const wantCaptions =
        fullAuto || chipsLower.some((c) => c.includes("caption"));
      const wantHooks = fullAuto || chipsLower.some((c) => c.includes("hook"));
      const wantMotion =
        fullAuto || chipsLower.some((c) => c.includes("motion"));
      const wantVisuals =
        fullAuto ||
        chipsLower.some((c) => c.includes("visual") || c.includes("b-roll"));
      const wantZooms = fullAuto || chipsLower.some((c) => c.includes("zoom"));
      const wantFilter =
        fullAuto ||
        chipsLower.some((c) => c.includes("filter") || c.includes("color"));

      // 1. Silences
      next.silencesRemoved = wantSilences;
      next.segments = next.segments.map((s) =>
        s.isSilence ? { ...s, kept: !wantSilences } : { ...s, kept: true }
      );
      if (wantSilences) {
        changes.push({ label: "Silences removed", detail: "Clean speech cuts" });
        summaries.push("removed silences");
      }

      // 2. Captions
      next.captions.enabled = wantCaptions;
      if (wantCaptions) {
        changes.push({ label: "Captions added", detail: "Auto-synced words" });
        summaries.push("added captions");
      }

      // 3. Hooks & Motion Graphics
      next.hookOptimized = wantHooks;
      const newGraphics = [];
      if (wantHooks) {
        newGraphics.push({
          id: `mg-hook-${Date.now()}`,
          type: "HookHeadline" as const,
          title: "ONE PROMPT = FULL EDIT",
          subtitle: "Hook locked at 0:00",
          badge: "HOOK",
          accentColor: "#A855F7",
          startSec: 0.2,
          endSec: 3.8,
        });
        changes.push({ label: "Hook found", detail: "Placed at 0:00" });
        summaries.push("found strongest hook");
      }
      if (wantMotion) {
        const midStart = Number((next.durationSec * 0.36).toFixed(1));
        newGraphics.push({
          id: `mg-stat-${Date.now()}`,
          type: "StatCounterCard" as const,
          title: "10× Faster Editing",
          subtitle: "Synced to spoken key moment",
          badge: "MOTION",
          accentColor: "#34D399",
          startSec: midStart,
          endSec: Math.min(next.durationSec, Number((midStart + 4.0).toFixed(1))),
        });
        changes.push({ label: "Motion graphics", detail: "Added animated card" });
        summaries.push("added motion graphics");
      }
      next.motionGraphics = newGraphics;

      // 4. AI Visuals / B-Roll
      if (wantVisuals) {
        const brStart = Number((next.durationSec * 0.65).toFixed(1));
        next.brollVisuals = [
          {
            id: `br-${Date.now()}`,
            title: "AI Visual Cutaway",
            prompt: rawPrompt || "High-impact vertical cutaway",
            startSec: brStart,
            endSec: Math.min(next.durationSec, Number((brStart + 3.2).toFixed(1))),
            layout: "floating_card",
            gradientFrom: "#7C3AED",
            gradientTo: "#2563EB",
            motif: "editorial",
          },
        ];
        changes.push({ label: "AI visuals", detail: "B-roll cutaway added" });
        summaries.push("added AI visuals");
      } else {
        next.brollVisuals = [];
      }

      // 5. Auto Zooms
      if (wantZooms) {
        next.zoomKeyframes = [
          { id: "zk-1", startSec: 0.2, endSec: 2.6, scale: 1.14, easing: "punch" },
          {
            id: "zk-2",
            startSec: Number((next.durationSec * 0.45).toFixed(1)),
            endSec: Number((next.durationSec * 0.65).toFixed(1)),
            scale: 1.12,
            easing: "smooth",
          },
        ];
        changes.push({ label: "Auto zooms", detail: "Emphasis zooms applied" });
        summaries.push("applied auto zooms");
      } else {
        next.zoomKeyframes = [];
      }

      // 6. Filters & Color Grading
      if (wantFilter) {
        next.fx.colorPreset = "vibrant_reel";
        next.fx.contrast = 108;
        next.fx.saturation = 118;
        changes.push({ label: "Color filter", detail: "Vibrant Creator" });
        summaries.push("applied color grading");
      } else {
        next.fx.colorPreset = "neutral";
        next.fx.contrast = 100;
        next.fx.saturation = 100;
      }

      // Also honor language keywords if typed in hero/step prompt
      if (promptLower.includes("hinglish")) {
        next = applyLanguageSampleToSpec(next, "Hinglish");
      } else if (promptLower.includes("hindi") || promptLower.includes("हिन्दी")) {
        next = applyLanguageSampleToSpec(next, "Hindi (हिन्दी)");
      } else if (promptLower.includes("spanish") || promptLower.includes("español")) {
        next = applyLanguageSampleToSpec(next, "Español");
      } else if (promptLower.includes("french") || promptLower.includes("français")) {
        next = applyLanguageSampleToSpec(next, "Français");
      }

      const changeSummary = summaries.length
        ? summaries.join(", ")
        : "configured project settings";

      return NextResponse.json({
        updatedSpec: next,
        changes,
        assistantMessage: `Ready! I ${changeSummary}.`,
        changeSummary,
      });
    }

    // MODE B: Conversational Chat-to-Edit inside /editor
    const combined = `${promptLower} ${chipsLower.join(" ")}`;

    // 1. Silence removal / restore
    if (
      combined.includes("restore silence") ||
      combined.includes("keep silence") ||
      combined.includes("uncut")
    ) {
      next.silencesRemoved = false;
      next.segments = next.segments.map((s) => ({ ...s, kept: true }));
      changes.push({ label: "Silences restored", detail: "Original pacing kept" });
      summaries.push("restored silences");
    } else if (
      combined.includes("silence") ||
      combined.includes("pause") ||
      combined.includes("dead air") ||
      combined.includes("full auto")
    ) {
      next.silencesRemoved = true;
      const silenceCount = next.segments.filter((s) => s.isSilence).length || 2;
      next.segments = next.segments.map((s) =>
        s.isSilence ? { ...s, kept: false } : { ...s, kept: true }
      );
      changes.push({
        label: "Silences removed",
        detail: `${silenceCount} pauses trimmed`,
      });
      summaries.push("removed silences");
    }

    // 2. 90+ Language switching
    if (combined.includes("hinglish")) {
      next = applyLanguageSampleToSpec(next, "Hinglish");
      changes.push({ label: "Language", detail: "Hinglish captions synced" });
      summaries.push("switched captions to Hinglish");
    } else if (combined.includes("hindi") || combined.includes("हिन्दी")) {
      next = applyLanguageSampleToSpec(next, "Hindi (हिन्दी)");
      changes.push({ label: "Language", detail: "Hindi captions synced" });
      summaries.push("switched captions to Hindi");
    } else if (combined.includes("spanish") || combined.includes("español")) {
      next = applyLanguageSampleToSpec(next, "Español");
      changes.push({ label: "Language", detail: "Spanish captions synced" });
      summaries.push("switched captions to Spanish");
    } else if (combined.includes("french") || combined.includes("français")) {
      next = applyLanguageSampleToSpec(next, "Français");
      changes.push({ label: "Language", detail: "French captions synced" });
      summaries.push("switched captions to French");
    } else if (combined.includes("english")) {
      next = applyLanguageSampleToSpec(next, "English");
      changes.push({ label: "Language", detail: "English captions synced" });
      summaries.push("switched captions to English");
    }

    // 3. Captions & Colors
    const hexMatch = rawPrompt.match(/#([0-9a-fA-F]{6})\b/);
    if (
      combined.includes("hide caption") ||
      combined.includes("no caption") ||
      combined.includes("remove caption") ||
      combined.includes("captions off")
    ) {
      next.captions.enabled = false;
      changes.push({ label: "Captions", detail: "Hidden" });
      summaries.push("hid captions");
    } else if (
      combined.includes("caption") ||
      combined.includes("subtitle") ||
      combined.includes("karaoke") ||
      combined.includes("bold") ||
      combined.includes("yellow") ||
      combined.includes("cyan") ||
      combined.includes("green") ||
      combined.includes("purple") ||
      combined.includes("pink") ||
      combined.includes("top") ||
      combined.includes("middle") ||
      combined.includes("bottom") ||
      hexMatch
    ) {
      next.captions.enabled = true;
      if (combined.includes("neon") || combined.includes("karaoke")) {
        next.captions.style = "neon_karaoke";
      } else if (combined.includes("minimal") || combined.includes("clean")) {
        next.captions.style = "minimal_clean";
      } else if (combined.includes("glass") || combined.includes("pill")) {
        next.captions.style = "glass_pill";
      } else if (combined.includes("bold") || combined.includes("pop")) {
        next.captions.style = "hormozi_pop";
      }

      if (hexMatch) {
        next.captions.highlightColor = `#${hexMatch[1].toUpperCase()}`;
      } else if (combined.includes("yellow") || combined.includes("gold")) {
        next.captions.highlightColor = "#FACC15";
      } else if (combined.includes("cyan") || combined.includes("blue")) {
        next.captions.highlightColor = "#38BDF8";
      } else if (combined.includes("green") || combined.includes("emerald")) {
        next.captions.highlightColor = "#34D399";
      } else if (combined.includes("pink") || combined.includes("rose")) {
        next.captions.highlightColor = "#F472B6";
      } else if (combined.includes("purple") || combined.includes("violet")) {
        next.captions.highlightColor = "#A855F7";
      }

      if (combined.includes("top") || combined.includes("higher")) {
        next.captions.positionY = 26;
      } else if (combined.includes("middle") || combined.includes("center")) {
        next.captions.positionY = 52;
      } else if (combined.includes("bottom") || combined.includes("lower")) {
        next.captions.positionY = 74;
      }

      changes.push({
        label: "Captions updated",
        detail: `${next.captions.highlightColor} highlight`,
      });
      summaries.push("updated captions");
    }

    // 4. Hooks & Motion Graphics
    if (combined.includes("remove graphic") || combined.includes("clear graphic")) {
      next.motionGraphics = [];
      changes.push({ label: "Motion graphics", detail: "Cleared overlays" });
      summaries.push("cleared motion graphics");
    } else if (
      combined.includes("hook") ||
      combined.includes("stat") ||
      combined.includes("motion") ||
      combined.includes("graphic") ||
      combined.includes("callout") ||
      combined.includes("card")
    ) {
      next.hookOptimized = true;
      const customQuote = rawPrompt.match(/["“]([^"”]+)["”]/);
      const newCardTitle = customQuote
        ? customQuote[1]
        : combined.includes("stat")
        ? "4.2× Higher Retention"
        : combined.includes("hook")
        ? "STOP SCROLLING"
        : "KEY TAKEAWAY";

      const startAt = Math.min(
        Math.max(0.3, next.durationSec * 0.2),
        Math.max(0.5, next.durationSec - 3.4)
      );
      next.motionGraphics = [
        ...next.motionGraphics.slice(0, 2),
        {
          id: `mg-${Date.now()}`,
          type: combined.includes("stat")
            ? "StatCounterCard"
            : combined.includes("hook")
            ? "HookHeadline"
            : "KineticCallout",
          title: newCardTitle,
          subtitle: "Synced automatically to your speech",
          badge: combined.includes("hook") ? "HOOK" : "MOTION",
          accentColor: next.captions.highlightColor || "#A855F7",
          startSec: Number(startAt.toFixed(1)),
          endSec: Number((startAt + 3.4).toFixed(1)),
        },
      ];
      changes.push({ label: "Motion graphic added", detail: newCardTitle });
      summaries.push(`added "${newCardTitle}" graphic`);
    }

    // 5. AI Visuals / B-Roll
    if (combined.includes("remove b-roll") || combined.includes("remove visual")) {
      next.brollVisuals = [];
      changes.push({ label: "AI visuals", detail: "Removed B-roll" });
      summaries.push("removed AI visuals");
    } else if (
      combined.includes("b-roll") ||
      combined.includes("broll") ||
      combined.includes("visual")
    ) {
      const insertAt = Number((next.durationSec * 0.48).toFixed(1));
      next.brollVisuals = [
        ...next.brollVisuals.slice(0, 1),
        {
          id: `br-${Date.now()}`,
          title: "AI Visual Cutaway",
          prompt: rawPrompt || "Polished short-form visual overlay",
          startSec: insertAt,
          endSec: Math.min(next.durationSec, Number((insertAt + 3.0).toFixed(1))),
          layout: "floating_card",
          gradientFrom: "#7C3AED",
          gradientTo: "#2563EB",
          motif: "editorial",
        },
      ];
      changes.push({ label: "AI B-roll added", detail: `Placed at ${insertAt}s` });
      summaries.push("added AI B-roll visual");
    }

    // 6. Auto Zooms
    if (combined.includes("no zoom") || combined.includes("remove zoom")) {
      next.zoomKeyframes = [];
      changes.push({ label: "Auto zooms", detail: "Turned off" });
      summaries.push("removed auto zooms");
    } else if (combined.includes("zoom")) {
      next.zoomKeyframes = [
        { id: `zk-${Date.now()}-1`, startSec: 0.2, endSec: 2.8, scale: 1.15, easing: "punch" },
        {
          id: `zk-${Date.now()}-2`,
          startSec: Number((next.durationSec * 0.5).toFixed(1)),
          endSec: Number((next.durationSec * 0.68).toFixed(1)),
          scale: 1.13,
          easing: "smooth",
        },
      ];
      changes.push({ label: "Auto zooms", detail: "2 emphasis zooms" });
      summaries.push("applied auto zooms");
    }

    // 7. Filters & Color Grading
    if (
      combined.includes("warm") ||
      combined.includes("cinema") ||
      combined.includes("grade") ||
      combined.includes("filter") ||
      combined.includes("teal") ||
      combined.includes("vibrant") ||
      combined.includes("crisp")
    ) {
      let preset: ColorGradePreset = "vibrant_reel";
      if (combined.includes("teal") || combined.includes("moody")) {
        preset = "moody_teal";
        next.fx.warmth = -10;
        next.fx.contrast = 110;
      } else if (combined.includes("warm") || combined.includes("cinema")) {
        preset = "cinema_warm";
        next.fx.warmth = 14;
        next.fx.contrast = 108;
        next.fx.saturation = 112;
      } else if (combined.includes("crisp")) {
        preset = "crisp_contrast";
        next.fx.contrast = 114;
        next.fx.saturation = 106;
      } else {
        preset = "vibrant_reel";
        next.fx.saturation = 120;
        next.fx.contrast = 108;
      }
      next.fx.colorPreset = preset;
      changes.push({
        label: "Color filter",
        detail: preset.replace("_", " "),
      });
      summaries.push(`applied ${preset.replace("_", " ")} filter`);
    }

    // Fallback: Full auto edit pass for any natural-language prompt
    if (changes.length === 0) {
      next.silencesRemoved = true;
      next.hookOptimized = true;
      next.captions.enabled = true;
      const cardTitle =
        rawPrompt.length > 2 && rawPrompt.length <= 32
          ? rawPrompt
          : "Polished with HeavenClip";
      next.motionGraphics = [
        {
          id: `mg-auto-${Date.now()}`,
          type: "KineticCallout",
          title: cardTitle,
          subtitle: "Captions · Motion · AI Visuals",
          badge: "AI EDIT",
          accentColor: "#A855F7",
          startSec: 0.4,
          endSec: 4.0,
        },
        ...next.motionGraphics.slice(0, 1),
      ];
      changes.push(
        { label: "Full Auto Edit", detail: "Silences trimmed & captions synced" },
        { label: "Motion graphic", detail: cardTitle }
      );
      summaries.push("completed full AI edit");
    }

    const changeSummary = summaries.join(", ");
    const assistantMessage = `Done! I ${changeSummary}. Watch the live preview or ask for another tweak anytime.`;

    return NextResponse.json({
      updatedSpec: next,
      changes,
      assistantMessage,
      changeSummary,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to apply edit" },
      { status: 400 }
    );
  }
}
