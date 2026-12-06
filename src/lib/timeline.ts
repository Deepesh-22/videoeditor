import type { ProjectSpec, VideoSegment } from "./project-spec";

export type TimeRange = { startSec: number; endSec: number };

/** Merge removed intervals so playback, export and subtitles use the same cuts. */
export function getRemovedRanges(spec: ProjectSpec): TimeRange[] {
  const ranges: TimeRange[] = [
    ...(spec.silencesRemoved ? spec.segments.filter(s => s.isSilence && !s.kept) : []),
    ...spec.captions.words.filter(w => w.deleted),
  ].map(({startSec, endSec}) => ({ startSec: Math.max(0, startSec), endSec: Math.min(spec.durationSec, endSec) }))
    .filter(r => r.endSec > r.startSec).sort((a,b) => a.startSec - b.startSec);
  const merged: TimeRange[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.startSec <= last.endSec) last.endSec = Math.max(last.endSec, range.endSec);
    else merged.push({...range});
  }
  return merged;
}

export function nextPlayableTime(spec: ProjectSpec, time: number): number {
  let next = time;
  for (const range of getRemovedRanges(spec)) {
    if (next >= range.startSec && next < range.endSec) next = range.endSec;
  }
  return Math.min(spec.durationSec, next);
}

export function toEditedTime(spec: ProjectSpec, time: number): number {
  let removed = 0;
  for (const range of getRemovedRanges(spec)) {
    removed += Math.max(0, Math.min(time, range.endSec) - range.startSec);
  }
  return Math.max(0, time - removed);
}

/** Detect quiet intervals using short RMS windows. Padding preserves word edges. */
export function detectSilence(channels: Float32Array[], sampleRate: number, duration: number): VideoSegment[] {
  if (!channels.length || !Number.isFinite(sampleRate) || sampleRate <= 0 || duration <= 0) throw new Error("Audio could not be analysed.");
  const frameSize = Math.max(1, Math.round(sampleRate * 0.02));
  const length = channels.reduce((min, channel) => Math.min(min, channel.length), Infinity);
  const quiet: TimeRange[] = [];
  let start: number | null = null;
  for (let offset = 0; offset < length; offset += frameSize) {
    const end = Math.min(offset + frameSize, length);
    let sum = 0;
    for (const channel of channels) for (let i = offset; i < end; i++) sum += channel[i] * channel[i];
    const rms = Math.sqrt(sum / ((end - offset) * channels.length));
    if (rms < 0.01) { if (start === null) start = offset / sampleRate; }
    else if (start !== null) { quiet.push({startSec: start, endSec: offset / sampleRate}); start = null; }
  }
  if (start !== null) quiet.push({startSec: start, endSec: length / sampleRate});
  const cuts = quiet.filter(r => r.endSec - r.startSec >= 0.5)
    .map(r => ({ startSec: Math.max(0, r.startSec + 0.1), endSec: Math.min(duration, r.endSec - 0.1) }))
    .filter(r => r.endSec > r.startSec);
  // Do not turn an entirely quiet clip into an empty export.
  if (cuts.reduce((sum, cut) => sum + cut.endSec - cut.startSec, 0) >= duration - 0.25) return [];
  const segments: VideoSegment[] = [];
  let cursor = 0;
  for (const [i, cut] of cuts.entries()) {
    if (cut.startSec > cursor) segments.push({ id: `speech-${i}`, label: "Kept", startSec: cursor, endSec: cut.startSec, isSilence: false, kept: true });
    segments.push({ id: `silence-${i}`, label: "Quiet audio", ...cut, isSilence: true, kept: false });
    cursor = cut.endSec;
  }
  if (cursor < duration) segments.push({ id: 'speech-end', label: 'Kept', startSec: cursor, endSec: duration, isSilence: false, kept: true });
  return segments;
}
