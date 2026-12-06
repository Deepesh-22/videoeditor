import { NextResponse } from "next/server";
import { extractBrandFromUrl } from "@/lib/launch-styles";

// This endpoint creates a local template; it intentionally does not fetch URLs.
// Fetching untrusted websites safely requires DNS/redirect/IP protections and
// response limits, not just a hostname blocklist.
export async function POST(req: Request) {
  try {
    const body = await req.json() as {
      url?: string;
      styleId?: string;
      customHeadline?: string;
      customMutedHex?: string;
    };
    if (body.url !== undefined && (typeof body.url !== "string" || body.url.length > 2048)) {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }
    const url = (body.url || "heavenclip.com").trim();
    const projectSpec = extractBrandFromUrl(url, body.styleId || "bold", {
      headlineOverride: body.customHeadline,
      mutedHexOverride: body.customMutedHex,
    });
    return NextResponse.json({
      projectSpec,
      brandKit: projectSpec.launchConfig?.brandKit,
      scenes: projectSpec.launchConfig?.scenes,
      websiteAnalyzed: false,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
