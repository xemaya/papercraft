// projects/red-nails/shots.js
// v2 Director's Cut + Optical DoF Calibrated Framing:
// True 3D optical focal-plane lenses (`depthWeight: 1.0` so vertical screen-Y tilt-shift never cuts off heads/feet,
// calibrated `depthScale: 0.55-0.78`, `focusBand: 0.58-0.66`, `ramp: 0.44`, `nearGain: 0.30` so foreground cards
// never produce gather-shader cookie-cutter blur smears while stage ensembles stay razor-sharp and far cyclorama
// backdrops melt into smooth 5.5-7.0 px atmospheric bokeh).

import { smooth, pulse, lerp } from './papercraft/lib/paper-film.js';
import { PLAN, A } from './plan.js';

// Calibrated 35mm/50mm stage & close-up optical lenses verified against `PaperPost` GLSL `coc(uv)`
export const STAGE_LENS = {
  depthWeight: 1.0,
  depthScale: 0.58,
  focusBand: 0.64,
  ramp: 0.44,
  nearGain: 0.28,
  farGain: 0.88,
  maxBlur: 6.2,
};

export const CLOSE_LENS = {
  depthWeight: 1.0,
  depthScale: 0.72,
  focusBand: 0.58,
  ramp: 0.42,
  nearGain: 0.30,
  farGain: 0.94,
  maxBlur: 6.8,
};

export const MACRO_LENS = {
  depthWeight: 1.0,
  depthScale: 0.62,
  focusBand: 0.62,
  ramp: 0.44,
  nearGain: 0.28,
  farGain: 0.85,
  maxBlur: 6.4,
};

// ---- Sheet 1: street_night (Act 1, 0.0 - 40.0s, 16 bars, 6 shots) ----
export const roadZ = (x) => 1.2 + Math.sin(x * 0.1) * 0.55;
export const POSTER_POS = [6.02, 2.55, -0.54];
// three junked sets on the kerb; each clicks on just after he has passed it, as he names who is waiting at home
export const MEM_BOX_POS = [
  [-13.2, 2.25, -2.3],
  [-7.9,  2.25, -2.3],
  [-2.3,  2.25, -2.3],
];
export const TV_ON = [13.1, 17.0, 21.5];

export function manStreetAt(t) {
  const walkU = smooth(0.6, 28.5, t);
  const x = lerp(-21.5, 4.15, walkU);
  const walking = pulse(0.5, 28.6, t, 0.7);
  const lookPoster = smooth(28.2, 30.2, t);
  return {
    x,
    z: roadZ(x),
    walk: walking * 0.85,
    hunch: lerp(0.3, 0.12, lookPoster),
    nod: -0.3 * lookPoster,
    reach: 0.5 * pulse(31.0, 38.5, t, 0.8),
  };
}

export function shotsStreetNight() {
  const manFocus = (dx = 0.6, y = 2.35) => (t) => {
    const m = manStreetAt(t);
    return [m.x + dx, y, m.z];
  };
  const TV = MEM_BOX_POS;
  return PLAN.shots('act1_commute', [
    {
      bars: 2, preset: 'establishing', fov: 30,
      target: [-16.5, 2.3, 0.2], azimDeg: 10, pitchDeg: 30, dist: 30,
      move: { kind: 'orbit', fromDeg: 6, deltaDeg: 8 },
      focus: [-17.5, 2.3, 0.6], ...STAGE_LENS,
    },
    {
      bars: 3, preset: 'medium', fov: 28,
      target: manFocus(1.4, 2.25), azimDeg: -12, pitchDeg: 12, dist: 14.5,
      focus: manFocus(0.3, 2.35), ...CLOSE_LENS,
    },
    {   // sets 1 and 2 click on behind him: he stays in the right of the frame, the set he has just passed in the left
      bars: 3, preset: 'medium', fov: 29,
      target: (t) => [manStreetAt(t).x - 2.2, 2.1, -0.6],
      azimDeg: 8, pitchDeg: 10, dist: 12.5,
      ...STAGE_LENS,
      focus: [
        { at: 0.0, target: [TV[0][0], 2.0, -2.2], focusBand: 0.7, maxBlur: 5.2, depthScale: 0.5 },
        { at: 4.0, to: [TV[1][0], 2.0, -2.2], duration: 1.2, focusBand: 0.7, maxBlur: 5.2, depthScale: 0.5 },
      ],
    },
    {   // set 3, and then all three lit down the street behind him
      bars: 3, preset: 'medium', fov: 29,
      target: (t) => [manStreetAt(t).x - lerp(1.3, 5.2, smooth(24.4, 27.4, t)), 2.1, -0.6],
      azimDeg: 18, pitchDeg: 10, dist: 9.6,
      move: ({ time: t }) => { const k = smooth(24.4, 27.4, t); return { azimDeg: lerp(18, 36, k), dist: lerp(9.6, 19, k) }; },
      focus: [TV[2][0], 2.0, -2.2], ...STAGE_LENS, focusBand: 0.8, maxBlur: 4.8, depthScale: 0.42,
    },
    {
      bars: 3, preset: 'closeup', fov: 27,
      target: [5.1, 2.35, 0.25], azimDeg: -14, pitchDeg: 11, dist: 10.6,
      ...CLOSE_LENS,
      focus: [
        { at: 0.0, target: [4.5, 2.4, 0.65], focusBand: 0.60, maxBlur: 6.5, depthScale: 0.65 },
        { at: 2.0, to: [5.5, 2.48, -0.15], duration: 1.4, overshoot: 0.02, focusBand: 0.60, maxBlur: 6.5, depthScale: 0.65 },
      ],
    },
    {
      bars: 2, preset: 'ecu', fov: 25,
      target: [POSTER_POS[0], POSTER_POS[1] - 0.1, POSTER_POS[2]], azimDeg: 10, pitchDeg: 8, dist: 5.4,
      move: { kind: 'push', by: -0.8 },
      focus: POSTER_POS, ...MACRO_LENS,
    },
  ]);
}

// ---- Sheet 2: house_courtyard (Acts 2 & 3, 40.0 - 115.0s, 30 bars, 12 shots) ----
export const CORPSE_POS = [6.3, 0.2, 3.3];       // her feet; she lies along x with her head at x = 3.7
export const TV_RIG_POS = [-7.8, 0.36, -1.6];
export const SON_SEAT_POS = [-5.8, 1.55, -0.55];
export const MOTHER_HALL_POS = [-0.2, 1.65, -1.55];
export const GRAVE_POS = [23.2, 0.5, 2.2];
export const UPSTAIRS_WIN_POS = [-2.2, 6.0, -4.3];
export const T_FOUND = A.act2_courtyard + 7.0;    // 47.0 s: the bushes come down

const hitK = (d, wind = 0.5, fall = 0.08) => (d < -wind || d >= 0 ? 0 : d < -fall ? smooth(-wind, -fall - 0.05, d) : -d / fall);
const joltOf = (t, times) => times.reduce((j, h) => Math.max(j, t >= h ? Math.exp(-(t - h) * 8) : 0), 0);
// the burial (seconds into act 3): three shovels of earth, four blows of the flat of the spade, two stamps
export const SCOOPS = [15.9, 17.3, 18.7].map((x) => A.act3_disposal + x);
export const BLOWS = [20.7, 21.6, 22.4, 23.1].map((x) => A.act3_disposal + x);
export const STAMPS = [23.7, 24.2].map((x) => A.act3_disposal + x);
export const LOOK_BACK = 24.3;                    // seconds into act 3: the moment he turns his head toward the house
export const T_DROP = A.act3_disposal + 14.3;

export function burialAt(t) {
  const fill = SCOOPS.reduce((f, h) => f + smooth(h, h + 0.35, t), 0) / SCOOPS.length;
  const done = [...BLOWS, ...STAMPS].filter((h) => t >= h).length;
  return { mat: t >= T_DROP, fill, squash: done / 6, jolt: joltOf(t, [...BLOWS, ...STAMPS]) };
}

/** her rocking and her pinwheel run on this clock: it stands still from the scream for four seconds, and again at the end of the act */
export function motherClock(t) {
  const stop = (a, b) => Math.max(0, Math.min(t, b) - a);
  return t - stop(T_FOUND + 0.3, T_FOUND + 4.2) - stop(A.act2_courtyard + 43.5, A.act2_courtyard + 45);
}

export function wifeAct2At(t) {
  const u = t - A.act2_courtyard;
  if (u < 15.2) {
    const out = smooth(0.3, 4.2, u), fall = smooth(7.15, 7.6, u), up = smooth(14.6, 15.2, u);
    const x = lerp(0.9, 2.75, out) - 1.35 * fall, z = lerp(1.7, 3.4, out);          // she stops BEHIND the bushes (z 4.15): every layer of her is on one side of them
    return {
      x, y: x < 1.9 && z < 2.4 ? 0.36 : 0, z, facing: 1, walk: pulse(0.3, 4.2, u, 0.4),
      lean: lerp(0.06 + 0.3 * smooth(4.6, 6.6, u), -0.3 * (1 - up), fall), point: 0.7 * smooth(5.4, 6.9, u) * (1 - fall),
      sit: fall * (1 - up), recoil: fall * (1 - up), cover: fall * (1 - up), panic: 0.5 * smooth(8, 9, u) * (1 - up), nod: 0.2 * smooth(4.4, 5.4, u) * (1 - fall),
    };
  }
  const k = smooth(15.5, 17.6, u), x = lerp(1.4, -2.6, k), z = lerp(3.4, 0.15, k);
  return { x, y: x < 1.9 && z < 2.4 ? 0.36 : 0, z, facing: -1, walk: pulse(15.5, 17.6, u, 0.4), panic: smooth(17.6, 19, u) * (0.55 + 0.45 * smooth(32, 33, u)) };
}

export function manAct23At(t) {
  if (t < A.act3_disposal) {
    const u = t - A.act2_courtyard;
    if (u < 15.4) {       // at the door; the scream; out to her; down on one knee
      const run = smooth(10.4, 12.7, u), x = lerp(0.3, 3.15, run), z = lerp(1.0, 2.75, run), kneel = smooth(13.2, 14.1, u) * (1 - smooth(14.9, 15.4, u));
      return {
        x, z, y: x < 1.9 && z < 2.4 ? 0.36 : 0, facing: u < 7.4 ? -1 : 1, walk: pulse(10.4, 12.7, u, 0.3), hunch: 0.2 + 0.25 * kneel,
        kneel, reach: 0.75 * kneel, showBriefcase: u < 7.4, nod: 0.35 * smooth(12.7, 13.2, u),
      };
    }
    const k = smooth(15.6, 17.6, u), x = lerp(3.15, -3.9, k), z = lerp(2.75, 0.1, k);
    const accuse = pulse(17.6, 21.4, u, 0.35), sag = smooth(29.5, 32, u);
    return {
      x, z, y: x < 1.9 && z < 2.4 ? 0.36 : 0, facing: -1, walk: pulse(15.6, 17.6, u, 0.4), hunch: 0.16 + 0.35 * sag,
      armN: accuse > 0.02 ? [lerp(0.06, 1.2, accuse), lerp(0.16, 0.15, accuse)] : null, nod: 0.3 * sag, tremble: accuse,
    };
  }
  const v = t - A.act3_disposal, gx = GRAVE_POS[0] - 1.95;
  const haul = smooth(0.4, 13.4, v), x = lerp(5.5, gx, haul), z = lerp(2.9, GRAVE_POS[2] - 0.15, haul);   // between the spoil heap (z - 0.7) and the earth over her (z + 0.5), astride neither
  const base = { x, z, y: 0, facing: 1 };
  if (v < 14.3) return { ...base, walk: pulse(0.4, 13.4, v, 0.6) * 0.72, hunch: 0.42, carry: true, spade: -1.95, spadeGrip: 1.15 };
  if (v < 15.0) return { ...base, hunch: 0.3, spade: -1.95, spadeGrip: 1.15, nod: 0.3 };
  if (v < 20.0) {   // shovelling: down into the heap, up and over
    const k = SCOOPS.reduce((a, h) => Math.max(a, pulse(h - 0.75, h + 0.3, t, 0.3)), 0), thr = SCOOPS.reduce((a, h) => Math.max(a, pulse(h - 0.1, h + 0.45, t, 0.2)), 0);
    return { ...base, lean: 0.5 * k - 0.1 * thr + 0.2, armN: [0.5 + 0.8 * thr, 0.35], armF: [0.75 + 0.7 * thr, 0.5], spade: Math.PI, spadeGrip: 0.35, nod: 0.25, legs: [0.3, -0.25, -0.3, -0.2] };
  }
  if (v < 23.3) {   // the flat of the spade, four times
    const k = BLOWS.reduce((a, h) => Math.max(a, hitK(t - h)), 0);
    return { ...base, lean: lerp(0.62, -0.14, k), armN: [lerp(0.55, 2.75, k), 0.3], armF: [lerp(0.7, 2.6, k), 0.45], spade: Math.PI, spadeGrip: 0.35, nod: lerp(0.35, -0.1, k), legs: [0.34, -0.3, -0.32, -0.22] };
  }
  if (v < LOOK_BACK) {   // and his heel
    const k = STAMPS.reduce((a, h) => Math.max(a, hitK(t - h, 0.36, 0.07)), 0);
    return { ...base, x: x + 0.75, lean: 0.25 - 0.1 * k, legs: [lerp(0.25, 1.15, k), lerp(-0.1, -1.35, k), -0.1, -0.12], armN: [0.3, 0.4], armF: [-0.3, 0.5], spade: -2.6, spadeGrip: 0.9, nod: 0.45 };
  }
  // the last stamp is down. He turns and looks back at the house, and the picture goes there after him
  return { ...base, x: x + 0.75, hunch: 0.3, spade: -2.6, spadeGrip: 0.9, nod: -0.3 * smooth(LOOK_BACK, LOOK_BACK + 0.25, v), facing: -1 };
}

export function shotsHouseCourtyard() {
  const G = GRAVE_POS, shake = (t) => joltOf(t, [...BLOWS, ...STAMPS]);
  return [
    ...PLAN.shots('act2_courtyard', [
      {   // the house at dusk: she comes out into the yard, he is still at the door
        bars: 2, preset: 'wide', fov: 31,
        target: [-0.6, 2.9, 0.2], azimDeg: 8, pitchDeg: 17, dist: 23,
        move: { kind: 'push', by: -2.2 },
        focus: [0.5, 2.0, 1.4], ...STAGE_LENS, focusBand: 0.8,
      },
      {   // THE DISCOVERY: a slow creep on her back; the bushes drop; the lens falls on what was behind them
        bars: 3, preset: 'medium', fov: 29,
        target: [3.5, 2.1, 3.5], azimDeg: -16, pitchDeg: 8, dist: 11.4,
        move: ({ time: t }) => {
          const creep = smooth(45, T_FOUND, t), drop = smooth(T_FOUND + 0.22, T_FOUND + 0.5, t), back = smooth(T_FOUND + 2.4, T_FOUND + 5.4, t);
          const j = Math.exp(-Math.max(0, t - T_FOUND - 0.5) * 5) * drop * 0.09;
          const tx = lerp(lerp(3.5, 4.9, drop), 3.6, back), ty = lerp(lerp(2.1, 0.55, drop), 1.0, back) + j * Math.sin(t * 61);
          return {
            target: [tx + j * Math.sin(t * 47), ty, 3.5], dist: lerp(lerp(lerp(11.4, 9.6, creep), 6.4, drop), 9.0, back),
            pitchDeg: lerp(lerp(8, 27, drop), 17, back), azimDeg: lerp(-16, -6, drop),
          };
        },
        focus: (t) => (t < T_FOUND ? [2.8, 1.9, 3.75] : [4.9, 0.4, 3.4]), ...CLOSE_LENS, focusBand: 0.7,
      },
      {   // from straight above: her, and the two of them come to stand over her
        bars: 2, preset: 'closeup', fov: 27,
        target: [4.7, 0.2, 3.3], azimDeg: 0, pitchDeg: 68, dist: 8.2,
        move: { kind: 'push', by: -1.5 },
        focus: [4.9, 0.2, 3.3], ...STAGE_LENS, focusBand: 0.9, depthScale: 0.4,
      },
      {
        bars: 3, preset: 'medium', fov: 30,
        target: [-4.7, 1.9, -0.5], azimDeg: 14, pitchDeg: 14, dist: 11.4,
        move: { kind: 'push', by: -0.9 },
        focus: [-4.6, 1.8, -0.3], ...STAGE_LENS,
      },
      {
        bars: 3, preset: 'closeup', fov: 27,
        target: [SON_SEAT_POS[0] - 0.2, 1.5, SON_SEAT_POS[2]], azimDeg: 22, pitchDeg: 9, dist: 7.0,
        move: { kind: 'push', by: -0.9 },
        focus: [-5.6, 1.5, -0.55], ...STAGE_LENS,
      },
      {
        bars: 2, preset: 'medium', fov: 29,
        target: [-3.1, 2.2, 0.1], azimDeg: -8, pitchDeg: 12, dist: 9.4,
        focus: [-3.1, 2.2, 0.1], ...STAGE_LENS,
      },
      {
        bars: 3, preset: 'closeup', fov: 27,
        target: [MOTHER_HALL_POS[0] + 0.25, 2.6, MOTHER_HALL_POS[2]], azimDeg: 10, pitchDeg: 7, dist: 8.4,
        move: { kind: 'push', by: -2.0 },
        focus: [MOTHER_HALL_POS[0], 2.6, -1.3], ...STAGE_LENS,
      },
    ]),
    ...PLAN.shots('act3_disposal', [
      {
        bars: 3, preset: 'lowHero', fov: 29,
        target: (t) => { const m = manAct23At(t); return [m.x + 0.7, 2.4, m.z]; },
        azimDeg: -14, pitchDeg: 7, dist: 12.5,
        focus: (t) => { const m = manAct23At(t); return [m.x, 2.3, m.z]; }, ...STAGE_LENS,
      },
      {
        bars: 3, preset: 'wide', fov: 30,
        target: (t) => { const m = manAct23At(t); return [m.x + 1.6, 2.1, m.z - 0.3]; },
        azimDeg: 8, pitchDeg: 17, dist: 18,
        focus: (t) => { const m = manAct23At(t); return [m.x + 0.4, 2.0, m.z]; }, ...STAGE_LENS,
      },
      {   // the earth goes back in
        bars: 2, preset: 'medium', fov: 29,
        target: [G[0] - 0.9, 1.7, G[2]], azimDeg: -10, pitchDeg: 18, dist: 12.6,
        move: { kind: 'push', by: -1.4 },
        focus: [G[0] - 1.0, 1.5, G[2]], ...STAGE_LENS,
      },
      {   // from the level of the grave: every blow shakes the frame
        bars: 2, preset: 'closeup', fov: 27,
        target: [G[0] - 0.9, 2.0, G[2]], azimDeg: 24, pitchDeg: 3, dist: 9.6,
        move: ({ time: t }) => { const j = shake(t) * 0.14; return { target: [G[0] - 0.9 + j * Math.sin(t * 53), 2.0 + j * Math.sin(t * 71), G[2]] }; },
        focus: [G[0] - 1.2, 1.6, G[2]], ...CLOSE_LENS, focusBand: 0.75,
      },
      {   // he looks back at the house. Someone is at the upstairs window.
        bars: 2, preset: 'wide', fov: 29,
        target: [-1.2, 5.6, -4.3], azimDeg: 20, pitchDeg: 5, dist: 23,
        move: { kind: 'push', by: -10.5 },
        focus: [-2.2, 6.0, -4.3], ...STAGE_LENS, focusBand: 0.8,
      },
    ]),
  ];
}

// ---- Sheet 3: split_panic (Acts 4 & 5, 115.0 - 195.0s, 32 bars, 13 shots — ZERO split screen!) ----
export const COUPLE_WINDOW_POS = [0.6, 2.15, 0.7];
export const SON_ACT4_TV_POS = [4.8, 1.6, -1.2];
export const MOTHER_ACT4_POS = [7.4, 1.75, -0.8];
export const VANITY_ACT5_POS = [1.8, 2.05, -1.35];
export const MOTHER_ACT5_POS = [7.7, 1.9, 0.1];
export const UPRIGHT_NAIL_POS = [4.5, 0.36, 2.5];
export const UPRIGHT_NAIL_FOCUS = [4.5, 2.48, 2.42];

/** the two officers through act 4: neighbour 1, neighbour 2, then this house's gate, and round to the back yard. Nobody knocks: people are at their gates already. */
export function policeAt(t) {
  const u = t - A.act4_split, lead = 1.75;
  let x, walk = 0, aim = 0.62 + 0.12 * Math.sin(t * 2.3);
  if (u < 17.5) { x = lerp(-17.2, -14.3, smooth(0.2, 2.6, u)); walk = pulse(0.2, 2.6, u, 0.4) * 0.75; }
  else if (u < 32.5) { x = lerp(-10.9, -8.6, smooth(17.5, 19.0, u)); walk = pulse(17.5, 19.0, u, 0.3) * 0.7; aim = 0.5; }
  else {
    x = lerp(-7.2, -4.7, smooth(32.5, 35.2, u)); walk = Math.max(pulse(32.5, 35.2, u, 0.4), pulse(36.2, 40, u, 0.3)) * 0.8;
    aim = lerp(0.85, 0.55, smooth(36.2, 40.0, u)) + 0.1 * Math.sin(t * 2.3);
  }
  // Round the back of the old house, in single file down the passage between the neighbour's gate and the side wall
  // (x = -4): the heavy one first, the tall one steps across behind him and follows. Nobody goes through a wall.
  const in2 = smooth(36.2, 37.0, u), back2 = smooth(36.2, 39.2, u), along2 = smooth(39.0, 40.0, u);
  const in1 = smooth(36.2, 37.4, u), back1 = smooth(37.4, 40.0, u);
  const c2 = { x: x + 0.7 * in2 + 1.8 * along2, z: 0.9 - 7.2 * back2, path: x + 0.7 * in2 + 1.8 * along2 + 7.2 * back2 };
  const tuck = smooth(36.2, 36.7, u);       // he drops back level with the gate post BEFORE he steps across in front of it
  const c1 = { x: x - lead + 2.45 * in1, z: 1.4 - 0.6 * tuck - 5.8 * back1, path: x + 2.45 * in1 + 0.6 * tuck + 5.8 * back1 };
  return {
    cop1: { x: c1.x, z: c1.z, facing: 1, walk, phase: c1.path * 2.05, aim, flashlight: true },
    cop2: { x: c2.x, z: c2.z, facing: 1, walk, phase: c2.path * 2.05 + 1.7, note: true, flashlight: false },
  };
}

export function shotsSplitPanic() {
  return [
    ...PLAN.shots('act4_split', [
      {
        bars: 2,
        preset: 'medium',
        fov: 30,
        target: [-14.8, 2.2, 0.7],
        azimDeg: 10,
        pitchDeg: 16,
        dist: 14.2,
        move: { kind: 'push', by: -1.4 },
        focus: [-14.6, 2.2, 0.9],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'medium',
        fov: 30, target: [-10.5, 2.2, 0.5], azimDeg: 4, pitchDeg: 18, dist: 15.5,
        // across the street and the yard wall and in at the window, quickly: the talking is inside
        move: ({ time: t }) => { const k = smooth(120.1, 122.3, t), k2 = smooth(122.3, 127.5, t); return { target: [lerp(-10.5, 0.9, k), lerp(2.2, 2.35, k), 0.5], azimDeg: lerp(4, -6, k), pitchDeg: lerp(18, 13, k), dist: lerp(15.5, 10.8, k) - 0.9 * k2 }; },
        focus: (t) => [lerp(-10.5, 0.8, smooth(120.1, 122.3, t)), 2.3, 0.6],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'medium',
        fov: 29,
        target: [4.4, 1.75, -0.95],
        azimDeg: 14,
        pitchDeg: 14,
        dist: 10.4,
        focus: [4.4, 1.7, -1.0],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 29,
        target: [-8.6, 2.25, 0.5],
        azimDeg: 12,
        pitchDeg: 13,
        dist: 11.2,
        move: { kind: 'push', by: -1.4 },
        focus: [-8.5, 2.25, 0.55],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 28,
        target: COUPLE_WINDOW_POS,
        azimDeg: -10,
        pitchDeg: 12,
        dist: 8.8,
        move: { kind: 'push', by: -0.8 },
        focus: [0.8, 2.1, 0.35],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 27,
        target: [MOTHER_ACT4_POS[0], 2.2, MOTHER_ACT4_POS[2]],
        azimDeg: -6,
        pitchDeg: 10,
        dist: 7.8,
        move: { kind: 'push', by: -0.8 },
        focus: [7.0, 1.75, -0.85],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'lowHero',
        fov: 29,
        target: [-4.4, 2.2, 0.9],
        azimDeg: 14,
        pitchDeg: 8,
        dist: 10.2,
        move: { kind: 'push', by: -1.6 },
        focus: [-4.2, 2.2, 0.95],
        ...STAGE_LENS,
      },
    ]),
    ...PLAN.shots('act5_red_nails', [
      {
        bars: 3,
        preset: 'medium',
        fov: 29,
        target: VANITY_ACT5_POS,
        azimDeg: 8,
        pitchDeg: 14,
        dist: 9.8,
        move: { kind: 'push', by: -1.2 },
        focus: [1.9, 2.0, -1.35],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'medium',
        fov: 28,
        target: [6.8, 2.05, 0.1],
        azimDeg: 10,
        pitchDeg: 11,
        dist: 9.0,
        move: { kind: 'push', by: -1.0 },
        focus: [6.9, 2.0, 0.1],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        // the whole old hand, his hand clamped on its palm from the left; the lipstick comes down on the forefinger
        target: [UPRIGHT_NAIL_FOCUS[0] - 0.65, UPRIGHT_NAIL_FOCUS[1] - 0.14, UPRIGHT_NAIL_FOCUS[2]],
        azimDeg: -5,
        pitchDeg: 9,
        dist: 6.3,
        move: { kind: 'push', by: -0.4 },
        focus: [UPRIGHT_NAIL_FOCUS[0] - 0.6, UPRIGHT_NAIL_FOCUS[1] + 0.3, UPRIGHT_NAIL_FOCUS[2]],
        ...MACRO_LENS,
      },
      {
        bars: 2,
        preset: 'ecu',
        fov: 26,
        // later: the little finger, the last one; the rest of the hand already red beside it
        target: [UPRIGHT_NAIL_FOCUS[0] + 0.95, UPRIGHT_NAIL_FOCUS[1] + 0.3, UPRIGHT_NAIL_FOCUS[2]],
        azimDeg: 5,
        pitchDeg: 9,
        dist: 5.0,
        move: { kind: 'push', by: -0.5 },
        focus: [UPRIGHT_NAIL_FOCUS[0] + 1.25, UPRIGHT_NAIL_FOCUS[1] + 0.25, UPRIGHT_NAIL_FOCUS[2]],
        ...MACRO_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        target: [MOTHER_ACT5_POS[0] - 0.2, 2.45, MOTHER_ACT5_POS[2]],
        azimDeg: 6,
        pitchDeg: 8,
        dist: 7.6,
        move: { kind: 'push', by: -1.3 },
        focus: [MOTHER_ACT5_POS[0], 2.4, MOTHER_ACT5_POS[2]],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'wide',
        fov: 31,
        target: [2.8, 2.05, 0.0],
        azimDeg: -6,
        pitchDeg: 19,
        dist: 15.2,
        focus: [2.6, 2.0, 0.0],
        ...STAGE_LENS,
      },
    ]),
  ];
}

// ---- Sheet 4: house_ending (Acts 6 & 7, 195.0 - 300.0s, 42 bars, 17 shots) ----
export const PLAQUE_ROOT_POS = [-0.75, 0.36, 2.78];
export const PLAQUE_FLOOR_POS = [-0.75, 0.78, 2.7];
export const WARM_FB_POS = [-4.2, 1.75, -11.5];
export const LANE_Z = 1.95;                      // the one depth everybody is marched out along, in single file
export const OUT_X = -12.5;                     // out through the doorway in the left wall and off into the dark: past here nobody is in any frame
export const MAN_CONFESS_POS = [0.55, 1.9, LANE_Z];
export const MOTHER_CENTER_POS = [0.2, 2.15, 0.1];
export const BRAZIER_POS = [5.25, 0.95, -0.2];
export const DRAWER_POS = [2.85, 1.2, -1.45];
export const MOTHER_FIRE_POS = [2.7, 2.4, -0.25];   // beside the brazier, clear of it: she reaches across to it
export const WIPE_NAIL_POS = [0.2, 0.36, 2.4];
export const WIPE_NAIL_FOCUS = [0.2, 2.48, 2.32];
export const FB_MURDER_POS = [0.8, 1.65, -11.45];
export const FB_PLAQUE_TRAP_POS = [5.4, 1.95, -11.45];

/** the old mother alone (w = seconds into act 7): still; her back; her face; the plaque in her hand, to the fire; into it */
export function motherAct7At(t) {
  const w = t - A.act7_truth, C0 = MOTHER_CENTER_POS, F = MOTHER_FIRE_POS;
  const toFire = smooth(19.0, 22.4, w);
  const x = lerp(C0[0], F[0], toFire), z = lerp(C0[2], F[2], toFire);
  const plaque = w >= 17.5 && w < 49.0, read = smooth(40.7, 42.0, w), toss = smooth(48.5, 49.0, w), sit = smooth(50.2, 52, w);
  const pose = {
    x, z, yaw: 0, hunch: 0.95 * (1 - smooth(5.8, 8.6, w)), revealTruth: smooth(8.8, 9.48, w), redNails: w < 17.2, senileTime: 0,
    shuffle: w > 19.0 && w < 22.4 ? 0.6 : 0, crouch: 0.3 * sit,
    headTilt: 0.06 * smooth(9.6, 11, w) * (1 - smooth(17, 18, w)), headTurn: plaque ? -0.22 * read * (1 - toss) : 0,
  };
  // low at her side; up beside her face to read it; out over the coals
  if (plaque) pose.armR = [lerp(lerp(0.3, 0.75, read), 1.25, toss), lerp(lerp(0.75, 2.2, read), 0.5, toss), 0.5];
  if (w >= 49.0) { const warm = smooth(50.4, 52.2, w); pose.armR = [lerp(0.3, 1.05, warm), lerp(0.3, 0.25, warm), lerp(0.3, 0.55, warm)]; pose.armL = [0.1 + 0.15 * warm, 0.3 + 0.6 * warm, 0.3 + 0.6 * warm]; }   // one hand out over the coals
  return { pose, plaque };
}

export function shotsHouseEnding() {
  const C0 = MOTHER_CENTER_POS, F = MOTHER_FIRE_POS;
  return [
    ...PLAN.shots('act6_plaque', [
      { bars: 2, preset: 'medium', fov: 30, target: [-0.3, 2.1, 0.7], azimDeg: 6, pitchDeg: 17, dist: 15.6, move: { kind: 'push', by: -1.4 }, focus: [-0.2, 2.0, 0.7], ...STAGE_LENS },
      // it slides out of her sleeve
      { bars: 2, preset: 'medium', fov: 29, target: [-0.9, 1.7, 1.5], azimDeg: -8, pitchDeg: 14, dist: 10.8, move: { kind: 'push', by: -1.6 }, focus: [-1.0, 1.5, 1.4], ...STAGE_LENS },
      { bars: 2, preset: 'ecu', fov: 25, target: PLAQUE_FLOOR_POS, azimDeg: 2, pitchDeg: 26, dist: 3.4, move: { kind: 'push', by: -0.6 }, focus: PLAQUE_FLOOR_POS, ...MACRO_LENS, depthScale: 0.4, maxBlur: 5.0, focusBand: 0.8 },
      { bars: 3, preset: 'medium', fov: 29, target: [WARM_FB_POS[0] - 0.4, 2.0, WARM_FB_POS[2]], azimDeg: 6, pitchDeg: 12, dist: 11.2, move: { kind: 'push', by: -1.6 }, focus: WARM_FB_POS, ...STAGE_LENS },
      { bars: 2, preset: 'closeup', fov: 27, target: [WARM_FB_POS[0] + 0.35, 2.45, WARM_FB_POS[2]], azimDeg: -6, pitchDeg: 8, dist: 8.6, move: { kind: 'push', by: -0.8 }, focus: [WARM_FB_POS[0] + 0.3, 2.3, WARM_FB_POS[2]], ...CLOSE_LENS },
      { bars: 3, preset: 'closeup', target: [MAN_CONFESS_POS[0] - 0.55, 2.3, MAN_CONFESS_POS[2] - 0.3], azimDeg: -10, pitchDeg: 9, dist: 8.6, move: { kind: 'dollyZoom', fovFrom: 20, fovTo: 32, anchorDist: 8.6 }, focus: [MAN_CONFESS_POS[0], 2.2, MAN_CONFESS_POS[2]], ...STAGE_LENS },
      { bars: 3, preset: 'lowHero', fov: 30, target: [0.6, 2.2, 1.6], azimDeg: -12, pitchDeg: 7, dist: 11.4, move: { kind: 'push', by: -1.0 }, focus: [0.6, 2.1, 2.0], ...STAGE_LENS },
      { bars: 3, preset: 'wide', fov: 30, target: [-1.2, 2.1, 0.9], azimDeg: 6, pitchDeg: 18, dist: 17.2, focus: [-1.2, 2.0, 0.9], ...STAGE_LENS },
    ]),
    ...PLAN.shots('act7_truth', [
      // nothing. A clock.
      { bars: 2, preset: 'wide', fov: 30, target: [0.2, 2.0, 0.25], azimDeg: 0, pitchDeg: 18, dist: 15.8, move: { kind: 'push', by: -1.9 }, focus: C0, ...STAGE_LENS },
      // her back comes up, one bone at a time; then the face
      { bars: 3, preset: 'closeup', fov: 26, target: [C0[0], 2.3, C0[2]], azimDeg: 3, pitchDeg: 7, dist: 8.2,
        move: ({ time: t }) => { const k = smooth(250.4, 254.2, t), p = smooth(254.4, 257.5, t); return { target: [C0[0], lerp(2.3, 3.1, k), C0[2]], dist: lerp(8.2, 6.9, k) - 1.2 * p }; },
        focus: (t) => [C0[0], lerp(2.3, 3.3, smooth(250.4, 254.2, t)), C0[2] + 0.1], ...STAGE_LENS },
      { bars: 2, preset: 'closeup', fov: 27, target: [WIPE_NAIL_FOCUS[0] + 0.22, WIPE_NAIL_FOCUS[1], WIPE_NAIL_FOCUS[2]], azimDeg: 0, pitchDeg: 10, dist: 6.1, move: { kind: 'truck', right: -0.65 }, focus: WIPE_NAIL_FOCUS, ...MACRO_LENS },
      // the plaque in her hand; she takes it across to the fire
      { bars: 3, preset: 'closeup', fov: 28, target: [C0[0] + 0.5, 2.3, C0[2]], azimDeg: -8, pitchDeg: 12, dist: 8.6,
        move: ({ time: t }) => { const m = motherAct7At(t).pose, k = smooth(264.0, 267.4, t); return { target: [m.x + lerp(0.5, 0.8, k), 2.3, m.z], azimDeg: lerp(-8, 4, k), dist: lerp(8.6, 7.9, k) }; },
        focus: (t) => { const m = motherAct7At(t).pose; return [m.x, 2.5, m.z]; }, ...STAGE_LENS },
      { bars: 3, preset: 'medium', fov: 29, target: [0.9, 1.7, -11.3], azimDeg: 0, pitchDeg: 17, dist: 12.6, move: { kind: 'push', by: -2.6 }, focus: [1.0, 1.2, -11.2], ...STAGE_LENS, focusBand: 0.8 },
      { bars: 3, preset: 'closeup', fov: 27, target: [5.4, 2.5, -11.45], azimDeg: -6, pitchDeg: 9, dist: 8.2, move: { kind: 'push', by: -1.6 }, focus: [5.4, 2.5, -11.4], ...CLOSE_LENS },
      // by the fire: she holds his plaque up and reads it
      { bars: 2, preset: 'closeup', fov: 29, target: [3.95, 2.0, -0.2], azimDeg: 6, pitchDeg: 13, dist: 9.2, move: { kind: 'push', by: -0.8 }, focus: [4.2, 1.6, 0.1], ...STAGE_LENS },
      { bars: 2, preset: 'closeup', fov: 27, target: [F[0] + 0.35, 3.15, F[2]], azimDeg: 8, pitchDeg: 7, dist: 5.8, move: { kind: 'push', by: -0.7 }, focus: [F[0], 3.2, F[2] + 0.1], ...CLOSE_LENS },
      { bars: 2, preset: 'wide', from: { target: [3.7, 2.2, -0.2], azimDeg: 6, pitchDeg: 14, dist: 10.8, fov: 28 }, to: { target: [0.6, 2.4, 0.0], azimDeg: 3, pitchDeg: 28, dist: 23.0, fov: 31 }, focus: [3.0, 2.0, 0.0], ...STAGE_LENS, focusBand: 0.9 },
    ]),
  ];
}
