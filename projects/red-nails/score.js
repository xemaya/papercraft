// projects/red-nails/score.js
// 120-bar (300.0s @ 96 BPM, 4/4) dark psychological chamber score for 《红指甲》 (Red Nails) v2 Director's Cut.
// Highlights:
// - Bars 84-88 (210.0 - 222.5s): Warm nostalgic F-major / Bbmaj7 childhood memory lullaby ("儿时温情闪回")
// - Bar 97 (242.5 - 245.0s): Hollow door-shut resolution
// - Bars 98-99 (245.0 - 250.0s): COMPLETE DEAD SILENCE (False-ending 5s hold after arrest before the twist!)
// - Bar 100+ (250.8s+): Icy low bass string & twisted music-box lullaby ("摇啊摇，摇到奈何桥")

import { A } from './plan.js';

const bar = (chord, melody = [], bass = [], chordVel = 0.14) => ({
  beats: 4,
  chord,
  chordVel,
  melody: melody.map(([b, m, v]) => [b, m, v ?? 0.21]),
  bass: bass.map(([b, m, v]) => [b, m, v ?? 0.19]),
});

const SILENT_BAR = { beats: 4, chord: [], chordVel: 0, melody: [], bass: [] };

// Voicings
const Dm    = [50, 53, 57, 62];
const Dm9   = [50, 57, 60, 64];
const BbM7  = [46, 53, 57, 62];
const Gm    = [55, 58, 62];
const Gm6   = [55, 58, 64];
const A7b9  = [45, 52, 57, 61, 64];
const Edim  = [52, 55, 58, 64];
const Cm    = [48, 55, 60, 63];
const Fm    = [41, 48, 53, 56];
const G7b9  = [43, 50, 55, 59, 62];
const Ebm   = [51, 54, 58, 63];
const Fmaj7 = [53, 57, 60, 64];
const Cadd9 = [48, 55, 60, 62];

const bars = [];

// ---- Act 1 (Bars 0-15, 16 bars, 0-40s): 疲惫夜行 ----
const act1Cycle = [
  bar(Dm,   [[0, 62, 0.18], [2.5, 65, 0.16]], [[0, 38, 0.2], [2, 45, 0.15]], 0.13),
  bar(BbM7, [[1, 64, 0.17], [3, 62, 0.15]],   [[0, 34, 0.2], [2, 41, 0.15]], 0.13),
  bar(Gm6,  [[0, 62, 0.17], [2, 58, 0.16]],   [[0, 43, 0.19], [2, 38, 0.15]], 0.13),
  bar(A7b9, [[0, 61, 0.18], [3, 57, 0.15]],   [[0, 33, 0.2], [2, 45, 0.14]], 0.13),
];
for (let i = 0; i < 16; i++) bars.push(act1Cycle[i % 4]);

// ---- Act 2 (Bars 16-33, 18 bars, 40-85s): 庭院惊魂与痴呆风车 ----
const act2Cycle = [
  bar(Dm,   [[0, 69, 0.22], [1.5, 70, 0.2], [3, 69, 0.17]], [[0, 38, 0.22], [1, 38, 0.14], [2, 39, 0.18]], 0.14),
  bar(Edim, [[0, 67, 0.2], [2, 64, 0.19]],                  [[0, 40, 0.21], [2, 34, 0.17]], 0.15),
  bar(Ebm,  [[0.5, 66, 0.19], [2.5, 63, 0.18]],             [[0, 39, 0.21], [2, 39, 0.15]], 0.14),
  bar(A7b9, [[0, 64, 0.2], [2, 61, 0.21], [3.5, 57, 0.16]], [[0, 33, 0.22], [2, 45, 0.16]], 0.15),
];
for (let i = 0; i < 18; i++) bars.push(act2Cycle[i % 4]);

// ---- Act 3 (Bars 34-45, 12 bars, 85-115s): 雨夜抛尸 ----
const act3Cycle = [
  bar(Cm,   [[0, 60, 0.2], [2, 63, 0.18]],                  [[0, 36, 0.24], [2, 43, 0.18]], 0.16),
  bar(Fm,   [[0, 65, 0.19], [2.5, 60, 0.17]],               [[0, 29, 0.24], [2, 36, 0.18]], 0.15),
  bar(Cm,   [[1, 67, 0.2], [3, 63, 0.18]],                  [[0, 36, 0.23], [2, 39, 0.18]], 0.15),
  bar(G7b9, [[0, 62, 0.21], [2, 59, 0.19], [3, 56, 0.18]],  [[0, 31, 0.24], [2, 43, 0.18]], 0.16),
];
for (let i = 0; i < 12; i++) bars.push(act3Cycle[i % 4]);

// ---- Act 4 (Bars 46-61, 16 bars, 115-155s): 警察步步逼近与交叉剪辑心跳 ----
for (let i = 0; i < 16; i++) {
  // Accelerate intensity as police get closer to the front gate (i: 0 -> 15)
  const boost = 1 + (i / 15) * 0.24;
  const base = [
    bar(Dm,   [[0, 62, 0.18 * boost], [1, 62, 0.14 * boost], [2, 65, 0.2 * boost], [3, 62, 0.15 * boost]], [[0, 38, 0.21 * boost], [1, 45, 0.16], [2, 38, 0.2 * boost], [3, 45, 0.16]], 0.14),
    bar(Gm,   [[0, 67, 0.19 * boost], [1, 67, 0.15 * boost], [2, 70, 0.21 * boost], [3, 67, 0.16 * boost]],[[0, 43, 0.21 * boost], [1, 50, 0.16], [2, 43, 0.2 * boost], [3, 50, 0.16]], 0.14),
    bar(Edim, [[0, 64, 0.2 * boost], [1.5, 67, 0.19 * boost], [3, 70, 0.21 * boost]],                      [[0, 40, 0.22 * boost], [1, 46, 0.16], [2, 40, 0.2 * boost], [3, 46, 0.16]], 0.15),
    bar(A7b9, [[0, 69, 0.21 * boost], [1, 65, 0.18 * boost], [2, 61, 0.21 * boost], [3, 64, 0.19 * boost]],[[0, 33, 0.23 * boost], [1, 45, 0.17], [2, 33, 0.21 * boost], [3, 45, 0.17]], 0.15),
  ][i % 4];
  bars.push(base);
}

// ---- Act 5 (Bars 62-77, 16 bars, 155-195s): 密谋与涂红指甲 (Fragile twisted lullaby) ----
const act5Cycle = [
  bar(Dm9,   [[0, 74, 0.19], [2, 77, 0.18], [3, 76, 0.16]], [[0, 38, 0.18], [2, 45, 0.14]], 0.13),
  bar(Fmaj7, [[0, 72, 0.18], [2, 69, 0.17]],                [[0, 41, 0.18], [2, 48, 0.14]], 0.13),
  bar(BbM7,  [[0, 70, 0.19], [1.5, 74, 0.18], [3, 72, 0.16]],[[0, 34, 0.19], [2, 41, 0.14]], 0.13),
  bar(A7b9,  [[0, 69, 0.2], [2, 61, 0.18]],                 [[0, 33, 0.19], [2, 45, 0.14]], 0.14),
];
for (let i = 0; i < 16; i++) bars.push(act5Cycle[i % 4]);

// ---- Act 6 (Bars 78-97, 20 bars, 195-245s): 掉木牌 -> 儿时温情闪回 -> 崩溃认罪 -> 空屋余音 ----
// Bars 78-83 (195.0 - 210.0s, 6 bars): Police escort & plaque drops onto floor
for (let i = 0; i < 6; i++) {
  bars.push([
    bar(Dm,   [[0, 69, 0.19], [2, 65, 0.17]], [[0, 38, 0.2], [2, 45, 0.15]], 0.14),
    bar(Gm6,  [[0, 67, 0.18], [2.5, 64, 0.16]], [[0, 43, 0.19], [2, 38, 0.14]], 0.14),
    bar(BbM7, [[0, 65, 0.19], [2, 69, 0.18]], [[0, 34, 0.19], [2, 41, 0.14]], 0.14),
  ][i % 3]);
}
// Bars 84-88 (210.0 - 222.5s, 5 bars): WARM CHILDHOOD FLASHBACK ("儿时温情时刻" — tender F major / Bbmaj7 / Cadd9)
const warmMemoryBars = [
  bar(Fmaj7, [[0, 72, 0.21], [1, 74, 0.19], [2, 77, 0.22], [3.5, 76, 0.18]], [[0, 41, 0.18], [2, 48, 0.14]], 0.15),
  bar(BbM7,  [[0, 74, 0.21], [1.5, 72, 0.19], [3, 69, 0.18]],                [[0, 46, 0.18], [2, 53, 0.14]], 0.15),
  bar(Cadd9, [[0, 67, 0.2],  [1, 69, 0.19], [2, 72, 0.21], [3, 74, 0.19]],   [[0, 48, 0.18], [2, 55, 0.14]], 0.15),
  bar(Fmaj7, [[0, 77, 0.22], [1.5, 76, 0.2], [3, 72, 0.19]],                 [[0, 41, 0.18], [2, 53, 0.14]], 0.15),
  bar(BbM7,  [[0, 74, 0.2],  [2, 69, 0.17]],                                 [[0, 34, 0.17]], 0.13),
];
bars.push(...warmMemoryBars);

// Bars 89-96 (222.5 - 242.5s, 8 bars): Shattering Dolly-Zoom guilt, full confession & police hauling all three out
const confessCycle = [
  bar(Dm,   [[0, 74, 0.25], [1, 77, 0.24], [2, 81, 0.26], [3, 77, 0.22]], [[0, 38, 0.25], [2, 50, 0.19]], 0.17),
  bar(Gm,   [[0, 79, 0.24], [1.5, 74, 0.22], [3, 70, 0.21]],              [[0, 31, 0.24], [2, 43, 0.18]], 0.17),
  bar(BbM7, [[0, 77, 0.24], [1, 74, 0.22], [2, 69, 0.22], [3, 72, 0.2]],  [[0, 34, 0.23], [2, 46, 0.18]], 0.16),
  bar(A7b9, [[0, 73, 0.24], [2, 69, 0.21], [3, 64, 0.18]],                [[0, 33, 0.24], [2, 45, 0.18]], 0.16),
];
for (let i = 0; i < 8; i++) bars.push(confessCycle[i % 4]);

// Bar 97 (242.5 - 245.0s, 1 bar): Quiet, hollow final chord decaying to zero as front door closes
bars.push(bar([50, 57, 62], [[0, 62, 0.14]], [[0, 38, 0.15]], 0.1));

// ---- Act 7 (Bars 98-119, 22 bars, 245-300s): 5秒死寂假结局 -> 挺脊变脸 -> 奈何桥童谣 ----
// Bars 98 & 99 (245.0 - 250.0s = 5.0 seconds): COMPLETE DEAD SILENCE (Audience believes story is over!)
bars.push(SILENT_BAR, SILENT_BAR);

// Bar 100 (250.0 - 252.5s): Still silent for beat 0..1.2, then at beat 1.5 (250.9s) icy low D2 + C#5 sting as spine rises!
bars.push(bar([], [[1.5, 73, 0.22], [3.0, 74, 0.2]], [[1.5, 38, 0.25]], 0));

// Bars 101-118 (252.5 - 297.5s, 18 bars): Icy pentatonic lullaby "摇啊摇，摇到奈何桥"
const act7Lullaby = [
  bar(Dm,   [[0, 74, 0.21], [1, 77, 0.2], [2, 76, 0.2], [3, 74, 0.19]],   [[0, 38, 0.19], [2, 50, 0.14]], 0.12),
  bar(BbM7, [[0, 69, 0.2], [1.5, 70, 0.19], [3, 69, 0.18]],               [[0, 34, 0.19], [2, 46, 0.14]], 0.12),
  bar(Gm6,  [[0, 74, 0.21], [1, 77, 0.21], [2, 81, 0.23], [3, 76, 0.19]], [[0, 43, 0.19], [2, 50, 0.14]], 0.13),
  bar(A7b9, [[0, 74, 0.2], [2, 73, 0.21], [3, 69, 0.17]],                 [[0, 33, 0.2], [2, 45, 0.14]], 0.13),
];
for (let i = 0; i < 18; i++) bars.push(act7Lullaby[i % 4]);

// Final bar 119 (297.5 - 300.0s): cold unresolved D minor resonance fading to ash
bars.push(bar(Dm, [[0, 74, 0.22], [0.1, 86, 0.16]], [[0, 38, 0.24], [0, 50, 0.18]], 0.15));

// Dramatic timed bells & harp stings synchronized to exact story beats (ZERO notes in 244.5..250.8s silence!)
const bells = [
  // Missing girl poster reveal (32.5s)
  { t: 32.5, midi: 81, vel: 0.11, pan: 0.2, dur: 2.6 },
  // Corpse discovered in courtyard (45.2s)
  { t: A.act2_courtyard + 5.2, midi: 78, vel: 0.15, pan: 0.3, dur: 2.8 },
  { t: A.act2_courtyard + 5.32, midi: 73, vel: 0.13, pan: -0.25, dur: 2.8 },
  // Old mother's vacant pinwheel chime (78.0s & 143.0s)
  { t: A.act2_courtyard + 38.0, midi: 86, vel: 0.09, pan: 0.1, dur: 2.6 },
  { t: A.act4_split + 28.0, midi: 86, vel: 0.1, pan: 0.25, dur: 2.6 },
  // Crimson lipstick touches the first nail on the upright stage (171.9s)
  { t: A.act5_red_nails + 16.875, midi: 88, vel: 0.1, pan: 0.0, dur: 2.5 },
  // Wooden plaque drops unobstructed onto floor (201.8s)
  { t: A.act6_plaque + 6.8, midi: 81, vel: 0.16, pan: -0.1, dur: 3.0 },
  { t: A.act6_plaque + 7.1, midi: 74, vel: 0.14, pan: 0.1, dur: 3.0 },
  // Warm childhood memory chime (210.4s)
  { t: A.act6_plaque + 15.4, midi: 84, vel: 0.11, pan: 0.0, dur: 3.2 },
  // Act 7 AFTER 5s FALSE-ENDING SILENCE: icy chime right as head card flips 180 deg (253.8s)!
  { t: A.act7_truth + 8.8,  midi: 86, vel: 0.14, pan: 0.0, dur: 2.8 },
  { t: A.act7_truth + 11.2, midi: 89, vel: 0.11, pan: 0.15, dur: 2.4 },
  { t: A.act7_truth + 13.6, midi: 88, vel: 0.11, pan: -0.15, dur: 2.4 },
  // Flashback murder rope sting (275.5s)
  { t: A.act7_truth + 30.5, midi: 78, vel: 0.14, pan: -0.2, dur: 2.6 },
  { t: A.act7_truth + 30.65, midi: 85, vel: 0.13, pan: 0.2, dur: 2.6 },
  // Final ember chime (296.5s)
  { t: A.act7_truth + 51.5, midi: 86, vel: 0.11, pan: 0.0, dur: 3.2 },
];

const flourishes = [
  // Rainy disposal entry (85.2s)
  { t: A.act3_disposal + 0.2, notes: [60, 63, 67, 72], step: 0.11, vel: 0.13, pan: -0.2 },
  // Warm golden harp into childhood memory (210.1s)
  { t: A.act6_plaque + 15.1, notes: [65, 69, 72, 77, 81], step: 0.1, vel: 0.13, pan: 0.0 },
  // Bloodied rope drops into brazier fire (266.2s)
  { t: A.act7_truth + 21.2, notes: [62, 65, 69, 74, 77], step: 0.09, vel: 0.14, pan: 0.1 },
  // White-out into murder flashback (270.0s) and back (285.0s)
  { t: A.act7_truth + 24.9, notes: [74, 77, 81, 86], step: 0.08, vel: 0.13, pan: 0.0 },
  { t: A.act7_truth + 39.9, notes: [86, 81, 77, 74], step: 0.08, vel: 0.13, pan: 0.0 },
];

export const SCORE = {
  bpm: 96,
  gain: 0.78,
  dry: 0.86,
  wet: 0.35,
  reverbDuration: 2.2,
  seed: 609,
  startOffset: 0.04,
  fadeIn: 0.35,
  fadeOut: 2.2,
  bars,
  bells,
  flourishes,
};
