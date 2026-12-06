# HeavenClip editor prototype

A Next.js prototype for editing uploaded videos and previewing short-form projects.

## Editor capabilities

- Upload a browser-supported video, play or scrub it, and adjust color, zoom, decorative cards and manually entered captions. Caption words are initially distributed evenly over the video; they are not speech-aligned.
- Detect quiet audio locally and remove detected intervals. The Script tab can also cut the time assigned to an individual caption word. Undo, redo and SRT export account for these cuts.
- Export a WebM using frame-by-frame WebCodecs encoding with source audio and the selected edits. Export can take longer than the clip and uses memory proportional to the source and output. A recent Chrome or Edge is required. Visual cards are decorative templates, not generated footage; filtered footage may be downsampled, and exported overlays can look different from the preview.
- Homepage reel cards open editable **still-image sample projects**, not original recorded footage.

## Current limitations

This remains a prototype, not a complete AI video editing service. Automatic transcription, translation, actual AI-generated B-roll, and AI-driven video analysis are not implemented. Silence detection is a basic volume threshold, not speech-aware detection; review the result. Prompt handling uses rules rather than a generative AI service. Account, payment and parts of the launch-video flows are demo implementations, not connected production services. Launch templates use preset styles and a website name; the server does not fetch or analyze websites. The contact form opens an email draft in the visitor’s mail app; it does not send mail from the server. Uploaded files are available only in the current browser session; export before refreshing or closing the tab.

## Development and tests

```bash
npm install
npm run dev
npm run test:smoke
# Chromium executable required; FFmpeg and FFprobe enable media-content checks.
CHROMIUM_PATH=/path/to/chromium FFMPEG_PATH=/path/to/ffmpeg \
  FFPROBE_PATH=/path/to/ffprobe npm run test:e2e
```

The browser test creates a synthetic video with audio, opens a sample reel, checks playback, invalid upload handling, quiet-audio detection, caption cuts, undo/redo, filter selection and SRT download, then inspects the exported WebM's audio, frames, dimensions and edited duration. Set `BASE_URL` if the server is not on port 3000. Without FFmpeg/FFprobe the media-content checks are skipped. These tests do not verify external services or all browser/codec combinations.
