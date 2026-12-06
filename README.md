# HeavenClip editor prototype

A Next.js prototype for previewing and editing short-form video projects.

## What works

- Upload a video supported by your browser, preview it, and adjust color, zooms, graphics, and manually entered captions. Captions entered in the Script tab are spread evenly over the clip; they are not speech-synced.
- Edit the example projects, undo and redo changes, and download captions as SRT.
- Record an edited WebM in real time using the browser's canvas and MediaRecorder APIs. The export includes the uploaded video's audio; its rendered graphics and captions can differ from the preview. AI visual cards currently appear only in the preview.
- The homepage reel cards open editable **still-image sample projects**; they are not original recorded footage.

## Current limitations

This is a prototype, not a complete AI video editing service. Automatic transcription, translation, speech-based silence detection, real AI-generated B-roll, and reliable full video cutting are not implemented. Prompt handling uses rules rather than a generative AI service. Account, payment, contact, and launch-video flows are demo implementations, not connected production services. Uploaded video files are available only in the current browser session; export before refreshing or closing the tab. WebM export requires a compatible browser such as Chrome or Edge and may be slow at high resolutions.

## Development and smoke tests

```bash
npm install
npm run dev
# In another terminal, default is http://localhost:3001:
node tests/editor-smoke.cjs http://localhost:3000
```

The smoke test covers upload project initialization, error handling, page responses and representative editing API behavior. It does not replace an interactive browser test of video playback and export.
