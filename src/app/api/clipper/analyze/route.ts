import { NextResponse } from "next/server";
import { SAMPLE_PROJECTS, type ProjectSpec } from "@/lib/project-spec";

export interface RankedClipResult {
  id: string;
  title: string;
  viralityScore: number;
  hookScore: number;
  flowScore: number;
  durationSec: number;
  timeRangeLabel: string;
  hookQuote: string;
  reason: string;
  projectSpec: ProjectSpec;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      sourceTitle?: string;
      sourceUrlOrName?: string;
      speakerLayout?: "active_speaker" | "split_two";
    };

    const baseTitle = (body.sourceTitle || body.sourceUrlOrName || "Founder Podcast Ep. 42")
      .replace(/^https?:\/\//, "")
      .slice(0, 48);
    const layout = body.speakerLayout || "active_speaker";

    const clips: RankedClipResult[] = [
      {
        id: `clip-01-${Date.now()}`,
        title: "Why 90% of Creators Burn Out on Timelines",
        viralityScore: 97,
        hookScore: 99,
        flowScore: 95,
        durationSec: 20,
        timeRangeLabel: "04:12 → 04:32",
        hookQuote: "Stop dragging clips on a timeline for three hours.",
        reason: "High speech energy spike (+6.4dB) + strong contrarian opening claim.",
        projectSpec: {
          ...structuredClone(SAMPLE_PROJECTS[0]),
          id: `clipper-1-${Date.now()}`,
          title: `${baseTitle} — Clip #1 (97 Score)`,
          mode: "clipper_short",
          speakerLayout: layout,
        },
      },
      {
        id: `clip-02-${Date.now()}`,
        title: "The $5 Launch Video Playbook That Hit 400K Views",
        viralityScore: 94,
        hookScore: 95,
        flowScore: 93,
        durationSec: 18,
        timeRangeLabel: "14:08 → 14:26",
        hookQuote: "Our product launch video hit four hundred thousand views.",
        reason: "Concrete social proof number in first 2.1 seconds + clean story payoff.",
        projectSpec: {
          ...structuredClone(SAMPLE_PROJECTS[1]),
          id: `clipper-2-${Date.now()}`,
          title: `${baseTitle} — Clip #2 (94 Score)`,
          mode: "clipper_short",
          speakerLayout: layout,
        },
      },
      {
        id: `clip-03-${Date.now()}`,
        title: "Auto-Detecting 90+ Languages Without Plugins",
        viralityScore: 91,
        hookScore: 90,
        flowScore: 92,
        durationSec: 16,
        timeRangeLabel: "27:40 → 27:56",
        hookQuote: "Bas ek prompt likho — Hinglish captions auto detect hote hain!",
        reason: "Relatable creator pain point + immediate multilingual visual demo.",
        projectSpec: {
          ...structuredClone(SAMPLE_PROJECTS[2]),
          id: `clipper-3-${Date.now()}`,
          title: `${baseTitle} — Clip #3 (91 Score)`,
          mode: "clipper_short",
          speakerLayout: layout,
        },
      },
    ];

    return NextResponse.json({ clips });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to clip source video" },
      { status: 400 }
    );
  }
}
