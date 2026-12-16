import { describe, it, expect } from 'vitest';
import { detectTempo, detectKey, detectNote, sliceOnsets, wavBlob } from './music.js';

const sr = 22050;
const kickAt = (m, at, f0 = 60) => { for (let i = 0; i < sr * 0.2 && at + i < m.length; i++) m[at + i] += Math.sin(2 * Math.PI * f0 * i / sr) * Math.exp(-i / sr * 18) * 0.8; };
const noiseAt = (m, at, seed) => { let s = seed; for (let i = 0; i < sr * 0.03 && at + i < m.length; i++) { s = (s * 16807) % 2147483647; m[at + i] += ((s / 2147483647) * 2 - 1) * Math.exp(-i / sr * 120) * 0.3; } };

function beat(bpm, bars = 8) {
  const beat = 60 / bpm, m = new Float32Array(Math.round(sr * beat * 4 * bars));
  for (let b = 0; b < bars * 4; b++) { kickAt(m, Math.round(b * beat * sr)); noiseAt(m, Math.round((b + 0.5) * beat * sr), b + 7); }
  return m;
}

describe('music analysis', () => {
  for (const bpm of [90, 128, 140, 150, 172]) {
    it('finds tempo ' + bpm, () => {
      const r = detectTempo(beat(bpm), sr);
      expect(r).not.toBeNull();
      const ok = [r.bpm, r.bpm * 2, r.bpm / 2].some((b) => Math.abs(b - bpm) < 0.6);
      expect(ok).toBe(true);
    });
  }
  it('finds A minor from its chord tones', () => {
    const m = new Float32Array(sr * 6), notes = [[57, 60, 64], [62, 65, 69], [64, 68, 71], [57, 60, 64]];
    notes.forEach((ch, k) => ch.forEach((n) => { const f = 440 * 2 ** ((n - 69) / 12); for (let i = 0; i < sr * 1.5; i++) m[k * sr * 1.5 + i] += Math.sin(2 * Math.PI * f * i / sr) * 0.2; }));
    for (let i = 0; i < m.length; i++) { const f = 110; m[i] += Math.sin(2 * Math.PI * f * i / sr) * 0.1; }
    const r = detectKey(m, sr);
    expect(r.name).toBe('A minor');
    expect(r.camelot).toBe('8A');
  });
  it('finds the note of an 808', () => {
    const m = new Float32Array(sr); const f = 440 * 2 ** ((33 - 69) / 12); // A1 = 55 Hz
    for (let i = 0; i < m.length; i++) m[i] = Math.sin(2 * Math.PI * f * i / sr) * Math.exp(-i / sr * 2);
    const r = detectNote(m, sr);
    expect(r.note).toBe('A'); expect(r.octave).toBe(1); expect(Math.abs(r.cents)).toBeLessThan(10);
  });
  it('slices a beat at its hits', () => {
    const s = sliceOnsets(beat(120, 2), sr, 0.5);
    expect(s.length).toBeGreaterThanOrEqual(8);
    expect(s.length).toBeLessThanOrEqual(16);
  });
  it('writes a WAV', async () => {
    const b = wavBlob({ channels: [new Float32Array(100)], sampleRate: 44100, length: 100 });
    expect(b.size).toBe(244);
  });
});
