// projects/red-nails/puppets.js
// The cast of 《红指甲》 (Red Nails), v3: jointed paper puppets.
//   - profile figures (男人, 妻子, 儿子, 警察 x2, 邻居, 儿时的他, 年轻母亲): one rig, two-segment arms and legs,
//     feet that plant themselves (kneel, squat, sit and walk without sliding), each character its own cut drawing
//   - 老母亲: the only figure that faces the audience. Her head is one card with two printed faces (the slack,
//     wandering one and the still one behind it) and turns round on its neck
//   - 死去的小女孩: a small paper doll lying on the ground, and the rolled reed mat she is carried away in
// and the NOIR_MOODS light presets.

import * as P2 from './papercraft/lib/paperkit-2d.js';
import { makeCard } from './papercraft/lib/paperkit-3d.js';
import { jointPart, lerp } from './papercraft/lib/paper-film.js';
import { PALETTE as C } from './plan.js';

export const NOIR_MOODS = {
  coldStreet: {
    key: '#a9bfe6', ki: 2.25, dir: [-0.82, 0.52, 0.5], fill: '#6577a3', fi: 0.95,
    sky: '#34477c', skyG: '#1f2334', si: 1.0, leak: '#17224d', wrap: 0.4, glow: 1.5, lamp: 5.2,
    post: { exposure: 1.08, tint: [0.97, 0.98, 1.04], saturation: 0.9, haze: '#121b36', hazeStart: 22, hazeEnd: 70, hazeAmount: 0.62, vignette: 0.14, vignetteColor: '#090c1c', shadowTint: '#121a3d', shadowLift: 0.055 },
  },
  tenseHouse: {
    key: '#eed5b4', ki: 2.3, dir: [-0.74, 0.6, 0.5], fill: '#7d89ab', fi: 0.86,
    sky: '#6b7799', skyG: '#362e2a', si: 0.82, leak: '#3b2836', wrap: 0.36, glow: 1.35, lamp: 4.4,
    post: { exposure: 0.96, tint: [1.01, 0.99, 0.99], saturation: 0.88, haze: '#242230', hazeStart: 24, hazeEnd: 70, hazeAmount: 0.48, vignette: 0.12, vignetteColor: '#120e18', shadowTint: '#211c34', shadowLift: 0.035 },
  },
  // the yard at dusk turning to night: cold moon from behind-left, the house's warm light spilling out
  yardDusk: {
    key: '#9fb6e0', ki: 1.9, dir: [-0.6, 0.62, 0.42], fill: '#59688f', fi: 0.8,
    sky: '#3d4d7c', skyG: '#262a30', si: 0.9, leak: '#2a2238', wrap: 0.4, glow: 1.4, lamp: 5.0,
    post: { exposure: 1.0, tint: [0.97, 0.99, 1.04], saturation: 0.82, haze: '#161c30', hazeStart: 20, hazeEnd: 64, hazeAmount: 0.6, vignette: 0.2, vignetteColor: '#080a14', shadowTint: '#141a36', shadowLift: 0.04 },
  },
  rainMidnight: {
    key: '#a4bbe8', ki: 2.5, dir: [-0.7, 0.55, 0.5], fill: '#5d72a3', fi: 1.05,
    sky: '#30477e', skyG: '#1b2236', si: 1.05, leak: '#101c42', wrap: 0.42, glow: 1.5, lamp: 5.4,
    post: { exposure: 1.3, tint: [0.93, 0.97, 1.07], saturation: 0.74, haze: '#16233f', hazeStart: 18, hazeEnd: 60, hazeAmount: 0.7, vignette: 0.2, vignetteColor: '#070a18', shadowTint: '#101a3c', shadowLift: 0.06 },
  },
  policeRaid: {
    key: '#bad0f5', ki: 1.95, dir: [-0.75, 0.54, 0.55], fill: '#8f657c', fi: 0.88,
    sky: '#3c4c7d', skyG: '#281e28', si: 0.84, leak: '#331c3d', wrap: 0.36, glow: 1.55, lamp: 5.5,
    post: { exposure: 0.97, tint: [1.0, 0.97, 1.03], saturation: 0.94, haze: '#1a1a32', hazeStart: 20, hazeEnd: 62, hazeAmount: 0.58, vignette: 0.14, vignetteColor: '#120b1c', shadowTint: '#1c183b', shadowLift: 0.04 },
  },
  warmChildhood: {
    key: '#ffd896', ki: 2.65, dir: [-0.65, 0.62, 0.55], fill: '#dea978', fi: 0.98,
    sky: '#f5cf93', skyG: '#8f6944', si: 0.94, leak: '#8c4c27', wrap: 0.42, glow: 1.35, lamp: 3.8,
    post: { exposure: 0.98, tint: [1.05, 1.0, 0.92], saturation: 0.96, haze: '#e8cfa6', hazeStart: 22, hazeEnd: 68, hazeAmount: 0.46, vignette: 0.12, vignetteColor: '#2e1d10', shadowTint: '#3b2618', shadowLift: 0.05 },
  },
  falseEndingDim: {
    key: '#8fa0bf', ki: 1.55, dir: [0.55, 0.52, 0.62], fill: '#4e5873', fi: 0.75,
    sky: '#2b334d', skyG: '#1f1b1a', si: 0.78, leak: '#211c2e', wrap: 0.34, glow: 0.9, lamp: 2.4,
    post: { exposure: 0.98, tint: [0.96, 0.97, 1.02], saturation: 0.7, haze: '#191c29', hazeStart: 18, hazeEnd: 58, hazeAmount: 0.6, vignette: 0.2, vignetteColor: '#0b0c12', shadowTint: '#151829', shadowLift: 0.04 },
  },
  brazierCalm: {
    key: '#ffb478', ki: 2.18, dir: [0.65, 0.46, 0.6], fill: '#5b688a', fi: 0.7,
    sky: '#2f3959', skyG: '#2c1e18', si: 0.75, leak: '#5c2618', wrap: 0.36, glow: 1.65, lamp: 5.8,
    post: { exposure: 0.96, tint: [1.04, 0.98, 0.95], saturation: 0.92, haze: '#1f1822', hazeStart: 20, hazeEnd: 64, hazeAmount: 0.56, vignette: 0.17, vignetteColor: '#100a0e', shadowTint: '#261824', shadowLift: 0.035 },
  },
  flashbackBleach: {
    key: '#f5ebd6', ki: 2.8, dir: [-0.7, 0.65, 0.5], fill: '#b8bdd0', fi: 1.0,
    sky: '#dcd8ce', skyG: '#6e655c', si: 0.9, leak: '#523b35', wrap: 0.34, glow: 0.9, lamp: 2.5,
    post: { exposure: 0.98, tint: [1.02, 1.0, 0.97], saturation: 0.5, haze: '#cfc7b8', hazeStart: 24, hazeEnd: 74, hazeAmount: 0.48, vignette: 0.16, vignetteColor: '#241e1c', shadowTint: '#362e32', shadowLift: 0.04 },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// drawing: every shape is a point list, so one layer can be a UNION of shapes filled once (one lip, one shadow)
// ---------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a; };
/** fill the union of these outlines as ONE piece (all wound the same way, so nothing cancels) */
export function fillU(g, ...polys) {
  g.beginPath();
  for (const poly of polys) {
    if (!poly || poly.length < 3) continue;
    const p = area(poly) < 0 ? [...poly].reverse() : poly;
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  g.fill();
}
/** a smooth closed outline through the points (a point [x, y, 1] stays a corner) */
export function sp(pts, n = 7) {
  const out = [], N = pts.length;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    const t1 = p1[2] ? [0, 0] : [(p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2], t2 = p2[2] ? [0, 0] : [(p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2];
    for (let k = 0; k < n; k++) {
      const t = k / n, a = 2 * t ** 3 - 3 * t * t + 1, b = t ** 3 - 2 * t * t + t, c = -2 * t ** 3 + 3 * t * t, d = t ** 3 - t * t;
      out.push([a * p1[0] + b * t1[0] + c * p2[0] + d * t2[0], a * p1[1] + b * t1[1] + c * p2[1] + d * t2[1]]);
    }
  }
  return out;
}
/** a tapered limb with round ends */
export function cap(x0, y0, x1, y1, r0, r1 = r0, n = 7) {
  const a = Math.atan2(y1 - y0, x1 - x0), out = [];
  for (let i = 0; i <= n; i++) { const b = a + Math.PI / 2 + (Math.PI * i) / n; out.push([x0 + Math.cos(b) * r0, y0 + Math.sin(b) * r0]); }
  for (let i = 0; i <= n; i++) { const b = a - Math.PI / 2 + (Math.PI * i) / n; out.push([x1 + Math.cos(b) * r1, y1 + Math.sin(b) * r1]); }
  return out;
}
export function ell(cx, cy, rx, ry = rx, rot = 0, n = 22) {
  const c = Math.cos(rot), s = Math.sin(rot), out = [];
  for (let i = 0; i < n; i++) { const a = (TAU * i) / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; out.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return out;
}
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const line = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const curve = (g, x0, y0, cx, cy, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
const dark = (c, k = 0.16) => P2.shade(c, -k);

// ---------------------------------------------------------------------------------------------------------------
// the profile rig
// ---------------------------------------------------------------------------------------------------------------
// leg poses [near hip, near knee, far hip, far knee] (hip + = forward, knee - = bent)
const KNEEL1 = [1.42, -1.5, 0.02, -1.6];     // one knee down, the near foot planted in front
const KNEEL2 = [0.22, -1.72, 0.1, -1.66];    // both knees down
const SQUAT = [1.25, -2.25, 1.05, -2.1];
const SIT = [1.9, -0.9, 1.85, -0.8];         // on the floor, the legs out in front, knees a little up
const mix4 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/**
 * profileRig(H, name, dims, art, seed): a puppet seen from the side (authored facing +x).
 *   dims  { thigh, shin, torso, upper, fore, shoulder: [x, y], neck: [x, y], headRes, res }
 *   art   { boxes: { thigh, shin, torso, head, upper, fore, skirt? }, thigh(g, ink, far), shin, torso, head, upper, fore, skirt? }
 * Returns { root, rig, torso, head, arms: [{ up, fo, hand }, far], legs, set(p) } where set() takes
 *   { x, y, z, yaw, facing, legs: [hN, kN, hF, kF], arms: [sN, eN, sF, eF], lean, nod, lift }
 * and puts the lowest knee or foot on the ground. Shoulder angles are in the world's frame (0 = hanging), whatever the lean.
 */
function profileRig(H, name, dims, art, seed) {
  const T = H.THREE, root = new T.Group(), rig = new T.Group();
  root.add(rig);
  const { thigh: Lt, shin: Ls, torso: Lb, upper: La, fore: Lf, shoulder = [0, Lb - 0.16], neck = [0.03, Lb], legZ = 0.13, armZ = 0.23, res = 110, headRes = 230, foot = 0.11 } = dims;
  const J = (part, far, s, r) => jointPart(H, `${name}-${part}${far ? '-far' : ''}`, { ...art.boxes[part], res: r || art.boxes[part].res || res, seed: seed + s }, (g, ink) => art[part](g, ink, far));
  const legs = [false, true].map((far, i) => {
    const th = J('thigh', far, 1 + i), sh = J('shin', far, 3 + i);
    sh.position.set(0, -Lt, far ? -0.025 : 0.025); th.add(sh); th.position.set(0, 0, far ? -legZ : legZ);
    return { th, sh };
  });
  const torso = J('torso', false, 5);
  const head = J('head', false, 6, headRes);
  head.position.set(neck[0], neck[1], 0.06); torso.add(head);
  if (art.skirt) for (const far of [false, true]) { const sk = J('skirt', far, 11 + (far ? 1 : 0)); sk.position.set(0, 0, far ? -(legZ + 0.045) : legZ + 0.045); torso.add(sk); }
  const arms = [false, true].map((far, i) => {
    const up = J('upper', far, 7 + i), fo = J('fore', far, 9 + i);
    fo.position.set(0, -La, far ? -0.025 : 0.025); up.add(fo); up.position.set(shoulder[0], shoulder[1], far ? -armZ : armZ); torso.add(up);
    const hand = new T.Group(); hand.position.set(0, -Lf, far ? -0.035 : 0.035); fo.add(hand);
    return { up, fo, hand };
  });
  rig.add(legs[1].th, torso, legs[0].th);
  const low = (h, k) => { const knee = -Lt * Math.cos(h), ankle = knee - Ls * Math.cos(h + k); return Math.min(knee - 0.15, ankle - foot); };
  const set = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, legs: L = [0, 0, 0, 0], arms: A = [0.05, 0.15, -0.05, 0.15], lean = 0, nod = 0, lift = 0, seat = 0.32 } = {}) => {
    root.position.set(x, y, z);
    root.rotation.y = yaw + (facing < 0 ? Math.PI : 0);
    legs[0].th.rotation.z = L[0]; legs[0].sh.rotation.z = L[1]; legs[1].th.rotation.z = L[2]; legs[1].sh.rotation.z = L[3];
    torso.rotation.z = -lean; head.rotation.z = lean * 0.55 - nod;
    arms[0].up.rotation.z = A[0] + lean; arms[0].fo.rotation.z = A[1]; arms[1].up.rotation.z = A[2] + lean; arms[1].fo.rotation.z = A[3];
    rig.position.y = -Math.min(low(L[0], L[1]), low(L[2], L[3]), -seat) + lift;
  };
  return { root, rig, torso, head, arms, legs, set, hip: Lt + Ls + foot };
}

/** legs and swinging arms of a walk, blended into kneeling, squatting and sitting */
function gait({ x = 0, walk = 0, stride = 1.5, phase = null, kneel = 0, kneel2 = 0, squat = 0, sit = 0, amp = 0.44 } = {}) {
  const ph = phase ?? (x / stride) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
  let L = [amp * walk * s, -0.8 * walk * Math.max(0, c), -amp * walk * s, -0.8 * walk * Math.max(0, -c)];
  if (kneel > 0) L = mix4(L, KNEEL1, kneel);
  if (kneel2 > 0) L = mix4(L, KNEEL2, kneel2);
  if (squat > 0) L = mix4(L, SQUAT, squat);
  if (sit > 0) L = mix4(L, SIT, sit);
  const A = [0.06 - 0.36 * walk * s, 0.16 + 0.22 * walk, 0.02 + 0.36 * walk * s, 0.16 + 0.22 * walk];
  return { L, A };
}
const arm2 = (A, armN, armF) => { const o = [...A]; if (armN) { o[0] = armN[0]; o[1] = armN[1]; } if (armF) { o[2] = armF[0]; o[3] = armF[1]; } return o; };

/** limbs every clothed figure shares: trousers and shoes, sleeves, cuffs and hands */
function limbs({ Lt, Ls, La, Lf, trouser, shoe, sleeve, skin, cuff = null, thighR = [0.2, 0.15], shinR = [0.15, 0.105], armR = [0.165, 0.13], foreR = [0.13, 0.1], bare = 0, sock = null, handR = 0.105, shoeK = 1 }) {
  return {
    boxes: {
      thigh: { w: 0.9, h: Lt + 0.6, pivot: [0, Lt + 0.3] },
      shin: { w: 1.2, h: Ls + 0.6, pivot: [-0.12, Ls + 0.34] },
      upper: { w: 0.8, h: La + 0.55, pivot: [0, La + 0.27] },
      fore: { w: 0.9, h: Lf + 0.7, pivot: [0, Lf + 0.44] },
    },
    thigh(g, ink, far) { g.fillStyle = ink(far ? dark(trouser) : trouser); fillU(g, cap(0, 0.02, 0, -Lt, thighR[0], thighR[1])); },
    shin(g, ink, far) {
      const leg = bare ? skin : trouser;
      g.fillStyle = ink(far ? dark(leg) : leg); fillU(g, cap(0, 0, 0, -Ls + 0.08, shinR[0], shinR[1]));
      if (sock) { g.fillStyle = ink(far ? dark(sock) : sock); fillU(g, cap(0, -Ls + 0.34, 0, -Ls + 0.06, shinR[1] + 0.012, shinR[1] + 0.012)); }
      g.fillStyle = ink(far ? dark(shoe, 0.1) : shoe);
      fillU(g, sp([[-0.14, -0.1, 1], [-0.15, 0.02], [-0.02, 0.09], [0.14, 0.05], [0.33, -0.03], [0.36, -0.1, 1]].map(([x, y, c]) => [x * shoeK, -Ls + y * shoeK - 0.1 * (1 - shoeK), c])));
    },
    upper(g, ink, far) { g.fillStyle = ink(far ? dark(sleeve) : sleeve); fillU(g, cap(0, 0.02, 0, -La, armR[0], armR[1])); },
    fore(g, ink, far) {
      const end = cuff ? -Lf + 0.16 : -Lf + 0.1;
      g.fillStyle = ink(far ? dark(skin, 0.1) : skin);
      fillU(g, ell(0.01, -Lf - 0.02, handR, handR * 1.3, 0.1), cap(0.07, -Lf + 0.02, 0.13, -Lf - 0.08, 0.04, 0.035), cap(0, end + 0.02, 0, -Lf + 0.04, foreR[1] * 0.8));
      g.fillStyle = ink(far ? dark(sleeve) : sleeve); fillU(g, cap(0, 0, 0, end, foreR[0], foreR[1]));
      if (cuff) { g.fillStyle = ink(far ? dark(cuff, 0.1) : cuff); fillU(g, box(-foreR[1] - 0.012, end - 0.07, foreR[1] * 2 + 0.024, 0.09)); }
    },
  };
}

// one face in profile, in head units (neck joint at the origin, the top of the skull near y = 1), nose toward +x
function skull(o = {}) {
  const { nose = 0, chin = 0, brow = 0, jowl = 0, crown = 0, back = 0 } = o;
  return sp([[-0.36 - back, 0.6], [-0.3 - back, 0.86 + crown], [-0.08, 1.02 + crown], [0.18, 0.98 + crown], [0.33, 0.84], [0.37 + brow, 0.71], [0.35, 0.63], [0.5 + nose, 0.5], [0.37, 0.455], [0.39, 0.4], [0.355, 0.356], [0.385, 0.31], [0.33, 0.25], [0.34 + chin, 0.17], [0.2, 0.1 - jowl], [-0.02, 0.16 - jowl], [-0.22, 0.3], [-0.34, 0.44]], 6);
}
const neckPts = (w = 0.26) => box(-w * 0.62, -0.16, w, 0.44);
/** an eye in profile: a white almond, the iris at its front, a lid (0 open .. 1 shut) and the lash line */
function eyeP(g, ink, x, y, { skin, w = 0.085, h = 0.048, lid = 0.3, iris = '#2a1d16', bag = 0 } = {}) {
  g.fillStyle = ink('#f1ebe0', 'print'); fillU(g, ell(x, y, w, h));
  g.fillStyle = ink(iris, 'print'); fillU(g, ell(x + w * 0.38, y, h * 0.92, h * 0.98));
  if (lid > 0) { g.fillStyle = ink(skin, 'print'); fillU(g, box(x - w - 0.01, y + h * (1 - 2 * lid), w * 2 + 0.02, h * 2)); }
  g.strokeStyle = ink('#2a1c14', 'print'); g.lineWidth = 0.016;
  curve(g, x - w, y + h * (0.6 - lid), x, y + h * (1.5 - 2 * lid), x + w * 1.05, y + h * (0.7 - 1.4 * lid));
  if (bag > 0) { g.strokeStyle = ink(`rgba(70,45,40,${0.5 * bag})`, 'print'); g.lineWidth = 0.014; curve(g, x - w * 0.9, y - h * 1.5, x, y - h * 2.3, x + w * 0.9, y - h * 1.4); }
}
const headBox = { w: 1.9, h: 1.75, pivot: [0, 0.24] };

// ---------------------------------------------------------------------------------------------------------------
// 男人
// ---------------------------------------------------------------------------------------------------------------
const ADULT = { thigh: 0.9, shin: 0.9, torso: 1.36, upper: 0.66, fore: 0.64 };

/** the reed mat the body is rolled in: pale, long, tied in three places; a tuft of hair and the red cord at one end */
export function bundleArt(g, ink, L = 2.5) {
  const h = L / 2;
  g.fillStyle = ink('#c9b98f');
  fillU(g, sp([[-h, 0.02], [-h + 0.12, 0.3], [-0.3, 0.37], [0.5, 0.36], [h - 0.1, 0.27], [h, 0.02], [h - 0.12, -0.26], [0.3, -0.33], [-0.5, -0.32], [-h + 0.1, -0.24]]));
  g.fillStyle = ink('#1e1a18'); fillU(g, sp([[h - 0.06, 0.16], [h + 0.2, 0.2], [h + 0.3, 0.02], [h + 0.2, -0.16], [h - 0.06, -0.12]]));
  g.fillStyle = ink(C.crimson); fillU(g, sp([[h + 0.12, 0.14], [h + 0.36, 0.3, 1], [h + 0.3, 0.1], [h + 0.42, -0.02, 1], [h + 0.16, 0.02]]));
  g.fillStyle = ink('#e9e2d2'); fillU(g, cap(-h + 0.04, -0.06, -h - 0.2, -0.1, 0.09, 0.075));
  g.fillStyle = ink('#8c7650');
  for (const x of [-0.72, 0.02, 0.74]) fillU(g, box(x - 0.055, -0.36, 0.11, 0.74));
  g.strokeStyle = ink('rgba(120,100,62,0.55)', 'print'); g.lineWidth = 0.014;
  for (let y = -0.24; y <= 0.26; y += 0.085) line(g, [[-h + 0.16, y], [h - 0.16, y + 0.01]]);
}
export function createBodyBundle(H, seed = 951) {
  const j = jointPart(H, 'body-bundle', { w: 3.5, h: 1.1, pivot: [0, 0.5], res: 130, seed, thickness: 0.09 }, (g, ink) => bundleArt(g, ink));
  j.userData.dofLabel = '草席包裹'; j.userData.dofRole = 'heroProp';
  j.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return j;
}

export function createMan(H, seedBase = 101) {
  const D = ADULT, skin = C.skinPale, suit = C.manSuit, L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: '#363d4b', shoe: '#1d1a1a', sleeve: suit, skin, cuff: '#d9d4c8' });
  const art = {
    ...L,
    boxes: { ...L.boxes, torso: { w: 1.6, h: 2.3, pivot: [0, 0.5] }, head: headBox },
    torso(g, ink) {
      g.fillStyle = ink('#d9d4c8'); fillU(g, sp([[0.02, 1.02], [0.3, 1.0], [0.3, 1.34], [0.12, 1.47], [-0.06, 1.42]]));   // shirt
      g.fillStyle = ink(suit);
      fillU(g, sp([[-0.34, -0.3, 1], [0.33, -0.32, 1], [0.39, 0.3], [0.36, 0.92], [0.2, 1.3], [0.06, 1.42], [-0.16, 1.47], [-0.4, 1.3], [-0.47, 0.8], [-0.42, 0.2]]));
      g.fillStyle = ink('#3a4354'); fillU(g, sp([[0.1, 1.38], [0.33, 1.0, 1], [0.37, 0.72], [0.2, 0.74], [0.02, 1.2]]));   // lapel
      g.fillStyle = ink('#27262c', 'print'); fillU(g, sp([[0.25, 1.26], [0.33, 1.2], [0.36, 0.78], [0.31, 0.7], [0.27, 0.8]])); // tie, pulled loose
      g.strokeStyle = ink('rgba(22,26,36,0.5)', 'print'); g.lineWidth = 0.018;
      line(g, [[0.36, 0.72], [0.3, -0.28]]); curve(g, -0.36, 0.5, -0.2, 0.42, -0.1, 0.52); curve(g, -0.3, 0.9, -0.12, 0.84, 0.02, 0.94);
      g.fillStyle = ink('rgba(22,26,36,0.55)', 'print'); fillU(g, ell(0.3, 0.42, 0.028), ell(0.29, 0.14, 0.028));
      fillU(g, box(-0.22, 0.02, 0.36, 0.035));
    },
    head(g, ink) {
      g.fillStyle = ink(skin); fillU(g, skull({ nose: 0.02, jowl: 0.02, chin: -0.01 }), neckPts());
      g.fillStyle = ink('#2b2826'); fillU(g, sp([[-0.4, 0.5], [-0.39, 0.84], [-0.2, 1.03], [0.06, 1.05], [0.16, 0.98], [-0.02, 0.92], [-0.12, 0.74], [-0.14, 0.58], [-0.24, 0.46]])); // hair, gone at the front
      g.fillStyle = ink('#d8bf9f'); fillU(g, ell(-0.09, 0.53, 0.06, 0.09, 0.2));                                    // ear
      g.fillStyle = ink('rgba(60,62,72,0.3)', 'print'); fillU(g, sp([[0.12, 0.34], [0.34, 0.3], [0.3, 0.16], [0.12, 0.12], [-0.06, 0.22]])); // a day's stubble
      eyeP(g, ink, 0.2, 0.65, { skin, lid: 0.46, bag: 1 });
      g.strokeStyle = ink('#2b2826', 'print'); g.lineWidth = 0.03; line(g, [[0.1, 0.745], [0.31, 0.735]]);         // a flat brow
      g.strokeStyle = ink('#3c3028', 'print'); g.lineWidth = 0.02; curve(g, 0.36, 0.352, 0.28, 0.35, 0.21, 0.31);  // the mouth turned down
      g.strokeStyle = ink('rgba(80,55,45,0.5)', 'print'); g.lineWidth = 0.014; curve(g, 0.3, 0.47, 0.24, 0.42, 0.25, 0.36);
      g.strokeStyle = ink('#1c1b1e', 'print'); g.lineWidth = 0.02;                                                    // glasses
      g.beginPath(); g.ellipse(0.215, 0.645, 0.115, 0.095, 0, 0, TAU); g.stroke(); line(g, [[0.1, 0.66], [-0.1, 0.62]]);
    },
  };
  const R = profileRig(H, 'man', { ...D, neck: [0.04, 1.4], shoulder: [-0.06, 1.2] }, art, seedBase);
  R.rig.scale.setScalar(1);

  const briefcase = jointPart(H, 'man-briefcase', { w: 1.3, h: 1.1, pivot: [0, 0.95], res: 110, seed: seedBase + 31 }, (g, ink) => {
    g.fillStyle = ink('#2b221d'); fillU(g, sp([[-0.2, -0.12, 1], [-0.2, 0.02], [0, 0.07], [0.2, 0.02], [0.2, -0.12, 1], [0.13, -0.12, 1], [0.12, -0.02], [-0.12, -0.02], [-0.13, -0.12, 1]]));
    g.fillStyle = ink('#553d2c'); fillU(g, sp([[-0.5, -0.1, 1], [0.5, -0.1, 1], [0.5, -0.82, 1], [-0.5, -0.82, 1]], 3));
    g.fillStyle = ink('#6b4f38'); fillU(g, box(-0.5, -0.36, 1.0, 0.06));
    g.fillStyle = ink('#c9b07e', 'print'); fillU(g, box(-0.07, -0.42, 0.14, 0.16));
  });
  R.arms[1].hand.add(briefcase);

  const lipstick = makeCard(P2.shape.rect(0.13, 0.42), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.02, pxPerUnit: 160, seed: seedBase + 17, back: 'mirror', glowColor: C.crimson, glow: 0.35,
    paint: (P) => { P.fill('#1c191d'); P.draw((g) => { g.fillStyle = '#c9a658'; g.fillRect(-0.065, 0.2, 0.13, 0.06); g.fillStyle = C.crimson; g.fillRect(-0.05, 0.26, 0.1, 0.16); }); },
  });
  lipstick.position.set(0.06, -0.22, 0.05); lipstick.rotation.z = Math.PI - 0.5;
  R.arms[0].hand.add(lipstick);

  const bundle = createBodyBundle(H, seedBase + 41);
  bundle.position.set(-0.28, 1.36, -0.34); bundle.rotation.z = -0.16;
  R.torso.add(bundle);

  // a spade: the hand grips the shaft a third of the way down
  const spade = jointPart(H, 'man-spade', { w: 0.9, h: 3.6, pivot: [0, 0.75], res: 110, seed: seedBase + 51 }, (g, ink) => {
    g.fillStyle = ink('#8c6a45'); fillU(g, box(-0.045, -0.5, 0.09, 2.5));
    g.fillStyle = ink('#6e5234'); fillU(g, box(-0.16, -0.58, 0.32, 0.1));
    g.fillStyle = ink('#7c8088'); fillU(g, sp([[-0.26, 1.92, 1], [0.26, 1.92, 1], [0.28, 2.3], [0.16, 2.56], [0, 2.64], [-0.16, 2.56], [-0.28, 2.3]]));
    g.strokeStyle = ink('rgba(40,42,48,0.5)', 'print'); g.lineWidth = 0.02; line(g, [[0, 1.96], [0, 2.5]]);
  });
  spade.position.set(0, 0, 0.06);
  R.arms[0].hand.add(spade);
  R.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const grabV = new H.THREE.Vector3();
  /**
   * pose({ x, y, z, yaw, facing, walk, hunch, kneel, kneel2, squat, reach, armN: [shoulder, elbow], armF, nod, grabAt: [x, y] + grab: 0..1,
   *        carry (the mat over the shoulder), briefcase, lipstick, spade: angle of the spade to the forearm | null })
   */
  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, phase = null, hunch = 0.2, kneel = 0, kneel2 = 0, squat = 0, reach = 0,
    armN = null, armF = null, nod = 0, carry = false, showBriefcase = false, holdLipstick = false, spade: sp0 = null, lean = null, tremble = 0, legs: legs0 = null, lift = 0, spadeGrip = 0.3, grabAt = null, grab = 0, t = 0 } = {}) => {
    const g0 = gait({ x, walk, phase, kneel, kneel2, squat, stride: 1.5 }), legs = legs0 || g0.L, A = g0.A;
    let arms = A;
    if (reach > 0) { arms = [...A]; arms[0] = lerp(A[0], 1.25, reach); arms[1] = lerp(A[1], 0.5, reach); }
    if (carry) arms = [0.1, 0.35, 2.5, 0.7];
    if (showBriefcase) { arms = [...arms]; arms[2] = 0.04 + 0.1 * walk * Math.sin((x / 1.5) * Math.PI); arms[3] = 0.06; }
    arms = arm2(arms, armN, armF);
    const tr = tremble ? Math.sin(t * 31) * 0.012 * tremble : 0;
    const leanV = (lean ?? hunch * 0.75 + (carry ? 0.22 : 0) + 0.2 * kneel + 0.25 * kneel2) + tr;
    R.set({ x, y, z, yaw, facing, legs, arms, lean: leanV, nod: nod + hunch * 0.35, lift });
    if (grabAt && grab > 0) {
      // the near hand closed on a point in the world (somebody's wrist): shoulder and elbow worked out from where it is
      R.root.updateMatrixWorld(true);
      const sh = R.arms[0].up.getWorldPosition(grabV), La = D.upper, Lf = D.fore;
      const dx = facing * (grabAt[0] - sh.x), dy = grabAt[1] - sh.y, L = Math.min(La + Lf - 0.02, Math.max(0.25, Math.hypot(dx, dy)));
      const ac = (v) => Math.acos(Math.max(-1, Math.min(1, v)));
      const a0 = Math.atan2(dx, -dy) - ac((La * La + L * L - Lf * Lf) / (2 * La * L)), a1 = Math.PI - ac((La * La + Lf * Lf - L * L) / (2 * La * Lf));
      R.arms[0].up.rotation.z = lerp(arms[0], a0, grab) + leanV; R.arms[0].fo.rotation.z = lerp(arms[1], a1, grab);
    }
    bundle.visible = !!carry; briefcase.visible = !!showBriefcase; lipstick.visible = !!holdLipstick;
    spade.visible = sp0 !== null; if (sp0 !== null) { spade.rotation.z = sp0; spade.children[0].position.y = -0.75 - spadeGrip; }
  };
  R.root.userData.dofLabel = '男人'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, head: R.head, body: R.torso, rig: R, pose, focusY: 2.5 };
}

// ---------------------------------------------------------------------------------------------------------------
// 妻子 (and, in other clothes, the neighbour)
// ---------------------------------------------------------------------------------------------------------------
export function createWife(H, seedBase = 201) {
  const D = { ...ADULT, thigh: 0.84, shin: 0.86, torso: 1.3 }, skin = C.skinPale, dress = C.wifeDress;
  const L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: '#3d2f37', shoe: '#2a1f25', sleeve: dress, skin, thighR: [0.17, 0.13], shinR: [0.12, 0.085], armR: [0.15, 0.115], foreR: [0.115, 0.085], bare: 1, handR: 0.095 });
  const art = {
    ...L,
    boxes: { ...L.boxes, torso: { w: 1.5, h: 2.2, pivot: [0, 0.48] }, head: headBox, skirt: { w: 1.5, h: 1.5, pivot: [0, 1.3] } },
    torso(g, ink) {
      g.fillStyle = ink(dress);
      fillU(g, sp([[-0.3, -0.1, 1], [0.3, -0.1, 1], [0.3, 0.3], [0.34, 0.78], [0.26, 1.08], [0.12, 1.3], [-0.12, 1.36], [-0.33, 1.2], [-0.36, 0.7], [-0.28, 0.3]]));
      g.fillStyle = ink('#d6cdbd'); fillU(g, sp([[0.04, 1.26], [0.2, 1.16], [0.36, 0.78], [0.33, 0.2], [0.3, -0.08, 1], [0.06, -0.08, 1], [0.1, 0.6]]));  // apron bib
      g.strokeStyle = ink('rgba(120,104,96,0.7)', 'print'); g.lineWidth = 0.02; line(g, [[0.1, 0.62], [-0.34, 0.66]]);
      g.fillStyle = ink('rgba(120,104,96,0.6)', 'print'); fillU(g, box(0.14, 0.3, 0.16, 0.2));
    },
    skirt(g, ink, far) {
      g.fillStyle = ink(far ? dark(dress) : dress); fillU(g, sp([[-0.3, 0.04, 1], [0.3, 0.04, 1], [0.42, -0.6], [0.46, -1.02, 1], [-0.44, -1.02, 1], [-0.4, -0.5]]));
      g.fillStyle = ink(far ? dark('#d6cdbd') : '#d6cdbd'); fillU(g, sp([[0.06, 0.06, 1], [0.3, 0.06, 1], [0.44, -0.6], [0.46, -0.86, 1], [0.1, -0.86, 1]]));
    },
    head(g, ink) {
      g.fillStyle = ink(skin); fillU(g, skull({ nose: 0.05, chin: 0.03, brow: -0.01 }), neckPts(0.22));
      g.fillStyle = ink('#241b20');   // a tight perm, pinned up
      fillU(g, sp([[-0.42, 0.42], [-0.5, 0.7], [-0.4, 0.98], [-0.14, 1.12], [0.14, 1.1], [0.34, 0.96], [0.36, 0.82], [0.2, 0.86], [0.04, 0.8], [-0.1, 0.62], [-0.2, 0.44]]), ell(-0.46, 0.94, 0.17, 0.15), ell(-0.3, 1.1, 0.13), ell(0.02, 1.15, 0.12), ell(0.24, 1.06, 0.11), ell(-0.52, 0.6, 0.12));
      g.fillStyle = ink('#d8bf9f'); fillU(g, ell(-0.07, 0.53, 0.05, 0.08, 0.2));
      eyeP(g, ink, 0.2, 0.655, { skin, lid: 0.34, w: 0.09, h: 0.04 });
      g.strokeStyle = ink('#241b20', 'print'); g.lineWidth = 0.022; curve(g, 0.08, 0.72, 0.2, 0.8, 0.33, 0.74);      // a plucked, arched brow
      g.strokeStyle = ink('#5a3a36', 'print'); g.lineWidth = 0.024; curve(g, 0.365, 0.352, 0.28, 0.33, 0.2, 0.345); // a thin pressed mouth
      g.strokeStyle = ink('rgba(80,55,45,0.55)', 'print'); g.lineWidth = 0.014; curve(g, 0.3, 0.47, 0.22, 0.42, 0.22, 0.34);
      g.fillStyle = ink('#b79c5a', 'print'); fillU(g, ell(-0.07, 0.42, 0.028));
    },
  };
  const R = profileRig(H, 'wife', { ...D, neck: [0.03, 1.3], shoulder: [-0.04, 1.14] }, art, seedBase);
  R.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  /** pose({ ..., walk, panic (wringing, shaking), point (the near arm out), recoil (falling back on her heels), sit (on the ground), cover (a hand to the mouth) }) */
  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, phase = null, panic = 0, point = 0, recoil = 0, sit = 0, cover = 0, armN = null, armF = null, lean = null, nod = 0, t = 0 } = {}) => {
    const { L: legs, A } = gait({ x, walk, phase, sit, stride: 1.4 });
    let arms = [...A];
    const sh = panic ? Math.sin(t * 13) * 0.07 * panic : 0;
    if (panic > 0) { arms[0] = lerp(arms[0], 1.0 + sh, panic); arms[1] = lerp(arms[1], 1.5, panic); arms[2] = lerp(arms[2], 0.8 - sh, panic); arms[3] = lerp(arms[3], 1.7, panic); }
    if (point > 0) { arms[0] = lerp(arms[0], 1.5, point); arms[1] = lerp(arms[1], 0.08, point); }
    if (cover > 0) { arms[0] = lerp(arms[0], 1.25, cover); arms[1] = lerp(arms[1], 2.05, cover); }
    if (recoil > 0) { arms[2] = lerp(arms[2], -0.9, recoil); arms[3] = lerp(arms[3], 0.2, recoil); }
    arms = arm2(arms, armN, armF);
    R.set({ x, y, z, yaw, facing, legs, arms, lean: lean ?? (0.06 + 0.12 * point - 0.34 * recoil - 0.3 * sit + sh * 0.3), nod: nod - 0.12 * recoil });
  };
  R.root.userData.dofLabel = '妻子'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, head: R.head, body: R.torso, rig: R, pose, focusY: 2.4 };
}

/** 隔壁邻居: an old man called to his door in his pyjamas */
export function createNeighbor(H, seedBase = 261) {
  const D = { ...ADULT, thigh: 0.84, shin: 0.86, torso: 1.3 }, skin = '#dcc4a6', pj = '#8c93a3';
  const L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: pj, shoe: '#6b5a48', sleeve: pj, skin });
  const stripes = (g, ink, x0, x1, y0, y1) => { g.strokeStyle = ink('rgba(60,70,96,0.5)', 'print'); g.lineWidth = 0.025; for (let x = x0; x <= x1; x += 0.11) line(g, [[x, y0], [x, y1]]); };
  const art = {
    ...L,
    boxes: { ...L.boxes, torso: { w: 1.6, h: 2.2, pivot: [0, 0.48] }, head: headBox },
    fore(g, ink, far) { L.fore(g, ink, far); g.fillStyle = ink(far ? dark(skin, 0.1) : skin); fillU(g, cap(0.02, -D.fore - 0.08, 0.05, -D.fore - 0.27, 0.036, 0.03)); },
    thigh(g, ink, far) { L.thigh(g, ink, far); stripes(g, ink, -0.12, 0.13, -D.thigh, 0); },
    torso(g, ink) {
      g.fillStyle = ink(pj); fillU(g, sp([[-0.34, -0.24, 1], [0.36, -0.24, 1], [0.44, 0.34], [0.36, 0.9], [0.2, 1.24], [0.04, 1.34], [-0.16, 1.38], [-0.4, 1.2], [-0.46, 0.7], [-0.4, 0.2]]));
      stripes(g, ink, -0.3, 0.3, -0.2, 1.2);
      g.fillStyle = ink('#e6e1d6'); fillU(g, sp([[0.02, 1.36], [0.2, 1.2], [0.24, 1.0], [0.08, 1.12]]));
    },
    head(g, ink) {
      g.fillStyle = ink(skin); fillU(g, skull({ nose: 0.06, jowl: 0.05, chin: -0.02, crown: -0.02 }), neckPts(0.24));
      g.fillStyle = ink('#c9c6c0'); fillU(g, sp([[-0.4, 0.44], [-0.4, 0.7], [-0.26, 0.74], [-0.16, 0.56], [-0.22, 0.42]]));
      g.fillStyle = ink('#cdb394'); fillU(g, ell(-0.08, 0.53, 0.06, 0.1, 0.2));
      eyeP(g, ink, 0.2, 0.65, { skin, lid: 0.4, bag: 1 });
      g.strokeStyle = ink('#b7b3ab', 'print'); g.lineWidth = 0.036; curve(g, 0.08, 0.75, 0.2, 0.78, 0.32, 0.72);
      g.strokeStyle = ink('#3c3028', 'print'); g.lineWidth = 0.02; curve(g, 0.36, 0.352, 0.3, 0.33, 0.22, 0.34);
      g.fillStyle = ink('#c9c6c0', 'print'); fillU(g, sp([[0.2, 0.44], [0.4, 0.42], [0.38, 0.36], [0.22, 0.38]]));
    },
  };
  const R = profileRig(H, 'neighbor', { ...D, neck: [0.05, 1.3], shoulder: [-0.05, 1.14] }, art, seedBase);
  R.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, point = 0, shrug = 0, nod = 0, armN = null, armF = null } = {}) => {
    const { L: legs, A } = gait({ x, walk });
    let arms = [...A];
    arms[0] = lerp(arms[0], 1.55, point); arms[1] = lerp(arms[1], 0.06, point);
    arms[2] = lerp(arms[2], 0.5, shrug); arms[3] = lerp(arms[3], 1.6, shrug);
    arms = arm2(arms, armN, armF);
    R.set({ x, y, z, yaw, facing, legs, arms, lean: 0.22, nod });
  };
  R.root.userData.dofLabel = '隔壁邻居'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, pose, focusY: 2.4 };
}

// ---------------------------------------------------------------------------------------------------------------
// 儿子: twenty, hood up, headphones on, the screen's blue on his face
// ---------------------------------------------------------------------------------------------------------------
export function createSon(H, seedBase = 301) {
  const D = { ...ADULT, thigh: 0.9, shin: 0.92, torso: 1.3, upper: 0.64, fore: 0.62 }, skin = '#dccbb6', hood = C.sonHoodie;
  const L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: '#2b303b', shoe: '#cfcabf', sleeve: hood, skin, thighR: [0.2, 0.16], shinR: [0.16, 0.12], armR: [0.19, 0.16], foreR: [0.16, 0.13] });
  const art = {
    ...L,
    boxes: { ...L.boxes, torso: { w: 1.7, h: 2.2, pivot: [0, 0.5] }, head: headBox },
    shin(g, ink, far) { L.shin(g, ink, far); g.fillStyle = ink('#8f8b84', 'print'); fillU(g, box(-0.14, -D.shin - 0.1, 0.5, 0.035)); },
    torso(g, ink) {
      g.fillStyle = ink(hood);   // a hoodie two sizes too big, the back rounded over
      fillU(g, sp([[-0.36, -0.28, 1], [0.38, -0.3, 1], [0.46, 0.2], [0.4, 0.8], [0.24, 1.2], [0.06, 1.34], [-0.2, 1.42], [-0.46, 1.22], [-0.54, 0.7], [-0.46, 0.1]]));
      g.fillStyle = ink(dark(hood, 0.14)); fillU(g, sp([[0.06, 0.02], [0.44, 0.02], [0.42, 0.44], [0.12, 0.5]]));   // the pouch
      fillU(g, sp([[-0.38, -0.3, 1], [0.4, -0.32, 1], [0.4, -0.18], [-0.38, -0.16]]));
      g.strokeStyle = ink('#d9d6cf', 'print'); g.lineWidth = 0.022; line(g, [[0.2, 1.2], [0.24, 0.84]]); line(g, [[0.3, 1.14], [0.36, 0.8]]);  // drawstrings
    },
    head(g, ink) {
      g.fillStyle = ink(dark(hood, 0.08));   // the hood behind the head
      fillU(g, sp([[-0.2, -0.1], [-0.5, 0.2], [-0.56, 0.7], [-0.4, 1.06], [-0.06, 1.2], [0.26, 1.08], [0.36, 0.86], [0.16, 0.9], [-0.06, 0.66], [-0.12, 0.3], [0.06, 0.0]]));
      g.fillStyle = ink(skin); fillU(g, skull({ nose: -0.01, chin: -0.04, jowl: 0.03, brow: -0.02 }), neckPts(0.24));
      g.fillStyle = ink('#1f1b1c');          // unwashed hair hanging into the eyes
      fillU(g, sp([[-0.2, 0.9], [0, 1.03], [0.24, 0.97], [0.39, 0.8], [0.4, 0.66, 1], [0.32, 0.76], [0.28, 0.62, 1], [0.2, 0.78], [0.12, 0.68, 1], [0.04, 0.82], [-0.16, 0.7]]));
      g.fillStyle = ink(hood);               // the hood's front edge
      fillU(g, sp([[-0.14, -0.08], [-0.3, 0.24], [-0.32, 0.7], [-0.18, 1.04], [0.04, 1.16], [0.3, 1.04], [0.2, 1.08], [-0.02, 1.02], [-0.14, 0.7], [-0.14, 0.26], [0.02, 0.0]]));
      g.fillStyle = ink('rgba(79,209,255,0.28)', 'print'); fillU(g, sp([[0.22, 0.6], [0.4, 0.56], [0.4, 0.2], [0.2, 0.14], [0.14, 0.4]]));   // the screen on his face
      eyeP(g, ink, 0.22, 0.6, { skin, lid: 0.55, w: 0.08, h: 0.046, bag: 1.6, iris: '#16232c' });
      g.strokeStyle = ink('#3a2c28', 'print'); g.lineWidth = 0.022; curve(g, 0.365, 0.35, 0.3, 0.325, 0.24, 0.33);   // the mouth hanging a little open
      g.fillStyle = ink('#3a2c28', 'print'); fillU(g, ell(0.33, 0.335, 0.035, 0.022));
      g.fillStyle = ink('#17181c');          // headphones over the hood
      fillU(g, sp([[-0.2, 0.36], [-0.02, 0.34], [0.03, 0.56], [-0.04, 0.74], [-0.22, 0.72], [-0.27, 0.54]]), sp([[-0.16, 0.7], [-0.2, 1.0], [-0.04, 1.2], [0.14, 1.18], [0.12, 1.12], [-0.03, 1.13], [-0.13, 0.98], [-0.09, 0.7]]));
      g.fillStyle = ink(C.sonScreen, 'print'); fillU(g, ell(-0.12, 0.54, 0.04));
    },
  };
  const R = profileRig(H, 'son', { ...D, neck: [0.1, 1.28], shoulder: [-0.04, 1.12] }, art, seedBase);
  const pad = jointPart(H, 'son-gamepad', { w: 0.9, h: 0.6, pivot: [0, 0.3], res: 150, seed: seedBase + 21 }, (g, ink) => {
    g.fillStyle = ink('#1b1d24'); fillU(g, sp([[-0.3, 0.06], [-0.2, 0.15], [0.2, 0.15], [0.3, 0.06], [0.28, -0.14], [0.16, -0.1], [-0.16, -0.1], [-0.28, -0.14]]));
    g.fillStyle = ink(C.sonScreen, 'print'); fillU(g, ell(0.17, 0.05, 0.035)); g.fillStyle = ink('#8a8f9c', 'print'); fillU(g, ell(-0.17, 0.05, 0.05));
  });
  pad.position.set(0.06, -0.1, 0.06);
  R.arms[0].hand.add(pad);
  R.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  /** pose({ ..., sit (on the floor at his game), playTime (the thumbs), lookUp, walk, cower (dragged out, arms over the head), hold (the pad) }) */
  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, sit = 0, walk = 0, phase = null, playTime = 0, lookUp = 0, cower = 0, run = 0, armN = null, armF = null, hold = null } = {}) => {
    const { L: legs, A } = gait({ x, walk: Math.max(walk, run), phase, sit, stride: 1.5, amp: 0.44 + 0.3 * run });
    let arms = [...A];
    const mash = sit * (0.05 * Math.sin(playTime * 17) + 0.03 * Math.cos(playTime * 29)), bob = sit * 0.02 * Math.sin(playTime * 7.5);
    if (sit > 0) { arms = [lerp(A[0], 0.62, sit), lerp(A[1], 1.2 + mash, sit), lerp(A[2], 0.5, sit), lerp(A[3], 1.3 - mash, sit)]; }
    if (run > 0) { arms[1] = lerp(arms[1], 1.3, run); arms[3] = lerp(arms[3], 1.3, run); }
    if (cower > 0) { arms = [lerp(arms[0], 2.3, cower), lerp(arms[1], 1.6, cower), lerp(arms[2], 2.1, cower), lerp(arms[3], 1.7, cower)]; }
    arms = arm2(arms, armN, armF);
    R.set({ x, y, z, yaw, facing, legs, arms, lean: 0.14 + 0.2 * sit + bob + 0.3 * cower + 0.22 * run, nod: 0.1 + 0.2 * sit - 0.45 * lookUp + 0.3 * cower, seat: 0.3 });
    pad.visible = hold ?? sit > 0.5;
  };
  R.root.userData.dofLabel = '儿子'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, head: R.head, body: R.torso, rig: R, pose, focusY: 1.9 };
}

// ---------------------------------------------------------------------------------------------------------------
// 警察: `build` 0 = the tall one with the torch, 1 = the heavy one with the notebook
// ---------------------------------------------------------------------------------------------------------------
export function createPolice(H, seedBase = 501, { build = 0 } = {}) {
  const fat = build ? 1 : 0, D = { ...ADULT, thigh: 0.92 - 0.05 * fat, shin: 0.92 - 0.05 * fat, torso: 1.4 - 0.04 * fat }, skin = build ? '#d9bfa2' : C.skinPale, coat = C.policeCoat;
  const L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: '#142440', shoe: '#101114', sleeve: coat, skin, thighR: [0.2 + 0.03 * fat, 0.15], armR: [0.17 + 0.02 * fat, 0.14] });
  const w = 0.06 * fat;
  const art = {
    ...L,
    boxes: { ...L.boxes, torso: { w: 1.8, h: 2.3, pivot: [0, 0.5] }, head: headBox, skirt: { w: 1.6, h: 1.6, pivot: [0, 1.4] } },
    torso(g, ink) {
      g.fillStyle = ink(coat);
      fillU(g, sp([[-0.36 - w, -0.1, 1], [0.36 + w, -0.1, 1], [0.42 + w * 2, 0.36], [0.38 + w, 0.94], [0.22, 1.3], [0.06, 1.44], [-0.16, 1.48], [-0.42, 1.3], [-0.46 - w, 0.8], [-0.4 - w, 0.2]]));
      g.fillStyle = ink(dark(coat, 0.12)); fillU(g, sp([[0.04, 1.44], [0.3, 1.2], [0.36, 0.96], [0.16, 1.04], [-0.04, 1.3]]));                   // collar turned up
      fillU(g, box(-0.42 - w, 0.2, 0.86 + w * 3, 0.1));                                                                                         // belt
      g.fillStyle = ink('#d6b254', 'print'); for (const y of [0.5, 0.8]) fillU(g, ell(0.28 + w, y, 0.036)); fillU(g, box(0.16 + w, 0.2, 0.12, 0.1));
      fillU(g, sp([[0.04, 1.0], [0.16, 1.02], [0.14, 0.86], [0.09, 0.82], [0.05, 0.88]]));                                                    // badge
    },
    skirt(g, ink, far) {   // the coat's tails over the legs
      g.fillStyle = ink(far ? dark(coat) : coat); fillU(g, sp([[-0.36 - w, 0.02, 1], [0.38 + w, 0.02, 1], [0.4 + w, -0.4], [0.34, -0.74, 1], [-0.36, -0.74, 1], [-0.4 - w, -0.36]]));
      g.strokeStyle = ink('rgba(8,14,30,0.6)', 'print'); g.lineWidth = 0.02; line(g, [[0.3 + w, 0], [0.26, -0.72]]);
    },
    head(g, ink) {
      g.fillStyle = ink(skin); fillU(g, skull(build ? { nose: 0.03, jowl: 0.09, chin: 0.02 } : { nose: 0.06, chin: 0.02, jowl: -0.01 }), neckPts(build ? 0.3 : 0.24));
      g.fillStyle = ink('#262220'); fillU(g, sp([[-0.38, 0.46], [-0.39, 0.74], [-0.2, 0.76], [-0.14, 0.58], [-0.24, 0.44]]));
      g.fillStyle = ink('#d2b896'); fillU(g, ell(-0.08, 0.53, 0.06, 0.09, 0.2));
      eyeP(g, ink, 0.2, 0.64, { skin, lid: 0.3 });
      g.strokeStyle = ink('#262220', 'print'); g.lineWidth = 0.034; line(g, [[0.09, 0.74], [0.32, 0.705]]);
      g.strokeStyle = ink('#3c3028', 'print'); g.lineWidth = 0.022; line(g, [[0.36, 0.352], [0.22, 0.345]]);
      if (build) { g.fillStyle = ink('#262220', 'print'); fillU(g, sp([[0.18, 0.44], [0.4, 0.44], [0.41, 0.385], [0.2, 0.39]])); }
      g.fillStyle = ink(coat);     // the cap: band, crown, peak
      fillU(g, sp([[-0.4, 0.78, 1], [0.38, 0.8, 1], [0.44, 0.98], [0.34, 1.2], [-0.08, 1.24], [-0.46, 1.1]]));
      g.fillStyle = ink('#10182c'); fillU(g, sp([[0.3, 0.8], [0.72, 0.72], [0.74, 0.77], [0.38, 0.9]]), box(-0.4, 0.78, 0.8, 0.1));
      g.fillStyle = ink('#e0be5c', 'print'); fillU(g, ell(0.26, 1.02, 0.06, 0.075));
    },
  };
  const R = profileRig(H, 'police' + build, { ...D, neck: [0.04, 1.42], shoulder: [-0.05, 1.22] }, art, seedBase);

  // the torch and its light: a cone of thin air, never a white card
  const torch = jointPart(H, 'police-torch', { w: 0.8, h: 0.4, pivot: [-0.2, 0.2], res: 150, seed: seedBase + 21 }, (g, ink) => {
    g.fillStyle = ink('#22252d'); fillU(g, box(-0.12, -0.055, 0.42, 0.11), sp([[0.28, -0.06, 1], [0.44, -0.11, 1], [0.44, 0.11, 1], [0.28, 0.06, 1]], 2));
    g.fillStyle = ink('#f4f7ff', 'print'); fillU(g, box(0.4, -0.09, 0.04, 0.18));
  });
  const T = H.THREE, coneGeo = new T.BufferGeometry(), Lc = 7.5, r1 = 1.9;
  coneGeo.setAttribute('position', new T.Float32BufferAttribute([0.44, -0.07, 0, Lc, -r1, 0, Lc, r1, 0, 0.44, 0.07, 0], 3));
  coneGeo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  coneGeo.setIndex([0, 1, 2, 0, 2, 3]);
  const beamMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 v; uniform float k; void main(){ float a = (1.0 - v.x); a = a * a * (0.25 + 0.75 * smoothstep(0.0, 0.5, 0.5 - abs(v.y - 0.5))); gl_FragColor = vec4(vec3(0.82, 0.9, 1.0) * a * 0.5 * k, 1.0); }',
  });
  const beam = new T.Mesh(coneGeo, beamMat);
  beam.userData.dofRole = 'ignore'; beam.userData.allowOcclusion = true; beam.renderOrder = 5;
  const spot = new T.PointLight('#dcebff', 0, 9); spot.position.set(2.6, 0, 0.6);
  torch.add(beam, spot);
  torch.position.set(0.02, -0.06, 0.06); torch.rotation.z = -Math.PI / 2 + 0.12;
  R.arms[0].hand.add(torch);

  const book = jointPart(H, 'police-notebook', { w: 0.6, h: 0.6, pivot: [0, 0.3], res: 150, seed: seedBase + 25 }, (g, ink) => {
    g.fillStyle = ink('#1a1c22'); fillU(g, box(-0.17, -0.2, 0.34, 0.42)); g.fillStyle = ink('#ece6d6'); fillU(g, box(-0.14, -0.17, 0.28, 0.36));
    g.strokeStyle = ink('rgba(40,40,60,0.6)', 'print'); g.lineWidth = 0.012; for (let y = -0.1; y < 0.16; y += 0.06) line(g, [[-0.1, y], [0.1, y]]);
  });
  book.position.set(0.04, -0.12, 0.06); book.rotation.z = -0.5;
  R.arms[0].hand.add(book);
  R.root.traverse((o) => { if (o.isMesh && o !== beam) o.castShadow = o.receiveShadow = true; });

  /** pose({ ..., walk, phase, aim (the torch arm: 0 down .. 1 level), flashlight, knock (0..1 a rap of the far fist), hold (an arm out to take someone's elbow), note }) */
  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, phase = null, aim = 0.6, flashlight = build === 0, knock = 0, hold = 0, note = build === 1, armN = null, armF = null, lean = 0.04, nod = 0, t = 0 } = {}) => {
    const { L: legs, A } = gait({ x, walk, phase, stride: 1.55 });
    let arms = [...A];
    if (flashlight) { arms[0] = lerp(0.3, 1.25, aim); arms[1] = 0.3; }
    if (note && !flashlight) { arms[0] = 0.7; arms[1] = 1.5; arms[2] = 0.6; arms[3] = 1.7; }
    if (knock > 0) { arms[2] = lerp(arms[2], 1.5, Math.min(1, knock * 3)); arms[3] = lerp(arms[3], 1.5 - 0.7 * Math.max(0, Math.sin(knock * Math.PI * 6)), Math.min(1, knock * 3)); }
    if (hold > 0) { arms[2] = lerp(arms[2], 1.1, hold); arms[3] = lerp(arms[3], 0.5, hold); }
    arms = arm2(arms, armN, armF);
    R.set({ x, y, z, yaw, facing, legs, arms, lean, nod });
    torch.visible = !!flashlight; book.visible = !!note && !flashlight;
    beamMat.uniforms.k.value = flashlight ? 0.85 + 0.15 * Math.sin(t * 23) : 0; spot.intensity = flashlight ? 2.6 : 0;
  };
  R.root.userData.dofLabel = '警察'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, beam, pose, rig: R, focusY: 2.5 };
}

// ---------------------------------------------------------------------------------------------------------------
// 老母亲: faces the audience. One head card, two faces.
// ---------------------------------------------------------------------------------------------------------------
const SKIN_OLD = '#d3bb9f';
function oldFace(g, truth) {
  const ink = '#3a2a22', stroke = (w, c = ink) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; };
  // the hollows of an old face
  g.fillStyle = 'rgba(120,84,62,0.2)'; fillU(g, ell(-0.25, 0.4, 0.1, 0.17, 0.25), ell(0.25, 0.4, 0.1, 0.17, -0.25));
  g.fillStyle = 'rgba(96,66,56,0.26)'; fillU(g, ell(-0.175, 0.615, 0.115, 0.08), ell(0.175, 0.615, 0.115, 0.08));
  g.fillStyle = 'rgba(110,80,60,0.26)'; for (const [x, y, r] of [[-0.3, 0.78, 0.022], [0.33, 0.56, 0.018], [0.27, 0.86, 0.025], [-0.34, 0.5, 0.015]]) fillU(g, ell(x, y, r, r * 0.8));
  stroke(0.013, 'rgba(92,64,50,0.6)');
  for (const [y, w] of [[0.9, 0.2], [0.85, 0.25], [0.8, 0.21]]) { g.beginPath(); g.moveTo(-w, y); g.bezierCurveTo(-w / 2, y + 0.018, w / 2, y - 0.018, w, y + 0.006); g.stroke(); }
  for (const s of [-1, 1]) {
    curve(g, s * 0.1, 0.5, s * 0.2, 0.4, s * 0.21, 0.26);                // nose to mouth
    curve(g, s * 0.22, 0.2, s * 0.26, 0.13, s * 0.2, 0.08);              // jowl
    for (const a of [0.25, 0, -0.25]) line(g, [[s * 0.3, 0.62 + a * 0.06], [s * 0.36, 0.63 + a * 0.24]]);   // crow's feet
    curve(g, s * 0.08, 0.565, s * 0.18, 0.535, s * 0.28, 0.565);         // the bag under the eye
  }
  stroke(0.02, 'rgba(70,48,40,0.75)'); g.beginPath(); g.moveTo(-0.065, 0.46); g.bezierCurveTo(-0.08, 0.4, -0.02, 0.385, 0, 0.4); g.bezierCurveTo(0.02, 0.385, 0.08, 0.4, 0.065, 0.46); g.stroke();
  stroke(0.012, 'rgba(92,64,50,0.5)'); line(g, [[-0.025, 0.74], [-0.03, 0.66]]); line(g, [[0.025, 0.74], [0.03, 0.66]]);

  const eye = (x, y, { open, ix = 0, iy = 0, iris, r = 0.045, tilt = 0 }) => {
    g.save(); g.translate(x, y); g.rotate(tilt);
    g.fillStyle = '#ece4d6'; fillU(g, ell(0, 0, 0.1, 0.056 * open + 0.004));
    g.save(); g.beginPath(); g.ellipse(0, 0, 0.1, 0.056 * open + 0.004, 0, 0, TAU); g.clip();
    g.fillStyle = iris; fillU(g, ell(ix, iy, r));
    g.fillStyle = '#14100e'; fillU(g, ell(ix, iy, r * 0.46));
    g.fillStyle = 'rgba(255,255,255,0.9)'; fillU(g, ell(ix - r * 0.35, iy + r * 0.35, r * 0.2));
    g.restore();
    stroke(0.024, '#33241d'); curve(g, -0.11, -0.004, 0, 0.056 * open + 0.03, 0.11, 0.0);   // the upper lid
    stroke(0.012, 'rgba(70,46,38,0.7)'); curve(g, -0.1, -0.008, 0, -0.056 * open - 0.012, 0.1, -0.006);
    g.restore();
  };
  if (!truth) {
    // the left eye too wide and wandering up and out, clouded; the right one half shut, sliding down
    eye(-0.175, 0.625, { open: 1.2, ix: -0.035, iy: 0.026, iris: '#8d9aa3', r: 0.047, tilt: 0.05 });
    eye(0.18, 0.61, { open: 0.5, ix: 0.03, iy: -0.014, iris: '#7b858c', r: 0.045, tilt: -0.1 });
    stroke(0.022, '#a9a39a'); curve(g, -0.28, 0.75, -0.18, 0.8, -0.07, 0.76); curve(g, 0.07, 0.7, 0.18, 0.715, 0.29, 0.67);   // brows, one lost on the forehead
    // a slack mouth fallen open to one side, one tooth, the tongue's tip, a thread of spit
    g.fillStyle = '#4a2420'; fillU(g, sp([[-0.13, 0.27], [-0.02, 0.3], [0.11, 0.27], [0.15, 0.22], [0.09, 0.16], [-0.03, 0.15], [-0.11, 0.19]]));
    g.fillStyle = '#b06e68'; fillU(g, ell(0.03, 0.18, 0.06, 0.03));
    g.fillStyle = '#e8dfc8'; fillU(g, box(-0.07, 0.25, 0.045, 0.04));
    stroke(0.016, '#7a5248'); g.beginPath(); g.moveTo(-0.14, 0.275); g.bezierCurveTo(-0.05, 0.32, 0.06, 0.31, 0.16, 0.25); g.stroke();
    stroke(0.014, 'rgba(236,244,252,0.8)'); curve(g, 0.13, 0.2, 0.15, 0.12, 0.135, 0.06); g.fillStyle = 'rgba(236,244,252,0.85)'; fillU(g, ell(0.135, 0.05, 0.016, 0.022));
  } else {
    // the same face with someone in it: both eyes level and on you, the lids low, the mouth shut
    eye(-0.175, 0.62, { open: 0.6, ix: 0.0, iy: 0.004, iris: '#3b2c24', r: 0.047 });
    eye(0.175, 0.62, { open: 0.6, ix: 0.0, iy: 0.004, iris: '#3b2c24', r: 0.047 });
    stroke(0.024, '#8e8980'); curve(g, -0.29, 0.722, -0.18, 0.742, -0.065, 0.716); curve(g, 0.065, 0.716, 0.18, 0.742, 0.29, 0.722);
    g.fillStyle = 'rgba(60,40,34,0.3)'; fillU(g, ell(-0.175, 0.665, 0.11, 0.03), ell(0.175, 0.665, 0.11, 0.03));
    stroke(0.02, '#4e332d'); g.beginPath(); g.moveTo(-0.13, 0.232); g.bezierCurveTo(-0.05, 0.245, 0.04, 0.24, 0.12, 0.236); g.bezierCurveTo(0.145, 0.24, 0.16, 0.25, 0.168, 0.262); g.stroke();
    stroke(0.011, 'rgba(92,64,50,0.6)'); for (const x of [-0.07, -0.02, 0.03, 0.08]) line(g, [[x, 0.26], [x + 0.004, 0.285]]); for (const x of [-0.05, 0, 0.05]) line(g, [[x, 0.215], [x, 0.195]]);
    curve(g, -0.06, 0.16, 0, 0.14, 0.06, 0.16);
  }
}

export function createOldMother(H, seedBase = 401) {
  const T = H.THREE, root = new T.Group(), rig = new T.Group();
  root.add(rig);
  const robe = C.motherRobe, robeD = '#5c4c41';
  const card = (pts, o) => makeCard(pts, { paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 120, back: 'mirror', ...o });
  const traced = (fn, w, h, name) => P2.fromDrawing(fn, { w, h, res: 110, name });

  // the padded trousers under the jacket: two legs with the light between them, bound at the ankle; white socks, black cloth shoes
  const legL = [[-0.6, 1.5, 1], [-0.02, 1.5, 1], [-0.05, 1.02], [-0.1, 0.6], [-0.15, 0.3, 1], [-0.47, 0.3, 1], [-0.6, 0.72], [-0.63, 1.1]];
  const mir = (pts) => pts.map(([x, y, c]) => [-x, y, c]).reverse();
  const sockL = [[-0.42, 0.33, 1], [-0.19, 0.33, 1], [-0.2, 0.13, 1], [-0.43, 0.13, 1]];
  const shoeL = [[-0.17, 0.17, 1], [-0.17, 0.05], [-0.22, 0.0, 1], [-0.62, 0.0, 1], [-0.68, 0.06], [-0.6, 0.15], [-0.46, 0.2]];
  const lower = card(traced((g) => fillU(g, sp(legL), sp(mir(legL)), box(-0.6, 1.2, 1.2, 0.3), sp(sockL), sp(mir(sockL)), sp(shoeL), sp(mir(shoeL))), 1.6, 1.6, 'mother-lower'), {
    seed: seedBase + 2,
    paint: (P) => {
      P.gradient('#6d5c50', '#54463d');
      P.layer((g) => fillU(g, sp(sockL), sp(mir(sockL))), '#d9d0bb', { depth: 0.45 });
      P.layer((g) => fillU(g, sp(shoeL), sp(mir(shoeL))), '#1d1817', { depth: 0.55 });
      P.draw((g) => { g.fillStyle = '#cfc6b4'; fillU(g, box(-0.66, 0.0, 0.46, 0.035), box(0.2, 0.0, 0.46, 0.035)); g.fillStyle = '#3a302a'; fillU(g, box(-0.48, 0.3, 0.34, 0.05), box(0.14, 0.3, 0.34, 0.05)); });
      P.deboss((rg) => { rg.lineWidth = 0.035; for (const x of [-0.34, 0.33]) { rg.beginPath(); rg.moveTo(x, 0.5); rg.lineTo(x * 0.95, 1.4); rg.stroke(); } }, { depth: 0.7, groove: 0.26 });
      P.felt(0.55);
    },
  });
  const spine = new T.Group();
  spine.position.set(0, 1.36, 0.04);
  // a quilted jacket, the collar crossed right over left, cloth knot buttons; too big for her now
  const torso = card(traced((g) => { g.translate(0, 0.14); fillU(g, sp([[-0.66, -0.14, 1], [0.66, -0.14, 1], [0.7, 0.4], [0.62, 0.96], [0.5, 1.2], [0.2, 1.33], [-0.2, 1.33], [-0.5, 1.2], [-0.62, 0.96], [-0.7, 0.4]])); }, 1.7, 1.7, 'mother-torso').map(([x, y]) => [x, y - 0.14]), {
    seed: seedBase + 4,
    paint: (P) => {
      P.gradient(robe, '#66564a');
      P.layer((g) => fillU(g, sp([[-0.2, 1.33, 1], [0.2, 1.33, 1], [0.1, 1.1], [0, 0.98], [-0.1, 1.1]])), SKIN_OLD, { depth: 0.4 });
      P.layer((g) => fillU(g, sp([[-0.24, 1.34], [0.04, 0.92], [0.34, 0.5], [0.42, -0.14, 1], [0.3, -0.14, 1], [0.24, 0.48], [-0.04, 0.9], [-0.3, 1.26]])), robeD, { depth: 0.6 });
      P.layer((g) => fillU(g, sp([[0.24, 1.34], [0.0, 1.0], [-0.02, 0.9], [0.06, 0.92], [0.3, 1.26]])), robeD, { depth: 0.6 });
      P.draw((g) => { g.fillStyle = '#3c302a'; for (const [x, y] of [[0.14, 0.78], [0.26, 0.56], [0.32, 0.3], [0.35, 0.04]]) { fillU(g, ell(x, y, 0.04, 0.03)); fillU(g, box(x - 0.12, y - 0.012, 0.12, 0.024)); } });
      P.deboss((rg) => { rg.lineWidth = 0.022; for (let y = 0.02; y < 1.1; y += 0.26) { rg.beginPath(); rg.moveTo(-0.62, y); rg.lineTo(0.62, y + 0.03); rg.stroke(); } }, { depth: 0.28, groove: 0.16 });
      P.felt(0.6);
    },
  });
  spine.add(torso);
  // the bib: a rag tied round her neck, stained
  const bib = card(P2.deckleOutline(sp([[-0.3, 1.26], [0.32, 1.24], [0.36, 0.8], [0.2, 0.52], [-0.1, 0.5], [-0.32, 0.76]], 4), P2.rng(seedBase + 5), { amp: 0.012 }), {
    seed: seedBase + 6, thickness: 0.04, edgeWidth: 0.03,
    paint: (P) => {
      P.fill('#d9d0bb');
      P.draw((g) => {
        g.fillStyle = 'rgba(140,112,70,0.4)'; fillU(g, ell(0.1, 0.84, 0.15, 0.1, 0.3)); g.fillStyle = 'rgba(120,92,60,0.32)'; fillU(g, ell(-0.1, 0.68, 0.09, 0.06), ell(0.16, 0.64, 0.05));
        g.strokeStyle = 'rgba(120,108,90,0.6)'; g.lineWidth = 0.012; for (const x of [-0.18, 0, 0.18]) line(g, [[x, 1.2], [x * 0.8, 0.56]]);
      });
      P.felt(0.55);
    },
  });
  bib.position.set(0.03, 0, 0.065); bib.rotation.z = -0.12;
  spine.add(bib);

  // the head: one card, the slack face on its front, the still one on its back
  const headPts = traced((g) => {
    fillU(g, sp([[0, 0.02], [0.17, 0.05], [0.31, 0.17], [0.4, 0.36], [0.43, 0.62], [0.4, 0.86], [0.3, 1.05], [0.14, 1.15], [0, 1.17], [-0.14, 1.15], [-0.3, 1.05], [-0.4, 0.86], [-0.43, 0.62], [-0.4, 0.36], [-0.31, 0.17], [-0.17, 0.05]]),
      ell(0.12, 1.26, 0.2, 0.17, 0.2), ell(-0.43, 0.56, 0.05, 0.1), ell(0.43, 0.56, 0.05, 0.1),
      sp([[-0.44, 0.8], [-0.5, 0.6, 1], [-0.42, 0.7]]), sp([[0.42, 0.9], [0.52, 0.72, 1], [0.44, 0.8]]));
  }, 1.3, 1.6, 'mother-head');
  const hair = (P, messy) => {
    P.layer((g) => {
      fillU(g, sp([[-0.44, 0.6], [-0.42, 0.9], [-0.3, 1.07], [-0.12, 1.17], [0.12, 1.17], [0.3, 1.07], [0.42, 0.9], [0.44, 0.6], [0.39, 0.82], [0.26, 0.97], [0.06, 1.0], [-0.1, 0.96], [-0.28, 0.98], [-0.4, 0.8]]), ell(0.12, 1.26, 0.2, 0.17, 0.2));
      if (messy) fillU(g, sp([[-0.44, 0.8], [-0.5, 0.6, 1], [-0.42, 0.7]]), sp([[0.42, 0.9], [0.52, 0.72, 1], [0.44, 0.8]]));
    }, C.motherHair, { depth: 0.6 });
    P.draw((g) => {
      g.strokeStyle = 'rgba(120,114,106,0.7)'; g.lineWidth = 0.012; g.lineCap = 'round';
      for (let i = -5; i <= 5; i++) curve(g, i * 0.07, 1.14, i * 0.075, 1.04, i * 0.082 + 0.01, 0.97);
      curve(g, -0.02, 1.3, 0.14, 1.38, 0.28, 1.28); curve(g, 0.0, 1.22, 0.14, 1.3, 0.3, 1.2);
      if (messy) { g.strokeStyle = '#e4dfd6'; g.lineWidth = 0.016; curve(g, -0.2, 0.99, -0.26, 0.86, -0.2, 0.74); curve(g, 0.1, 1.0, 0.16, 0.9, 0.11, 0.8); curve(g, -0.36, 0.86, -0.46, 0.74, -0.47, 0.62); curve(g, 0.3, 0.98, 0.38, 0.84, 0.47, 0.76); }
      g.fillStyle = '#5a4a3c'; fillU(g, box(0.02, 1.2, 0.36, 0.03));
    });
  };
  const face = (truth) => (P) => { P.gradient(SKIN_OLD, '#c4a98c'); P.draw((g) => oldFace(g, truth)); hair(P, !truth); P.felt(0.42); };
  const headPivot = new T.Group();
  headPivot.position.set(0, 1.24, 0.05);
  const headCard = makeCard(headPts, { paper: H.paper, thickness: 0.075, edgeWidth: 0.05, pxPerUnit: 300, seed: seedBase + 7, folds: [], paint: face(false), back: face(true), backRes: 1, contact: false });
  headPivot.add(headCard);
  spine.add(headPivot);

  // arms: sleeve, forearm and a hand with fingers; the nails are a second small card that can be shown
  const UP = 0.6, FO = 0.56;
  const makeArm = (side, seed) => {
    const shoulder = new T.Group(), elbow = new T.Group();
    const up = card(cap(0, 0.04, 0, -UP, 0.165, 0.14), { seed, paint: (P) => { P.fill(P2.shade(robe, side * 0.03)); P.deboss((rg) => { rg.lineWidth = 0.02; rg.beginPath(); rg.moveTo(-0.13, -0.3); rg.lineTo(0.13, -0.28); rg.stroke(); }, { depth: 0.35 }); P.felt(0.55); } });
    const fo = card(cap(0, 0.02, 0, -FO + 0.06, 0.145, 0.125), { seed: seed + 1, paint: (P) => { P.fill(P2.shade(robe, side * 0.03 - 0.03)); P.layer((g) => fillU(g, box(-0.14, -FO + 0.0, 0.28, 0.1)), robeD, { depth: 0.5 }); P.felt(0.55); } });
    const fingers = [[-0.1, 0.19, 0.2], [-0.035, 0.22, 0.06], [0.035, 0.215, -0.05], [0.1, 0.18, -0.18]];
    const handPts = traced((g) => {
      g.translate(0, 0.42);
      fillU(g, ell(0, -0.1, 0.13, 0.12), ...fingers.map(([x, l, a]) => cap(x, -0.16, x - Math.sin(a) * l * 0.4, -0.16 - l, 0.034, 0.03)), cap(side * 0.11, -0.06, side * 0.2, -0.17, 0.04, 0.033));
    }, 0.6, 0.46, 'mother-hand').map(([x, y]) => [x, y - 0.42]);
    const handPaint = (red) => (P) => {
      P.fill(SKIN_OLD);
      P.draw((g) => {
        g.strokeStyle = 'rgba(100,70,56,0.55)'; g.lineWidth = 0.01; for (const [x] of fingers) line(g, [[x, -0.2], [x, -0.26]]); curve(g, -0.08, -0.06, 0, -0.1, 0.08, -0.06);
        // the nails: bare and yellowed, or lipstick red painted past their edges
        g.fillStyle = red ? C.crimson : 'rgba(236,224,200,0.9)';
        for (const [x, l, a] of fingers) fillU(g, ell(x - Math.sin(a) * l * 0.4, -0.145 - l, red ? 0.03 : 0.022, red ? 0.042 : 0.03));
        fillU(g, ell(side * 0.195, -0.165, red ? 0.03 : 0.022, red ? 0.038 : 0.028));
      });
      P.felt(0.4);
    };
    const hand = card(handPts, { seed: seed + 2, pxPerUnit: 260, thickness: 0.05, edgeWidth: 0.03, paint: handPaint(false) });
    const nails = card(handPts, { seed: seed + 2, pxPerUnit: 260, thickness: 0.05, edgeWidth: 0.03, paint: handPaint(true) });
    nails.visible = false;
    const wrist = new T.Group(); wrist.position.set(0, -FO, 0.075); wrist.add(hand, nails);
    fo.position.z = 0.01; elbow.position.set(0, -UP, 0.02); elbow.add(fo, wrist);
    shoulder.add(up, elbow);
    return { shoulder, elbow, wrist, nails, hand };
  };
  const armL = makeArm(-1, seedBase + 11), armR = makeArm(1, seedBase + 15);
  armL.shoulder.position.set(-0.52, 1.12, 0.09); armR.shoulder.position.set(0.52, 1.12, 0.09);
  spine.add(armL.shoulder, armR.shoulder);

  // the pinwheel: four faded sails on a split bamboo stick
  const pinwheel = new T.Group();
  const stick = card(P2.shape.rect(0.045, 0.9), { seed: seedBase + 31, thickness: 0.03, edgeWidth: 0.02, paint: (P) => { P.fill('#a88c67'); } });
  const sail = (k) => { const a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), q = (x, y) => [x * c - y * s, 0.5 + x * s + y * c]; return [q(0, 0), q(0.4, 0.02), q(0.4, 0.2), q(0.14, 0.18)]; };
  const wheelPts = P2.fromDrawing((g) => { fillU(g, sail(0), sail(1), sail(2), sail(3), ell(0, 0.5, 0.08)); }, { w: 1.1, h: 1.05, res: 110, name: 'pinwheel' });
  const wheelRotor = new T.Group();
  const wheelCard = card(wheelPts, {
    seed: seedBase + 33, thickness: 0.03, edgeWidth: 0.02, pxPerUnit: 170,
    paint: (P) => { P.fill('#d9c27a'); P.draw((g) => { ['#d9c27a', '#7f9fb0', '#c9a58f', '#8fa585'].forEach((col, k) => { g.fillStyle = col; fillU(g, sail(k)); }); g.fillStyle = '#5a4a3c'; fillU(g, ell(0, 0.5, 0.05)); }); P.felt(0.45); },
  });
  wheelCard.position.set(0, -0.5, 0.04);
  wheelRotor.position.set(0, 0.86, 0.03); wheelRotor.add(wheelCard);
  pinwheel.add(stick, wheelRotor);
  pinwheel.position.set(0.0, -0.1, 0.07); pinwheel.rotation.z = Math.PI; pinwheel.scale.setScalar(1.35);
  armR.wrist.add(pinwheel);

  // the rope, held taut between both fists in the memory of that afternoon
  const rope = card(cap(-0.62, 0, 0.62, 0, 0.035, 0.035, 3), { seed: seedBase + 41, thickness: 0.04, edgeWidth: 0.02, paint: (P) => { P.fill('#a8906d'); P.draw((g) => { g.fillStyle = C.crimsonDark; g.fillRect(-0.2, -0.04, 0.4, 0.08); g.fillStyle = 'rgba(196,30,36,0.7)'; g.fillRect(-0.1, -0.04, 0.16, 0.08); g.strokeStyle = 'rgba(70,52,34,0.6)'; g.lineWidth = 0.012; for (let x = -0.6; x < 0.6; x += 0.05) line(g, [[x, -0.03], [x + 0.03, 0.03]]); }); } });
  rope.visible = false; rope.userData.dofLabel = '麻绳'; rope.userData.dofRole = 'heroProp';
  spine.add(rope);

  rig.add(lower, spine);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  /**
   * pose({ x, y, z, yaw, crouch (sunk on her heels / on a stool), hunch (1 = bent double), revealTruth (0 the slack face ..
   *   1 the head turned round), redNails, showPinwheel, senileTime (the clock of her rocking; 0 = stock still),
   *   spin (the pinwheel's own clock), shuffle, raiseHands (both hands up beside the face), reachDown (both arms down
   *   and forward), holdRope, armL / armR: [out, bend, forward] to place an arm yourself, wipe })
   */
  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, crouch = 0, hunch = 0.9, revealTruth = 0, redNails = false, showPinwheel = false, senileTime = 0, spin = null,
    shuffle = 0, raiseHands = 0, reachDown = 0, holdRope = 0, armL: aL = null, armR: aR = null, headTurn = 0, headTilt = 0, wiggle = 0 } = {}) => {
    const dem = senileTime > 0 && revealTruth < 0.25;
    const rock = dem ? 0.012 * Math.sin(senileTime * 2.3) : 0, loll = dem ? 0.16 * Math.sin(senileTime * 1.65 + 0.7) : 0, nodX = dem ? 0.012 * Math.sin(senileTime * 3.1) : 0;
    const sway = dem ? 0.075 * Math.sin(senileTime * 2.3) + 0.03 * Math.sin(senileTime * 1.1) : 0;
    root.position.set(x, y, z); root.rotation.y = yaw;
    rig.position.y = 0.03 * shuffle * Math.abs(Math.sin(x * 3.2));
    lower.scale.y = 1 - crouch / 3; lower.rotation.x = -0.4 * crouch;
    spine.position.y = 1.36 - 0.5 * crouch;
    spine.rotation.x = 0.46 * hunch + 0.16 * crouch + rock + 0.25 * reachDown;
    spine.rotation.z = sway;
    bib.visible = revealTruth < 0.5;
    headPivot.rotation.x = -0.24 * hunch + nodX - 0.15 * reachDown;
    headPivot.rotation.y = revealTruth * Math.PI + headTurn;
    headPivot.rotation.z = loll * (1 - revealTruth) + headTilt;
    pinwheel.visible = !!showPinwheel && revealTruth < 0.25;
    if (pinwheel.visible) wheelRotor.rotation.z = (spin ?? senileTime) * 3.4;
    armL.nails.visible = armR.nails.visible = !!redNails; armL.hand.visible = armR.hand.visible = !redNails;
    // [out, bend, forward]: out = the upper arm swung away from the body, bend = the elbow, forward = toward the audience
    let L = [0.1, 0.25, 0.3 * hunch], Rr = [0.1, 0.25, 0.3 * hunch];
    if (pinwheel.visible) { const clap = dem ? 0.2 * (0.5 + 0.5 * Math.sin(senileTime * 4.2)) : 0; Rr = [0.5, 2.25, 0.35]; L = [0.25, 1.2 + clap * 2, 0.5]; }
    if (raiseHands > 0) { const w = wiggle ? 0.12 * Math.sin(wiggle * 9) : 0; L = [lerp(L[0], 1.1, raiseHands), lerp(L[1], 2.3 + w, raiseHands), lerp(L[2], 0.3, raiseHands)]; Rr = [lerp(Rr[0], 1.1, raiseHands), lerp(Rr[1], 2.3 - w, raiseHands), lerp(Rr[2], 0.3, raiseHands)]; }
    if (reachDown > 0) { L = [lerp(L[0], 0.42, reachDown), lerp(L[1], 0.2, reachDown), lerp(L[2], 0.9, reachDown)]; Rr = [lerp(Rr[0], 0.42, reachDown), lerp(Rr[1], 0.2, reachDown), lerp(Rr[2], 0.9, reachDown)]; }
    if (holdRope > 0) { L = [lerp(L[0], 0.9, holdRope), lerp(L[1], -1.7, holdRope), lerp(L[2], 0.6, holdRope)]; Rr = [lerp(Rr[0], 0.9, holdRope), lerp(Rr[1], -1.7, holdRope), lerp(Rr[2], 0.6, holdRope)]; }   // fists in front of her, a hand's width apart, the cord pulled straight between them
    if (aL) L = aL; if (aR) Rr = aR;
    armL.shoulder.rotation.set(-L[2], 0, -L[0]); armL.elbow.rotation.z = -L[1];
    armR.shoulder.rotation.set(-Rr[2], 0, Rr[0]); armR.elbow.rotation.z = Rr[1];
    rope.visible = holdRope > 0.5;
    if (rope.visible) { rope.position.set(0, 0.5 - 0.3 * reachDown, 0.58 + 0.2 * reachDown); rope.rotation.set(-0.5, 0, 0); }
  };
  root.userData.dofLabel = '老母亲'; root.userData.dofRole = 'actor';
  pose({});
  return { root, headPivot, headCard, spine, pinwheel, pose, hands: { L: armL.wrist, R: armR.wrist }, focusY: 2.15 };
}

// ---------------------------------------------------------------------------------------------------------------
// 死去的小女孩: a paper doll on the ground, drawn as she lies (the lens looks down on her)
// ---------------------------------------------------------------------------------------------------------------
function girlArt(g, ink) {
  const skin = '#ead9c4', dress = C.girlDress;
  g.fillStyle = ink('#1f1b1a');   // hair spilled on the moss
  fillU(g, sp([[-0.34, 2.02], [-0.44, 2.26], [-0.26, 2.52], [0.04, 2.58], [0.32, 2.44], [0.42, 2.2], [0.34, 1.98], [0.5, 1.84], [0.4, 1.78], [0.2, 1.9], [-0.2, 1.9], [-0.46, 1.82], [-0.52, 1.92]]));
  g.fillStyle = ink(skin);        // legs, one drawn up; arms, one flung out, one across her
  fillU(g, cap(-0.12, 0.9, -0.2, 0.22, 0.085, 0.07), cap(0.12, 0.9, 0.36, 0.52, 0.085, 0.075), cap(0.36, 0.52, 0.2, 0.14, 0.075, 0.068));
  fillU(g, cap(-0.26, 1.66, -0.62, 1.86, 0.07, 0.06), cap(-0.62, 1.86, -0.7, 2.16, 0.06, 0.055), ell(-0.71, 2.22, 0.07, 0.085, 0.2));
  fillU(g, cap(0.26, 1.64, 0.5, 1.3, 0.07, 0.06), cap(0.5, 1.3, 0.2, 1.14, 0.06, 0.055), ell(0.14, 1.12, 0.075, 0.065));
  g.fillStyle = ink('#f1ede4'); fillU(g, cap(-0.19, 0.4, -0.2, 0.2, 0.078, 0.075), cap(0.24, 0.3, 0.2, 0.14, 0.076, 0.074));          // socks
  g.fillStyle = ink('#201c1f'); fillU(g, sp([[-0.29, 0.22], [-0.11, 0.22], [-0.1, 0.02], [-0.2, -0.06], [-0.3, 0.02]]));                // one shoe still on
  g.fillStyle = ink(dress);       // the white pleated dress
  fillU(g, sp([[-0.3, 1.74], [0.3, 1.74], [0.3, 1.3], [0.56, 0.74], [0.5, 0.62, 1], [-0.52, 0.66, 1], [-0.56, 0.78], [-0.3, 1.3]]));
  g.strokeStyle = ink('rgba(150,146,136,0.7)', 'print'); g.lineWidth = 0.014;
  for (let i = -3; i <= 3; i++) line(g, [[i * 0.08, 1.26], [i * 0.15, 0.68]]);
  line(g, [[-0.3, 1.3], [0.3, 1.3]]);
  g.fillStyle = ink(skin); fillU(g, ell(0.0, 2.1, 0.26, 0.28), box(-0.07, 1.74, 0.14, 0.14));
  g.fillStyle = ink('#f7f3ea'); fillU(g, sp([[-0.28, 1.72], [-0.02, 1.84], [0.06, 1.7], [-0.2, 1.58]]), sp([[0.02, 1.9], [0.3, 1.86], [0.34, 1.68], [0.08, 1.74]]));   // the collar pushed up and askew
  g.fillStyle = ink('#1f1b1a'); fillU(g, sp([[-0.27, 2.14], [-0.2, 2.36], [0.02, 2.42], [0.22, 2.34], [0.27, 2.12], [0.14, 2.26], [-0.02, 2.22], [-0.16, 2.28]]));   // fringe
  g.fillStyle = ink(C.crimson);   // the red cord
  fillU(g, sp([[0.26, 2.36], [0.36, 2.56], [0.46, 2.52], [0.4, 2.4], [0.56, 2.36], [0.56, 2.26], [0.38, 2.3], [0.5, 2.1, 1], [0.34, 2.24]]));
  g.strokeStyle = ink('#4a3a34', 'print'); g.lineWidth = 0.016; g.lineCap = 'round';     // closed eyes, a small mouth
  curve(g, -0.15, 2.07, -0.1, 2.04, -0.05, 2.07); curve(g, 0.05, 2.07, 0.1, 2.04, 0.15, 2.07);
  g.strokeStyle = ink('rgba(120,90,96,0.8)', 'print'); g.lineWidth = 0.014; line(g, [[-0.03, 1.95], [0.03, 1.95]]);
}
export function createLittleGirl(H, { flatOnGround = true, seed = 601 } = {}) {
  const T = H.THREE, group = new T.Group();
  const card = jointPart(H, 'little-girl', { w: 1.9, h: 2.9, pivot: [0, 0.14], res: 210, seed, thickness: 0.07 }, girlArt);
  // her other shoe, where it came off
  const shoe = jointPart(H, 'girl-shoe', { w: 0.5, h: 0.6, pivot: [0, 0.2], res: 210, seed: seed + 3, thickness: 0.06 }, (g, ink) => {
    g.fillStyle = ink('#201c1f'); fillU(g, sp([[-0.09, 0.26], [0.09, 0.26], [0.1, 0.04], [0, -0.06], [-0.1, 0.04]])); g.fillStyle = ink('#3a3438', 'print'); fillU(g, ell(0, 0.18, 0.06, 0.05));
  });
  const lay = new T.Group();
  lay.add(card, shoe);
  shoe.position.set(0.95, -0.2, 0); shoe.rotation.z = 1.1;
  if (flatOnGround) { lay.rotation.x = -Math.PI / 2 + 0.03; lay.position.y = 0.08; }
  group.add(lay);
  group.userData.dofLabel = '死去的小女孩'; group.userData.dofRole = 'actor';
  group.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { root: group, card, lay, shoe, focusY: flatOnGround ? 0.3 : 1.5 };
}

// ---------------------------------------------------------------------------------------------------------------
// the memory: 儿时的他 and 年轻母亲
// ---------------------------------------------------------------------------------------------------------------
export function createYoungBoy(H, seedBase = 621) {
  const D = { thigh: 0.5, shin: 0.52, torso: 0.78, upper: 0.4, fore: 0.4 }, skin = '#f0d8be', shirt = C.boyShirt;
  const L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: '#2b3b54', shoe: '#4a3525', sleeve: shirt, skin, thighR: [0.15, 0.12], shinR: [0.1, 0.075], armR: [0.11, 0.09], foreR: [0.09, 0.07], bare: 1, handR: 0.075, shoeK: 0.66 });
  const art = {
    ...L,
    boxes: { thigh: { w: 0.7, h: 1.1, pivot: [0, 0.8] }, shin: { w: 1.0, h: 1.1, pivot: [-0.1, 0.84] }, upper: { w: 0.6, h: 0.95, pivot: [0, 0.67] }, fore: { w: 0.7, h: 1.1, pivot: [0, 0.8] }, torso: { w: 1.2, h: 1.5, pivot: [0, 0.36] }, head: { w: 1.9, h: 1.75, pivot: [0, 0.24] } },
    fore(g, ink, far) { g.fillStyle = ink(far ? dark(skin, 0.1) : skin); fillU(g, cap(0, 0, 0, -D.fore + 0.04, 0.085, 0.065), ell(0.01, -D.fore - 0.02, 0.075, 0.095)); },
    torso(g, ink) {
      g.fillStyle = ink('#2b3b54'); fillU(g, sp([[-0.22, 0.14, 1], [0.24, 0.14, 1], [0.26, -0.2, 1], [-0.24, -0.2, 1]], 3));
      g.fillStyle = ink(shirt); fillU(g, sp([[-0.23, 0.08, 1], [0.25, 0.08, 1], [0.26, 0.5], [0.16, 0.74], [0.02, 0.8], [-0.12, 0.8], [-0.26, 0.68], [-0.28, 0.4]]));
      g.fillStyle = ink('#f5ebd6'); fillU(g, sp([[-0.04, 0.8], [0.14, 0.76], [0.18, 0.62], [0.02, 0.66]]));
    },
    head(g, ink) {
      g.save(); g.scale(0.86, 0.86);
      g.fillStyle = ink(skin); fillU(g, skull({ nose: -0.06, chin: -0.05, brow: -0.03, back: 0.02 }), neckPts(0.2));
      g.fillStyle = ink('#27221f'); fillU(g, sp([[-0.42, 0.5], [-0.42, 0.86], [-0.2, 1.06], [0.1, 1.06], [0.32, 0.92], [0.38, 0.76], [0.2, 0.8], [0.02, 0.78], [-0.08, 0.6], [-0.2, 0.46]]));
      g.fillStyle = ink('#e6c8a8'); fillU(g, ell(-0.08, 0.52, 0.06, 0.085, 0.2));
      g.fillStyle = ink('rgba(224,120,100,0.4)', 'print'); fillU(g, ell(0.2, 0.42, 0.085, 0.06));
      eyeP(g, ink, 0.2, 0.62, { skin, lid: 0.12, w: 0.08, h: 0.058 });
      g.strokeStyle = ink('#27221f', 'print'); g.lineWidth = 0.024; curve(g, 0.1, 0.74, 0.2, 0.78, 0.3, 0.74);
      g.fillStyle = ink('#7a3a32', 'print'); fillU(g, sp([[0.2, 0.35], [0.37, 0.37], [0.34, 0.27], [0.25, 0.26]]));   // an open laugh
      g.restore();
    },
  };
  const R = profileRig(H, 'boy', { ...D, neck: [0.03, 0.78], shoulder: [-0.02, 0.66], legZ: 0.09, armZ: 0.16, foot: 0.09 }, art, seedBase);
  const gift = jointPart(H, 'boy-plaque', { w: 0.6, h: 0.9, pivot: [0, 0.2], res: 190, seed: seedBase + 21 }, (g, ink) => {
    g.fillStyle = ink('#c7925c'); fillU(g, sp([[-0.16, 0.0, 1], [0.16, 0.0, 1], [0.16, 0.5, 1], [-0.16, 0.5, 1]], 2));
    g.fillStyle = ink(C.crimson); fillU(g, box(-0.02, 0.46, 0.04, 0.16), sp([[-0.02, 0.58], [-0.12, 0.52], [-0.1, 0.46], [0, 0.52]]));
    g.strokeStyle = ink('rgba(60,34,14,0.7)', 'print'); g.lineWidth = 0.018; for (const y of [0.1, 0.2, 0.3, 0.4]) line(g, [[-0.07, y], [0.07, y + 0.02]]);
  });
  gift.position.set(0.02, -0.08, 0.05); gift.rotation.z = Math.PI - 0.2;
  R.arms[0].hand.add(gift);
  R.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  /** pose({ ..., walk (running up), offer (the plaque held up in both hands), hug, showGift }) */
  const pose = ({ x = 0, y = 0, z = 0, facing = 1, walk = 0, offer = 0, hug = 0, showGift = true, tiptoe = 0 } = {}) => {
    const { L: legs, A } = gait({ x, walk, stride: 0.9, amp: 0.6 });
    let arms = [...A];
    arms = [lerp(arms[0], 2.3, offer), lerp(arms[1], 0.5, offer), lerp(arms[2], 2.1, offer), lerp(arms[3], 0.6, offer)];
    arms = [lerp(arms[0], 1.5, hug), lerp(arms[1], 0.7, hug), lerp(arms[2], 1.3, hug), lerp(arms[3], 0.8, hug)];
    R.set({ x, y, z, facing, legs, arms, lean: 0.06 + 0.18 * walk + 0.2 * hug, nod: -0.3 * offer * (1 - hug) + 0.1 * hug, lift: 0.1 * tiptoe });
    gift.visible = !!showGift;
  };
  R.root.userData.dofLabel = '儿时的他'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, pose, focusY: 1.65 };
}

export function createYoungMother(H, seedBase = 641) {
  const D = { ...ADULT, thigh: 0.86, shin: 0.86, torso: 1.3 }, skin = '#edd4ba', blouse = '#a8866c', skirtC = '#6b5445';
  const L = limbs({ Lt: D.thigh, Ls: D.shin, La: D.upper, Lf: D.fore, trouser: skirtC, shoe: '#2a2220', sleeve: blouse, skin, thighR: [0.19, 0.15], armR: [0.15, 0.12], foreR: [0.12, 0.09], handR: 0.095 });
  const art = {
    ...L,
    boxes: { ...L.boxes, torso: { w: 1.5, h: 2.2, pivot: [0, 0.48] }, head: headBox, skirt: { w: 1.9, h: 1.7, pivot: [0, 1.46] } },
    torso(g, ink) {
      g.fillStyle = ink(blouse); fillU(g, sp([[-0.3, -0.12, 1], [0.3, -0.12, 1], [0.32, 0.4], [0.34, 0.8], [0.24, 1.1], [0.1, 1.3], [-0.12, 1.36], [-0.32, 1.2], [-0.36, 0.7], [-0.3, 0.3]]));
      g.fillStyle = ink('#efe6d5'); fillU(g, sp([[0.06, 1.3], [0.22, 1.12], [0.32, 0.8], [0.26, 0.76], [0.1, 1.04], [-0.02, 1.26]]));     // the crossed collar
      g.fillStyle = ink('#4a382e', 'print'); for (const [x, y] of [[0.24, 0.88], [0.29, 0.62], [0.3, 0.36]]) fillU(g, ell(x, y, 0.03, 0.024));
    },
    skirt(g, ink, far) { g.fillStyle = ink(far ? dark(skirtC) : skirtC); fillU(g, sp([[-0.3, 0.04, 1], [0.3, 0.04, 1], [0.5, -0.5], [0.74, -1.2, 1], [-0.6, -1.2, 1], [-0.46, -0.5]])); },
    head(g, ink) {
      g.fillStyle = ink(skin); fillU(g, skull({ nose: 0.0, chin: -0.01, brow: -0.02 }), neckPts(0.2));
      g.fillStyle = ink('#2c2320');   // hair combed back into a low knot
      fillU(g, sp([[-0.4, 0.46], [-0.42, 0.8], [-0.24, 1.03], [0.06, 1.06], [0.3, 0.94], [0.36, 0.82], [0.16, 0.86], [-0.02, 0.74], [-0.12, 0.56], [-0.22, 0.42]]), ell(-0.5, 0.52, 0.17, 0.15));
      g.fillStyle = ink('#b79c5a', 'print'); fillU(g, box(-0.66, 0.5, 0.3, 0.025));
      g.fillStyle = ink('#dcc0a2'); fillU(g, ell(-0.07, 0.53, 0.05, 0.08, 0.2));
      g.fillStyle = ink('rgba(220,124,108,0.34)', 'print'); fillU(g, ell(0.2, 0.44, 0.09, 0.06));
      g.strokeStyle = ink('#2c2320', 'print'); g.lineWidth = 0.022; g.lineCap = 'round';
      curve(g, 0.12, 0.645, 0.2, 0.6, 0.29, 0.645);             // eyes closed in a smile
      curve(g, 0.1, 0.74, 0.2, 0.775, 0.31, 0.74);
      g.strokeStyle = ink('#8a4a42', 'print'); g.lineWidth = 0.022; curve(g, 0.37, 0.36, 0.3, 0.325, 0.21, 0.36);
    },
  };
  const R = profileRig(H, 'ymom', { ...D, neck: [0.03, 1.3], shoulder: [-0.04, 1.14] }, art, seedBase);
  R.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  /** pose({ ..., kneel (down to the child's height), embrace, receive (hands out for the gift) }) */
  const pose = ({ x = 0, y = 0, z = 0, facing = -1, kneel = 1, embrace = 0, receive = 0 } = {}) => {
    const { L: legs, A } = gait({ x: 0, kneel2: kneel });
    let arms = [lerp(A[0], 1.2, receive), lerp(A[1], 0.6, receive), lerp(A[2], 1.0, receive), lerp(A[3], 0.7, receive)];
    arms = [lerp(arms[0], 1.35, embrace), lerp(arms[1], 1.1, embrace), lerp(arms[2], 1.1, embrace), lerp(arms[3], 1.2, embrace)];
    R.set({ x, y, z, facing, legs, arms, lean: 0.1 + 0.16 * receive + 0.22 * embrace, nod: 0.14 + 0.16 * embrace });
    // she faces left, so her second arm is the one toward the lens: for the embrace it comes round IN FRONT of the child
    R.arms[1].up.position.z = -(0.23 + 0.95 * Math.min(1, embrace / 0.12));   // round to the lens side before it reaches him, so it never passes through him
  };
  R.root.userData.dofLabel = '年轻母亲'; R.root.userData.dofRole = 'actor';
  pose({});
  return { root: R.root, pose, focusY: 1.95 };
}
