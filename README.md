# HeavenClip Studio — Premotio-Styled AI Video & Motion Platform

A full-featured **One-Prompt / Chat-to-Edit Short-Form Video Studio**, **URL-to-Launch-Video Generator (25 Styles)**, and **Long-to-Short AI Clipper** built from the [`HEAVENCLIP_ANALYSIS.md`](./HEAVENCLIP_ANALYSIS.md) architecture and styled with the Swiss editorial motion aesthetic, optical shaders, and micro-interactions of **Premotio**.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Key Features & Routes

- **`/` — Premotio-Grade Scroll-Storytelling Landing Page**
  - Counter `0 → 100` preloader with squircle brand mark handoff
  - Monumental `mix-blend-difference` split hero + mouse-reactive orbital creator reel cards with chromatic prism trails
  - Live One-Prompt Composer + drag-and-drop raw `MP4`/`MOV`/`WebM` video upload
  - Interactive Preset Categories, 4-Step Before/After Studio Specimen, Optical Shader Playground (`Off | Flare | Prism | Bend` + `Amount %`), Connected AI Agent / MCP Console (`Claude · ChatGPT · Cursor`) with 1-click `Undo` pills, Format/4K/60fps Morpher, Rolling Odometer Pricing, FAQ, and Monumental Obsidian Footer
- **`/editor` — Interactive 60 FPS AI Video Studio (Zero Signup Required)**
  - Conversational **Chat-to-Edit AI Agent** (`POST /api/ai/edit`) with live tool-call badges and non-destructive `Undo / Redo` snapshots
  - Upload local `MP4` / `MOV` / `WebM` files or edit creator sample reels
  - Smart silence-cut playback skipping, word-level transcript seek & cut, 90+ language caption sync (`English`, `Hinglish`, `Hindi`, `Español`, `Français`), 5 caption presets, spring motion graphic overlays, AI B-roll layers, optical distortion shaders, color LUTs, multi-track scrubbable timeline, and real in-browser `.webm`, `.srt`, and `ProjectSpec.json` exports
- **`/launch-video` — HeavenClip Launch (`URL → 25 Branded Styles`)**
  - Paste any website URL (`POST /api/launch-video/analyze`) to extract hex colors, typography (`Aa`), and copy across all **25 Launch Styles** with inline scene/hex editing
- **`/clipper` — HeavenClip AI Clipper (`Long Video → Ranked Shorts`)**
  - Scores viral story arcs (`0–99 Virality Score`) with Active-Speaker 9:16 or Podcast Split Two-Up framing (`POST /api/clipper/analyze`)
- **Additional Pages:** `/pricing`, `/tutorial`, `/blog`, `/blog/we-tried-5-ai-video-editors`, `/book-a-demo`, `/contact`, `/dashboard`, `/login`, `/signup`, `/forgot-password`, `/privacy`, `/terms`
