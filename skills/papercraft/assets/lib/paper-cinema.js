// papercraft / paper-cinema.js
// Cinematography, optical rack focus and curved paper backdrop cycloramas for papercraft short films.
// Engine-free core (shot grammar presets, aspect-aware lens math, Dolly-Zoom solver, C2 diopter/log-depth rack focus,
// multi-shot sequencer, continuity + focus/zoom checks, and continuous panoramic cyclorama arc layout) so every path
// and focus pull can be tested in Node without WebGL; binds directly to the 3D harness `H` (reading `H.THREE`,
// `H.popup`, `H.printed`, `H.glowing` and `H.setCameraController`) in the browser.

import * as P2 from './paperkit-2d.js';
import { smootherstep, polarCameraPos, checkContinuity } from './paper-motion.js';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const REF_ASPECT = 16 / 9;

// ---------------------------------------------------------------------------------------------------------------
// 1. Multi-shot grammar presets & aspect-aware lens math
// ---------------------------------------------------------------------------------------------------------------

/**
 * Calibrated shot scale presets for papercraft films. Distances and vertical aim offsets are expressed in multiples
 * of `heroHeight` (default 3.6 world units ~ 3.6 cm cardstock figure) so the grammar scales cleanly across worlds.
 *
 * Notice how `depthWeight` and `depthScale` evolve with camera elevation (`pitchDeg`):
 * - High tabletop angles (`establishing`, `wide`: 33-46 deg) blend screen-Y tilt-shift with depth (`depthWeight` 0.8-0.88).
 * - Eye-level and heroic low angles (`medium`, `closeup`, `ecu`, `lowHero`, `ots`: 4-20 deg) transition to pure 3D
 *   optical focal planes (`depthWeight` 0.96-1.0, explicit `depthScale` 2.9-4.8) so tall vertical cards at the focus
 *   distance stay crisp from base crease to top crown while foreground dirty-frame props and far cyclorama tiers melt
 *   into creamy bokeh.
 */
export const SHOT_PRESETS = {
  establishing: {
    fov: 28, pitchDeg: 46, distH: 13.5, aimYH: 0.50, sideOffsetH: 0,
    focusBand: 0.32, ramp: 0.34, maxBlur: 13, nearGain: 1.55, farGain: 1.0, depthWeight: 0.80, depthScale: null,
    drift: 0.10,
  },
  wide: {
    fov: 27, pitchDeg: 32, distH: 9.2, aimYH: 0.55, sideOffsetH: 0,
    focusBand: 0.28, ramp: 0.32, maxBlur: 15, nearGain: 1.60, farGain: 1.0, depthWeight: 0.88, depthScale: 2.35,
    drift: 0.08,
  },
  medium: {
    fov: 24, pitchDeg: 18, distH: 5.6, aimYH: 0.62, sideOffsetH: 0,
    focusBand: 0.22, ramp: 0.28, maxBlur: 18, nearGain: 1.72, farGain: 1.06, depthWeight: 0.97, depthScale: 2.95,
    drift: 0.055,
  },
  closeup: {
    fov: 20, pitchDeg: 11, distH: 3.3, aimYH: 0.68, sideOffsetH: 0,
    focusBand: 0.16, ramp: 0.24, maxBlur: 22, nearGain: 1.88, farGain: 1.15, depthWeight: 1.0, depthScale: 3.85,
    drift: 0.035,
  },
  ecu: {
    fov: 18, pitchDeg: 8, distH: 2.1, aimYH: 0.72, sideOffsetH: 0,
    focusBand: 0.12, ramp: 0.20, maxBlur: 26, nearGain: 2.05, farGain: 1.25, depthWeight: 1.0, depthScale: 4.80,
    drift: 0.02,
  },
  lowHero: {
    fov: 29, pitchDeg: 5, distH: 4.4, aimYH: 0.78, sideOffsetH: 0,
    focusBand: 0.20, ramp: 0.26, maxBlur: 20, nearGain: 1.80, farGain: 1.12, depthWeight: 1.0, depthScale: 3.25,
    drift: 0.045,
  },
  ots: {
    fov: 22, pitchDeg: 13, distH: 4.6, aimYH: 0.66, sideOffsetH: 0.55,
    focusBand: 0.15, ramp: 0.22, maxBlur: 24, nearGain: 2.20, farGain: 1.15, depthWeight: 1.0, depthScale: 4.10,
    drift: 0.04,
  },
  topDown: {
    fov: 25, pitchDeg: 76, distH: 10.5, aimYH: 0.20, sideOffsetH: 0,
    focusBand: 0.44, ramp: 0.36, maxBlur: 10, nearGain: 1.40, farGain: 1.0, depthWeight: 0.94, depthScale: 1.85,
    drift: 0.05,
  },
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const lerpAngleRad = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
const lerpAngleDeg = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;

/** Resolve a named preset + explicit shot overrides into concrete world-unit framing and lens parameters. */
export function resolveShotPreset(presetName = 'wide', overrides = {}, heroHeight = 3.6) {
  const base = SHOT_PRESETS[presetName] || SHOT_PRESETS.wide;
  const H = heroHeight > 0 ? heroHeight : 3.6;
  const pitchDeg = overrides.pitchDeg ?? base.pitchDeg;
  // Auto-adapt optical depthWeight & depthScale whenever a shot lowers pitch below 32 deg unless explicitly set
  const lowFactor = smootherstep(34, 16, pitchDeg);
  const autoDepthWeight = lerp(base.depthWeight ?? 0.8, 1.0, lowFactor);
  const defaultScale = base.depthScale != null ? base.depthScale : lerp(2.05, 3.2, lowFactor);
  return {
    preset: SHOT_PRESETS[presetName] ? presetName : 'wide',
    fov: overrides.fov ?? base.fov,
    pitchDeg,
    dist: overrides.dist ?? (overrides.distH ?? base.distH) * H,
    aimY: overrides.aimY ?? (overrides.aimYH ?? base.aimYH) * H,
    sideOffset: overrides.sideOffset ?? (overrides.sideOffsetH ?? base.sideOffsetH ?? 0) * H,
    azimDeg: overrides.azimDeg ?? overrides.yaw ?? 0,
    rollDeg: overrides.rollDeg ?? 0,
    drift: overrides.drift ?? base.drift,
    lens: {
      focusBand: overrides.lens?.focusBand ?? overrides.focusBand ?? base.focusBand,
      ramp: overrides.lens?.ramp ?? overrides.ramp ?? base.ramp,
      maxBlur: overrides.lens?.maxBlur ?? overrides.maxBlur ?? base.maxBlur,
      nearGain: overrides.lens?.nearGain ?? overrides.nearGain ?? base.nearGain,
      farGain: overrides.lens?.farGain ?? overrides.farGain ?? base.farGain,
      depthWeight: overrides.lens?.depthWeight ?? overrides.depthWeight ?? autoDepthWeight,
      depthScale: overrides.lens?.depthScale !== undefined
        ? overrides.lens.depthScale
        : (overrides.depthScale !== undefined ? overrides.depthScale : (lowFactor > 0.01 ? defaultScale : base.depthScale)),
    },
  };
}

/**
 * Convert an authored 16:9 vertical FOV (deg) to the active frame's vertical FOV using the kit's short-side rule:
 * 16:9 and wider keep `fov16x9`; vertical / tall frames (9:16 Reel, 4:5) keep horizontal framing scaled by `closer`.
 */
export function lensFovForAspect(fov16x9 = 26, aspect = REF_ASPECT, closer = 1.33) {
  const a = Math.max(0.1, Number(aspect) || REF_ASPECT);
  const z = a < 1 ? Math.min(1 / a, Math.max(1, closer) ** (Math.log(1 / a) / Math.log(REF_ASPECT))) : 1;
  const ty0 = Math.tan((fov16x9 * DEG) / 2);
  const ty = a >= 1 ? ty0 : ty0 / a / z;
  return 2 * Math.atan(ty) * RAD;
}

/**
 * Hitchcock Dolly-Zoom (Vertigo) counter-distance solver: returns the camera distance at `fovNowDeg` that keeps a
 * subject originally framed at `(anchorDist, fovFromDeg)` at the exact same apparent screen height while background
 * perspective expands or compresses.
 */
export function dollyZoomDist(anchorDist, fovFromDeg, fovNowDeg) {
  const t0 = Math.tan(clamp(fovFromDeg, 4, 120) * DEG * 0.5);
  const t1 = Math.tan(clamp(fovNowDeg, 4, 120) * DEG * 0.5);
  return anchorDist * (t0 / Math.max(1e-5, t1));
}

/** Standard easing curves for camera moves and focus pulls (u in [0..1] -> [0..1]). */
export function easeCurve(kind = 'smoother', u = 0, overshoot = 0) {
  const t = clamp(u, 0, 1);
  if (typeof kind === 'function') return kind(t);
  if (kind === 'linear') return t;
  if (kind === 'easeIn') return t * t * (2 - t * 0.8) / 1.2;
  if (kind === 'easeOut') return 1 - (1 - t) * (1 - t);
  if (kind === 'focusPull' || overshoot > 0) {
    const ov = overshoot > 0 ? overshoot : 0.04;
    // Piecewise C2 quintic: reaches 1 + ov at u = 0.72 with zero 1st & 2nd derivatives, settles to 1.0 at u = 1.0
    return t < 0.72
      ? smootherstep(0, 0.72, t) * (1 + ov)
      : (1 + ov) - ov * smootherstep(0.72, 1.0, t);
  }
  return smootherstep(0, 1, t);
}

// ---------------------------------------------------------------------------------------------------------------
// 2. Target & optical Rack Focus resolution
// ---------------------------------------------------------------------------------------------------------------

/**
 * Resolve a target or focus reference at `time` into world coordinates `[x, y, z]`.
 * Accepts:
 * - `[x, y, z]` or `[x, z]` (lifted by `defaultY`)
 * - `{ x, y, z }` / `THREE.Vector3`
 * - A `H.popup(...)` hinge handle (`{ group }`) or `THREE.Object3D`
 * - `{ target, offset: [dx, dy, dz], yOffset }`
 * - `(time) => ref` function
 */
export function resolveWorldPoint(ref, time = 0, defaultY = 2.2) {
  if (ref == null) return [0, defaultY, 0];
  if (typeof ref === 'function') return resolveWorldPoint(ref(time), time, defaultY);
  if (Array.isArray(ref)) {
    if (ref.length >= 3) return [+ref[0] || 0, +ref[1] || 0, +ref[2] || 0];
    return [+ref[0] || 0, defaultY, +ref[1] || 0];
  }
  if (typeof ref === 'object') {
    // a scene object or a hinge handle first: a light, a rig or a handle may carry a `target` of its own
    const obj = ref.group && ref.group.position ? ref.group : (ref.isObject3D || ref.position ? ref : null);
    if (!obj && 'target' in ref && ref.target != null) {
      const base = resolveWorldPoint(ref.target, time, ref.yOffset ?? defaultY);
      const off = ref.offset || [0, 0, 0];
      return [base[0] + (off[0] || 0), base[1] + (off[1] || 0), base[2] + (off[2] || 0)];
    }
    if (obj) {
      if (typeof obj.updateWorldMatrix === 'function') obj.updateWorldMatrix(true, false);
      const e = obj.matrixWorld?.elements;
      const wx = e ? e[12] : (obj.position?.x ?? 0);
      const wy = e ? e[13] : (obj.position?.y ?? 0);
      const wz = e ? e[14] : (obj.position?.z ?? 0);
      const hLift = ref.focusY ?? (typeof ref.size === 'number' && ref.size > 0 ? Math.max(1.1, ref.size * 12 * 0.56) : defaultY);
      return [wx, wy + hLift, wz];
    }
    if ('x' in ref || 'z' in ref) {
      return [+(ref.x ?? 0), +(ref.y ?? defaultY), +(ref.z ?? 0)];
    }
  }
  return [0, defaultY, 0];
}

/**
 * Optical diopter / log-depth focus interpolation between 3D world targets `ptA` and `ptB` relative to `camPos`.
 * Linear world-space lerps rush past close foreground objects in the first few frames; interpolating distance
 * logarithmically (`d = dA * (dB / dA)^p`) along the interpolated sight ray sweeps the sharp band from near foreground
 * to far background at a perceptually uniform rate, like turning a real cinema macro lens ring.
 */
export function opticalFocusLerp(camPos, ptA, ptB, u, { ease = 'smoother', overshoot = 0, mode = 'optical' } = {}) {
  const p = easeCurve(ease, u, overshoot);
  if (!camPos || mode === 'linear') {
    return [lerp(ptA[0], ptB[0], p), lerp(ptA[1], ptB[1], p), lerp(ptA[2], ptB[2], p)];
  }
  const vxA = ptA[0] - camPos[0], vyA = ptA[1] - camPos[1], vzA = ptA[2] - camPos[2];
  const vxB = ptB[0] - camPos[0], vyB = ptB[1] - camPos[1], vzB = ptB[2] - camPos[2];
  const dA = Math.hypot(vxA, vyA, vzA), dB = Math.hypot(vxB, vyB, vzB);
  if (dA < 1e-3 || dB < 1e-3) {
    return [lerp(ptA[0], ptB[0], p), lerp(ptA[1], ptB[1], p), lerp(ptA[2], ptB[2], p)];
  }
  const dx = lerp(vxA / dA, vxB / dB, p);
  const dy = lerp(vyA / dA, vyB / dB, p);
  const dz = lerp(vzA / dA, vzB / dB, p);
  const dn = Math.hypot(dx, dy, dz) || 1;
  // Log-depth interpolation handles overshoot (p > 1) smoothly as well
  const dist = dA * Math.exp(Math.log(dB / dA) * p);
  return [camPos[0] + (dx / dn) * dist, camPos[1] + (dy / dn) * dist, camPos[2] + (dz / dn) * dist];
}

function lerpLens(a, b, p) {
  const out = { ...a };
  for (const k of ['focusBand', 'ramp', 'maxBlur', 'nearGain', 'farGain', 'depthWeight']) {
    if (a[k] != null && b[k] != null) out[k] = lerp(a[k], b[k], p);
    else if (b[k] != null && p >= 0.5) out[k] = b[k];
  }
  if (a.depthScale != null || b.depthScale != null) {
    const sa = a.depthScale ?? 2.1, sb = b.depthScale ?? 2.1;
    out.depthScale = lerp(sa, sb, p);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// 2b. Exact CPU mirror of `PaperPost` GPU DoF (`evalPaperDofCoc`, `dofSharpSlab`, `auditSceneDof`)
// ---------------------------------------------------------------------------------------------------------------

function buildCameraBasis(camState, { aspect = REF_ASPECT, closer = 1.33 } = {}) {
  const pos = camState.pos || [0, 2, 10];
  const target = camState.target || [0, 2, 0];
  const focus = camState.focus || target;
  const fovY = lensFovForAspect(camState.fov ?? 26, aspect, closer);
  const fovYRad = fovY * DEG;
  const tanHalfY = Math.tan(fovYRad * 0.5);

  let fx = target[0] - pos[0], fy = target[1] - pos[1], fz0 = target[2] - pos[2];
  const fl = Math.hypot(fx, fy, fz0) || 1;
  fx /= fl; fy /= fl; fz0 /= fl;

  // right0 = normalize(cross(fwd, [0, 1, 0])) = normalize([-fz, 0, fx])
  let rx = -fz0, ry = 0, rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;
  // up0 = cross(right0, fwd)
  let ux = ry * fz0 - rz * fy;
  let uy = rz * fx - rx * fz0;
  let uz = rx * fy - ry * fx;
  const ul = Math.hypot(ux, uy, uz) || 1;
  ux /= ul; uy /= ul; uz /= ul;

  const rollDeg = camState.rollDeg || 0;
  if (Math.abs(rollDeg) > 1e-4) {
    const cr = Math.cos(rollDeg * DEG), sr = Math.sin(rollDeg * DEG);
    const nrx = rx * cr + ux * sr, nry = ry * cr + uy * sr, nrz = rz * cr + uz * sr;
    const nux = ux * cr - rx * sr, nuy = uy * cr - ry * sr, nuz = uz * cr - rz * sr;
    rx = nrx; ry = nry; rz = nrz;
    ux = nux; uy = nuy; uz = nuz;
  }

  const fdx = focus[0] - pos[0], fdy = focus[1] - pos[1], fdz = focus[2] - pos[2];
  const focusZ = Math.max(0.01, fdx * fx + fdy * fy + fdz * fz0);
  const focusVx = fdx * rx + fdy * ry + fdz * rz;
  const focusVy = fdx * ux + fdy * uy + fdz * uz;
  const focusNdcX = focusVx / Math.max(1e-4, focusZ * tanHalfY * aspect);
  const focusNdcY = focusVy / Math.max(1e-4, focusZ * tanHalfY);
  const focusScreenY = clamp(focusNdcY * 0.5 + 0.5, 0.1, 0.9);
  const focusScreenX = focusNdcX * 0.5 + 0.5;

  const pitch = Math.max(0.05, Math.asin(clamp(-fy, -0.999, 0.999)));
  const lens = camState.lens || {};
  const uKD = lens.depthScale != null
    ? lens.depthScale
    : Math.min(9, 1 / (fovYRad * (Math.cos(pitch) / Math.sin(pitch))));

  return {
    pos, target, focus, lens, aspect, fovY, fovYRad, tanHalfY,
    fwd: [fx, fy, fz0], right: [rx, ry, rz], up: [ux, uy, uz],
    focusZ, focusNdcX, focusNdcY, focusScreenX, focusScreenY, uKD,
  };
}

function cocFromTerms(uvY, viewZ, basis, { shortSide = 1080, bandScale = 1, magnify = 1 } = {}) {
  const lens = basis.lens;
  const band = (lens.focusBand ?? 0.26) * bandScale;
  const ramp = Math.max(0.02, (lens.ramp ?? 0.34) * bandScale);
  const maxBlurPx = (lens.maxBlur ?? 14) * (shortSide / 1080) * magnify;
  const nearGain = lens.nearGain ?? 1.6;
  const farGain = lens.farGain ?? 1.0;
  const depthWeight = lens.depthWeight ?? 0.8;

  const tiltTerm = uvY - basis.focusScreenY;
  const depthTerm = ((viewZ - basis.focusZ) / basis.focusZ) * basis.uKD;
  const signedC = lerp(tiltTerm, depthTerm, depthWeight);
  const a0 = clamp((Math.abs(signedC) - band * 0.5) / ramp, 0, 1);
  const a = a0 * a0 * (3 - 2 * a0) * 0.35 + a0 * 0.65;
  const gain = signedC < 0 ? nearGain : farGain;
  const cocPx = Math.min(a * gain, 1.0) * maxBlurPx;
  return { cocPx, signedC, tiltTerm, depthTerm, maxBlurPx, band, ramp, nearGain, farGain, depthWeight };
}

/**
 * Exact 1:1 CPU evaluation of `PaperPost` (`paperkit-3d.js`) Circle-of-Confusion radius (px on a 1080p short side)
 * for any 3D world point `worldPt = [x, y, z]`.
 * Note: in `PaperPost`, `cocPx < 0.6` bypasses blur and receives unsharp-mask bite (`isSharp = true`).
 */
export function evalPaperDofCoc(camState, worldPt, opts = {}) {
  const basis = opts._basis || buildCameraBasis(camState, opts);
  const px = worldPt[0] - basis.pos[0], py = worldPt[1] - basis.pos[1], pz = worldPt[2] - basis.pos[2];
  const viewZ = px * basis.fwd[0] + py * basis.fwd[1] + pz * basis.fwd[2];
  const vx = px * basis.right[0] + py * basis.right[1] + pz * basis.right[2];
  const vy = px * basis.up[0] + py * basis.up[1] + pz * basis.up[2];
  const denomY = Math.max(1e-4, Math.abs(viewZ) * basis.tanHalfY);
  const ndcX = viewZ > 1e-4 ? vx / (denomY * basis.aspect) : (vx >= 0 ? 4 : -4);
  const ndcY = viewZ > 1e-4 ? vy / denomY : (vy >= 0 ? 4 : -4);
  const uvX = ndcX * 0.5 + 0.5;
  const uvY = ndcY * 0.5 + 0.5;
  const terms = cocFromTerms(uvY, Math.max(0.01, viewZ), basis, opts);
  return {
    ...terms,
    viewZ,
    focusZ: basis.focusZ,
    deltaZ: viewZ - basis.focusZ,
    ndcX,
    ndcY,
    uvX,
    uvY,
    uKD: basis.uKD,
    focusScreenX: basis.focusScreenX,
    focusScreenY: basis.focusScreenY,
    isSharp: terms.cocPx < 0.6,
    isNearBlur: terms.signedC < 0 && terms.cocPx >= 0.6,
    isFarBlur: terms.signedC > 0 && terms.cocPx >= 0.6,
    inFrustum: viewZ > 0.25 && Math.abs(ndcX) <= 1.0 && Math.abs(ndcY) <= 1.0,
  };
}

/**
 * Compute the exact view-space depth interval `[nearSharpZ, farSharpZ]` along the sightline (`uvY == focusScreenY`)
 * whose Circle-of-Confusion stays at or below `maxCocPx` (default `1.2` px).
 */
export function dofSharpSlab(camState, opts = {}) {
  const maxCocPx = opts.maxCocPx ?? 1.2;
  const basis = opts._basis || buildCameraBasis(camState, opts);
  const band = (basis.lens.focusBand ?? 0.26) * (opts.bandScale ?? 1);
  const ramp = Math.max(0.02, (basis.lens.ramp ?? 0.34) * (opts.bandScale ?? 1));
  const maxBlurPx = (basis.lens.maxBlur ?? 14) * ((opts.shortSide ?? 1080) / 1080) * (opts.magnify ?? 1);
  const nearGain = basis.lens.nearGain ?? 1.6;
  const farGain = basis.lens.farGain ?? 1.0;
  const dw = Math.max(0.15, basis.lens.depthWeight ?? 0.8);
  const kdEff = Math.max(1e-3, basis.uKD * dw);

  const solveHalfC = (gain) => {
    if (maxBlurPx <= maxCocPx || gain <= 1e-5) return 99;
    const targetA = (maxCocPx / maxBlurPx) / gain;
    if (targetA >= 1) return band * 0.5 + ramp;
    let lo = 0, hi = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) * 0.5;
      const val = mid * mid * (3 - 2 * mid) * 0.35 + mid * 0.65;
      if (val < targetA) lo = mid; else hi = mid;
    }
    return band * 0.5 + ((lo + hi) * 0.5) * ramp;
  };

  const nearRel = solveHalfC(nearGain) / kdEff;
  const farRel = solveHalfC(farGain) / kdEff;
  const nearSharpZ = basis.focusZ * Math.max(0.05, 1 - nearRel);
  const farSharpZ = nearRel >= 50 && farRel >= 50 ? Infinity : basis.focusZ * (1 + farRel);
  return {
    focusZ: +basis.focusZ.toFixed(3),
    nearSharpZ: +nearSharpZ.toFixed(3),
    farSharpZ: Number.isFinite(farSharpZ) ? +farSharpZ.toFixed(3) : 999,
    slabWidth: Number.isFinite(farSharpZ) ? +(farSharpZ - nearSharpZ).toFixed(3) : 999,
    uKD: +basis.uKD.toFixed(3),
    depthWeight: +(basis.lens.depthWeight ?? 0.8).toFixed(3),
    focusScreenX: +basis.focusScreenX.toFixed(3),
    focusScreenY: +basis.focusScreenY.toFixed(3),
    maxBlurPx: +maxBlurPx.toFixed(2),
  };
}

function sampleMeshLocalPoints(mesh) {
  const box = mesh.userData?.card?.box;
  if (box && Number.isFinite(box.x0) && Number.isFinite(box.x1)) {
    const cx = (box.x0 + box.x1) * 0.5;
    const cy = (box.y0 + box.y1) * 0.5;
    const yLo = box.y0 + box.h * 0.18;
    const yHi = box.y0 + box.h * 0.82;
    const xLo = box.x0 + box.w * 0.18;
    const xHi = box.x0 + box.w * 0.82;
    return [
      [cx, cy, 0],
      [cx, yHi, 0],
      [cx, yLo, 0],
      [xLo, cy, 0],
      [xHi, cy, 0],
      [box.x0, box.y0, 0],
      [box.x1, box.y0, 0],
      [box.x0, box.y1, 0],
      [box.x1, box.y1, 0],
    ];
  }
  const geo = mesh.geometry;
  if (geo) {
    if (!geo.boundingBox && typeof geo.computeBoundingBox === 'function') geo.computeBoundingBox();
    const bb = geo.boundingBox;
    if (bb && bb.min && bb.max) {
      const cx = (bb.min.x + bb.max.x) * 0.5;
      const cy = (bb.min.y + bb.max.y) * 0.5;
      const cz = (bb.min.z + bb.max.z) * 0.5;
      return [
        [cx, cy, cz],
        [bb.min.x, bb.min.y, cz],
        [bb.max.x, bb.min.y, cz],
        [bb.min.x, bb.max.y, cz],
        [bb.max.x, bb.max.y, cz],
      ];
    }
  }
  return [[0, 0, 0]];
}

function classifySceneMesh(mesh, sceneRoot) {
  if (!mesh || !mesh.isMesh || mesh.isInstancedMesh) return null;
  if (mesh.geometry?.type === 'PlaneGeometry' && mesh.parent === sceneRoot) return null; // ground sheet
  let tagged = null;
  let topChild = mesh;
  let allowOcc = false;
  for (let q = mesh; q && q !== sceneRoot; q = q.parent) {
    if (q.visible === false) return null;
    if (q.name === 'life') return null;
    if (q.userData?.isCyclorama) return { skip: true, role: 'cyclorama' };
    if (q.userData?.dofRole === 'ignore') return null;
    if (q.userData?.allowOcclusion) allowOcc = true;
    if (!tagged && (q.userData?.dofLabel || q.userData?.dofRole)) tagged = q;
    if (q.parent === sceneRoot) topChild = q;
  }
  const owner = tagged || topChild;
  const role = owner.userData?.dofRole || (allowOcc ? 'setPiece' : 'subject');
  const label = owner.userData?.dofLabel
    || owner.name
    || mesh.name
    || (role === 'setPiece' ? '场景布景' : '舞台卡片');
  return { owner, role, label, allowOcc };
}

/**
 * Audit every visible 3D entity on the page (`H.scene`) at a given camera & focus state `camState`, returning:
 * - `ok`: boolean (`issues.length === 0`)
 * - `issues`: detailed blur defects (`dof:target-blur`, `dof:tilt-shift-bleed`, `dof:subject-blur`,
 *   `dof:foreground-smear`, `dof:interior-scatter`) with screen pixel rectangles `rectPx` & world depth deltas
 * - `entities`: sorted on-screen entities with `[x0, y0, w, h]` canvas bounds and `[minCocPx, medianCocPx, maxCocPx]`
 * - `slab`: sharp depth slab `{ focusZ, nearSharpZ, farSharpZ, slabWidth, uKD, focusScreenX, focusScreenY }`
 */
export function auditSceneDof(H, camState, opts = {}) {
  if (!H || !H.scene) return { ok: true, issues: [], entities: [], slab: null, skipped: 'no-scene' };
  const frameW = opts.frameW ?? H.frame?.w ?? 1920;
  const frameH = opts.frameH ?? H.frame?.h ?? 1080;
  const aspect = opts.aspect ?? H.frame?.aspect ?? (frameW / Math.max(1, frameH));
  const closer = opts.closer ?? H.view?.closer ?? 1.33;
  const shortSide = opts.shortSide ?? Math.min(frameW, frameH);
  const bandScale = opts.bandScale ?? globalThis?.__papercraft?.post?.bandScale ?? 1;
  const magnify = opts.magnify ?? globalThis?.__papercraft?.post?.magnify ?? 1;

  const evalOpts = { aspect, closer, shortSide, bandScale, magnify };
  const basis = buildCameraBasis(camState, evalOpts);
  evalOpts._basis = basis;

  const maxTargetCocPx = opts.maxTargetCocPx ?? 1.2;
  const maxTiltBleedPx = opts.maxTiltBleedPx ?? 1.2;
  const maxSubjectMedianCocPx = opts.maxSubjectMedianCocPx ?? 1.5;
  const maxSubjectPeakCocPx = opts.maxSubjectPeakCocPx ?? 2.4;
  const maxNearBlurCocPx = opts.maxNearBlurCocPx ?? 2.5;
  const maxSetPieceCocPx = opts.maxSetPieceCocPx ?? 3.8;

  H.scene.updateMatrixWorld(true);

  const entityMap = new Map();
  H.scene.traverse((m) => {
    const info = classifySceneMesh(m, H.scene);
    if (!info || info.skip) return;
    const e = m.matrixWorld?.elements;
    const ptsLocal = sampleMeshLocalPoints(m);
    let rec = entityMap.get(info.owner);
    if (!rec) {
      rec = { owner: info.owner, label: info.label, role: info.role, samples: [] };
      entityMap.set(info.owner, rec);
    }
    for (const [lx, ly, lz] of ptsLocal) {
      let wx = lx, wy = ly, wz = lz;
      if (e) {
        wx = e[0] * lx + e[4] * ly + e[8] * lz + e[12];
        wy = e[1] * lx + e[5] * ly + e[9] * lz + e[13];
        wz = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      } else if (m.position) {
        wx += m.position.x; wy += m.position.y; wz += m.position.z;
      }
      const ev = evalPaperDofCoc(camState, [wx, wy, wz], evalOpts);
      if (ev.viewZ > 0.25 && Math.abs(ev.ndcX) <= 0.98 && Math.abs(ev.ndcY) <= 0.98) {
        rec.samples.push({ wx, wy, wz, ...ev });
      }
    }
  });

  const quantile = (sorted, q) => {
    if (!sorted.length) return 0;
    const pos = clamp(q, 0, 1) * (sorted.length - 1);
    const i0 = Math.floor(pos), i1 = Math.min(sorted.length - 1, i0 + 1);
    return lerp(sorted[i0], sorted[i1], pos - i0);
  };

  const entities = [];
  for (const rec of entityMap.values()) {
    if (!rec.samples.length) continue;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity, sumZ = 0;
    let nearBlurMax = 0;
    const allCocs = [];
    const centralCocs = [];
    let centralNearMax = 0;

    for (const s of rec.samples) {
      minX = Math.min(minX, s.ndcX); maxX = Math.max(maxX, s.ndcX);
      minY = Math.min(minY, s.ndcY); maxY = Math.max(maxY, s.ndcY);
      minZ = Math.min(minZ, s.viewZ); maxZ = Math.max(maxZ, s.viewZ);
      sumZ += s.viewZ;
      allCocs.push(s.cocPx);
      if (s.signedC < 0) nearBlurMax = Math.max(nearBlurMax, s.cocPx);
      if (Math.abs(s.ndcX) <= 0.84 && Math.abs(s.ndcY) <= 0.86) {
        centralCocs.push(s.cocPx);
        if (s.signedC < 0) centralNearMax = Math.max(centralNearMax, s.cocPx);
      }
    }
    allCocs.sort((a, b) => a - b);
    centralCocs.sort((a, b) => a - b);

    const px0 = clamp(Math.round((minX * 0.5 + 0.5) * frameW), 0, frameW);
    const px1 = clamp(Math.round((maxX * 0.5 + 0.5) * frameW), 0, frameW);
    const py0 = clamp(Math.round((1 - (maxY * 0.5 + 0.5)) * frameH), 0, frameH);
    const py1 = clamp(Math.round((1 - (minY * 0.5 + 0.5)) * frameH), 0, frameH);
    const meanZ = sumZ / rec.samples.length;

    const useCocs = centralCocs.length ? centralCocs : allCocs;
    entities.push({
      label: rec.label,
      role: rec.role,
      sampleCount: rec.samples.length,
      centralCount: centralCocs.length,
      minCocPx: +useCocs[0].toFixed(2),
      medianCocPx: +quantile(useCocs, 0.5).toFixed(2),
      p90CocPx: +quantile(useCocs, 0.9).toFixed(2),
      maxCocPx: +useCocs[useCocs.length - 1].toFixed(2),
      nearBlurMaxCocPx: +nearBlurMax.toFixed(2),
      centralNearMaxCocPx: +centralNearMax.toFixed(2),
      minViewZ: +minZ.toFixed(2),
      maxViewZ: +maxZ.toFixed(2),
      meanViewZ: +meanZ.toFixed(2),
      deltaZ: +(meanZ - basis.focusZ).toFixed(2),
      zSpan: +(maxZ - minZ).toFixed(2),
      ndcBox: [+minX.toFixed(3), +minY.toFixed(3), +maxX.toFixed(3), +maxY.toFixed(3)],
      rectPx: [px0, py0, Math.max(8, px1 - px0), Math.max(8, py1 - py0)],
      hasIssue: false,
      issueKinds: [],
    });
  }

  const slab = dofSharpSlab(camState, evalOpts);
  const issues = [];
  const t = +(camState.time ?? 0).toFixed(2);
  const shotId = camState.shotId || 'shot';
  const shotRaw = camState.shotRaw || {};
  const ignoreSet = new Set(Array.isArray(shotRaw.dofIgnore) ? shotRaw.dofIgnore : []);
  const pulling = !!camState.isPullingFocus;

  // 1. Look-at target defocus check
  const tgtEv = evalPaperDofCoc(camState, camState.target, evalOpts);
  if (!pulling && !shotRaw.allowTargetBlur && tgtEv.cocPx > maxTargetCocPx) {
    const tx = Math.round(tgtEv.uvX * frameW), ty = Math.round((1 - tgtEv.uvY) * frameH);
    issues.push({
      kind: 'dof:target-blur',
      t,
      shotId,
      label: '镜头注视点(target)',
      cocPx: +tgtEv.cocPx.toFixed(2),
      viewZ: +tgtEv.viewZ.toFixed(2),
      focusZ: +basis.focusZ.toFixed(2),
      deltaZ: +tgtEv.deltaZ.toFixed(2),
      rectPx: [tx - 18, ty - 18, 36, 36],
      msg: `[${shotId} @ ${t}s] 镜头注视点自身失焦 (${tgtEv.cocPx.toFixed(2)}px > ${maxTargetCocPx}px, ΔZ=${tgtEv.deltaZ.toFixed(2)})`,
    });
  }

  // 2. Vertical tilt-shift bleed check at exact focus depth (depthWeight < 1 cutting off heads / floor props)
  const topTilt = cocFromTerms(0.84, basis.focusZ, basis, evalOpts).cocPx;
  const botTilt = cocFromTerms(0.16, basis.focusZ, basis, evalOpts).cocPx;
  const worstTilt = Math.max(topTilt, botTilt);
  if (!shotRaw.allowTiltBleed && worstTilt > maxTiltBleedPx) {
    issues.push({
      kind: 'dof:tilt-shift-bleed',
      t,
      shotId,
      label: '移轴垂直切边(depthWeight<1)',
      cocPx: +worstTilt.toFixed(2),
      depthWeight: +(basis.lens.depthWeight ?? 0.8).toFixed(2),
      rectPx: [Math.round(frameW * 0.1), topTilt >= botTilt ? 8 : Math.round(frameH * 0.84), Math.round(frameW * 0.8), Math.round(frameH * 0.14)],
      msg: `[${shotId} @ ${t}s] 移轴垂直虚化切头/切底: 焦平面上下沿虚化达 ${worstTilt.toFixed(2)}px (depthWeight=${(basis.lens.depthWeight ?? 0.8).toFixed(2)}, 应设为 1.0)`,
    });
  }

  // 3. Entity-level checks: primary actors/props, foreground near-blur hard-stencil smear, and interior scatter
  for (const ent of entities) {
    if (ignoreSet.has(ent.label)) continue;
    const flagEntity = (kind, cocVal, detailMsg) => {
      ent.hasIssue = true;
      if (!ent.issueKinds.includes(kind)) ent.issueKinds.push(kind);
      issues.push({
        kind,
        t,
        shotId,
        label: ent.label,
        role: ent.role,
        cocPx: +cocVal.toFixed(2),
        medianCocPx: ent.medianCocPx,
        maxCocPx: ent.maxCocPx,
        viewZ: ent.meanViewZ,
        focusZ: slab.focusZ,
        deltaZ: ent.deltaZ,
        zSpan: ent.zSpan,
        rectPx: ent.rectPx,
        msg: `[${shotId} @ ${t}s] ${ent.label}: ${detailMsg}`,
      });
    };

    // Check 3A: Actor / HeroProp / Subject blur (catches misfocused characters AND tilted close-up cards!)
    const isPrimaryRole = ent.role === 'actor' || ent.role === 'heroProp' || ent.role === 'subject';
    if (!pulling && isPrimaryRole && ent.centralCount >= 2) {
      const limMed = shotRaw.maxSubjectMedianCocPx ?? maxSubjectMedianCocPx;
      const limPeak = shotRaw.maxSubjectPeakCocPx ?? maxSubjectPeakCocPx;
      if (ent.medianCocPx > limMed || ent.maxCocPx > limPeak) {
        const reason = ent.medianCocPx <= limMed && ent.maxCocPx > limPeak
          ? `局部/倾斜首尾虚化 (中位 ${ent.medianCocPx}px, 峰值 ${ent.maxCocPx}px > ${limPeak}px, 纵深跨度 ${ent.zSpan}, ΔZ=${ent.deltaZ >= 0 ? '+' : ''}${ent.deltaZ})`
          : `主体失焦虚化 (中位 ${ent.medianCocPx}px, 峰值 ${ent.maxCocPx}px, 景深偏差 ΔZ=${ent.deltaZ >= 0 ? '+' : ''}${ent.deltaZ}, 清晰带 [${slab.nearSharpZ}..${slab.farSharpZ}])`;
        flagEntity('dof:subject-blur', ent.maxCocPx, reason);
      }
    }

    // Check 3B: Foreground near-blur hard-stencil cookie-cutter smear (`PaperPost` gather `if (c < 0.6) return`)
    if (!pulling && !shotRaw.allowNearBlur && ent.role !== 'allowNearBlur' && ent.centralCount >= 1) {
      const limNear = shotRaw.maxNearBlurCocPx ?? maxNearBlurCocPx;
      if (ent.centralNearMaxCocPx > limNear) {
        flagEntity(
          'dof:foreground-smear',
          ent.centralNearMaxCocPx,
          `前景硬边糊斑 (近景虚化 ${ent.centralNearMaxCocPx}px > ${limNear}px, 物距 ${ent.minViewZ} < 焦距 ${slab.focusZ}, 产生硬边剪纸糊块)`,
        );
      }
    }

    // Check 3C: Interior setPiece scatter ("室内景深过浅拍散")
    if (!pulling && ent.role === 'setPiece' && ent.centralCount >= 2) {
      const limSet = shotRaw.maxSetBlurPx ?? maxSetPieceCocPx;
      if (ent.medianCocPx > limSet) {
        flagEntity(
          'dof:interior-scatter',
          ent.medianCocPx,
          `室内环境虚化过重拍散 (中位 ${ent.medianCocPx}px > ${limSet}px, 峰值 ${ent.maxCocPx}px, ΔZ=${ent.deltaZ >= 0 ? '+' : ''}${ent.deltaZ})`,
        );
      }
    }
  }

  entities.sort((a, b) => (b.hasIssue - a.hasIssue) || (b.maxCocPx - a.maxCocPx));
  return {
    ok: issues.length === 0,
    time: t,
    shotId,
    slab,
    focusPx: [
      Math.round(basis.focusScreenX * frameW),
      Math.round((1 - basis.focusScreenY) * frameH),
    ],
    issues,
    entities,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. Multi-shot Cinema Sequencer & Camera Rig (`createCinema`)
// ---------------------------------------------------------------------------------------------------------------

/**
 * Create a deterministic multi-shot cinema director and attach it to a 3D harness `H` (or run standalone in Node).
 *
 * Usage:
 *   const cinema = createCinema(H, {
 *     shots: [
 *       { id: 'open', duration: 3.5, preset: 'establishing', target: [0, 2, 0], move: { kind: 'orbit', deltaDeg: 14 } },
 *       { id: 'dialog', duration: 4.0, preset: 'ots', target: keeper,
 *         focus: [
 *           { at: 0, target: fgLantern, maxBlur: 24, focusBand: 0.14 },
 *           { at: 1.1, to: keeper, duration: 0.85, overshoot: 0.035 },
 *           { at: 2.6, to: towerTop, duration: 0.9, focusBand: 0.22 },
 *         ] },
 *       { id: 'hero', duration: 3.0, preset: 'lowHero', target: towerTop, move: { kind: 'dollyZoom', fovFrom: 19, fovTo: 34 } },
 *     ],
 *   });
 */
export function createCinema(harnessOrOpts = {}, maybeOpts = null) {
  const hasHarness = harnessOrOpts && typeof harnessOrOpts === 'object' && typeof harnessOrOpts.setCameraController === 'function';
  const H = hasHarness ? harnessOrOpts : null;
  const opts = hasHarness ? (maybeOpts || {}) : (harnessOrOpts || {});
  const heroHeight = opts.heroHeight ?? H?.heroHeight ?? 3.6;
  const globalPulls = [];

  // Normalize shots into sequential or explicit [start, end) intervals
  let cursor = 0;
  const rawShots = Array.isArray(opts.shots) && opts.shots.length
    ? opts.shots
    : [{ id: 'default', duration: opts.duration ?? 10, preset: 'establishing', target: [0, heroHeight * 0.5, 0] }];

  const shots = rawShots.map((s, idx) => {
    const start = s.start != null ? +s.start : cursor;
    const dur = s.duration != null ? Math.max(1e-3, +s.duration) : Math.max(1e-3, (+s.end || start + 4) - start);
    const end = s.end != null ? +s.end : start + dur;
    cursor = Math.max(cursor, end);
    const baseSpec = resolveShotPreset(s.preset || 'wide', s, heroHeight);
    return {
      index: idx,
      id: s.id || `shot_${idx + 1}`,
      start,
      end,
      duration: end - start,
      transition: s.transition || 'cut', // 'cut' or { type: 'glide', duration: 0.8 }
      spec: baseSpec,
      raw: s,
    };
  });

  const totalDuration = opts.duration ?? (shots.length ? shots[shots.length - 1].end : 10);

  // Hard cut timestamps: boundaries between shots unless bridged by a 'glide' transition
  const cuts = [];
  for (let i = 1; i < shots.length; i++) {
    const tr = shots[i].transition;
    const isGlide = tr === 'glide' || (tr && typeof tr === 'object' && tr.type === 'glide');
    if (!isGlide) cuts.push(+shots[i].start.toFixed(6));
  }

  /** Register a global timed rack-focus pull on `[at, at + duration]`. */
  function rackFocus({ at = 0, from = null, to, target = to, duration = 0.8, ease = 'smoother', overshoot = 0, mode = 'optical', lens = null } = {}) {
    globalPulls.push({ at: +at, from, to: target ?? to, duration: Math.max(1e-3, +duration), ease, overshoot, mode, lens });
    globalPulls.sort((a, b) => a.at - b.at);
    return cinema;
  }

  if (Array.isArray(opts.focusPulls)) {
    for (const fp of opts.focusPulls) rackFocus(fp);
  }

  function evalSingleShotPose(shot, t) {
    const { raw, spec, start, duration } = shot;
    const localT = clamp(t - start, 0, duration);
    const uRaw = duration > 0 ? localT / duration : 0;
    const u = typeof raw.schedule === 'function' ? clamp(raw.schedule(localT), 0, 1) : easeCurve(raw.ease || 'smoother', uRaw);

    let azimDeg = spec.azimDeg;
    let pitchDeg = spec.pitchDeg;
    let dist = spec.dist;
    let fov = spec.fov;
    let rollDeg = spec.rollDeg;
    let sideOffset = spec.sideOffset;
    const drift = spec.drift;

    const tgtBase = resolveWorldPoint(raw.target ?? raw.subject ?? [0, spec.aimY, 0], t, spec.aimY);
    let tgt = [tgtBase[0], tgtBase[1], tgtBase[2]];

    // Endpoint interpolation (`from` -> `to`)
    if (raw.from || raw.to) {
      const F = raw.from || {}, T = raw.to || {};
      const fTgt = F.target != null ? resolveWorldPoint(F.target, t, spec.aimY) : tgt;
      const tTgt = T.target != null ? resolveWorldPoint(T.target, t, spec.aimY) : tgt;
      tgt = [lerp(fTgt[0], tTgt[0], u), lerp(fTgt[1], tTgt[1], u), lerp(fTgt[2], tTgt[2], u)];
      azimDeg = lerpAngleDeg(F.azimDeg ?? F.yaw ?? azimDeg, T.azimDeg ?? T.yaw ?? azimDeg, u);
      pitchDeg = lerp(F.pitchDeg ?? pitchDeg, T.pitchDeg ?? pitchDeg, u);
      fov = lerp(F.fov ?? fov, T.fov ?? fov, u);
      dist = lerp(F.dist ?? (F.distH != null ? F.distH * heroHeight : dist), T.dist ?? (T.distH != null ? T.distH * heroHeight : dist), u);
      rollDeg = lerp(F.rollDeg ?? rollDeg, T.rollDeg ?? rollDeg, u);
      sideOffset = lerp(F.sideOffset ?? sideOffset, T.sideOffset ?? sideOffset, u);
    }

    // Named declarative camera moves (`move: { kind: ... }`)
    const mv = raw.move;
    if (mv && typeof mv === 'object') {
      const mu = easeCurve(mv.ease || raw.ease || 'smoother', uRaw);
      if (mv.kind === 'orbit') {
        const dAz = mv.deltaDeg ?? 24;
        const startAz = mv.fromDeg ?? (azimDeg - dAz * 0.5);
        azimDeg = startAz + dAz * mu;
      } else if (mv.kind === 'push' || mv.kind === 'dolly') {
        const d0 = mv.fromDist ?? dist;
        const d1 = mv.toDist ?? (mv.factor != null ? d0 * mv.factor : d0 + (mv.by ?? -dist * 0.25));
        dist = lerp(d0, d1, mu);
      } else if (mv.kind === 'crane' || mv.kind === 'boom') {
        pitchDeg += (mv.deltaPitchDeg ?? -18) * mu;
        dist += (mv.deltaDist ?? 0) * mu;
        tgt[1] += (mv.deltaY ?? 0) * mu;
      } else if (mv.kind === 'truck') {
        const az = azimDeg * DEG, rx = Math.cos(az), rz = -Math.sin(az);
        const shift = lerp(mv.fromRight ?? -(mv.right ?? 6) * 0.5, mv.toRight ?? (mv.right ?? 6) * 0.5, mu);
        tgt[0] += rx * shift;
        tgt[2] += rz * shift;
        tgt[1] += lerp(0, mv.up ?? 0, mu);
      } else if (mv.kind === 'dollyZoom') {
        const f0 = mv.fovFrom ?? fov;
        const f1 = mv.fovTo ?? (f0 < 25 ? 36 : 18);
        const anchor = mv.anchorDist ?? dist;
        fov = lerp(f0, f1, mu);
        dist = dollyZoomDist(anchor, f0, fov);
      }
    } else if (typeof mv === 'function') {
      const custom = mv({ u, uRaw, localT, time: t, target: tgt, azimDeg, pitchDeg, dist, fov, rollDeg });
      if (custom) {
        if (custom.target) tgt = custom.target;
        if (custom.azimDeg != null) azimDeg = custom.azimDeg;
        if (custom.pitchDeg != null) pitchDeg = custom.pitchDeg;
        if (custom.dist != null) dist = custom.dist;
        if (custom.fov != null) fov = custom.fov;
        if (custom.rollDeg != null) rollDeg = custom.rollDeg;
      }
    }

    // Apply lateral over-the-shoulder / rule-of-thirds framing offset along camera-right axis
    const azim = azimDeg * DEG;
    if (Math.abs(sideOffset) > 1e-5) {
      tgt = [tgt[0] + Math.cos(azim) * sideOffset, tgt[1], tgt[2] - Math.sin(azim) * sideOffset];
    }

    // Compute camera world position with calm macro-tripod breathing drift
    const pos = raw.pos
      ? resolveWorldPoint(raw.pos, t, tgt[1])
      : polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift });

    // Resolve shot focus point & active lens parameters (decoupled from look-at `tgt` when `focus` is specified)
    let lens = { ...spec.lens };
    let focusPt = tgt;
    let focusRefs = [raw.target ?? raw.subject ?? null];   // what the lens is on (the sightline audit never calls these blockers)
    let isPullingFocus = false;

    const isFocusTrack = Array.isArray(raw.focus) && raw.focus.length > 0 && typeof raw.focus[0] === 'object' && raw.focus[0] !== null && !Array.isArray(raw.focus[0]);
    if (isFocusTrack) {
      // Multi-stop per-shot focus track: [{ at: 0, target: A, ... }, { at: 1.2, to: B, duration: 0.8, overshoot: 0.03 }]
      const stops = raw.focus;
      const firstRef = stops[0].target ?? stops[0].to ?? raw.target ?? tgt;
      focusPt = resolveWorldPoint(firstRef, t, spec.aimY);
      focusRefs = [firstRef];
      if (stops[0].lens || stops[0].focusBand != null || stops[0].maxBlur != null || stops[0].depthScale != null) {
        lens = lerpLens(lens, stops[0].lens || stops[0], 1);
      }
      for (let i = 0; i < stops.length; i++) {
        const st = stops[i];
        const stAt = st.at ?? 0;
        if (i === 0 && stAt <= 0 && !st.from) continue;
        const dur = Math.max(1e-3, st.duration ?? 0.75);
        if (localT < stAt) break;
        const nextPt = resolveWorldPoint(st.to ?? st.target ?? firstRef, t, spec.aimY);
        const prevPt = st.from != null ? resolveWorldPoint(st.from, t, spec.aimY) : focusPt;
        const nextLens = (st.lens || st.focusBand != null || st.maxBlur != null || st.depthScale != null)
          ? { ...lens, ...(st.lens || {}), ...(st.focusBand != null ? { focusBand: st.focusBand } : {}), ...(st.maxBlur != null ? { maxBlur: st.maxBlur } : {}), ...(st.depthScale != null ? { depthScale: st.depthScale } : {}) }
          : lens;
        const nextRef = st.to ?? st.target ?? firstRef;
        if (localT >= stAt + dur) {
          focusPt = nextPt;
          lens = nextLens;
          focusRefs = [nextRef];
        } else {
          focusRefs = [...focusRefs, st.from ?? null, nextRef];
          const fu = (localT - stAt) / dur;
          isPullingFocus = fu > 0.02 && fu < 0.98;
          focusPt = opticalFocusLerp(pos, prevPt, nextPt, fu, {
            ease: st.ease || 'smoother',
            overshoot: st.overshoot ?? 0,
            mode: st.mode || 'optical',
          });
          lens = lerpLens(lens, nextLens, easeCurve('smoother', fu));
          break;
        }
      }
    } else if (raw.focus != null) {
      focusPt = resolveWorldPoint(raw.focus, t, spec.aimY);
      focusRefs = [raw.focus];
    }

    return {
      shotIndex: shot.index,
      shotId: shot.id,
      preset: spec.preset,
      pos,
      target: tgt,
      focus: focusPt,
      focusRefs,
      isPullingFocus,
      shotRaw: raw,
      azim,
      yaw: azim,
      azimDeg,
      pitchDeg,
      dist,
      fov,
      rollDeg,
      lens,
    };
  }

  function blendPoses(A, B, u, t) {
    const e = smootherstep(0, 1, u);
    const pos = [lerp(A.pos[0], B.pos[0], e), lerp(A.pos[1], B.pos[1], e), lerp(A.pos[2], B.pos[2], e)];
    const target = [lerp(A.target[0], B.target[0], e), lerp(A.target[1], B.target[1], e), lerp(A.target[2], B.target[2], e)];
    const focus = opticalFocusLerp(pos, A.focus, B.focus, e, { mode: 'optical' });
    const azim = lerpAngleRad(A.azim, B.azim, e);
    return {
      focusRefs: [...(A.focusRefs || []), ...(B.focusRefs || [])],
      shotIndex: e < 0.5 ? A.shotIndex : B.shotIndex,
      shotId: e < 0.5 ? A.shotId : B.shotId,
      preset: e < 0.5 ? A.preset : B.preset,
      pos,
      target,
      focus,
      azim,
      yaw: azim,
      azimDeg: azim * RAD,
      pitchDeg: lerp(A.pitchDeg, B.pitchDeg, e),
      dist: lerp(A.dist, B.dist, e),
      fov: lerp(A.fov, B.fov, e),
      rollDeg: lerp(A.rollDeg, B.rollDeg, e),
      lens: lerpLens(A.lens, B.lens, e),
      time: t,
    };
  }

  /** Pure, frame-rate-independent evaluator of the entire film's camera & optical focus state at `time` (seconds). */
  function evaluate(time = 0) {
    const t = clamp(+time || 0, 0, totalDuration);
    let idx = shots.length - 1;
    for (let i = 0; i < shots.length; i++) {
      if (t < shots[i].end || i === shots.length - 1) { idx = i; break; }
    }
    let state = evalSingleShotPose(shots[idx], t);

    // Optional smooth 'glide' bridge across shot boundary (centered or starting at shot[idx].start)
    if (idx > 0) {
      const tr = shots[idx].transition;
      const isGlide = tr === 'glide' || (tr && typeof tr === 'object' && tr.type === 'glide');
      if (isGlide) {
        const gDur = Math.max(0.05, (typeof tr === 'object' ? tr.duration : null) ?? 0.85);
        const dtFromStart = t - shots[idx].start;
        if (dtFromStart >= 0 && dtFromStart < gDur) {
          const prevPose = evalSingleShotPose(shots[idx - 1], shots[idx].start);
          state = blendPoses(prevPose, state, dtFromStart / gDur, t);
        }
      }
    }

    // Apply global rackFocus() timeline cues on top
    for (const gp of globalPulls) {
      if (t < gp.at) break;
      const toPt = resolveWorldPoint(gp.to, t, heroHeight * 0.62);
      const fromPt = gp.from != null ? resolveWorldPoint(gp.from, t, heroHeight * 0.62) : state.focus;
      if (t >= gp.at + gp.duration) {
        state.focus = toPt;
        if (gp.lens) state.lens = lerpLens(state.lens, { ...state.lens, ...gp.lens }, 1);
      } else {
        const fu = (t - gp.at) / gp.duration;
        state.isPullingFocus = state.isPullingFocus || (fu > 0.02 && fu < 0.98);
        state.focus = opticalFocusLerp(state.pos, fromPt, toPt, fu, {
          ease: gp.ease,
          overshoot: gp.overshoot,
          mode: gp.mode,
        });
        if (gp.lens) state.lens = lerpLens(state.lens, { ...state.lens, ...gp.lens }, easeCurve('smoother', fu));
      }
    }

    state.time = t;
    state.focusDist = Math.hypot(
      state.focus[0] - state.pos[0],
      state.focus[1] - state.pos[1],
      state.focus[2] - state.pos[2],
    );
    return state;
  }

  /**
   * Run `paper-motion.js` continuity checks PLUS intra-shot FOV and optical focus-distance continuity gates.
   * Deliberate shot cuts (`cinema.cuts`) are automatically skipped.
   */
  function verifyContinuity({ fps = 60, maxFovStep = null, maxFocusStep = null, loop = false, ...rest } = {}) {
    const base = checkContinuity((t) => evaluate(t), {
      duration: totalDuration,
      fps,
      cuts,
      loop,
      ...rest,
    });
    const scale = 60 / Math.max(1, fps);
    const limFov = maxFovStep ?? 2.2 * scale;
    const limFocus = maxFocusStep ?? 3.5 * scale;
    const extraIssues = [];
    const n = Math.max(2, Math.round(totalDuration * fps));
    let prev = evaluate(0), prevT = 0;
    for (let i = 1; i <= n; i++) {
      const t = (i / n) * totalDuration;
      const cur = evaluate(t);
      const crossedCut = cuts.some((c) => c > prevT && c <= t);
      if (!crossedCut) {
        const dFov = Math.abs(cur.fov - prev.fov);
        if (dFov > limFov) extraIssues.push({ t: +t.toFixed(3), kind: 'fov', field: 'fov', delta: +dFov.toFixed(3), shotId: cur.shotId });
        const dFoc = Math.abs(cur.focusDist - prev.focusDist);
        if (dFoc > limFocus) extraIssues.push({ t: +t.toFixed(3), kind: 'focus', field: 'focusDist', delta: +dFoc.toFixed(3), shotId: cur.shotId });
      }
      prev = cur; prevT = t;
    }
    const issues = [...base.issues, ...extraIssues];
    return { ok: issues.length === 0, issues, cuts };
  }

  /**
   * Audit camera-to-focus sightlines across shots in a live 3D Harness `H` using `THREE.Raycaster`: catches unplanned
   * foreground trees/roofs blocking the focal subject (props marked `userData.allowOcclusion = true` or belonging to
   * the focal handle itself are ignored).
   */
  function checkSightlines({ samplesPerShot = 5, margin = 0.8 } = {}) {
    const host = cinema._H;
    if (!host || !host.THREE) return { ok: true, blocked: [], skipped: 'no-harness' };
    const THREE = host.THREE;
    const rc = new THREE.Raycaster();
    const ro = new THREE.Vector3(), rd = new THREE.Vector3();
    const candidates = [];
    host.scene.updateMatrixWorld(true);
    host.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible) return;
      if (o.geometry?.type === 'PlaneGeometry' && o.parent === host.scene) return;
      for (let q = o; q; q = q.parent) {
        if (q.name === 'life' || q.userData?.isCyclorama || q.userData?.allowOcclusion) return;
      }
      candidates.push(o);
    });
    const blocked = [];
    // the pieces the lens is on at that moment (every stop of a focus track, both ends of a pull): a ray to a point
    // inside a tower always meets the tower's own wall first, which is not a blocker
    const ownOf = (st) => (st.focusRefs || []).map((r) => (typeof r === 'function' ? r(st.time ?? 0) : r))
      .map((r) => (r && typeof r === 'object' && !Array.isArray(r) ? (r.group || (r.target && r.target.group) || r.target || r) : null))
      .filter((o) => o && typeof o === 'object' && !Array.isArray(o));
    for (const sh of shots) {
      for (let k = 0; k < samplesPerShot; k++) {
        const u = samplesPerShot === 1 ? 0.5 : (k + 0.5) / samplesPerShot;
        const t = sh.start + sh.duration * u;
        const st = evaluate(t);
        ro.set(...st.pos);
        rd.set(st.focus[0] - st.pos[0], st.focus[1] - st.pos[1], st.focus[2] - st.pos[2]);
        const dist = rd.length();
        if (dist <= margin + 0.2) continue;
        rd.divideScalar(dist);
        rc.set(ro, rd);
        rc.near = 0.2;
        rc.far = Math.max(0.25, dist - margin);
        const own = ownOf(st);
        const hits = rc.intersectObjects(candidates, false).filter((hit) => {
          for (let q = hit.object; q; q = q.parent) if (own.includes(q)) return false;
          return true;
        });
        if (hits.length > 0) {
          blocked.push({
            t: +t.toFixed(2),
            shotId: sh.id,
            blocker: hits[0].object.name || hits[0].object.parent?.name || 'mesh',
            hitDist: +hits[0].distance.toFixed(2),
            focusDist: +dist.toFixed(2),
          });
        }
      }
    }
    return { ok: blocked.length === 0, blocked };
  }

  /**
   * Audit optical Circle-of-Confusion (`cocPx`) across all visible 3D entities on the live page at `time`.
   */
  function auditFrameDof(time = 0, auditOpts = {}) {
    const host = cinema._H;
    if (!host || !host.scene) return { ok: true, issues: [], entities: [], slab: null, skipped: 'no-harness' };
    const st = evaluate(time);
    return auditSceneDof(host, st, auditOpts);
  }

  /**
   * Scan optical DoF / blur across shots (`samplesPerShot` timestamps per shot), optionally stepping the harness clock
   * via `stepTo(t)` so animated character poses, props, and visibility flags match each frame!
   */
  function checkDof({ samplesPerShot = 3, ranges = null, stepTo = null, ...auditOpts } = {}) {
    const host = cinema._H;
    if (!host || !host.scene) return { ok: true, issues: [], shotReports: [], skipped: 'no-harness' };
    const inRange = (t) => !ranges || ranges.some(([a, b]) => t >= a - 1e-4 && t <= b + 1e-4);
    const issues = [];
    const shotReports = [];
    for (const sh of shots) {
      const midT = sh.start + sh.duration * 0.5;
      if (!inRange(midT)) continue;
      const sampleUs = samplesPerShot <= 1
        ? [0.5]
        : Array.from({ length: samplesPerShot }, (_, k) => 0.16 + (0.68 * k) / Math.max(1, samplesPerShot - 1));
      const shotIssues = [];
      let worstCocPx = 0;
      let lastAudit = null;
      for (const u of sampleUs) {
        const t = sh.start + sh.duration * u;
        if (typeof stepTo === 'function') stepTo(t);
        const rep = auditFrameDof(t, auditOpts);
        lastAudit = rep;
        for (const ent of rep.entities) {
          if (ent.role === 'actor' || ent.role === 'heroProp' || ent.role === 'subject') {
            worstCocPx = Math.max(worstCocPx, ent.maxCocPx);
          }
        }
        for (const iss of rep.issues) {
          // Deduplicate same kind + label within the same shot (keep worst CoC instance)
          const prev = shotIssues.find((p) => p.kind === iss.kind && p.label === iss.label);
          if (!prev) shotIssues.push(iss);
          else if (iss.cocPx > prev.cocPx) Object.assign(prev, iss);
        }
      }
      issues.push(...shotIssues);
      shotReports.push({
        shotId: sh.id,
        start: sh.start,
        end: sh.end,
        ok: shotIssues.length === 0,
        worstSubjectCocPx: +worstCocPx.toFixed(2),
        slab: lastAudit?.slab || null,
        issues: shotIssues,
      });
    }
    return { ok: issues.length === 0, issues, shotReports };
  }

  /** Attach this cinema sequencer to a 3D `createHarness()` instance `H`. */
  function attach(targetH) {
    cinema._H = targetH;
    const THREE = targetH.THREE;
    const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    // Wire optional shot `onEnter` hooks onto the deterministic harness cue timeline
    for (const sh of shots) {
      if (typeof sh.raw.onEnter === 'function') {
        targetH.cue(sh.start, (time) => sh.raw.onEnter(time, sh));
      }
    }

    targetH.setCameraController((time, dt, ctx) => {
      const st = evaluate(time);
      const closer = ctx.view?.closer ?? 1.33;
      const fovY = lensFovForAspect(st.fov, ctx.frame?.aspect || REF_ASPECT, closer);
      // the near plane is the harness's (it follows any camera controller in on close shots: harness.js fitNear)
      if (Math.abs(ctx.camera.fov - fovY) > 1e-4) {
        ctx.camera.fov = fovY;
        ctx.camera.updateProjectionMatrix();
      }

      ctx.target.set(st.target[0], st.target[1], st.target[2]);
      ctx.camera.position.set(st.pos[0], st.pos[1], st.pos[2]);

      if (Math.abs(st.rollDeg) > 1e-4) {
        fwd.subVectors(ctx.target, ctx.camera.position).normalize();
        right.crossVectors(fwd, worldUp).normalize();
        up.crossVectors(right, fwd).normalize().applyAxisAngle(fwd, st.rollDeg * DEG);
        ctx.camera.up.copy(up);
      } else {
        ctx.camera.up.set(0, 1, 0);
      }
      ctx.camera.lookAt(ctx.target);

      // Apply decoupled 3D optical focus point & per-shot/pulled aperture settings
      ctx.setFocus(st.focus[0], st.focus[1], st.focus[2]);
      Object.assign(ctx.post.o, st.lens);

      if (ctx.target.distanceTo(ctx.shadowAt) > 1.2) {
        ctx.shadowAt.copy(ctx.target);
        ctx.fitShadow(ctx.lights, ctx.shadowAt);
      }
    });
    return cinema;
  }

  const cinema = {
    shots,
    cuts,
    duration: totalDuration,
    evaluate,
    evaluator: evaluate,
    rackFocus,
    checkContinuity: verifyContinuity,
    checkSightlines,
    auditFrameDof,
    checkDof,
    attach,
    _H: H,
  };

  if (H) attach(H);
  return cinema;
}

// ---------------------------------------------------------------------------------------------------------------
// 4. Curved Paper Backdrop Cyclorama & Wing Flats (`cycloramaArcLayout`, `createCyclorama`)
// ---------------------------------------------------------------------------------------------------------------

/**
 * Continuous panoramic top-edge silhouette functions `y(u)` over `u in [0, 1]` across the entire cyclorama arc.
 * Evaluated identically at adjacent panel boundaries so accordion panels meet at exact crease heights with zero steps.
 */
export const CYC_PROFILES = {
  flat: () => (u, H) => H,
  arch: () => (u, H) => H * (0.84 + 0.16 * Math.sin(Math.PI * u)),
  hills: (seed = 11) => {
    const r = P2.rng(seed);
    const p1 = r() * 6.28, p2 = r() * 6.28, p3 = r() * 6.28;
    return (u, H) => H * clamp(
      0.74 + 0.14 * Math.sin(u * Math.PI * 3.0 + p1) + 0.08 * Math.sin(u * Math.PI * 6.5 + p2) + 0.035 * Math.sin(u * Math.PI * 13 + p3),
      0.42, 1.04,
    );
  },
  mountains: (seed = 23) => {
    const r = P2.rng(seed);
    const peaks = Array.from({ length: 5 }, (_, i) => ({
      c: 0.1 + 0.2 * i + (r() - 0.5) * 0.07,
      w: 0.11 + r() * 0.08,
      h: 0.34 + r() * 0.26,
    }));
    return (u, H) => {
      let y = 0.48;
      for (const pk of peaks) {
        const d = Math.abs(u - pk.c) / pk.w;
        if (d < 1.4) y = Math.max(y, 0.46 + pk.h * Math.max(0, 1 - d * 0.72));
      }
      return H * clamp(y, 0.42, 1.05);
    };
  },
  clouds: (seed = 37) => {
    const r = P2.rng(seed);
    const puffs = Array.from({ length: 11 }, (_, i) => ({
      c: i / 10 + (r() - 0.5) * 0.03,
      rad: 0.065 + r() * 0.04,
      base: 0.62 + 0.12 * Math.sin(Math.PI * (i / 10)),
    }));
    return (u, H) => {
      let best = 0.58;
      for (const pf of puffs) {
        const dx = (u - pf.c) / pf.rad;
        if (Math.abs(dx) < 1) best = Math.max(best, pf.base + 0.26 * Math.sqrt(1 - dx * dx));
      }
      return H * clamp(best, 0.52, 1.04);
    };
  },
  city: (seed = 53) => {
    const r = P2.rng(seed);
    const blocks = Array.from({ length: 16 }, () => ({
      h: 0.55 + r() * 0.35,
      gable: r() < 0.45 ? 0.08 + r() * 0.08 : 0,
    }));
    return (u, H) => {
      const f = clamp(u, 0, 0.999999) * blocks.length;
      const idx = Math.floor(f), frac = f - idx;
      const b = blocks[idx];
      const roof = b.gable > 0 ? b.h + b.gable * (1 - Math.abs(frac - 0.5) * 2) : b.h;
      return H * roof;
    };
  },
};

function makeProfileFn(profile, seed = 11) {
  if (typeof profile === 'function') return profile;
  const builder = CYC_PROFILES[profile] || CYC_PROFILES.arch;
  return builder(seed);
}

/**
 * Pure geometric layout planner for an accordion-folded curved paper cyclorama tier.
 * Computes chord positions, inward-facing yaws (`yaw = -alpha` so local `+X` runs monotonically left-to-right across
 * the panorama from the camera's viewpoint) and seamless `pts` polygons whose shared vertical creases match in height.
 */
export function cycloramaArcLayout({
  center = [0, 0],
  radius = 36,
  arcDeg = 185,
  facingDeg = 0,
  segments = 9,
  height = 24,
  overlap = 0.22,
  topSamples = 14,
  profile = 'arch',
  seed = 11,
} = {}) {
  const n = Math.max(2, Math.round(segments));
  const arcRad = clamp(arcDeg, 20, 360) * DEG;
  const faceRad = facingDeg * DEG;
  const a0 = faceRad - arcRad * 0.5;
  const da = arcRad / n;
  const chord = 2 * radius * Math.sin(da * 0.5);
  const apothem = radius * Math.cos(da * 0.5);
  const panelW = chord + overlap;
  const profFn = makeProfileFn(profile, seed);
  const panels = [];

  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    const alpha = a0 + (i + 0.5) * da;
    // Slight alternating depth (0.04 units) prevents coplanar z-fighting where overlap tabs meet at creases
    const rMid = apothem + (i % 2) * 0.045;
    const x = center[0] + Math.sin(alpha) * rMid;
    const z = center[1] - Math.cos(alpha) * rMid;
    const yaw = -alpha;
    const hw = panelW * 0.5;
    const pts = [[-hw, 0], [hw, 0]];
    const m = Math.max(2, topSamples);
    for (let k = m; k >= 0; k--) {
      const s = k / m;
      // Extend u slightly with overlap so overlapping edges trace the same continuous curve
      const uSample = clamp(lerp(u0, u1, s), 0, 1);
      const px = lerp(-hw, hw, s);
      const py = Math.max(0.5, profFn(uSample, height));
      pts.push([px, py]);
    }
    panels.push({
      index: i,
      count: n,
      u0,
      u1,
      alpha,
      x,
      z,
      yaw,
      width: panelW,
      chord,
      height,
      pts,
      isFirst: i === 0,
      isLast: i === n - 1,
    });
  }
  return { center, radius, arcDeg, facingDeg, segments: n, chord, panelWidth: panelW, panels };
}

/** Preset multi-tier colour and silhouette recipes for `createCyclorama(H, { preset })`. */
export const CYCLORAMA_PRESETS = {
  storybook: {
    skyTop: '#9ec4d8', skyBottom: '#f2dfc0', cloudColor: '#faf2e1',
    farColor: '#7a989e', farAccent: '#9bb5b8',
    midColor: '#5e7e58', midAccent: '#829e68',
    wingColor: '#486646', stars: true,
  },
  harbour: {
    skyTop: '#6e9ab2', skyBottom: '#f6d5aa', cloudColor: '#fceee0',
    farColor: '#4c7184', farAccent: '#7395a4',
    midColor: '#3a5968', midAccent: '#c97b58',
    wingColor: '#2d4654', stars: true, distantLights: true,
  },
  alpine: {
    skyTop: '#7fa6c9', skyBottom: '#e8eff5', cloudColor: '#ffffff',
    farColor: '#6d839e', farAccent: '#eef3f8',
    midColor: '#496354', midAccent: '#68836e',
    wingColor: '#364d40', stars: true, snowCaps: true,
  },
  nightSky: {
    skyTop: '#1d2b53', skyBottom: '#435585', cloudColor: '#5c6e9e',
    farColor: '#25335a', farAccent: '#394b78',
    midColor: '#1b2644', midAccent: '#e2a856',
    wingColor: '#161f38', stars: true, distantLights: true,
  },
  studio: {
    skyTop: '#e8dec9', skyBottom: '#d6c8ad', cloudColor: '#f5ede0',
    farColor: '#cbbba0', farAccent: '#dfd3bc',
    midColor: '#bca98c', midAccent: '#cfbda0',
    wingColor: '#ab987b', stars: false,
  },
};

function buildCurvedCardGeometry(THREE, { radius, arcRad, thickness = 0.10, uSteps = 72, topFn, maxH }) {
  const arcLen = radius * arcRad;
  const rIn = Math.max(0.5, radius - thickness * 0.5);
  const rOut = radius + thickness * 0.5;
  const pos = [], nrm = [], uvs = [], idx = [];

  const pushVert = (x, y, z, nx, ny, nz, u, v) => {
    pos.push(x, y, z); nrm.push(nx, ny, nz); uvs.push(u, v);
    return (pos.length / 3) - 1;
  };

  // Group 0: inner front face (facing stage center)
  const fStart = 0;
  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps;
    const th = (u - 0.5) * arcRad;
    const h = Math.max(0.4, topFn(u, maxH));
    const s = (u - 0.5) * arcLen; // shape-unit X matching printCard box [-arcLen/2 .. +arcLen/2]
    const sx = Math.sin(th), cz = -Math.cos(th);
    pushVert(sx * rIn, 0, cz * rIn, -sx, 0, -cz, s, 0);
    pushVert(sx * rIn, h, cz * rIn, -sx, 0, -cz, s, h);
  }
  for (let i = 0; i < uSteps; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  const fCount = idx.length - fStart;

  // Group 2: outer kraft back face
  const bStart = idx.length;
  const bBase = pos.length / 3;
  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps;
    const th = (u - 0.5) * arcRad;
    const h = Math.max(0.4, topFn(u, maxH));
    const s = (u - 0.5) * arcLen;
    const sx = Math.sin(th), cz = -Math.cos(th);
    pushVert(sx * rOut, 0, cz * rOut, sx, 0, cz, s, 0);
    pushVert(sx * rOut, h, cz * rOut, sx, 0, cz, s, h);
  }
  for (let i = 0; i < uSteps; i++) {
    const a = bBase + i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c);
  }
  const bCount = idx.length - bStart;

  // Group 1: cut top thickness rim + side edges
  const sStart = idx.length;
  const sBase = pos.length / 3;
  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps;
    const th = (u - 0.5) * arcRad;
    const h = Math.max(0.4, topFn(u, maxH));
    const s = (u - 0.5) * arcLen;
    const sx = Math.sin(th), cz = -Math.cos(th);
    pushVert(sx * rIn, h, cz * rIn, 0, 1, 0, s, h);
    pushVert(sx * rOut, h, cz * rOut, 0, 1, 0, s, h);
  }
  for (let i = 0; i < uSteps; i++) {
    const a = sBase + i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c);
  }
  // Left & right vertical cut end caps
  for (const endU of [0, 1]) {
    const th = (endU - 0.5) * arcRad, h = Math.max(0.4, topFn(endU, maxH));
    const sx = Math.sin(th), cz = -Math.cos(th);
    const sgn = endU === 0 ? -1 : 1;
    const tx = Math.cos(th) * sgn, tz = Math.sin(th) * sgn;
    const e0 = pushVert(sx * rIn, 0, cz * rIn, tx, 0, tz, 0, 0);
    const e1 = pushVert(sx * rOut, 0, cz * rOut, tx, 0, tz, thickness, 0);
    const e2 = pushVert(sx * rIn, h, cz * rIn, tx, 0, tz, 0, h);
    const e3 = pushVert(sx * rOut, h, cz * rOut, tx, 0, tz, thickness, h);
    if (endU === 0) idx.push(e0, e2, e1, e1, e2, e3);
    else idx.push(e0, e1, e2, e1, e3, e2);
  }
  const sCount = idx.length - sStart;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.clearGroups();
  geo.addGroup(fStart, fCount, 0);
  geo.addGroup(sStart, sCount, 1);
  geo.addGroup(bStart, bCount, 2);
  return geo;
}

/**
 * Build a multi-tier pop-up paper backdrop cyclorama (plus optional theatrical side wing flats) in a 3D Harness `H`.
 * Closes the horizon up to eye-level and low-angle shots (`pitchDeg` down to -5..15 deg) without ever exposing raw
 * WebGL background void, while folding flat and rising on hinges like authentic paper theatre scenery.
 *
 * Options:
 * - `mode`: `'accordion'` (default: foldable multi-panel arc on `H.popup` hinges) | `'curved'` (smooth C-bent sheet)
 * - `preset`: `'storybook' | 'harbour' | 'alpine' | 'nightSky' | 'studio'`
 * - `center`: `[cx, cz]` (default `[0, -2]`)
 * - `radius`: outer sky radius (defaults safely inside `H.bounds` so the base crease always rests on the ground sheet)
 * - `arcDeg`: wrap angle in degrees (default `190`)
 * - `facingDeg`: direction behind the stage (default `0`, facing default `+Z` camera)
 * - `wings`: `true` or `{ pairs: 2, width, height, spreadX, zStart, zStep }` for side theatre flats
 */
export function createCyclorama(H, {
  preset = 'storybook',
  mode = 'accordion',
  center = [0, -2],
  radius = null,
  arcDeg = 190,
  facingDeg = 0,
  segments = 9,
  height = 28,
  tiers = null,
  wings = true,
  res = 0.72,
  seed = 41,
  edgeWidth = 0.09,
  creaseShade = 0.045,
} = {}) {
  if (!H || typeof H.popup !== 'function' || !H.THREE) {
    throw new Error('papercraft createCyclorama: pass a 3D createHarness() instance H as the first argument');
  }
  const THREE = H.THREE;
  const pal = CYCLORAMA_PRESETS[preset] || CYCLORAMA_PRESETS.storybook;
  const B = H.bounds || { x0: -48, x1: 48, z0: -48, z1: 38 };
  const safeR = Math.max(16, Math.min(
    Math.abs(B.x0 - center[0]),
    Math.abs(B.x1 - center[0]),
    Math.abs(B.z0 - center[1]),
  ) - 2.5);
  const outerR = radius ?? Math.min(44, safeR);

  const defaultTiers = [
    {
      id: 'sky',
      radius: outerR,
      height,
      segments,
      profile: 'arch',
      castShadow: false, // never block a low directional key light behind the stage
      receiveShadow: true,
      glow: !!pal.stars,
      paint: (P, info) => {
        P.gradient(pal.skyBottom, pal.skyTop, 0);
        P.felt(0.35);
        // Panoramic layered paper cloud cutouts drifting across the upper half
        const r = P2.rng(seed + 101 + info.index * 17);
        P.layer((g) => {
          g.fillStyle = pal.cloudColor;
          for (let k = 0; k < 2; k++) {
            const cx = (r() - 0.5) * info.width * 0.72;
            const cy = info.height * (0.56 + r() * 0.24);
            const cw = info.width * (0.28 + r() * 0.22);
            const ch = cw * 0.36;
            const cl = P2.shape.cloud(r, { w: cw, h: ch, puffs: 4, n: 36 });
            g.beginPath();
            cl.forEach(([qx, qy], j) => (j ? g.lineTo(cx + qx, cy + qy) : g.moveTo(cx + qx, cy + qy)));
            g.closePath();
            g.fill();
          }
        }, pal.cloudColor, { lip: 0.7, shadow: 0.65, depth: 0.9 });
        if (pal.stars) {
          P.glow((gc) => {
            const sr = P2.rng(seed + 307 + info.index * 29);
            for (let s = 0; s < 9; s++) {
              const sx = (sr() - 0.5) * info.width * 0.86;
              const sy = info.height * (0.48 + sr() * 0.42);
              const rad = 0.07 + sr() * 0.09;
              gc.beginPath(); gc.arc(sx, sy, rad, 0, Math.PI * 2); gc.fill();
            }
            // Crescent paper moon on the upper-right sky panel
            if (info.u0 <= 0.68 && info.u1 >= 0.68) {
              const mx = lerp(-info.width * 0.5, info.width * 0.5, (0.68 - info.u0) / Math.max(1e-4, info.u1 - info.u0));
              const my = info.height * 0.76;
              gc.beginPath(); gc.arc(mx, my, 0.85, 0, Math.PI * 2); gc.fill();
            }
          });
        }
      },
    },
    {
      id: 'farHorizon',
      radius: Math.max(10, outerR - 3.4),
      height: height * 0.56,
      segments,
      profile: preset === 'alpine' ? 'mountains' : (preset === 'harbour' ? 'city' : 'hills'),
      castShadow: false,
      receiveShadow: true,
      glow: !!pal.distantLights,
      paint: (P, info) => {
        P.gradient(P2.shade(pal.farColor, -0.10), pal.farColor, 0);
        P.felt(0.45);
        if (pal.snowCaps) {
          P.layer((g) => {
            g.fillStyle = pal.farAccent;
            g.fillRect(P.box.x0 - 1, info.height * 0.66, P.box.w + 2, info.height * 0.5);
          }, pal.farAccent, { lip: 0.8, shadow: 0.6, depth: 0.8 });
        } else {
          P.marks('dab', { color: pal.farAccent, alpha: 0.28, size: 0.045, density: 0.55 });
        }
        if (pal.distantLights) {
          P.glow((gc) => {
            const lr = P2.rng(seed + 509 + info.index * 41);
            for (let w = 0; w < 6; w++) {
              if (lr() < 0.35) continue;
              const wx = (lr() - 0.5) * info.width * 0.78;
              const wy = info.height * (0.18 + lr() * 0.26);
              gc.fillRect(wx - 0.14, wy - 0.18, 0.28, 0.36);
            }
          });
        }
      },
    },
    {
      id: 'midRelief',
      radius: Math.max(8, outerR - 6.6),
      height: height * 0.33,
      segments: Math.max(5, segments - 2),
      profile: 'hills',
      castShadow: true, // casts soft coloured layer shadow back onto farHorizon!
      receiveShadow: true,
      glow: false,
      paint: (P) => {
        P.gradient(P2.shade(pal.midColor, -0.12), pal.midColor, 0);
        P.felt(0.5);
        P.marks('leaf', { color: pal.midAccent, alpha: 0.35, size: 0.055, density: 0.7 });
      },
    },
  ];

  const activeTiers = tiers || defaultTiers;
  const handles = [];
  const tierGroups = {};

  activeTiers.forEach((tier, tIdx) => {
    const tRadius = tier.radius ?? Math.max(8, outerR - tIdx * 3.4);
    const tHeight = tier.height ?? height * Math.pow(0.62, tIdx);
    const tSegs = tier.segments ?? segments;
    const tSeed = seed + tIdx * 97;
    const tierHandles = [];

    if (mode === 'curved') {
      const arcRad = clamp(tier.arcDeg ?? arcDeg, 20, 360) * DEG;
      const faceRad = (tier.facingDeg ?? facingDeg) * DEG;
      const arcLen = tRadius * arcRad;
      const topFn = makeProfileFn(tier.profile || 'arch', tSeed);
      const stripPts = [[-arcLen / 2, 0], [arcLen / 2, 0]];
      const stripSamples = 64;
      let maxY = 1;
      for (let k = stripSamples; k >= 0; k--) {
        const u = k / stripSamples;
        const y = Math.max(0.5, topFn(u, tHeight));
        maxY = Math.max(maxY, y);
        stripPts.push([lerp(-arcLen / 2, arcLen / 2, u), y]);
      }
      const mats = H.printed(stripPts, (P) => {
        tier.paint?.(P, { index: 0, count: 1, u0: 0, u1: 1, width: arcLen, height: tHeight });
      }, { res: tier.res ?? res });
      const geo = buildCurvedCardGeometry(THREE, {
        radius: tRadius,
        arcRad,
        thickness: 0.10,
        uSteps: 72,
        topFn,
        maxH: maxY,
      });
      // Shift geometry so its rear apex sits at local (0, 0, 0) for the base hinge fold line
      geo.translate(0, 0, tRadius);
      const mesh = new THREE.Mesh(geo, mats);
      mesh.castShadow = tier.castShadow ?? false;
      mesh.receiveShadow = tier.receiveShadow ?? true;
      mesh.userData.isCyclorama = true;
      const hx = center[0] + Math.sin(faceRad) * tRadius;
      const hz = center[1] - Math.cos(faceRad) * tRadius;
      const h = H.popup(null, null, {
        node: mesh,
        height: tHeight,
        x: hx,
        z: hz,
        yaw: -faceRad,
        level: true,
        sight: false,
        order: 12 + tIdx * 0.45,
      });
      h.group.userData.isCyclorama = true;
      if (tier.glow) H.glowing(h.group);
      handles.push(h);
      tierHandles.push(h);
    } else {
      const layout = cycloramaArcLayout({
        center,
        radius: tRadius,
        arcDeg: tier.arcDeg ?? arcDeg,
        facingDeg: tier.facingDeg ?? facingDeg,
        segments: tSegs,
        height: tHeight,
        overlap: tier.overlap ?? 0.24,
        profile: tier.profile || 'arch',
        seed: tSeed,
      });

      for (const panel of layout.panels) {
        const hw = panel.width * 0.5;
        const eps = 1e-3 * Math.max(1, panel.width);
        // Skip dark cut rim along bottom hinge fold AND interior vertical accordion score creases
        const skipCrease = (x0, y0, x1, y1) => {
          if (Math.abs(y0) < eps && Math.abs(y1) < eps) return true;
          if (!panel.isFirst && Math.abs(x0 + hw) < eps && Math.abs(x1 + hw) < eps) return true;
          if (!panel.isLast && Math.abs(x0 - hw) < eps && Math.abs(x1 - hw) < eps) return true;
          return false;
        };

        const h = H.popup(panel.pts, (P) => {
          tier.paint?.(P, panel);
          // Subtle alternating accordion facet shading so vertical paper folds read organically
          if (creaseShade > 0) {
            P.draw((g) => {
              const gr = g.createLinearGradient(-hw, 0, hw, 0);
              const parity = panel.index % 2 === 0 ? 1 : -1;
              gr.addColorStop(0, parity > 0 ? `rgba(255,248,232,${creaseShade})` : `rgba(45,26,12,${creaseShade})`);
              gr.addColorStop(1, parity > 0 ? `rgba(45,26,12,${creaseShade * 0.85})` : `rgba(255,248,232,${creaseShade * 0.85})`);
              g.fillStyle = gr;
              g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, P.box.h + 2);
            });
          }
          if (edgeWidth > 0) {
            P.rim({ width: edgeWidth, skip: skipCrease, light: [-0.55, 0.83] });
          }
        }, {
          x: panel.x,
          z: panel.z,
          yaw: panel.yaw,
          edge: 0, // custom crease-aware rim drawn above
          level: true,
          effects: 1,
          res: tier.res ?? res,
          sight: false,
          // Ripple outward from the centre panel of the arc
          order: 11 + (activeTiers.length - 1 - tIdx) * 0.55 + Math.abs(panel.index - (panel.count - 1) * 0.5) * 0.14,
        });

        h.group.userData.isCyclorama = true;
        h.group.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = tier.castShadow ?? false;
            o.receiveShadow = tier.receiveShadow ?? true;
            o.userData.isCyclorama = true;
          }
        });
        if (tier.glow) H.glowing(h.group);
        handles.push(h);
        tierHandles.push(h);
      }
    }
    tierGroups[tier.id || `tier_${tIdx}`] = tierHandles;
  });

  // Optional theatrical side Wing Flats (closing lateral low-angle sightlines & adding deep stage framing)
  const wingHandles = [];
  if (wings) {
    const wCfg = typeof wings === 'object' ? wings : {};
    const pairs = wCfg.pairs ?? 2;
    const spreadX = wCfg.spreadX ?? outerR * 0.64;
    const zStart = wCfg.zStart ?? (center[1] - outerR * 0.25);
    const zStep = wCfg.zStep ?? (outerR * 0.28);
    const wWidth = wCfg.width ?? outerR * 0.28;
    const wHeight = wCfg.height ?? height * 0.62;
    const faceRad = facingDeg * DEG;
    const cosF = Math.cos(faceRad), sinF = Math.sin(faceRad);

    for (let p = 0; p < pairs; p++) {
      for (const side of [-1, 1]) {
        const lx = side * (spreadX + p * 1.8);
        const lz = zStart + p * zStep;
        const wx = center[0] + lx * cosF + (lz - center[1]) * sinF;
        const wz = center[1] - lx * sinF + (lz - center[1]) * cosF;
        const wyaw = -faceRad - side * (22 * DEG);
        const r = P2.rng(seed + 701 + p * 19 + (side > 0 ? 7 : 0));
        const wingPts = P2.shape.hill(r, { w: wWidth, h: wHeight * (1 - p * 0.08), bumps: 2, n: 48 });
        const wh = H.popup(wingPts, wCfg.paint || ((P) => {
          const c = P2.shade(pal.wingColor, p * 0.06);
          P.gradient(P2.shade(c, -0.14), c, 0);
          P.felt(0.5);
          P.marks('leaf', { color: P2.shade(c, 0.16), alpha: 0.35, size: 0.06, density: 0.65 });
        }), {
          x: wx,
          z: wz,
          yaw: wyaw,
          level: true,
          effects: 1,
          res: res * 0.95,
          sight: false,
          order: 8 + p * 0.4,
        });
        wh.group.userData.isCyclorama = true;
        wh.group.userData.allowOcclusion = true;
        wingHandles.push(wh);
        handles.push(wh);
      }
    }
  }

  /** Fold or raise all cyclorama tiers and wing flats together with staggered fan timing. */
  function foldAll(open = true, baseDelay = 0) {
    handles.forEach((h, i) => H.fold(h, open, baseDelay + i * 0.025));
  }

  return {
    preset,
    mode,
    radius: outerR,
    handles,
    tiers: tierGroups,
    wings: wingHandles,
    fold: foldAll,
  };
}
