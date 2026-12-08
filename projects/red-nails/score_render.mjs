// projects/red-nails/score_render.mjs
// The film's score and synced sound, rendered straight to .film/audio/music.wav (48 kHz stereo, 300 s).
//   node projects/red-nails/score_render.mjs            (after the frames are rendered: ?render=clear empties audio/)
// Through-composed to the cut rather than looped: one rocking lullaby (the old mother's) runs through the film —
// a few notes when her television lights, a music box under her pinwheel, the son's piano while he paints her
// nails, the warm afternoon under the apricot tree, and at last, out of tune and alone, after the door has closed.
// 245.0 - 250.8 s is silence but for a clock.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { synthFeltPiano } from '../../skills/papercraft/assets/lib/paper-music.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const SR = 48000, DUR = 300, N = SR * DUR, TAU = Math.PI * 2;
const BEAT = 0.625, BAR = 2.5;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(20261207);
const white = () => rnd() * 2 - 1;

// ---- buses: everything before the door shuts, and everything after ----
const makeBus = () => ({ L: new Float32Array(N), R: new Float32Array(N), wL: new Float32Array(N), wR: new Float32Array(N) });
const busA = makeBus(), busB = makeBus();
let bus = busA;
function mix(sig, t, { g = 1, pan = 0, send = 0.3 } = {}) {
  const i0 = Math.round(t * SR), a = (clamp(pan, -1, 1) + 1) * Math.PI / 4, gl = g * Math.cos(a) * 1.414, gr = g * Math.sin(a) * 1.414;
  const n = Math.min(sig.length, N - i0), { L, R, wL, wR } = bus;
  for (let i = Math.max(0, -i0); i < n; i++) { const s = sig[i], j = i0 + i; L[j] += s * gl; R[j] += s * gr; wL[j] += s * gl * send; wR[j] += s * gr * send; }
}

// ---- instruments ----
const pianoCache = new Map();
function P(t, midi, vel = 0.2, o = {}) {
  const key = midi + ':' + (o.dur || 0);
  let b = pianoCache.get(key);
  if (!b) { b = synthFeltPiano(midi, 7, SR, { duration: o.dur || null, warmth: 1 }); pianoCache.set(key, b); }
  mix(b, t, { g: vel, pan: o.pan ?? clamp((midi - 58) / 50, -0.6, 0.6), send: o.send ?? 0.4 });
}
const chord = (t, midis, vel = 0.16, { strum = 0.03, ...o } = {}) => midis.forEach((m, i) => P(t + i * strum, m, vel * (i === 0 ? 1.15 : 1), o));

const boxCache = new Map();
/** a music-box tine; twist > 0 = the comb has gone out of true (a beating second tine, a wavering pitch) */
function box(t, midi, vel = 0.14, { twist = 0, dur = 2.6, pan = 0.15, send = 0.55 } = {}) {
  const key = midi + ':' + twist + ':' + dur;
  let b = boxCache.get(key);
  if (!b) {
    const n = Math.ceil(dur * SR), f = hz(midi), det = Math.pow(2, (twist * 26) / 1200), ph0 = rnd() * TAU;
    b = new Float32Array(n);
    let p = 0, p2 = 0;
    for (let i = 0; i < n; i++) {
      const tt = i / SR, wob = 1 + twist * 0.0035 * Math.sin(TAU * 0.83 * tt + ph0);
      p += (TAU * f * wob) / SR; p2 += (TAU * f * det * wob) / SR;
      let y = Math.sin(p) * Math.exp(-tt / 0.62) + 0.2 * Math.sin(2.005 * p) * Math.exp(-tt / 0.3) + 0.15 * Math.sin(5.42 * p) * Math.exp(-tt / 0.07) + 0.06 * Math.sin(9.3 * p) * Math.exp(-tt / 0.03);
      if (twist) y += 0.55 * Math.sin(p2) * Math.exp(-tt / 0.55);
      b[i] = y * Math.min(1, tt / 0.002) * sstep(dur, dur - 0.3, tt);
    }
    boxCache.set(key, b);
  }
  mix(b, t, { g: vel, pan, send });
}

/** bowed paper strings: a few detuned voices per note. trem = tremolo depth, cresc = swells toward the end */
function pad(t, midis, dur, { g = 0.1, att = 1.5, rel = 2, bright = 0.55, trem = 0, tremHz = 11, cresc = 0, decay = 0, pan = 0, send = 0.55 } = {}) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n);
  for (const m of midis) for (const cents of [-6, 5]) {
    const f = hz(m) * Math.pow(2, cents / 1200), K = Math.max(1, Math.min(6, Math.floor(7000 / f)));
    const amps = Array.from({ length: K }, (_, k) => Math.pow(bright, k) / (k + 1));
    const vph = rnd() * TAU, vr = 4.6 + rnd() * 1.2; let ph = rnd() * TAU;
    for (let i = 0; i < n; i++) {
      ph += (TAU * f * (1 + 0.0025 * Math.sin(TAU * vr * (i / SR) + vph))) / SR;
      let y = 0; for (let k = 0; k < K; k++) y += amps[k] * Math.sin((k + 1) * ph);
      out[i] += y;
    }
  }
  const norm = 0.5 / Math.pow(midis.length, 0.7);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    let e = sstep(0, att, tt) * sstep(dur, dur - rel, tt);
    if (cresc) e *= Math.pow(tt / dur, cresc);
    if (decay) e *= Math.exp(-tt / decay);
    if (trem) e *= 1 - trem * (0.5 + 0.5 * Math.sin(TAU * tremHz * tt));
    out[i] *= e * norm;
  }
  mix(out, t, { g, pan, send });
}

function tone(t, midi, dur, g = 0.03, { att = 0.3, rel = 0.4, pan = 0, send = 0.6 } = {}) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n), f = hz(midi);
  for (let i = 0; i < n; i++) { const tt = i / SR; out[i] = Math.sin(TAU * f * tt) * sstep(0, att, tt) * sstep(dur, dur - rel, tt); }
  mix(out, t, { g, pan, send });
}

/** a low hit: a sine falling from f0 to f1, and a puff of dark noise */
function boom(t, { f0 = 62, f1 = 28, dur = 3, tau = null, g = 0.6, noise = 0.35, pan = 0, send = 0.35 } = {}) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n), tk = tau ?? dur * 0.28, a = 1 - Math.exp(-TAU * 320 / SR);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR, f = f1 + (f0 - f1) * Math.exp(-tt / 0.11);
    ph += (TAU * f) / SR; lp += a * (white() - lp);
    out[i] = (Math.sin(ph) * Math.exp(-tt / tk) + noise * 3 * lp * Math.exp(-tt / 0.07)) * Math.min(1, tt / 0.003) * sstep(dur, dur * 0.7, tt);
  }
  mix(out, t, { g, pan, send });
}
const heart = (t, g = 0.3) => { boom(t, { f0: 66, f1: 42, dur: 0.45, tau: 0.09, g, noise: 0.1, send: 0.15 }); boom(t + 0.27, { f0: 58, f1: 38, dur: 0.5, tau: 0.11, g: g * 0.75, noise: 0.08, send: 0.15 }); };

/** band-limited noise with an envelope: scrapes, static, breath, flares */
function hiss(t, dur, { lo = 800, hi = 6000, g = 0.2, env = (u) => Math.sin(Math.PI * u), pan = 0, send = 0.25, crackle = 0 } = {}) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n), a1 = 1 - Math.exp(-TAU * lo / SR), a2 = 1 - Math.exp(-TAU * hi / SR);
  let l1 = 0, l2 = 0, ck = 1;
  for (let i = 0; i < n; i++) {
    const w = white(); l1 += a1 * (w - l1); l2 += a2 * (w - l1 - l2);
    if (crackle && i % 96 === 0) ck = rnd() < crackle ? 0.15 : 1;
    out[i] = l2 * env(i / n, i / SR) * ck;
  }
  mix(out, t, { g, pan, send });
}
function knock(t, { f = 170, g = 0.4, pan = 0, send = 0.35 } = {}) {
  boom(t, { f0: f * 1.7, f1: f, dur: 0.3, tau: 0.045, g, noise: 0.5, pan, send });
  hiss(t, 0.05, { lo: 500, hi: 2400, g: g * 0.9, env: (u) => Math.exp(-u * 7), pan, send });
}
/** steel on a wet mat */
function clang(t, g = 0.3, pan = 0.2) {
  const dur = 0.9, n = Math.ceil(dur * SR), out = new Float32Array(n), parts = [[523, 0.3, 1], [1187, 0.22, 0.8], [1763, 0.16, 0.6], [2489, 0.1, 0.5], [3310, 0.07, 0.35]];
  for (let i = 0; i < n; i++) { const tt = i / SR; let y = 0; for (const [f, tau, a] of parts) y += a * Math.sin(TAU * f * tt) * Math.exp(-tt / tau); out[i] = y * Math.min(1, tt / 0.001) * 0.4; }
  mix(out, t, { g, pan, send: 0.4 });
}
function tick(t, g = 0.05, pan = 0.25) {
  const n = Math.ceil(0.06 * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const tt = i / SR; out[i] = (Math.sin(TAU * 2900 * tt) * 0.6 + Math.sin(TAU * 4700 * tt) * 0.3 + white() * 0.4 * Math.exp(-tt / 0.002)) * Math.exp(-tt / 0.008); }
  mix(out, t, { g, pan, send: 0.5 });
}
function tock(t, g = 0.3, pan = 0, f = 640) {
  const n = Math.ceil(0.22 * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const tt = i / SR; out[i] = (Math.sin(TAU * f * tt) + 0.6 * Math.sin(TAU * f * 1.83 * tt) + 0.35 * Math.sin(TAU * f * 2.9 * tt)) * Math.exp(-tt / 0.03) * Math.min(1, tt / 0.0008) + white() * 0.5 * Math.exp(-tt / 0.003); }
  mix(out, t, { g, pan, send: 0.45 });
}
/** the grandson's game: thin square blips from the television corner */
function blip(t, midi, g = 0.02, pan = -0.5) {
  const n = Math.ceil(0.09 * SR), out = new Float32Array(n), f = hz(midi); let lp = 0;
  for (let i = 0; i < n; i++) { const tt = i / SR, sq = Math.sin(TAU * f * tt) > 0 ? 1 : -1; lp += 0.25 * (sq - lp); out[i] = lp * Math.exp(-tt / 0.05) * Math.min(1, tt / 0.002); }
  mix(out, t, { g, pan, send: 0.12 });
}
/** a noise bed written straight into the bus: rain, fire */
function bed(t0, t1, { lo, hi, g, gain = () => 1, drops = 0, dropHz = [2500, 5000] }) {
  const i0 = Math.round(t0 * SR), i1 = Math.min(N, Math.round(t1 * SR)), a1 = 1 - Math.exp(-TAU * lo / SR), a2 = 1 - Math.exp(-TAU * hi / SR), { L, R, wL, wR } = bus;
  let l1 = 0, l2 = 0, r1 = 0, r2 = 0, dl = 0, dr = 0, pl = 0, pr = 0, fl = 0, fr = 0;
  for (let i = i0; i < i1; i++) {
    const tt = i / SR, e = g * gain(tt);
    let w = white(); l1 += a1 * (w - l1); l2 += a2 * (w - l1 - l2);
    w = white(); r1 += a1 * (w - r1); r2 += a2 * (w - r1 - r2);
    if (drops) {
      if (rnd() < drops / SR) { dl = 0.5 + rnd(); fl = dropHz[0] + rnd() * (dropHz[1] - dropHz[0]); pl = 0; }
      if (rnd() < drops / SR) { dr = 0.5 + rnd(); fr = dropHz[0] + rnd() * (dropHz[1] - dropHz[0]); pr = 0; }
      dl *= 0.9975; dr *= 0.9975; pl += TAU * fl / SR; pr += TAU * fr / SR;
    }
    const sl = (l2 + (drops ? Math.sin(pl) * dl * 0.6 : 0)) * e, sr = (r2 + (drops ? Math.sin(pr) * dr * 0.6 : 0)) * e;
    L[i] += sl; R[i] += sr; wL[i] += sl * 0.15; wR[i] += sr * 0.15;
  }
}
const thunder = (t, g = 0.3) => hiss(t, 5.5, { lo: 20, hi: 110, g: g * 9, env: (u, tt) => sstep(0, 0.35, tt) * Math.exp(-tt / 1.6) * (0.6 + 0.4 * Math.sin(tt * 23) * Math.sin(tt * 7.1)), send: 0.6 });
const flare = (t, g = 0.3) => hiss(t, 2.6, { lo: 150, hi: 2600, g, env: (u, tt) => sstep(0, 0.25, tt) * Math.exp(-tt / 0.7), pan: 0.3, send: 0.4, crackle: 0.25 });

// ---- the lullaby (original; D minor pentatonic, rocking) ----
const LULL = [
  [[0, 69, 1.5], [1.5, 72, 0.5], [2, 69, 1], [3, 65, 1]],
  [[0, 67, 1.5], [1.5, 69, 0.5], [2, 65, 1], [3, 62, 1]],
  [[0, 65, 1.5], [1.5, 67, 0.5], [2, 69, 1], [3, 72, 1]],
  [[0, 69, 2], [2, 62, 2]],
];
function lull(play, t0, { bars = [0, 1, 2, 3], oct = 0, beat = BEAT, vel = 0.16, ...o } = {}) {
  bars.forEach((b, k) => { for (const [at, m, len] of LULL[b]) play(t0 + (k * 4 + at) * beat, m + 12 * oct, vel * (at === 0 ? 1.12 : 1), o); });
}
const bt = (bar, beat = 0) => bar * BAR + beat * BEAT;

// =====================================================================================================================
// ACT 1 · 0 - 40 s · the walk home, three televisions
// =====================================================================================================================
pad(0.3, [38, 45], 26, { g: 0.11, att: 5, rel: 5 });
pad(24, [38, 45, 53], 16.2, { g: 0.1, att: 3, rel: 1.2 });
P(2.5, 38, 0.2); P(2.5 + BEAT, 57, 0.12); P(5.0, 69, 0.15); P(6.25, 65, 0.13);
P(7.5, 38, 0.2); P(7.5 + BEAT, 55, 0.12); P(10.0, 67, 0.15); P(11.25, 62, 0.13);
// each set coughs into life: his wife, his son (a tritone off), his mother (four notes of her tune)
for (const [k, t] of [13.1, 17.0, 21.5].entries()) {
  hiss(t, 0.5, { lo: 1800, hi: 9000, g: 0.16, env: (u) => Math.exp(-u * 3.2) * (0.6 + 0.4 * Math.sin(u * 90)), pan: -0.5 + k * 0.4, crackle: 0.3 });
  boom(t, { f0: 120, f1: 60, dur: 0.3, tau: 0.04, g: 0.2, noise: 0.2, pan: -0.5 + k * 0.4 });
  tone(t + 0.1, 50 + k * 0.02, 3.2, 0.018, { pan: -0.5 + k * 0.4 });
}
P(13.3, 38, 0.2); box(13.35, 77, 0.11, { pan: -0.4 });
P(17.2, 38, 0.2); box(17.25, 80, 0.11, { pan: 0 }); P(17.25, 44, 0.13);
P(21.7, 38, 0.2); lull(box, 21.8, { bars: [0], oct: 1, beat: 0.5, vel: 0.1, pan: 0.4 });
// he names what waits at home: a tired walking progression
const PROG1 = [[38, [57, 62, 65], 69], [34, [57, 62, 65], 70], [31, [58, 62, 64], 67], [33, [55, 61, 64], 69], [38, [57, 62, 65], 74], [33, [57, 61, 64], 73]];
PROG1.forEach(([bass, ch, top], k) => {
  const t = bt(10 + k);
  P(t, bass, 0.24); P(t, bass + 12, 0.13);
  ch.forEach((m, i) => P(t + (1 + i) * BEAT, m, 0.13 + 0.004 * k));
  P(t + 2 * BEAT, top, 0.17 + 0.006 * k);
  if (k === 5) { P(t + 3 * BEAT, 76, 0.13); P(t + 3.5 * BEAT, 81, 0.11); }
});

// =====================================================================================================================
// ACT 2 · 40 - 85 s · the lamp, the bushes, the child
// =====================================================================================================================
for (const b of [16, 17]) [50, 57, 62, 65].forEach((m, i) => P(bt(b, i), m, 0.13 - 0.01 * (b - 16)));
pad(40, [38, 50], 4.6, { g: 0.07, att: 1, rel: 1 });
// she walks toward the bushes
pad(44.2, [62, 63, 69, 70], 2.72, { g: 0.2, att: 0.2, rel: 0.05, trem: 0.55, cresc: 1.6, bright: 0.7 });
pad(44.2, [26, 27], 2.72, { g: 0.2, att: 0.2, rel: 0.05, cresc: 1.2 });
for (const t of [44.5, 45.3, 46.0, 46.5]) heart(t, 0.26);
// (nothing, for a third of a second.) They come down.
const HIT = 47.26;
boom(HIT, { f0: 70, f1: 26, dur: 4.5, g: 0.62 });
chord(HIT, [26, 27, 38, 39], 0.4, { strum: 0 }); chord(HIT, [50, 51, 57, 61], 0.34, { strum: 0.004 });
pad(HIT, [86, 87, 92, 93], 3.4, { g: 0.2, att: 0.01, rel: 1.5, trem: 0.6, tremHz: 13, decay: 1.3, bright: 0.75 });
pad(47.6, [26, 38, 39], 10.2, { g: 0.13, att: 0.6, rel: 1.5 });
for (let t = 48.3; t < 52.6; t += 0.74) heart(t, 0.3);
for (let t = 53.0; t < 57.3; t += 1.1) heart(t, 0.22);
for (let k = 0, t = 50.4; t < 52.75; t += 0.3125, k++) P(t, k % 2 ? 39 : 38, 0.14 + 0.012 * k, { dur: 0.9 });   // he runs out
P(53.3, 81, 0.17); P(54.9, 76, 0.14); P(56.25, 74, 0.13);                                                       // the red cord
// indoors again: who did this
const PROG2 = [[38, [50, 53, 57]], [38, [50, 53, 57]], [40, [52, 55, 58]], [40, [52, 55, 58]], [39, [51, 54, 58]], [39, [51, 54, 58]], [43, [55, 58, 62]], [43, [55, 58, 62]], [38, [50, 57]], [38, [50, 57]], [36, [48, 55]]];
PROG2.forEach(([bass, ch], k) => {
  const t = bt(23 + k), quiet = k >= 8;
  if (k % 2 === 0) pad(t, ch, k === 10 ? 2.6 : 5.1, { g: quiet ? 0.07 : 0.11, att: 0.8, rel: 1.0 });
  if (!quiet) { P(t, bass, 0.24, { dur: 2.2 }); P(t + 2.5 * BEAT, bass, 0.15, { dur: 1.5 }); P(t + 3 * BEAT, bass + 12, 0.11, { dur: 1.2 }); }
  if (!quiet && k % 2) P(t + 1.5 * BEAT, ch[2] + 12, 0.13);
});
// his game does not pause for any of it
const GAME = [74, 77, 81, 86, 81, 77, 79, 84];
for (let k = 0, t = 58.0; t < 77.3; t += 0.15625, k++) if ((k >> 3) % 3 !== 2 && k % 8 !== 7) blip(t, GAME[k % 8] + ((k >> 5) % 2 ? 2 : 0), 0.017);
// "the pinwheel turns... such fun"
lull(box, 78.6, { bars: [0, 1], oct: 1, beat: 0.47, vel: 0.13 });
pad(82.4, [36, 43], 3.0, { g: 0.14, att: 0.4, rel: 0.4, cresc: 1.3 });

// =====================================================================================================================
// ACT 3 · 85 - 115 s · rain, the reed bank
// =====================================================================================================================
const rainGain = (t) => sstep(83.4, 86.5, t) * sstep(116.8, 112.8, t) * (0.85 + 0.15 * Math.sin(t * 0.9));
bed(83.4, 116.8, { lo: 1400, hi: 7500, g: 0.085, gain: rainGain, drops: 26 });
bed(83.4, 116.8, { lo: 30, hi: 260, g: 0.3, gain: rainGain });
thunder(85.3, 0.34); thunder(97.6, 0.22);
pad(85, [36, 43], 19.6, { g: 0.12, att: 1.5, rel: 0.8 });
pad(92.5, [48, 51, 55], 12, { g: 0.07, att: 3, rel: 0.8 });
const DIRGE = [67, 68, 67, 65, 63, 62, 63, 60];
for (let k = 0; k < 8; k++) {
  const t = bt(34 + k);
  if (t > 103.5) break;
  P(t, 36, 0.3, { dur: 2.4 }); P(t, 24, 0.2, { dur: 2.4 }); P(t + 2.5 * BEAT, 31, 0.19, { dur: 1.4 }); P(t + 3 * BEAT, 36, 0.16, { dur: 1.2 });
  chord(t + BEAT, k % 2 ? [48, 53, 56] : [48, 51, 55], 0.1);
  P(t + 2 * BEAT, DIRGE[k], 0.17);
}
boom(99.36, { f0: 80, f1: 40, dur: 0.8, tau: 0.12, g: 0.5, noise: 0.6 });                                        // the mat goes into the pit
for (const h of [100.9, 102.3, 103.7]) {
  hiss(h - 0.5, 0.5, { lo: 900, hi: 4200, g: 0.2, env: (u) => u * u, pan: 0.2 });
  hiss(h + 0.22, 0.4, { lo: 60, hi: 700, g: 0.55, env: (u) => Math.exp(-u * 5), pan: 0.2 });
}
// the flat of the spade, four times; then his heel, twice
[105.7, 106.6, 107.4, 108.1].forEach((h, k) => {
  boom(h, { f0: 95, f1: 34, dur: 1.4, tau: 0.2, g: 0.45 + 0.05 * k, noise: 0.7 });
  clang(h, 0.2 + 0.035 * k);
  chord(h, [24, 25, 36], 0.24 + 0.05 * k, { strum: 0 });
});
for (const h of [108.9, 109.5]) boom(h, { f0: 70, f1: 36, dur: 0.7, tau: 0.1, g: 0.5, noise: 0.9 });
// upstairs, a lit window; somebody was watching
pad(110, [38, 45], 6.2, { g: 0.09, att: 1.2, rel: 1.6 });
lull(box, 110.6, { bars: [0], oct: 1, beat: 0.55, vel: 0.12 });
box(113.0, 81, 0.11); box(114.2, 74, 0.1);

// =====================================================================================================================
// ACT 4 · 115 - 155 s · door to door
// =====================================================================================================================
const PROG4 = [[38, [50, 53, 57]], [34, [46, 53, 58]], [31, [43, 55, 58]], [33, [45, 52, 55, 58, 61]]];
for (let k = 0; k < 16; k++) {
  const t = bt(46 + k), [bass, ch] = PROG4[k >> 2], lift = k / 16;
  if (k % 4 === 0) pad(t, ch, 10.1, { g: 0.08 + 0.03 * (k >> 2), att: 1.2, rel: 0.6, trem: k >= 12 ? 0.3 : 0, bright: 0.5 + 0.06 * (k >> 2) });
  [[0, 0.22], [0.5, 0.11], [1.5, 0.13], [2, 0.18], [3, 0.11], [3.5, k >= 8 ? 0.11 : 0]].forEach(([b, v]) => { if (v) P(t + b * BEAT, bass, v + 0.05 * lift, { dur: 0.9 }); });
  if (k >= 8) P(t + 2 * BEAT, bass + 12, 0.1 + 0.04 * lift, { dur: 0.9 });
  // the patrol light, as a sound: two soft notes turning
  tone(t, 69, 1.2, 0.02 + 0.012 * lift, { pan: -0.5 }); tone(t + 1.25, 65, 1.2, 0.02 + 0.012 * lift, { pan: 0.5 });
}
for (const t of [118.0, 118.38, 118.76, 119.2]) knock(t, { f: 210, g: 0.3, pan: -0.5 });                          // the first gate
for (let k = 0, t = 125.3; t < 133.0; t += 0.15625, k++) if ((k >> 3) % 2 === 0 && k % 8 !== 7) blip(t, GAME[k % 8], 0.012);
for (let t = 135.0; t < 154.7; t += BEAT) tick(t, 0.02 + 0.05 * sstep(135, 154, t));                               // the wall clock gets loud
box(143.6, 81, 0.11); box(144.4, 84, 0.09); box(144.9, 81, 0.1); box(145.8, 77, 0.1);
pad(152.5, [62, 63, 69], 2.5, { g: 0.13, att: 0.3, rel: 0.05, trem: 0.5, cresc: 1.4 });

// =====================================================================================================================
// ACT 5 · 155 - 195 s · somebody has to take the blame
// =====================================================================================================================
boom(155.0, { f0: 55, f1: 30, dur: 2.5, g: 0.4 });
const PROG5 = [[41, [53, 56, 60], 68], [36, [55, 60, 63], 67], [41, [53, 56, 60], 65], [43, [53, 56, 59, 62], 71]];
PROG5.forEach(([bass, ch, top], k) => { const t = bt(62 + k); P(t, bass, 0.22); chord(t + 0.05, ch, 0.13, { strum: 0.06 }); P(t + 2 * BEAT, top, 0.15); });
pad(155.3, [41, 48], 9.9, { g: 0.08, att: 1.5, rel: 1.2 });
for (let t = 158.8; t < 163.3; t += 0.62) hiss(t, 0.16, { lo: 200, hi: 1500, g: 0.09, env: (u) => Math.exp(-u * 4), pan: 0.5 - (t - 158.8) * 0.2, send: 0.5 });   // boots in the back yard
// "hold still, Ma." He paints her nails to her own lullaby, and the floor sinks a semitone at a time
lull(P, 167.5, { vel: 0.19 });
[[38, 53, 57], [37, 53, 56], [36, 51, 55], [35, 50, 53]].forEach((ch, k) => pad(167.5 + k * BAR - 0.2, ch, 3.0, { g: 0.1, att: 0.5, rel: 0.8 }));
[170.6, 172.6, 174.6, 176.6, 178.6].forEach((t, k) => box(t, 86 + k, 0.07, { pan: -0.3 + 0.15 * k }));
pad(177.3, [35, 47, 50], 6.0, { g: 0.09, att: 0.6, rel: 1.5 });
for (let t = 178.2; t < 182.8; t += 1.15) heart(t, 0.2);
lull(box, 183.2, { bars: [0, 1], oct: 1, beat: 0.47, vel: 0.13 });
for (let t = 183.8; t < 188.3; t += 0.62) hiss(t, 0.16, { lo: 200, hi: 1500, g: 0.08, env: (u) => Math.exp(-u * 4), pan: -0.5 + (t - 183.8) * 0.2, send: 0.5 });
pad(188.6, [50, 51, 57, 58], 6.4, { g: 0.17, att: 0.4, rel: 0.05, trem: 0.5, cresc: 1.1, bright: 0.7 });
pad(188.6, [26, 38], 6.4, { g: 0.16, att: 0.4, rel: 0.05, cresc: 0.8 });
for (const t0 of [189.6, 191.9, 193.7]) for (const d of [0, 0.34, 0.68]) knock(t0 + d, { f: 95, g: 0.62, pan: -0.25 });   // the door

// =====================================================================================================================
// ACT 6 · 195 - 245 s · the plaque
// =====================================================================================================================
pad(195.1, [38, 45], 6.6, { g: 0.1, att: 0.8, rel: 0.3 });
[[38, [57, 62, 65], 69], [34, [58, 62, 65], 67], [33, [57, 61, 64], 64]].forEach(([bass, ch, top], k) => {
  const t = bt(78 + k); if (t > 201) return;
  P(t, bass, 0.24); chord(t + BEAT, ch, 0.13); P(t + 2 * BEAT, top, 0.16);
});
tock(202.04, 0.42, -0.1); tock(202.32, 0.2, -0.1, 700); tock(202.5, 0.1, -0.1, 760);                              // it lands
P(203.3, 81, 0.11); P(204.2, 76, 0.1);
// he knows it. His mother's tune, in his own hands, for the first time since he was eight
P(205.0, 38, 0.18); P(207.5, 41, 0.18);
lull(P, 205.0, { bars: [0, 1], vel: 0.17 });
// under the apricot tree
[[53, 57, 60], [46, 53, 58], [48, 55, 60], [53, 57, 60], [46, 53, 58, 60]].forEach((ch, k) => {
  const t = 210 + k * BAR, last = k === 4;
  pad(t - 0.15, ch.map((m) => m + 12), last ? 2.55 : 2.9, { g: 0.12, att: 0.5, rel: last ? 0.12 : 0.6, bright: 0.45 });
  P(t, ch[0] - 12, 0.2);
  const arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[2], ch[1] + 12];
  arp.forEach((m, i) => P(t + i * 0.3125, m, 0.1 + (i % 2 ? 0 : 0.02), { dur: 1.6 }));
});
lull(box, 210.0, { oct: 1, vel: 0.15 });
lull(P, 210.0, { oct: 0, vel: 0.1 });
box(220.0, 84, 0.14); box(220.625, 81, 0.12); box(221.25, 84, 0.13); box(221.875, 89, 0.14);
// and back
heart(222.5, 0.4);
pad(222.5, [38, 39, 50], 0.52, { g: 0.2, att: 0.3, rel: 0.03, cresc: 1.5 });
const SHOUT = 223.05;
boom(SHOUT, { f0: 66, f1: 28, dur: 3.5, g: 0.55 });
chord(SHOUT, [26, 38], 0.38, { strum: 0 }); chord(SHOUT, [50, 53, 57, 62], 0.32, { strum: 0.005 });
pad(SHOUT, [50, 57, 62, 65], 4.4, { g: 0.13, att: 0.05, rel: 0.6, trem: 0.45, bright: 0.65 });
for (let k = 0, t = 223.75; t < 227.3; t += 0.3125, k++) P(t, 38, 0.13 + (k % 4 === 0 ? 0.05 : 0), { dur: 0.9 });
// the confession walks down the scale
[[38, [50, 53, 57, 62]], [36, [48, 52, 55, 60]], [34, [46, 50, 53, 58]], [33, [45, 49, 52, 57]]].forEach(([bass, ch], k) => {
  const t = 227.5 + k * 1.25;
  P(t, bass, 0.26); P(t, bass - 12, 0.16); chord(t, ch, 0.16, { strum: 0.012 });
  pad(t, ch, 1.4, { g: 0.09, att: 0.1, rel: 0.3 });
});
pad(232.3, [45, 52, 57], 4.0, { g: 0.1, att: 0.2, rel: 0.6, trem: 0.4 });
for (const t of [232.32, 233.55, 234.6]) chord(t, [61, 64, 67, 70], 0.24, { strum: 0.004 });                         // "are you mad?!"
for (let k = 0, t = 236.25; t < 241.3; t += BEAT, k++) { P(t, 38, 0.2, { dur: 1.2 }); if (k % 2) P(t, 26, 0.13, { dur: 1.2 }); }
pad(236.2, [38, 50, 53, 57], 4.0, { g: 0.11, att: 0.4, rel: 0.8 });
P(237.5, 43, 0.26); chord(237.5, [55, 58, 62], 0.17); P(238.75, 70, 0.17);
P(240.0, 33, 0.26); chord(240.0, [52, 55, 61, 64], 0.17); P(240.0, 69, 0.2); P(241.25, 64, 0.15);
pad(240, [45, 52, 55, 61], 2.6, { g: 0.1, att: 0.4, rel: 0.5 });
P(242.5, 26, 0.26); P(242.5, 38, 0.28); chord(242.52, [50, 57, 62, 65], 0.2, { strum: 0.04 }); P(242.5, 62, 0.18);
boom(243.62, { f0: 110, f1: 48, dur: 1.2, tau: 0.12, g: 0.55, noise: 0.9 }); tock(243.62, 0.25, -0.5, 300);        // the door

// =====================================================================================================================
// ACT 7 · 245 - 300 s · her
// =====================================================================================================================
bus = busB;
for (let t = 245.6; t < 250.7; t += 1.0) { tick(t, 0.05); tick(t + 0.5, 0.03); }                                   // nothing. A clock.
// "rock, rock... rock to the bridge of forgetting": the box, by itself, out of true
lull(box, 251.0, { bars: [0], oct: 1, beat: 0.6, vel: 0.16, twist: 1 });
box(253.4, 79, 0.15, { twist: 1, dur: 0.5 });
hiss(253.25, 0.62, { lo: 300, hi: 5000, g: 0.14, env: (u) => u * u * u });
pad(253.2, [50, 51], 0.66, { g: 0.2, att: 0.4, rel: 0.02, cresc: 2 });
// the head comes round
const FLIP = 254.02;
boom(FLIP, { f0: 60, f1: 23, dur: 6, g: 0.7 });
chord(FLIP, [26, 38], 0.4, { strum: 0 });
pad(FLIP + 0.1, [26, 38, 45], 8.6, { g: 0.13, att: 0.8, rel: 1.4 });
tone(FLIP + 0.4, 93, 7.5, 0.012, { att: 2, rel: 2, pan: 0.3 });
// seven years of it: her tune, as a dirge, at the bottom of the piano
lull(P, 257.5, { bars: [0, 1], oct: -2, vel: 0.24 });
pad(257.3, [26, 38], 5.4, { g: 0.1, att: 0.6, rel: 0.8 });
lull(P, 262.5, { bars: [2, 3], oct: -2, vel: 0.22 });
pad(262.4, [34, 46, 53], 3.9, { g: 0.1, att: 0.5, rel: 0.8 });
hiss(264.3, 0.55, { lo: 250, hi: 1800, g: 0.12, env: (u) => Math.sin(Math.PI * u) }); tock(264.88, 0.16, 0.35, 320);    // the drawer
pad(266.1, [31, 43, 55, 58], 4.0, { g: 0.11, att: 0.5, rel: 0.25 });
P(267.5, 58, 0.2); P(268.125, 57, 0.17); P(268.75, 55, 0.18);                                                       // "every time, he looked away"
// that afternoon, bleached
tone(270.1, 93, 5.8, 0.014, { att: 0.6, rel: 0.3 }); tone(270.1, 94, 5.8, 0.01, { att: 1.5, rel: 0.3, pan: -0.4 });
for (let t = 270.5; t < 274.4; t += 1.2) heart(t, 0.26);
for (let k = 0, t = 270.3; t < 272.4; t += 0.21, k++) P(t, 86 - k * 2, 0.1, { dur: 0.7 });                           // small feet, running
pad(273.6, [62, 63, 68, 69], 2.36, { g: 0.2, att: 0.3, rel: 0.04, trem: 0.5, cresc: 1.6, bright: 0.7 });
pad(273.6, [27, 39], 2.36, { g: 0.2, att: 0.3, rel: 0.04, cresc: 1.3 });
boom(275.98, { f0: 64, f1: 30, dur: 2.2, g: 0.55 }); chord(275.98, [27, 39], 0.42, { strum: 0 });
box(276.75, 81, 0.09, { dur: 1.1 });                                                                                // one note, and it stops
// the plaque went up her sleeve to a sweet tune over the wrong bass
lull(box, 277.6, { bars: [0, 1], oct: 1, beat: 0.6, vel: 0.14, twist: 1 });
pad(277.5, [37, 53, 57, 60], 4.9, { g: 0.1, att: 0.5, rel: 0.7, bright: 0.45 });
pad(282.2, [38, 45, 53, 57], 3.0, { g: 0.11, att: 0.6, rel: 0.5 });
P(282.4, 26, 0.26); P(283.65, 65, 0.14); P(284.3, 62, 0.14);
// the rope goes in; so does his one true thing
P(285.0, 34, 0.26); chord(285.0, [46, 53, 58, 62], 0.14, { strum: 0.05 });
lull(P, 285.0, { bars: [2], vel: 0.19 });
flare(286.2, 0.3);
P(287.5, 33, 0.26); chord(287.5, [45, 52, 55, 61], 0.14, { strum: 0.05 });
P(287.5, 69, 0.2); P(288.75, 62, 0.19);
pad(285, [34, 46, 53], 2.7, { g: 0.09, att: 0.5, rel: 0.6 }); pad(287.5, [33, 45, 52, 55], 2.9, { g: 0.09, att: 0.5, rel: 0.9 });
// "a hundred years... good boy. I shall."  In tune, this once.
pad(290.0, [38, 50, 57], 4.6, { g: 0.08, att: 1.0, rel: 1.0, bright: 0.45 });
lull(box, 290.3, { bars: [0], oct: 1, beat: 0.72, vel: 0.14 });
flare(294.3, 0.36); P(294.4, 26, 0.3);
// the dark all the way down
pad(294.6, [26, 38, 45, 52], 5.2, { g: 0.13, att: 0.8, rel: 2.4 });
P(295.0, 38, 0.24); chord(295.02, [45, 50, 53], 0.13, { strum: 0.05 });
lull(P, 295.0, { bars: [1], beat: 0.7, vel: 0.19 });
box(298.3, 81, 0.13, { twist: 1 }); P(298.3, 26, 0.24);
// the brazier, from the moment she lets herself be warm
const fireGain = (t) => sstep(252.5, 262, t) * sstep(299.7, 298.2, t) * (1 - 0.7 * sstep(269.9, 270.1, t) * sstep(285.1, 284.9, t)) * (0.8 + 0.2 * Math.sin(t * 1.7));
bed(252.5, 299.8, { lo: 40, hi: 500, g: 0.09, gain: fireGain });
bed(252.5, 299.8, { lo: 2500, hi: 9000, g: 0.006, gain: fireGain, drops: 9, dropHz: [1800, 6500] });

// ---- reverb (Freeverb topology), per bus ----
function reverb({ wL, wR }, { room = 0.86, damp = 0.32 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225], k = SR / 44100;
  const run = (x, spread) => {
    const y = new Float32Array(N);
    for (const len of combs) {
      const M = Math.round((len + spread) * k), buf = new Float32Array(M); let p = 0, st = 0;
      for (let i = 0; i < N; i++) { const o = buf[p]; st = o * (1 - damp) + st * damp; buf[p] = x[i] + st * room; y[i] += o; if (++p === M) p = 0; }
    }
    for (const len of aps) {
      const M = Math.round((len + spread) * k), buf = new Float32Array(M); let p = 0;
      for (let i = 0; i < N; i++) { const o = buf[p], v = y[i]; buf[p] = v + o * 0.5; y[i] = o - v; if (++p === M) p = 0; }
    }
    return y;
  };
  return [run(wL, 0), run(wR, 23)];
}

const outL = new Float32Array(N), outR = new Float32Array(N);
for (const b of [busA, busB]) {
  const [rl, rr] = reverb(b), isA = b === busA;
  for (let i = 0; i < N; i++) {
    const t = i / SR, g = isA ? sstep(245.0, 244.35, t) : 1;
    if (g === 0) continue;
    outL[i] += (b.L[i] + rl[i] * 0.03) * g; outR[i] += (b.R[i] + rr[i] * 0.03) * g;
  }
}
const MASTER = Number(process.env.MASTER || 1.1);
let peak = 0;
const soft = (x) => { const a = Math.abs(x); return a < 0.6 ? x : Math.sign(x) * (0.6 + 0.32 * Math.tanh((a - 0.6) / 0.32)); };
for (let i = 0; i < N; i++) {
  const t = i / SR, g = MASTER * sstep(0, 0.4, t) * sstep(299.9, 299.2, t);
  outL[i] = soft(outL[i] * g); outR[i] = soft(outR[i] * g);
  peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
}

// ---- report + write ----
const rows = [];
for (let s = 0; s < DUR; s += 5) {
  let e = 0, pk = 0;
  for (let i = s * SR; i < (s + 5) * SR; i++) { e += outL[i] * outL[i] + outR[i] * outR[i]; pk = Math.max(pk, Math.abs(outL[i]), Math.abs(outR[i])); }
  rows.push(`${String(s).padStart(3)}s ${(10 * Math.log10(e / (10 * SR) + 1e-12)).toFixed(1).padStart(6)} dB  pk ${pk.toFixed(2)}`);
}
console.log(rows.join('\n'));
console.log('peak', peak.toFixed(3));

const outPath = process.argv[2] || join(HERE, '.film', 'audio', 'music.wav');
mkdirSync(dirname(outPath), { recursive: true });
const data = Buffer.alloc(44 + N * 4);
data.write('RIFF', 0); data.writeUInt32LE(36 + N * 4, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { data.writeInt16LE(Math.round(clamp(outL[i], -1, 1) * 32767), 44 + i * 4); data.writeInt16LE(Math.round(clamp(outR[i], -1, 1) * 32767), 46 + i * 4); }
writeFileSync(outPath, data);
console.log('wrote', outPath);
