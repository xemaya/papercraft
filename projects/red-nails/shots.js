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
export const MEM_BOX_POS = [
  [-11.5, 2.25, -1.95], // Lit TV/Window 1: nagging wife shadow (along sidewalk curb behind walking Man)
  [-4.5,  2.25, -1.95], // Lit TV/Window 2: gaming shut-in son shadow
  [1.2,   2.25, -1.90], // Lit TV/Window 3: wife shoving old mother shadow
];

export function manStreetAt(t) {
  const walkU = smooth(0.6, 28.5, t);
  const x = lerp(-21.5, 4.15, walkU);
  const walking = pulse(0.5, 28.6, t, 0.7);
  const lookPoster = smooth(28.2, 30.2, t);
  return {
    x,
    z: roadZ(x),
    walk: walking * 0.85,
    hunch: lerp(0.28, 0.16, lookPoster),
    headTilt: 0.22 * lookPoster,
    reach: 0.18 * pulse(31.0, 38.5, t, 0.8),
  };
}

export function shotsStreetNight() {
  const manFocus = (dx = 0.6, y = 2.35) => (t) => {
    const m = manStreetAt(t);
    return [m.x + dx, y, m.z];
  };
  return PLAN.shots('act1_commute', [
    {
      bars: 2,
      preset: 'establishing',
      fov: 30,
      target: [-16.5, 2.3, 0.2],
      azimDeg: 10,
      pitchDeg: 34,
      dist: 30,
      move: { kind: 'orbit', fromDeg: 6, deltaDeg: 8 },
      focus: [-17.5, 2.3, 0.6],
      ...STAGE_LENS,
    },
    {
      bars: 3,
      preset: 'medium',
      fov: 28,
      target: manFocus(0.8, 2.25),
      azimDeg: -10,
      pitchDeg: 16,
      dist: 15.5,
      focus: manFocus(0.3, 2.35),
      ...CLOSE_LENS,
    },
    {
      bars: 3,
      preset: 'medium',
      fov: 29,
      target: (t) => [lerp(-10.8, -4.4, smooth(12.5, 20.0, t)), 2.25, -0.55],
      azimDeg: 10,
      pitchDeg: 13,
      dist: 14.5,
      ...STAGE_LENS,
      focus: [
        { at: 0.0, target: [-10.8, 2.25, -0.45], focusBand: 0.64, maxBlur: 6.2, depthScale: 0.58 },
        { at: 3.8, to: [-4.4, 2.25, -0.45], duration: 1.4, focusBand: 0.64, maxBlur: 6.2, depthScale: 0.58 },
      ],
    },
    {
      bars: 3,
      preset: 'medium',
      fov: 28,
      target: (t) => [lerp(-0.2, 1.3, smooth(20.0, 27.5, t)), 2.25, -0.45],
      azimDeg: -8,
      pitchDeg: 14,
      dist: 13.8,
      move: { kind: 'push', by: -1.8 },
      focus: [0.9, 2.25, -0.35],
      ...STAGE_LENS,
    },
    {
      bars: 3,
      preset: 'closeup',
      fov: 27,
      target: [5.1, 2.35, 0.25],
      azimDeg: -14,
      pitchDeg: 11,
      dist: 10.6,
      ...CLOSE_LENS,
      focus: [
        { at: 0.0, target: [4.5, 2.4, 0.65], focusBand: 0.60, maxBlur: 6.5, depthScale: 0.65 },
        { at: 2.0, to: [5.5, 2.48, -0.15], duration: 1.4, overshoot: 0.02, focusBand: 0.60, maxBlur: 6.5, depthScale: 0.65 },
      ],
    },
    {
      bars: 2,
      preset: 'ecu',
      fov: 25,
      target: [POSTER_POS[0], POSTER_POS[1] - 0.1, POSTER_POS[2]],
      azimDeg: 10,
      pitchDeg: 8,
      dist: 5.4,
      move: { kind: 'push', by: -0.8 },
      focus: POSTER_POS,
      ...MACRO_LENS,
    },
  ]);
}

// ---- Sheet 2: house_courtyard (Acts 2 & 3, 40.0 - 115.0s, 30 bars, 12 shots) ----
export const CORPSE_POS = [4.8, 0.55, 3.4];
export const TV_RIG_POS = [-7.8, 0.36, -1.6];
export const SON_SEAT_POS = [-5.8, 1.55, -0.55];
export const MOTHER_HALL_POS = [-0.2, 1.65, -1.55];
export const REED_DUMP_POS = [23.2, 1.2, 2.2];
export const UPSTAIRS_WIN_POS = [-2.2, 5.1, -5.2];

export function manAct23At(t) {
  if (t < A.act3_disposal) {
    const u = t - A.act2_courtyard;
    const toYard = smooth(5.0, 8.0, u);
    const toSon = smooth(13.5, 16.0, u);
    const x = u < 13.5 ? lerp(-3.6, 2.4, toYard) : lerp(2.4, -3.9, toSon);
    const z = u < 13.5 ? lerp(1.2, 2.8, toYard) : lerp(2.8, 0.1, toSon);
    const walk = Math.max(pulse(5.0, 8.1, u, 0.4), pulse(13.5, 16.1, u, 0.4));
    const facing = u < 13.5 ? 1 : -1;
    return { x, z, facing, walk, hunch: 0.18, carrySack: false, kneel: 0, reach: pulse(15.5, 24.0, u, 0.6) };
  }
  const u = t - A.act3_disposal;
  const haul = smooth(0.4, 16.5, u);
  const x = lerp(5.5, 21.8, haul);
  const z = lerp(2.6, 2.2, haul);
  const dropped = u >= 17.5;
  return {
    x,
    z,
    facing: u < 24.5 ? 1 : -1,
    walk: pulse(0.4, 16.5, u, 0.6) * 0.72,
    hunch: dropped ? 0.35 : 0.42,
    carrySack: !dropped,
    kneel: smooth(19.5, 21.2, u),
    reach: pulse(16.2, 18.5, u, 0.5),
  };
}

export function shotsHouseCourtyard() {
  return [
    ...PLAN.shots('act2_courtyard', [
      {
        bars: 2,
        preset: 'wide',
        fov: 31,
        target: [-3.8, 2.0, -0.4],
        azimDeg: 6,
        pitchDeg: 22,
        dist: 17.5,
        move: { kind: 'push', by: -1.8 },
        focus: [-3.8, 1.9, -0.2],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'medium',
        fov: 29,
        target: [3.8, 1.35, 3.1],
        azimDeg: -12,
        pitchDeg: 19,
        dist: 12.8,
        move: { kind: 'push', by: -1.8 },
        focus: [3.9, 1.15, 3.2],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 27,
        target: [CORPSE_POS[0], 0.75, CORPSE_POS[2]],
        azimDeg: 14,
        pitchDeg: 22,
        dist: 7.8,
        move: { kind: 'orbit', fromDeg: 8, deltaDeg: 10 },
        focus: [4.2, 0.85, 3.25],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'medium',
        fov: 30,
        target: [-5.2, 1.8, -0.6],
        azimDeg: 14,
        pitchDeg: 15,
        dist: 11.4,
        focus: [-5.0, 1.7, -0.5],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        target: [SON_SEAT_POS[0] + 0.15, 1.65, SON_SEAT_POS[2]],
        azimDeg: 20,
        pitchDeg: 11,
        dist: 7.4,
        move: { kind: 'push', by: -0.8 },
        focus: [-5.4, 1.65, -0.55],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'medium',
        fov: 29,
        target: [-2.8, 2.0, -0.2],
        azimDeg: -8,
        pitchDeg: 14,
        dist: 10.6,
        focus: [-2.8, 2.0, -0.35],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        target: [MOTHER_HALL_POS[0], 1.75, MOTHER_HALL_POS[2]],
        azimDeg: -4,
        pitchDeg: 12,
        dist: 7.6,
        move: { kind: 'push', by: -0.9 },
        focus: [MOTHER_HALL_POS[0], 1.75, -1.2],
        ...STAGE_LENS,
      },
    ]),
    ...PLAN.shots('act3_disposal', [
      {
        bars: 3,
        preset: 'lowHero',
        fov: 29,
        target: (t) => { const m = manAct23At(t); return [m.x + 0.5, 2.05, m.z]; },
        azimDeg: -14,
        pitchDeg: 8,
        dist: 13.5,
        focus: (t) => { const m = manAct23At(t); return [m.x, 2.1, m.z]; },
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'wide',
        fov: 30,
        target: (t) => { const m = manAct23At(t); return [m.x + 1.0, 1.95, m.z - 0.3]; },
        azimDeg: 6,
        pitchDeg: 22,
        dist: 21,
        focus: (t) => { const m = manAct23At(t); return [m.x + 0.4, 2.0, m.z]; },
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'medium',
        fov: 29,
        target: [22.6, 1.55, 2.2],
        azimDeg: -12,
        pitchDeg: 17,
        dist: 13.2,
        move: { kind: 'push', by: -1.6 },
        focus: [22.5, 1.4, 2.2],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 27,
        target: [22.2, 1.35, 2.2],
        azimDeg: 14,
        pitchDeg: 13,
        dist: 8.6,
        focus: [22.3, 1.35, 2.2],
        ...CLOSE_LENS,
      },
      {
        bars: 2,
        preset: 'wide',
        fov: 29,
        target: [-1.8, 4.1, -4.4],
        azimDeg: 18,
        pitchDeg: 14,
        dist: 19.5,
        move: { kind: 'push', by: -2.2 },
        focus: [-2.0, 3.8, -3.6],
        ...STAGE_LENS,
      },
    ]),
  ];
}

// ---- Sheet 3: split_panic (Acts 4 & 5, 115.0 - 195.0s, 32 bars, 13 shots — ZERO split screen!) ----
export const COUPLE_WINDOW_POS = [0.6, 2.15, 0.7];
export const SON_ACT4_TV_POS = [4.8, 1.6, -1.2];
export const MOTHER_ACT4_POS = [7.4, 1.75, -0.8];
export const VANITY_ACT5_POS = [1.8, 2.05, -1.35];
export const MOTHER_ACT5_POS = [6.6, 1.9, -0.5];
export const UPRIGHT_NAIL_POS = [4.5, 0.36, 2.5];
export const UPRIGHT_NAIL_FOCUS = [4.5, 2.48, 2.42];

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
        from: { target: [-10.5, 2.2, 0.5], azimDeg: 4, pitchDeg: 18, dist: 15.5, fov: 30 },
        to:   { target: [0.8,   2.15, 0.5], azimDeg: -6, pitchDeg: 16, dist: 11.6, fov: 29 },
        focus: (t) => [lerp(-10.5, 0.8, smooth(120.0, 127.5, t)), 2.15, 0.5],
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
        target: MOTHER_ACT4_POS,
        azimDeg: -6,
        pitchDeg: 12,
        dist: 7.4,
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
        target: [5.9, 1.85, -0.5],
        azimDeg: 12,
        pitchDeg: 14,
        dist: 9.4,
        focus: [5.8, 1.85, -0.55],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        target: [UPRIGHT_NAIL_FOCUS[0] - 0.32, UPRIGHT_NAIL_FOCUS[1], UPRIGHT_NAIL_FOCUS[2]],
        azimDeg: -6,
        pitchDeg: 10,
        dist: 6.3,
        move: { kind: 'truck', right: 0.68, up: 0.05 },
        focus: UPRIGHT_NAIL_FOCUS,
        ...MACRO_LENS,
      },
      {
        bars: 2,
        preset: 'ecu',
        fov: 26,
        target: [UPRIGHT_NAIL_FOCUS[0] + 0.28, UPRIGHT_NAIL_FOCUS[1] - 0.02, UPRIGHT_NAIL_FOCUS[2]],
        azimDeg: 6,
        pitchDeg: 9,
        dist: 5.7,
        move: { kind: 'push', by: -0.55 },
        focus: UPRIGHT_NAIL_FOCUS,
        ...MACRO_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        target: [MOTHER_ACT5_POS[0], 1.95, MOTHER_ACT5_POS[2]],
        azimDeg: 6,
        pitchDeg: 11,
        dist: 7.4,
        move: { kind: 'push', by: -0.75 },
        focus: [6.2, 1.9, -0.55],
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
export const PLAQUE_ROOT_POS = [-0.55, 0.36, 2.35];
export const PLAQUE_FLOOR_POS = [-0.55, 1.24, 1.96];
export const WARM_FB_POS = [-4.2, 1.75, -11.5];
export const MAN_CONFESS_POS = [1.45, 1.65, 0.75];
export const MOTHER_CENTER_POS = [0.2, 2.15, 0.25];
export const BRAZIER_POS = [1.35, 0.95, 0.95];
export const DRAWER_POS = [2.85, 1.05, -1.45];
export const WIPE_NAIL_POS = [0.2, 0.36, 2.4];
export const WIPE_NAIL_FOCUS = [0.2, 2.48, 2.32];
export const FB_MURDER_POS = [0.8, 1.65, -11.45];
export const FB_PLAQUE_TRAP_POS = [5.4, 1.95, -11.45];

export function shotsHouseEnding() {
  return [
    ...PLAN.shots('act6_plaque', [
      {
        bars: 2,
        preset: 'medium',
        fov: 30,
        target: [-0.3, 2.05, 0.7],
        azimDeg: 6,
        pitchDeg: 19,
        dist: 15.6,
        move: { kind: 'push', by: -1.4 },
        focus: [-0.2, 2.0, 0.7],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'medium',
        fov: 29,
        target: [-0.55, 1.45, 1.6],
        azimDeg: -6,
        pitchDeg: 17,
        dist: 11.2,
        focus: [-0.4, 1.4, 1.4],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'ecu',
        fov: 25,
        target: PLAQUE_FLOOR_POS,
        azimDeg: 0,
        pitchDeg: 31,
        dist: 5.2,
        move: { kind: 'push', by: -0.45 },
        focus: [-0.55, 1.24, 1.72],
        ...MACRO_LENS,
        depthScale: 0.46,
        maxBlur: 5.4,
      },
      {
        bars: 3,
        preset: 'medium',
        fov: 29,
        target: WARM_FB_POS,
        azimDeg: 6,
        pitchDeg: 14,
        dist: 10.6,
        move: { kind: 'push', by: -1.3 },
        focus: WARM_FB_POS,
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 27,
        target: [WARM_FB_POS[0] + 0.25, 1.7, WARM_FB_POS[2]],
        azimDeg: -6,
        pitchDeg: 11,
        dist: 7.4,
        move: { kind: 'push', by: -0.6 },
        focus: [WARM_FB_POS[0] + 0.25, 1.7, WARM_FB_POS[2]],
        ...CLOSE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        target: MAN_CONFESS_POS,
        azimDeg: 14,
        pitchDeg: 12,
        dist: 9.8,
        move: { kind: 'dollyZoom', fovFrom: 20, fovTo: 32, anchorDist: 9.8 },
        focus: [1.2, 1.7, 0.55],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'lowHero',
        fov: 30,
        target: [1.5, 1.8, 0.45],
        azimDeg: -10,
        pitchDeg: 8,
        dist: 12.2,
        focus: [1.3, 1.8, 0.45],
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'wide',
        fov: 30,
        target: [-1.8, 2.05, 0.9],
        azimDeg: 6,
        pitchDeg: 19,
        dist: 16.8,
        focus: [-1.8, 2.0, 0.9],
        ...STAGE_LENS,
      },
    ]),
    ...PLAN.shots('act7_truth', [
      {
        bars: 2,
        preset: 'wide',
        fov: 30,
        target: [0.2, 1.95, 0.25],
        azimDeg: 0,
        pitchDeg: 19,
        dist: 15.8,
        drift: 0.008,
        focus: MOTHER_CENTER_POS,
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 26,
        target: [MOTHER_CENTER_POS[0], 2.38, MOTHER_CENTER_POS[2]],
        azimDeg: 3,
        pitchDeg: 9,
        dist: 7.4,
        move: { kind: 'push', by: -0.85 },
        focus: [MOTHER_CENTER_POS[0], 2.35, 0.05],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 27,
        target: [WIPE_NAIL_FOCUS[0] + 0.22, WIPE_NAIL_FOCUS[1], WIPE_NAIL_FOCUS[2]],
        azimDeg: 0,
        pitchDeg: 10,
        dist: 6.1,
        move: { kind: 'truck', right: -0.65 },
        focus: WIPE_NAIL_FOCUS,
        ...MACRO_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        from: { target: DRAWER_POS,  azimDeg: -12, pitchDeg: 16, dist: 9.2, fov: 28 },
        to:   { target: BRAZIER_POS, azimDeg: 10,  pitchDeg: 17, dist: 7.2, fov: 27 },
        focus: (t) => {
          const k = smooth(262.5, 267.5, t);
          return [lerp(2.3, 1.35, k), lerp(1.25, 1.15, k), lerp(-0.85, 0.55, k)];
        },
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'medium',
        fov: 29,
        target: FB_MURDER_POS,
        azimDeg: 0,
        pitchDeg: 14,
        dist: 11.6,
        move: { kind: 'push', by: -1.8 },
        focus: FB_MURDER_POS,
        ...STAGE_LENS,
      },
      {
        bars: 3,
        preset: 'closeup',
        fov: 27,
        target: FB_PLAQUE_TRAP_POS,
        azimDeg: -6,
        pitchDeg: 11,
        dist: 8.2,
        move: { kind: 'push', by: -0.9 },
        focus: FB_PLAQUE_TRAP_POS,
        ...CLOSE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 28,
        target: [0.95, 1.25, 0.65],
        azimDeg: 12,
        pitchDeg: 15,
        dist: 8.0,
        focus: [0.95, 1.3, 0.45],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'closeup',
        fov: 27,
        target: [0.25, 2.0, 0.25],
        azimDeg: 10,
        pitchDeg: 11,
        dist: 7.5,
        focus: [0.25, 2.0, 0.05],
        ...STAGE_LENS,
      },
      {
        bars: 2,
        preset: 'wide',
        from: { target: [0.3, 1.85, 0.3], azimDeg: 8, pitchDeg: 16, dist: 11.5, fov: 28 },
        to:   { target: [0.2, 2.0,  0.1], azimDeg: 3, pitchDeg: 30, dist: 22.0, fov: 31 },
        focus: [0.3, 1.8, 0.1],
        ...STAGE_LENS,
      },
    ]),
  ];
}
