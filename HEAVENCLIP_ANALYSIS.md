# HeavenClip (`heavenclip.com`) — Complete Product, Workflow & Technical Architecture Analysis

> **Purpose of this Blueprint:** A complete reverse-engineering and system design guide for building an AI-powered **"One-Prompt / Chat-to-Edit" Video Editor, Website-to-Launch-Video Generator, and Long-to-Short AI Clipper** modeled after [heavenclip.com](https://www.heavenclip.com/).

---

## 1. Executive Summary — What HeavenClip Actually Is

**HeavenClip** is a modern AI video editing and motion-graphics SaaS built specifically for short-form vertical content (**9:16 Instagram Reels, TikTok, and YouTube Shorts up to 3 minutes, up to 4K**) plus **branded product launch videos**.

Unlike traditional browser timelines (VEED, Canva, CapCut Web) where users manually cut silences, keyframe zooms, and align subtitles, or stock-slideshow generators (InVideo AI), HeavenClip combines **three core workflows** under one roof:

1. **One-Prompt / Chat-to-Edit AI Video Editor (Flagship):**
   - Upload raw creator footage (`MP4`, `MOV`, `AVI`, `WEBM` up to `4K`).
   - Describe the desired edit in **one natural-language prompt** (or pick quick-action chips like *Remove silences*, *Find hooks*, *Add captions*, *AI B-roll*, *Motion graphics*, *Auto zooms*, *Color grading*).
   - The AI pipeline produces a complete edit, and the user refines anything conversationally via a **Chat-to-Edit AI Agent** (*"Make captions yellow"*, *"Remove the graphic at 0:12"*, *"Zoom in when I mention revenue"*) alongside a **visual scene/timeline inspector** for manual overrides.
2. **HeavenClip Launch (`/launch-video`):**
   - Paste any website URL → an AI scraper agent extracts the site's **hex brand colors, fonts, logo, copy, metrics, and UI screenshots** → injects them into **25 parameterized motion-design launch templates** with music & SFX → user fine-tunes scenes and exports in HD.
3. **HeavenClip AI Clipper:**
   - Upload or link a long-form video (podcast, interview, tutorial) → AI transcribes, scores viral hooks/story arcs, reframes active speakers into 9:16, burns dynamic captions + hook titles, and outputs multiple ready-to-post short clips.

---

## 2. Complete Site Map & UI/UX Breakdown of `heavenclip.com`

### 2.1 Public Marketing & Content Routes
| Route | Purpose | Key UI Components & Conversion Mechanics |
| :--- | :--- | :--- |
| `/` | **Main Landing Page** | • **Infinite Reel Showcase Marquee:** Creator vertical video cards (*0:28–0:45*) with `"Pause reels to inspect"` toggle.<br>• **Interactive Prompt Hero:** Typewriter prompt input (`"Turn my video into..."`), `Auto` mode selector, capability pills (`Captions`, `Hooks`, `Full Auto Editing`, `Motion Graphics`, `AI Visuals`), `Start editing` CTA.<br>• **Launch Video Cross-Sell Banner:** Links to `/launch-video`.<br>• **Before / After Interactive Showcases:** Raw clip vs. HeavenClip-edited output toggles.<br>• **3-Step Interactive Workflow Visualizer:** (1) Drop 4K video → (2) Prompt + 8 toggleable AI edit chips → (3) Processed checklist + `Ready to export 4K` badge.<br>• **Pricing Section:** Monthly / Yearly (`Save up to 29%`) toggle + `50% OFF` countdown timer (`02:00:00`).<br>• **6-Item FAQ Accordion** & multi-column **Footer**. |
| `/launch-video` | **URL-to-Launch-Video Product Page** | • **URL Input Hero:** Paste website link + `Make my launch video` CTA.<br>• **4-Step Pipeline Breakdown:** Paste link → Agent studies site → Pick style → Fine-tune & export.<br>• **Us vs. Them Comparison Card:** Contrasts zero-setup URL flow against tools requiring Claude/API setup or manual prompts.<br>• **Auto-Brand Extraction Cards:** Live visual preview of extracted `Colours` (hex), `Fonts` (`Aa`), and `Content`.<br>• **25 Launch Style Grid:** Interactive preview cards (*Classic, Bold, Minimal, Cinematic, Neon, Dark, Clean, Fast, Smooth, Showcase, Pop, Midnight, Sunrise, Brand, Rapid, Studio, Premium, Loud, Motion, White, Focus, Colorful, Grand, Next-Gen, Ultimate*).<br>• **Scene Inspector Preview:** Shows 1-click scene editing with hex color picker (`#A1A1AA`), text, font, image, music & SFX controls.<br>• **One-Time Pricing Card:** `$5 / launch video` (50% off `$10`, no subscription). |
| `/pricing` | **Standalone Pricing Page** | Dedicated view of the 3 credit-based subscription tiers (**Starter**, **Creator**, **Studio**) + billing cycle toggle. |
| `/tutorial` | **Product Walkthroughs** | Step-by-step video guides for **HeavenClip AI Editor** and **HeavenClip AI Clipper**. |
| `/blog` & `/blog/[slug]` | **SEO Comparison Blog** | MDX/CMS blog articles (e.g., *We Tried 5 AI Video Editors So You Don't Have To*) with embedded `/signup` CTAs. |
| `/book-a-demo` | **Sales / Founder Demo** | Embedded **Calendly** booking widget for 10–30 min onboarding calls. |
| `/contact` | **Support & Contact** | Direct email (`contact@heavenclip.com`), Instagram link, SLA badge (*Under 24 hours*), and contact form (`/api/contact`). |
| `/privacy`, `/terms` | **Legal Compliance** | Covers AI processing disclosures, user content ownership, **Razorpay** billing terms, **Meta Pixel / CAPI**, **India DPDP Act 2023**, and **GDPR**. |

### 2.2 Authentication & Protected App Routes
| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/login` | Public | Email + Password sign-in, **Continue with Google** OAuth, link to `/forgot-password` and `/signup`. |
| `/signup` | Public | Full name, Email, Password + Google OAuth registration. |
| `/forgot-password` | Public | Transactional password-reset email trigger. |
| `/dashboard` | Auth-Protected | Project library, remaining monthly credits meter, "New AI Video Edit" upload, "New Launch Video from URL", and "AI Clipper" entry points, plus billing management. |
| `/editor` / `/editor/[id]` | Auth-Protected | **Core Studio Workspace:** Left/Right **Chat-to-Edit AI Agent** panel + Center **Live 9:16 Video Player** + Bottom **Collapsible Scene/Transcript/Layer Timeline** + Top **4K Export** bar. |
| `/admin/*` | Admin-Only | Disallowed in `robots.txt`; monitors render queues, user credits, failed jobs, and subscription metrics. |
| `/api/*` | Internal API | Disallowed in `robots.txt`; handles auth callbacks, presigned uploads, AI chat streaming, job webhooks, and Razorpay/Stripe webhooks. |

### 2.3 Visual Design & Brand Tokens
- **Theme:** Dark-mode-first creator studio (`#09090B` background, `#121215` / `#18181B` cards, `#27272A` hairline borders, `#FAFAFA` primary text, `#A1A1AA` muted zinc text).
- **Brand Accent:** Signature Violet/Purple (`#8B5CF6` → `#A855F7` gradients) paired with crisp white high-contrast pill buttons.
- **Wordmark:** Geometric bold sans-serif (`Plus Jakarta Sans` / `Inter` / `Geist`) — **`Heaven`** (solid foreground) + **`clip`** (violet `#8B5CF6`).

---

## 3. Observed vs. Recommended Tech Stack

### 3.1 Signals Confirmed Directly from `heavenclip.com`
From inspecting `heavenclip.com`'s `sitemap.xml`, `robots.txt`, auth redirects, legal disclosures, and founder writeups:
- **Web Framework:** **Next.js (App Router, TypeScript, React)** — evidenced by `app/sitemap.ts` ISO timestamps, `app/robots.ts` (`/api/`, `/admin/`), and middleware auth redirects on `/editor` and `/dashboard` → `/login`.
- **Authentication:** Email/Password + **Google OAuth** (Supabase Auth / Better Auth / NextAuth).
- **Payments:** **Razorpay** (explicitly cited in Terms of Service §5; supports Indian + international cards, UPI, subscriptions, and one-time `$5` checkouts) + optional Stripe/Dodo Payments for global SaaS.
- **Marketing & Analytics:** **Meta Pixel + Meta Conversions API (CAPI)** (disclosed in Privacy Policy §6 with SHA-256 hashed email event matching) + **Calendly** (`/book-a-demo`).

### 3.2 Complete Recommended Production Tech Stack (Best-in-Class to Build This Easily)

The secret to building HeavenClip **without spending 12 months writing a custom WebGL video engine** is **treating every edited video as a JSON `ProjectSpec` rendered by Remotion + FFmpeg**:

| Layer | Recommended Technology | Why It Makes Building HeavenClip Easy |
| :--- | :--- | :--- |
| **Frontend & App Framework** | **Next.js 15/16 (App Router) + React 19 + TypeScript** | Unified UI, SSR marketing pages, SEO blog, and API orchestration in one repo. |
| **Styling & Motion UI** | **Tailwind CSS v4 + shadcn/ui + Framer Motion + Lucide Icons** | Rapidly builds dark glassmorphic studio UI, Before/After sliders, and animated prompt chips. |
| **Editor State + Undo/Redo** | **Zustand + `zundo` (temporal middleware)** | Clean reactive state for timeline tracks, chat edits, active playhead, and 1-line `undo()/redo()`. |
| **In-Browser Video Preview & Motion Graphics** | **`@remotion/player` + `@remotion/media` + `@remotion/captions`** | Renders raw video cuts, word-by-word karaoke captions, auto-zooms, AI B-roll, and **React-based Motion Graphics** live at 60fps in the browser — **and** uses the exact same code for final 4K MP4 export! |
| **AI Agent & Structured Output** | **Vercel AI SDK (`ai`) + Claude Sonnet / GPT-4o / Gemini 2.5 Pro + Zod** | Powers both the **One-Prompt Director** (`generateObject`) and the **Chat-to-Edit Agent** (`streamText` with tool calls that mutate `ProjectSpec` JSON). |
| **90+ Language Speech-to-Text** | **Groq Whisper (`whisper-large-v3-turbo`)** or **Deepgram Nova-3** (or self-hosted `faster-whisper`) | Word-level timestamps (`start`, `end`, `confidence`) + automatic language detection across 90+ languages (including English, Hindi, Hinglish, Urdu, Arabic, Spanish) in <5 seconds per minute of audio. |
| **Silence & Speaker Reframing Worker** | **Python 3.11 + FastAPI + `FFmpeg` + `Silero VAD` + `MediaPipe` (`BlazeFace`)** | Extracts audio, generates fast 720p browser proxies, detects exact silence intervals, and tracks speaker faces for smooth 9:16 vertical auto-cropping. |
| **AI Visuals & B-Roll Generation** | **`fal.ai` (`FLUX.1 [schnell]` / `FLUX.1.1 [pro]` / Kling / Hailuo)** + **Pexels API** fallback | Generates custom 9:16 visual overlays & B-roll in 1–3 seconds at ~$0.003–$0.03 per image. |
| **Website Brand Scraper (`/launch-video`)** | **Playwright (Headless Chromium)** + **Cheerio / DOM Computed Styles** | Loads any target URL, captures crisp HiDPI UI screenshots, and extracts computed hex colors, font families, logos, and headlines automatically. |
| **Database & Auth** | **PostgreSQL (Supabase or Neon) + Drizzle ORM + Better Auth (or Supabase Auth)** | Type-safe schema for users, projects, revision history, chat messages, and atomic credit transactions. |
| **Object Storage & CDN** | **Cloudflare R2** (S3-compatible) | Presigned multipart uploads for huge 4K raw files + **zero egress bandwidth fees** for video previews and exports. |
| **Async Job Queue** | **BullMQ + Redis (Upstash / Railway)** or **Trigger.dev v3** | Orchestrates multi-step video pipelines with retries and real-time progress streaming to the UI. |
| **Final 4K Render Engine** | **`@remotion/renderer` (Docker Worker on Railway/Fly/Hetzner or `@remotion/lambda`) + `FFmpeg`** | Renders React motion graphics + captions + original 4K video cuts with `-14 LUFS` audio normalization into an H.264 MP4. |
| **Payments & Billing** | **Razorpay** (Subscriptions + Orders API) + **Stripe** (optional) | Supports monthly/yearly credit plans AND `$5` one-time Launch Video checkouts. |

---

## 4. End-to-End System Architecture & How Everything Works

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER (Next.js + React 19)                          │
│                                                                                      │
│  ┌─────────────────────┐   ┌───────────────────────────┐   ┌──────────────────────┐  │
│  │ Marketing Pages     │   │ Studio Preview Canvas     │   │ Chat-to-Edit Sidebar │  │
│  │ /, /launch-video,   │   │ <RemotionPlayer           │◄──┤ Prompt + Tool Stream │  │
│  │ /pricing, /blog     │   │   inputProps={projectSpec}│   │ + Undo/Redo History  │  │
│  └─────────────────────┘   └─────────────┬─────────────┘   └──────────┬───────────┘  │
└──────────────────────────────────────────┼────────────────────────────┼──────────────┘
               Presigned PUT (4K Raw)      │ Streams 720p Proxy         │ HTTPS / SSE
                        │                  ▼                            ▼
┌───────────────────────┴──────────────────────┐     ┌─────────────────────────────────┐
│        CLOUDFLARE R2 / S3 STORAGE            │     │   NEXT.JS API / SERVER LAYER    │
│  /raw/{id}.mp4        (Original up to 4K)    │◄───►│  • Auth & Middleware            │
│  /proxy/{id}_720p.mp4 (Fast editor preview)  │     │  • AI Director & Chat Orchestr. │
│  /assets/{id}/*       (AI B-roll, Brand kit) │     │  • Atomic Credit Ledger (PG)    │
│  /exports/{id}_4k.mp4 (Final rendered MP4)   │     │  • Razorpay / Stripe Webhooks   │
└───────────────────────▲──────────────────────┘     └────────┬───────────────┬────────┘
                        │                                     │               │
                        │                       Enqueues Jobs │               │ SQL
                        │                                     ▼               ▼
┌───────────────────────┴─────────────────────────────────────┐     ┌──────────────────┐
│            ASYNC MEDIA & AI WORKERS (BullMQ / Trigger.dev)  │     │   POSTGRESQL     │
│                                                             │     │  • users         │
│  1. Media Worker (Python + FFmpeg + Silero VAD + MediaPipe) │     │  • subscriptions │
│     → 720p proxy + 16kHz WAV + waveform + 9:16 face crop    │     │  • credit_ledger │
│  2. Transcription (Groq Whisper / Deepgram — 90+ langs)     │     │  • projects      │
│  3. AI Visuals (fal.ai FLUX / Stock B-roll)                 │     │  • revisions     │
│  4. Brand Crawler (Playwright — /launch-video URL scraper)  │     │  • chat_messages │
│  5. Render Worker (@remotion/renderer + Headless Chrome     │     │  • render_jobs   │
│     + FFmpeg loudnorm -> 1080p / 4K MP4 export)             │     └──────────────────┘
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Deep Dive into All 3 Core Engines ("How All Working Happens")

### Engine 1: One-Prompt & Chat-to-Edit Raw Video Editor

Here is the exact **7-stage pipeline** that runs when a user drops a raw video and types a prompt like *"Remove silences, add bold Hinglish captions, add motion graphics on stats, and make it punchy"*:

#### Stage 1 — Direct Upload & Instant Proxy Generation (`~3–8s`)
1. Browser requests a presigned PUT URL (`POST /api/uploads/presign`) and uploads the raw file (`MP4`/`MOV`/`AVI`/`WEBM` up to 4K) directly to **Cloudflare R2**.
2. Media Worker runs a single fast **FFmpeg** pass to extract two lightweight derivatives while preserving the 4K original for final export:
   - **720p Proxy MP4** (`-vf scale=-2:720 -c:v libx264 -preset veryfast -g 15` — short GOP size `15` ensures frame-accurate scrubbing in `<RemotionPlayer>` with zero lag!).
   - **16kHz Mono Audio** (`-vn -ac 1 -ar 16000 -c:a pcm_s16le` or `.mp3`) for transcription & VAD.

#### Stage 2 — 90+ Language Word-Level Transcription (`~3–6s`)
- Audio is sent to **Whisper Large v3 Turbo** (or Deepgram Nova-3) with automatic language detection enabled and `timestamp_granularities=["word", "segment"]`.
- Returns exact word-level objects:
  ```json
  [
    { "word": "Most", "startMs": 420, "endMs": 640, "confidence": 0.99 },
    { "word": "creators", "startMs": 640, "endMs": 1080, "confidence": 0.98 }
  ]
  ```
- Supports **90+ languages** automatically (English, Hindi, Hinglish Roman/Devanagari, Urdu, Arabic RTL, Spanish, French, Portuguese, etc.).

#### Stage 3 — Smart Silence, Filler-Word & Bad-Take Removal (`~1s`)
Why competitors sound "robotic" (clipping word tails) and how HeavenClip avoids it:
1. Run **Silero VAD** on the 16kHz audio and intersect with Whisper word timestamps.
2. Any non-speech gap `> 400ms` (configurable: *Tight = 250ms*, *Natural = 450ms*) is marked for removal, **keeping a `65ms` pre-roll and `85ms` post-roll safety buffer** around spoken phonemes plus a `20ms` audio micro-crossfade so cuts sound like a human editor.
3. An LLM pass scans adjacent sentences for **repeated false starts / retakes** (e.g., *"Today I want to— Today I'm going to show you..."*) and keeps only the cleanest final take, outputting `segments: [{ sourceStartMs, sourceEndMs, timelineStartMs, timelineEndMs }]`.

#### Stage 4 — Smart 9:16 Vertical Reframing & Face Tracking (`~2–5s`)
- If the uploaded video is landscape (`16:9`), the Python worker samples frames at `4 fps` using **MediaPipe BlazeFace**.
- Computes the active speaker's face center `(cx, cy)` and applies **Exponential Moving Average (EMA) smoothing + a 6% dead-zone threshold** (so small head nods don't make the camera wobble, while switching speakers triggers a clean cut or smooth pan).
- If raw footage is already `9:16`, face detection only records face `cy` so captions and motion graphics never cover the speaker's face!

#### Stage 5 — The "AI Director" One-Prompt Planner (`~3–6s`)
- Calls an LLM (`generateObject` with a strict Zod schema) passing:
  1. User's prompt + selected quick-action chips (`Remove silences`, `Find hooks`, `Add captions`, `AI b-roll`, `Motion graphics`, `Auto zooms`, `Filters & color grading`).
  2. Mapped post-cut transcript with millisecond timestamps + audio energy peaks.
- The AI Director generates the complete **`ProjectSpec` JSON**:
  - **Hook Optimization:** Picks the strongest punchline/hook (optionally duplicating a 2.5s hook teaser at `0:00`) and creates an animated `HookHeadline` overlay for `0.0s–3.0s`.
  - **Auto-Zooms:** Inserts `ZoomKeyframe` beats (`scale: 1.14` ease-in-out or hard punch-cut zoom) on high-energy emphasis lines.
  - **Motion Graphics Placement:** Injects parameterized React motion graphic components onto the overlay track whenever numbers, comparisons, lists, or key takeaways are spoken:
    - `StatCounterCard` (e.g., `"10x Faster"`)
    - `KineticCallout` (animated typography pop)
    - `ChecklistOverlay` (animated step bullets)
    - `ComparisonSplit` (Before vs. After pill)
    - `HighlightBadge` / `LowerThird` / `FloatingIconPop`
  - **AI B-Roll / Visuals:** Selects 2–5 visualizable moments (1.5s–3.5s each), writes tailored prompts, and fires parallel **`fal.ai` FLUX** requests to generate 9:16 visuals with subtle Ken Burns zoom transitions.
  - **Caption Style & Color Grade:** Selects the best caption preset (`HormoziPop`, `NeonKaraoke`, `MinimalClean`, `GlassPill`, `BoldBox`) + color LUT/filter (`CinematicWarm`, `CrispContrast`, `MoodyTeal`, `VibrantCreator`).

#### Stage 6 — Conversational "Chat-to-Edit" Refinement Loop (`Real-Time`)
- Inside `/editor/[id]`, the user sees the finished edit playing immediately in `<RemotionPlayer>` and can type any follow-up command in the chat panel:
  - *"Change caption highlight color to `#A855F7` and move captions slightly lower"*
  - *"Delete the second AI B-roll image and put a motion graphic stat card there instead"*
  - *"Cut out the part where I talk about pricing"*
  - *"Make the zooms less aggressive"*
- The backend runs a **Tool-Calling Editing Agent** (`streamText`) equipped with deterministic JSON-mutation tools:
  - `updateCaptionConfig(patch)`
  - `cutTranscriptRange(startWordId, endWordId)`
  - `restoreTranscriptSegment(segmentId)`
  - `addMotionGraphic({ templateId, startMs, endMs, props })`
  - `updateOrRemoveOverlay(overlayId, patch)`
  - `generateAndInsertBroll({ prompt, startMs, endMs })`
  - `setZoomKeyframes(keyframes)`
  - `setColorGrading(filterPresetOrValues)`
- Every tool execution creates a new **immutable `ProjectSpec` snapshot** (giving instant Undo/Redo + version history) and updates `<RemotionPlayer>` in **<100ms** without re-rendering video on the server!

#### Stage 7 — High-Resolution Export (Up to 4K)
- When the user clicks **Export (1080p / 4K)**, credits are reserved atomically in PostgreSQL and a `render_job` is queued.
- The Render Worker swaps `proxyUrl` → `original4kUrl` in `ProjectSpec`, renders all React layers + video cuts via **`@remotion/renderer`**, applies two-pass **`loudnorm=-14 LUFS`** audio mastering via FFmpeg, uploads `/exports/{id}.mp4` to R2, and marks the download ready.

---

### Engine 2: HeavenClip Launch (`/launch-video` — URL to Branded Video)

How `"Paste your link. Get your launch video."` works end to end:

1. **Step 1 — Headless Brand & Content Extraction (`POST /api/launch-video/analyze`):**
   - **Playwright** opens the pasted URL at `1440×900` (desktop) and `390×844` (mobile).
   - Evaluates an in-page DOM script to extract:
     - **Brand Colors:** Reads `backgroundColor`, `color`, primary CTA button background, and CSS custom properties (`--primary`, `--accent`), returning clean hex codes (`#09090B`, `#8B5CF6`, `#A1A1AA`, etc.).
     - **Typography (`Aa`):** Reads `getComputedStyle(document.querySelector('h1')).fontFamily` and body font family, matching against Google Fonts / Fontsource so Remotion can load the exact typeface dynamically (`@remotion/google-fonts`).
     - **Logo & Favicon:** Extracts header `<svg>` or highest-res logo `<img>` / `apple-touch-icon`.
     - **Structured Copy & Social Proof:** Extracts `<title>`, meta description, H1/H2 headlines, feature cards, pricing/metrics numbers, and captures 3–4 clean element/viewport screenshots (auto-dismissing cookie banners).
2. **Step 2 — Launch Storyboard Generation:**
   - An LLM converts the scraped brand kit into a tight **15–30 second, 6-scene launch script**:
     - `Scene 1 (0–3s):` Brand Logo Reveal + Hook Tagline
     - `Scene 2 (3–7s):` Big Problem / Bold Headline
     - `Scene 3 (7–13s):` Hero Product UI Screenshot in 3D/Browser Frame
     - `Scene 4 (13–19s):` 3 Key Feature Callouts / Kinetic Bento Cards
     - `Scene 5 (19–24s):` Metrics / Why Switch Comparison
     - `Scene 6 (24–28s):` Final Brand CTA + Website URL Pill
3. **Step 3 — 25 Launch Style Presets (Shared Data, Distinct Aesthetics):**
   - Instead of hardcoding 25 totally separate apps, build **5–8 core Remotion scene archetypes** parameterized by a **`LaunchThemeConfig`** (`motionCurve`, `backgroundStyle`, `typographyScale`, `cardTreatment`, `transitionType`, `sfxPack`, `colorMapping`).
   - All **25 named styles** (*Classic, Bold, Minimal, Cinematic, Neon, Dark, Clean, Fast, Smooth, Showcase, Pop, Midnight, Sunrise, Brand, Rapid, Studio, Premium, Loud, Motion, White, Focus, Colorful, Grand, Next-Gen, Ultimate*) are instant theme configurations injected with the user's scraped brand colors & fonts!
4. **Step 4 — Interactive Scene Editor & $5 One-Time / Subscription Export:**
   - Clicking any scene card opens inline controls for **Headline text**, **Hex color picker**, **Font swapper**, **Screenshot replacement**, and **Beat-synced Music + Transition SFX**.

---

### Engine 3: HeavenClip AI Clipper (Long Video → Multiple Viral Shorts)

1. **Ingest:** User uploads a 15–120 min podcast/interview/tutorial (or imports via URL).
2. **Full Transcription + Diarization:** Whisper/Deepgram generates word-level timestamps + speaker labels (`Speaker 0`, `Speaker 1`).
3. **Viral Moment Scoring Pass:**
   - Transcript is windowed into overlapping chunks and analyzed by Gemini 2.5 Pro / GPT-4o (large context window) to extract **5–15 self-contained 30–90s clips**, each scored `0–100` on:
     - `hookStrength` (opening 3 seconds curiosity/tension)
     - `narrativeCompleteness` (has a clear setup + payoff)
     - `emotionalOrValuePeak` (actionable insight, humor, contrarian claim)
4. **Auto-Reframe + Spawn Projects:**
   - Multi-speaker wide shots are automatically framed as either **Active-Speaker 9:16 Crop** or **Top/Bottom Split-Screen (`1080×960` × 2)** using MediaPipe face bounding boxes.
   - Each approved clip opens directly inside the same **`/editor/[id]`** studio for 1-click Chat-to-Edit tweaks!

---

## 6. Core Data Contracts & Database Schema

### 6.1 The `ProjectSpec` JSON (Heart of the Editor & Remotion Composition)
Having **one canonical TypeScript schema** shared between Frontend, AI Agent Tools, and Remotion Renderer makes the whole codebase clean and predictable:

```typescript
// packages/shared/src/project-spec.ts
export interface ProjectSpec {
  version: 1;
  mode: "raw_edit" | "launch_video" | "clipper_short";
  canvas: {
    width: number;        // 1080 (preview) -> scaled 2x to 2160 for 4K export
    height: number;       // 1920 (9:16 vertical)
    fps: 30 | 60;
    durationMs: number;
  };
  sourceMedia?: {
    rawUrl: string;       // R2 original (up to 4K)
    proxyUrl: string;     // R2 720p fast scrub proxy
    detectedLanguage: string; // e.g., "en", "hi", "es"
  };
  // Non-destructive cut list (maps source video ranges onto edited timeline)
  segments: Array<{
    id: string;
    sourceStartMs: number;
    sourceEndMs: number;
    timelineStartMs: number;
    timelineEndMs: number;
    crop: { x: number; y: number; scale: number }; // 9:16 speaker reframe
  }>;
  // Auto-zoom beats
  zoomKeyframes: Array<{
    id: string;
    startMs: number;
    endMs: number;
    scale: number;        // e.g., 1.18
    easing: "punch" | "smooth";
  }>;
  // Word-level synchronized captions
  captions: {
    enabled: boolean;
    templateId: "hormozi_pop" | "neon_karaoke" | "minimal_clean" | "glass_pill" | "bold_box";
    positionY: number;    // Safe-zone aware (default ~72%)
    fontFamily: string;
    primaryColor: string;
    highlightColor: string;
    wordsPerLine: 2 | 3 | 4;
    words: Array<{
      id: string;
      text: string;
      startMs: number;    // Post-cut timeline ms
      endMs: number;
      emphasized?: boolean;
      emoji?: string;
    }>;
  };
  // Programmatic Motion Graphics & Hook Titles
  motionGraphics: Array<{
    id: string;
    component:
      | "HookHeadline"
      | "StatCounterCard"
      | "KineticCallout"
      | "ChecklistCard"
      | "ComparisonPill"
      | "LowerThird";
    startMs: number;
    endMs: number;
    props: Record<string, unknown>;
  }>;
  // AI B-Roll & Visual Overlays
  visuals: Array<{
    id: string;
    startMs: number;
    endMs: number;
    assetUrl: string;
    prompt: string;
    layout: "fullscreen_broll" | "floating_card" | "picture_in_picture";
    motion: "ken_burns_in" | "slide_up" | "fade";
  }>;
  // Filters, Blurring & Color Grading
  colorGrade: {
    preset: "none" | "cinematic_warm" | "crisp_pop" | "moody_dark" | "clean_studio";
    contrast: number;
    saturation: number;
    brightness: number;
    temperature: number;
    backgroundBlur?: number;
  };
  // Audio, Music & Transition SFX
  audio: {
    voiceVolume: number;
    normalizeLufs: boolean; // -14 LUFS
    musicTrackUrl?: string;
    musicVolume: number;
    sfxEvents: Array<{ id: string; atMs: number; sfxType: "whoosh" | "pop" | "riser" | "click" }>;
  };
  // Populated when mode === "launch_video"
  launchConfig?: {
    sourceWebsiteUrl: string;
    stylePresetId: string; // 1 of 25 styles
    brandKit: {
      name: string;
      logoUrl?: string;
      primaryColor: string;
      secondaryColor: string;
      bgColor: string;
      textColor: string;
      headingFont: string;
      bodyFont: string;
    };
    scenes: Array<{
      id: string;
      type: "intro_logo" | "big_headline" | "ui_showcase" | "feature_grid" | "metrics" | "cta_outro";
      durationMs: number;
      headline: string;
      subheadline?: string;
      screenshotUrl?: string;
      accentColor?: string;
    }>;
  };
}
```

### 6.2 PostgreSQL Database Schema (Drizzle ORM / Prisma)
- **`users`**: `id`, `name`, `email`, `password_hash`, `avatar_url`, `google_id`, `role ('USER' | 'ADMIN')`, `created_at`
- **`subscriptions`**: `id`, `user_id`, `plan ('FREE' | 'STARTER' | 'CREATOR' | 'STUDIO')`, `billing_interval ('MONTHLY' | 'YEARLY')`, `provider ('RAZORPAY' | 'STRIPE')`, `provider_sub_id`, `status`, `current_period_end`
- **`credit_ledger`** *(append-only atomic ledger)*: `id`, `user_id`, `delta` (`+1250` grant, `-50` edit, `+50` refund on failed job), `reason`, `project_id`, `created_at`
- **`projects`**: `id`, `user_id`, `title`, `type ('RAW_EDIT' | 'LAUNCH_VIDEO' | 'CLIPPER')`, `status ('UPLOADING' | 'PROCESSING' | 'READY' | 'RENDERING' | 'FAILED')`, `current_spec_json` (`jsonb`), `thumbnail_url`, `latest_export_url`, `created_at`, `updated_at`
- **`project_revisions`**: `id`, `project_id`, `spec_json` (`jsonb`), `summary`, `created_by ('AI_INITIAL' | 'AI_CHAT' | 'USER_MANUAL')`, `created_at`
- **`chat_messages`**: `id`, `project_id`, `role ('user' | 'assistant' | 'tool')`, `content`, `tool_calls_json`, `revision_id`, `created_at`
- **`render_jobs`**: `id`, `project_id`, `user_id`, `resolution ('1080p' | '4k')`, `status`, `progress_pct`, `output_url`, `error_message`, `started_at`, `completed_at`

---

## 7. Pricing, Credit Math & Unit Economics (Why HeavenClip's Pricing Works)

### 7.1 HeavenClip's Pricing Structure
| Tier | Monthly Credits | Video Allowance | Promo Price (Monthly / Yearly) | Regular Price |
| :--- | :--- | :--- | :--- | :--- |
| **Starter** | `250` credits/mo | Up to **5** videos/mo (`~50` credits/video) | **$3/mo** (`$5/mo` yearly = `$60/yr`) | `$6/mo` (`$10/mo` yr) |
| **Creator** *(Recommended)* | `1,250` credits/mo | Up to **25** videos/mo | **$6/mo** (`$8/mo` yearly = `$96/yr`) | `$12/mo` (`$16/mo` yr) |
| **Studio** | `3,000` credits/mo | Up to **60** videos/mo | **$12/mo** (`$18/mo` yearly = `$216/yr`) | `$24/mo` (`$36/mo` yr) |
| **Launch Video** *(One-Time)* | Pay-per-video | **1** HD Launch Video | **$5** one-time | `$10` one-time |

### 7.2 Real Infrastructure Cost Per 1-Minute Edited Video
Can you profitably run `$3/month` for 5 AI-edited videos? **Yes — if you choose the right inference & storage stack:**
- **Storage & Bandwidth (Cloudflare R2):** `$0.00` egress + `< $0.002` storage (auto-expire raw 4K uploads after 14–30 days).
- **Transcription (Groq Whisper Large v3 Turbo):** ~$0.04/hour → **`$0.0007`** per 1-min video!
- **AI Director + 3 Chat-to-Edit turns (Claude Sonnet / GPT-4o-mini / Gemini Flash-Pro mix):** **`$0.01 – $0.025`**.
- **3 AI B-Roll Visuals (`fal.ai` FLUX Schnell):** 3 × `$0.003` = **`$0.009`**.
- **Worker Compute (Proxy + MediaPipe + Remotion Render on a Hetzner/Railway container):** **`$0.02 – $0.05`**.
- **Total COGS per full AI video edit:** **`~$0.04 – $0.09` per video** (`~$0.25 – $0.45` for all 5 videos on the `$3/mo` Starter plan → **80%+ gross margin**!).

---

## 8. Recommended Monorepo Folder Structure

```text
videoeditor/
├── apps/
│   ├── web/                          # Next.js 15/16 App Router (Marketing + Studio + API)
│   │   ├── app/
│   │   │   ├── (marketing)/          # /, /launch-video, /pricing, /tutorial, /blog, /contact, /book-a-demo
│   │   │   ├── (legal)/              # /privacy, /terms
│   │   │   ├── (auth)/               # /login, /signup, /forgot-password
│   │   │   ├── (app)/                # Auth-protected routes
│   │   │   │   ├── dashboard/        # Project library, credit meter, New Edit / Launch / Clipper modals
│   │   │   │   └── editor/[id]/      # Chat-to-Edit sidebar + Remotion Player + Timeline + Export
│   │   │   ├── admin/                # Queue health, users & credit ledger inspector
│   │   │   ├── api/                  # uploads, ai/plan, ai/chat, launch-video/scrape, jobs, webhooks/razorpay
│   │   │   ├── robots.ts
│   │   │   └── sitemap.ts
│   │   ├── components/
│   │   │   ├── marketing/            # HeroPromptComposer, ReelMarquee, BeforeAfterCompare, ThreeStepFlow, PricingCards
│   │   │   └── editor/               # ChatAgentPanel, VideoPreviewStage, TranscriptTimeline, SceneInspector, ExportModal
│   │   └── stores/
│   │       └── useEditorStore.ts     # Zustand + zundo undo/redo over ProjectSpec
│   │
│   └── media-worker/                 # Python FastAPI / BullMQ or Node + FFmpeg worker
│       ├── proxy_and_audio.py        # FFmpeg 720p proxy + 16kHz WAV + waveform peaks
│       ├── silence_vad.py            # Silero VAD + word-timestamp padding cutter
│       ├── speaker_reframe.py        # MediaPipe BlazeFace + EMA smooth 9:16 cropper
│       └── render_export.ts          # @remotion/renderer + FFmpeg -14 LUFS 1080p/4K exporter
│
├── packages/
│   ├── shared/                       # Zod schemas: ProjectSpec, EditCommands, CreditCosts
│   ├── db/                           # Drizzle ORM schema, migrations & atomic credit helpers
│   └── remotion-compositions/        # Shared by BOTH browser <Player> and server @remotion/renderer!
│       ├── MasterShortComposition.tsx
│       ├── LaunchVideoComposition.tsx
│       ├── captions/                 # 5+ animated word-by-word caption templates (90+ langs + RTL)
│       ├── motion-graphics/          # HookHeadline, StatCounterCard, KineticCallout, ChecklistCard...
│       └── launch-themes/            # 25 parameterized Launch Video style themes
│
├── docker-compose.yml                # Local Postgres + Redis + Media/Render Worker
└── turbo.json / pnpm-workspace.yaml
```

---

## 9. Two Practical Ways to Build This (Full Cloud vs. Fast Single-App MVP)

### Option A: Lean Single-App MVP (Fastest to Build & Test Locally — Zero Python Needed Initially)
If you want a **100% working prototype in days inside a single Next.js TypeScript app**:
- **Frontend + Backend:** Single Next.js App Router project (`TypeScript` only).
- **Video Processing:** Native **`ffmpeg` CLI** (via `fluent-ffmpeg` / `child_process`) for proxy generation, `silencedetect` silence cutting, and center-crop `9:16`.
- **Transcription & AI:** **Groq Whisper API** (word timestamps) + **OpenAI / Claude / Gemini API** via Vercel AI SDK (`ProjectSpec` planner + Chat-to-Edit tools) + **`fal.ai`** for AI B-roll.
- **Motion Graphics, Launch Videos & Preview:** **`@remotion/player`** in browser + **`@remotion/renderer`** in a background Node worker script.
- **URL Brand Scraper (`/launch-video`):** **Playwright** in a Node service module.
- **Database:** SQLite (`better-sqlite3` / LibSQL) or Supabase Postgres + local/R2 storage.

### Option B: Full Production SaaS Stack (Scales to Thousands of 4K Creators)
- Everything in Option A, upgraded with:
  - Dedicated **Python MediaPipe + Silero VAD** microservice for active-speaker face tracking.
  - **Cloudflare R2** multipart direct uploads.
  - **BullMQ + Redis** distributed render workers (or **`@remotion/lambda`** burst rendering).
  - **Razorpay + Stripe** live subscription & `$5` one-time webhooks + **Meta CAPI**.

---

## 10. Step-by-Step Implementation Roadmap (Easiest Order to Build)

1. **Phase 1 — Foundation & Pixel-Polished Marketing Site (`/`, `/launch-video`, `/pricing`, `/tutorial`, `/blog`, `/contact`, `/login`, `/signup`):**
   - Set up Next.js + Tailwind + shadcn/ui dark Violet/Zinc design system.
   - Build the interactive Hero Prompt Composer, Creator Reel Showcase, Before/After video comparison cards, 3-Step workflow interactive preview, 25 Launch Style gallery, Pricing with Monthly/Yearly toggle, and Auth pages.
2. **Phase 2 — `ProjectSpec` Engine & Remotion Compositions (`packages/remotion-compositions`):**
   - Build `MasterShortComposition` supporting non-destructive segment cuts, dynamic word-by-word captions, auto-zoom keyframes, motion-graphic React cards, AI B-roll overlays, and CSS/SVG color grading.
   - Embed `<RemotionPlayer>` inside `/editor/[id]` with Zustand + Undo/Redo, Transcript Timeline, and manual Inspector controls.
3. **Phase 3 — One-Prompt AI Pipeline & Chat-to-Edit Agent:**
   - Wire upload → FFmpeg proxy/audio → Whisper word timestamps → Silence trimmer → LLM `ProjectSpec` Director → AI B-roll generation.
   - Wire the **Chat-to-Edit** streaming sidebar so natural-language requests mutate `ProjectSpec` tools in real time.
4. **Phase 4 — HeavenClip Launch (`/launch-video` Engine):**
   - Build the Playwright URL Brand Scraper (colors, fonts, logo, copy, screenshots) + 25 Launch Theme presets + scene-by-scene editor.
5. **Phase 5 — AI Clipper, 4K Server Export, Credits & Razorpay Billing:**
   - Add long-form viral moment detection (`AI Clipper`), `@remotion/renderer` + FFmpeg `-14 LUFS` MP4 export pipeline, PostgreSQL `credit_ledger`, and Razorpay subscription/one-time checkout flows.
