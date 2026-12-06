import { NextResponse } from "next/server";
import {
  applyLanguageSampleToSpec,
  type ColorGradePreset,
  type DistortionMode,
  type ProjectSpec,
} from "@/lib/project-spec";
import type { ToolCallBadge } from "@/store/useStudioStore";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      prompt: string;
      selectedChips?: string[];
      currentSpec: ProjectSpec;
      agentName?: "HeavenClip" | "Claude" | "ChatGPT" | "Cursor";
    };

    const rawPrompt = (body.prompt || "").trim();
    const chips = body.selectedChips || [];
    const combined = `${rawPrompt} ${chips.join(" ")}`.toLowerCase();

    let next: ProjectSpec = structuredClone(body.currentSpec);
    const toolCalls: ToolCallBadge[] = [];
    const summaries: string[] = [];

    // 1. Silence removal / restore
    if (
      combined.includes("restore silence") ||
      combined.includes("keep silence") ||
      combined.includes("uncut")
    ) {
      next.silencesRemoved = false;
      next.segments = next.segments.map((s) => ({ ...s, kept: true }));
      toolCalls.push({
        tool: "heavenclip / restore_silences",
        argsSummary: "all segments",
        resultSummary: "Restored uncut pauses",
      });
      summaries.push("restored uncut pauses");
    } else if (
      combined.includes("silence") ||
      combined.includes("dead air") ||
      combined.includes("pause") ||
      combined.includes("tight") ||
      combined.includes("full auto")
    ) {
      next.silencesRemoved = true;
      const silenceCount = next.segments.filter((s) => s.isSilence).length || 2;
      next.segments = next.segments.map((s) =>
        s.isSilence ? { ...s, kept: false } : { ...s, kept: true }
      );
      toolCalls.push({
        tool: "heavenclip / trim_silences",
        argsSummary: "VAD -38dB · 65ms buffer",
        resultSummary: `Cut ${silenceCount} silent gaps`,
      });
      summaries.push(`trimmed ${silenceCount} silences`);
    }

    // 2. Language switching (90+ languages auto)
    if (combined.includes("hinglish")) {
      next = applyLanguageSampleToSpec(next, "Hinglish");
      toolCalls.push({
        tool: "heavenclip / sync_language",
        argsSummary: "lang: Hinglish (Roman)",
        resultSummary: "Synced Hinglish word timing",
      });
      summaries.push("switched captions to Hinglish");
    } else if (combined.includes("hindi") || combined.includes("हिन्दी")) {
      next = applyLanguageSampleToSpec(next, "Hindi (हिन्दी)");
      toolCalls.push({
        tool: "heavenclip / sync_language",
        argsSummary: "lang: hi-IN",
        resultSummary: "Synced Devanagari captions",
      });
      summaries.push("switched captions to Hindi");
    } else if (combined.includes("spanish") || combined.includes("español")) {
      next = applyLanguageSampleToSpec(next, "Español");
      toolCalls.push({
        tool: "heavenclip / sync_language",
        argsSummary: "lang: es",
        resultSummary: "Synced Spanish captions",
      });
      summaries.push("switched captions to Spanish");
    } else if (combined.includes("french") || combined.includes("français")) {
      next = applyLanguageSampleToSpec(next, "Français");
      toolCalls.push({
        tool: "heavenclip / sync_language",
        argsSummary: "lang: fr",
        resultSummary: "Synced French captions",
      });
      summaries.push("switched captions to French");
    } else if (combined.includes("english")) {
      next = applyLanguageSampleToSpec(next, "English");
      toolCalls.push({
        tool: "heavenclip / sync_language",
        argsSummary: "lang: en",
        resultSummary: "Synced English captions",
      });
      summaries.push("switched captions to English");
    }

    // 3. Caption styling & hex colors
    const hexMatch = rawPrompt.match(/#([0-9a-fA-F]{6})\b/);
    if (
      combined.includes("hide caption") ||
      combined.includes("no caption") ||
      combined.includes("remove caption") ||
      combined.includes("captions off")
    ) {
      next.captions.enabled = false;
      toolCalls.push({
        tool: "heavenclip / toggle_captions",
        argsSummary: "enabled: false",
        resultSummary: "Captions hidden",
      });
      summaries.push("hid captions");
    } else if (
      combined.includes("caption") ||
      combined.includes("subtitle") ||
      combined.includes("karaoke") ||
      combined.includes("hormozi") ||
      combined.includes("yellow") ||
      combined.includes("cyan") ||
      combined.includes("green") ||
      combined.includes("purple") ||
      hexMatch
    ) {
      next.captions.enabled = true;
      if (combined.includes("neon") || combined.includes("karaoke")) {
        next.captions.style = "neon_karaoke";
      } else if (combined.includes("minimal") || combined.includes("clean")) {
        next.captions.style = "minimal_clean";
      } else if (combined.includes("glass") || combined.includes("pill")) {
        next.captions.style = "glass_pill";
      } else if (combined.includes("swiss") || combined.includes("editorial")) {
        next.captions.style = "swiss_editorial";
      } else if (combined.includes("hormozi") || combined.includes("bold") || combined.includes("pop")) {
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
        next.captions.highlightColor = "#C084FC";
      }

      if (combined.includes("top") || combined.includes("higher")) {
        next.captions.positionY = 26;
      } else if (combined.includes("center") || combined.includes("middle")) {
        next.captions.positionY = 52;
      } else if (combined.includes("bottom") || combined.includes("lower")) {
        next.captions.positionY = 78;
      }

      toolCalls.push({
        tool: "heavenclip / update_captions",
        argsSummary: `${next.captions.style} · ${next.captions.highlightColor}`,
        resultSummary: "Updated kinetic caption track",
      });
      summaries.push(`styled captions (${next.captions.style})`);
    }

    // 4. Hooks & Motion Graphics
    if (combined.includes("remove graphic") || combined.includes("clear graphic")) {
      next.motionGraphics = [];
      toolCalls.push({
        tool: "heavenclip / clear_motion_graphics",
        argsSummary: "track: overlays",
        resultSummary: "Cleared motion overlays",
      });
      summaries.push("removed motion graphics");
    } else if (
      combined.includes("hook") ||
      combined.includes("stat") ||
      combined.includes("motion graphic") ||
      combined.includes("callout") ||
      combined.includes("card") ||
      combined.includes("lower third")
    ) {
      next.hookOptimized = true;
      const customQuote = rawPrompt.match(/["“]([^"”]+)["”]/);
      const newCardTitle = customQuote
        ? customQuote[1]
        : combined.includes("stat")
        ? "3.8× Retention Lift"
        : combined.includes("hook")
        ? "WATCH THIS FIRST"
        : "BUILT IN ONE PROMPT";

      const startAt = Math.min(Math.max(0.2, next.durationSec * 0.22), next.durationSec - 3.5);
      next.motionGraphics = [
        ...next.motionGraphics.slice(0, 3),
        {
          id: `mg-${Date.now()}`,
          type: combined.includes("stat")
            ? "StatCounterCard"
            : combined.includes("lower")
            ? "LowerThird"
            : combined.includes("hook")
            ? "HookHeadline"
            : "KineticCallout",
          title: newCardTitle,
          subtitle: "Synced to spoken emphasis",
          badge: combined.includes("hook") ? "VIRAL HOOK" : "AI MOTION",
          accentColor: next.captions.highlightColor || "#A855F7",
          startSec: Number(startAt.toFixed(1)),
          endSec: Number((startAt + 3.4).toFixed(1)),
        },
      ];
      toolCalls.push({
        tool: "heavenclip / add_motion_graphic",
        argsSummary: `"${newCardTitle}"`,
        resultSummary: `Added at ${startAt.toFixed(1)}s`,
      });
      summaries.push(`added "${newCardTitle}" motion graphic`);
    }

    // 5. AI Visuals / B-Roll
    if (combined.includes("remove b-roll") || combined.includes("remove visual")) {
      next.brollVisuals = [];
      toolCalls.push({
        tool: "heavenclip / clear_broll",
        argsSummary: "track: broll",
        resultSummary: "Removed AI visuals",
      });
      summaries.push("cleared B-roll");
    } else if (
      combined.includes("b-roll") ||
      combined.includes("broll") ||
      combined.includes("ai visual") ||
      combined.includes("visual")
    ) {
      const insertAt = Number((next.durationSec * 0.45).toFixed(1));
      next.brollVisuals = [
        ...next.brollVisuals.slice(0, 2),
        {
          id: `br-${Date.now()}`,
          title: "AI Generated Scene",
          prompt: rawPrompt || "Editorial high-contrast minimalist visual",
          startSec: insertAt,
          endSec: Math.min(next.durationSec, Number((insertAt + 3.0).toFixed(1))),
          layout: combined.includes("fullscreen") ? "fullscreen" : "floating_card",
          gradientFrom: "#7C3AED",
          gradientTo: "#06B6D4",
          motif: "prism",
        },
      ];
      toolCalls.push({
        tool: "heavenclip / generate_broll",
        argsSummary: `FLUX 9:16 @ ${insertAt}s`,
        resultSummary: "Inserted AI B-roll layer",
      });
      summaries.push("generated AI B-roll visual");
    }

    // 6. Auto-Zooms
    if (combined.includes("zoom")) {
      next.zoomKeyframes = [
        { id: `zk-${Date.now()}-1`, startSec: 0.2, endSec: 2.8, scale: 1.18, easing: "punch" },
        {
          id: `zk-${Date.now()}-2`,
          startSec: Number((next.durationSec * 0.5).toFixed(1)),
          endSec: Number((next.durationSec * 0.68).toFixed(1)),
          scale: 1.15,
          easing: "smooth",
        },
      ];
      toolCalls.push({
        tool: "heavenclip / set_auto_zooms",
        argsSummary: "1.18× punch + 1.15× smooth",
        resultSummary: "Placed 2 beat-synced zooms",
      });
      summaries.push("added auto-zoom beats");
    }

    // 7. Distortion (Off / Flare / Prism / Bend) + Color Grading
    const pctMatch = rawPrompt.match(/(\d{1,3})\s*%/);
    const amountVal = pctMatch ? Math.min(100, Math.max(0, Number(pctMatch[1]))) : 42;
    let distChanged: DistortionMode | null = null;
    if (combined.includes("prism")) distChanged = "prism";
    else if (combined.includes("flare")) distChanged = "flare";
    else if (combined.includes("bend") || combined.includes("warp") || combined.includes("distort"))
      distChanged = "bend";
    else if (combined.includes("distortion off") || combined.includes("no distortion"))
      distChanged = "off";

    if (distChanged) {
      next.fx.distortion = distChanged;
      next.fx.distortionAmount = distChanged === "off" ? 0 : amountVal;
      toolCalls.push({
        tool: "heavenclip / set_distortion",
        argsSummary: `${distChanged} · ${next.fx.distortionAmount}%`,
        resultSummary: "Shader pass updated",
      });
      summaries.push(`set ${distChanged} distortion (${next.fx.distortionAmount}%)`);
    }

    if (
      combined.includes("warm") ||
      combined.includes("cinema") ||
      combined.includes("grade") ||
      combined.includes("filter") ||
      combined.includes("mono") ||
      combined.includes("black and white") ||
      combined.includes("teal") ||
      combined.includes("vibrant")
    ) {
      let preset: ColorGradePreset = "cinema_warm";
      if (combined.includes("mono") || combined.includes("black and white")) {
        preset = "editorial_mono";
        next.fx.saturation = 0;
        next.fx.contrast = 116;
      } else if (combined.includes("teal") || combined.includes("moody")) {
        preset = "moody_teal";
        next.fx.warmth = -12;
        next.fx.contrast = 112;
      } else if (combined.includes("vibrant") || combined.includes("pop")) {
        preset = "vibrant_reel";
        next.fx.saturation = 126;
        next.fx.contrast = 110;
      } else {
        preset = "cinema_warm";
        next.fx.warmth = 14;
        next.fx.contrast = 110;
        next.fx.saturation = 112;
      }
      next.fx.colorPreset = preset;
      toolCalls.push({
        tool: "heavenclip / set_color_grade",
        argsSummary: `LUT: ${preset}`,
        resultSummary: "Applied cinema grade",
      });
      summaries.push(`applied ${preset.replace("_", " ")} color grade`);
    }

    // 8. Aspect Ratio / Format / Audio
    if (combined.includes("16:9") || combined.includes("landscape") || combined.includes("youtube")) {
      next.aspectRatio = "16:9";
      toolCalls.push({
        tool: "heavenclip / reframe_canvas",
        argsSummary: "ratio: 16:9",
        resultSummary: "Reframed to widescreen 16:9",
      });
      summaries.push("reframed to 16:9");
    } else if (combined.includes("1:1") || combined.includes("square")) {
      next.aspectRatio = "1:1";
      toolCalls.push({
        tool: "heavenclip / reframe_canvas",
        argsSummary: "ratio: 1:1",
        resultSummary: "Reframed to square 1:1",
      });
      summaries.push("reframed to 1:1");
    } else if (combined.includes("4:5")) {
      next.aspectRatio = "4:5";
      toolCalls.push({
        tool: "heavenclip / reframe_canvas",
        argsSummary: "ratio: 4:5",
        resultSummary: "Reframed to portrait 4:5",
      });
      summaries.push("reframed to 4:5");
    } else if (combined.includes("9:16") || combined.includes("vertical") || combined.includes("reel")) {
      next.aspectRatio = "9:16";
      toolCalls.push({
        tool: "heavenclip / reframe_canvas",
        argsSummary: "ratio: 9:16",
        resultSummary: "Speaker-tracked 9:16 vertical",
      });
      summaries.push("reframed to 9:16");
    }

    if (combined.includes("soundtrack") || combined.includes("music") || combined.includes("lufs") || combined.includes("audio")) {
      next.audio.loudnormLufs = true;
      next.audio.musicTrack = combined.includes("drum") ? "kinetic_drums" : "swiss_pulse";
      next.audio.musicVolume = 30;
      toolCalls.push({
        tool: "heavenclip / set_sound",
        argsSummary: `${next.audio.musicTrack}.mp3 · -14 LUFS`,
        resultSummary: "Mastered voice & soundtrack",
      });
      summaries.push("mastered audio at -14 LUFS");
    }

    // Fallback: Full-auto intelligent pass if prompt was generic creative direction
    if (toolCalls.length === 0) {
      next.silencesRemoved = true;
      next.hookOptimized = true;
      next.captions.enabled = true;
      const labelTitle =
        rawPrompt.length > 3 && rawPrompt.length <= 34
          ? rawPrompt.toUpperCase()
          : "POLISHED IN ONE PROMPT";
      next.motionGraphics = [
        {
          id: `mg-auto-${Date.now()}`,
          type: "KineticCallout",
          title: labelTitle,
          subtitle: "Auto-cut · Motion · -14 LUFS",
          badge: "AI EDIT",
          accentColor: "#A855F7",
          startSec: 0.4,
          endSec: 4.0,
        },
        ...next.motionGraphics.slice(0, 2),
      ];
      toolCalls.push(
        {
          tool: "heavenclip / auto_edit_sequence",
          argsSummary: `"${rawPrompt.slice(0, 36) || "Full Auto Edit"}"`,
          resultSummary: "Silences cut · Captions & Motion synced",
        }
      );
      summaries.push("applied full one-prompt edit");
    }

    const changeSummary = summaries.join(", ");
    const assistantMessage = `Updated "${next.title}": ${changeSummary}. Preview is live at ${next.fps} FPS — describe another tweak or hit Undo anytime.`;

    return NextResponse.json({
      updatedSpec: next,
      toolCalls,
      assistantMessage,
      changeSummary,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process AI edit" },
      { status: 400 }
    );
  }
}
