import { NextResponse } from "next/server";
import { extractBrandFromUrl } from "@/lib/launch-styles";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { url?: string; styleId?: string };
    const url = body.url || "heavenclip.com";
    const styleId = body.styleId || "studio";
    const projectSpec = extractBrandFromUrl(url, styleId);

    return NextResponse.json({
      projectSpec,
      brandKit: projectSpec.launchConfig?.brandKit,
      scenes: projectSpec.launchConfig?.scenes,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to analyze website URL" },
      { status: 400 }
    );
  }
}
