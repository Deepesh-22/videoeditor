import { NextResponse } from "next/server";
import { extractBrandFromUrl, type LiveBrandOverrides } from "@/lib/launch-styles";

function isSafePublicHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(lower) ||
    lower.includes(":")
  ) {
    return false;
  }
  return lower.includes(".");
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

async function tryScrapeLiveWebsite(rawUrl: string): Promise<LiveBrandOverrides> {
  try {
    const normalized = /^https?:\/\//i.test(rawUrl.trim())
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;
    const parsed = new URL(normalized);
    if (!isSafePublicHostname(parsed.hostname)) return {};

    const res = await fetch(parsed.toString(), {
      headers: {
        "User-Agent": "HeavenClipBrandBot/1.0 (+https://www.heavenclip.com)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(3200),
    });

    if (!res.ok) return {};
    const html = (await res.text()).slice(0, 120_000);

    const titleMatch =
      html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
    const themeHexMatch = html.match(
      /<meta[^>]+name=["']theme-color["'][^>]+content=["'](#[0-9a-fA-F]{6})["']/i
    );
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);

    const cleanTitle = titleMatch
      ? decodeHtmlEntities(titleMatch[1]).split(/[|—–·-]/)[0].trim().slice(0, 32)
      : undefined;
    const cleanDesc = descMatch
      ? decodeHtmlEntities(descMatch[1]).slice(0, 110)
      : undefined;
    const cleanH1 = h1Match
      ? decodeHtmlEntities(h1Match[1].replace(/<[^>]+>/g, "")).slice(0, 64)
      : undefined;

    return {
      brandName: cleanTitle || undefined,
      tagline: cleanDesc || undefined,
      primaryHex: themeHexMatch ? themeHexMatch[1].toUpperCase() : undefined,
      headlineOverride: cleanH1 && cleanH1.length > 4 ? cleanH1 : undefined,
    };
  } catch {
    return {};
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      url?: string;
      styleId?: string;
      customHeadline?: string;
      customMutedHex?: string;
    };

    const url = (body.url || "heavenclip.com").trim();
    const styleId = body.styleId || "bold";

    const scraped = await tryScrapeLiveWebsite(url);
    const projectSpec = extractBrandFromUrl(url, styleId, {
      ...scraped,
      headlineOverride: body.customHeadline || scraped.headlineOverride,
      mutedHexOverride: body.customMutedHex,
    });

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
