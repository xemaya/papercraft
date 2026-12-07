// projects/red-nails/puppets.js
// Handcrafted nameless paper puppets (男人, 妻子, 儿子, 痴呆双面反转老母亲 + 纸风车, 警察, 死去的小女孩, 儿时的他 & 年轻母亲)
// and NOIR_MOODS lighting presets for 《红指甲》 (Red Nails) v2 Director's Cut.

import * as P2 from './papercraft/lib/paperkit-2d.js';
import { makeCard } from './papercraft/lib/paperkit-3d.js';
import { jointPart, lerp } from './papercraft/lib/paper-film.js';
import { PALETTE as C } from './plan.js';

const D = P2.draw2;
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };

export const NOIR_MOODS = {
  coldStreet: {
    key: '#9db4dc', ki: 1.78, dir: [-0.82, 0.52, 0.5], fill: '#5d6e96', fi: 0.74,
    sky: '#2c3d6e', skyG: '#1c1f2e', si: 0.85, leak: '#17224d', wrap: 0.36, glow: 1.45, lamp: 4.8,
    post: { exposure: 0.94, tint: [0.97, 0.98, 1.04], saturation: 0.88, haze: '#101830', hazeStart: 20, hazeEnd: 64, hazeAmount: 0.75, vignette: 0.14, vignetteColor: '#090c1c', shadowTint: '#121a3d', shadowLift: 0.04 },
  },
  tenseHouse: {
    key: '#eed5b4', ki: 2.3, dir: [-0.74, 0.6, 0.5], fill: '#7d89ab', fi: 0.86,
    sky: '#6b7799', skyG: '#362e2a', si: 0.82, leak: '#3b2836', wrap: 0.36, glow: 1.35, lamp: 4.4,
    post: { exposure: 0.94, tint: [1.01, 0.99, 0.99], saturation: 0.88, haze: '#242230', hazeStart: 24, hazeEnd: 70, hazeAmount: 0.48, vignette: 0.12, vignetteColor: '#120e18', shadowTint: '#211c34', shadowLift: 0.035 },
  },
  rainMidnight: {
    key: '#7d98cc', ki: 1.48, dir: [-0.85, 0.48, 0.45], fill: '#4c5f88', fi: 0.68,
    sky: '#22335c', skyG: '#161a28', si: 0.8, leak: '#101c42', wrap: 0.38, glow: 1.45, lamp: 5.2,
    post: { exposure: 0.92, tint: [0.94, 0.97, 1.06], saturation: 0.78, haze: '#0d152b', hazeStart: 15, hazeEnd: 54, hazeAmount: 0.84, vignette: 0.16, vignetteColor: '#070a18', shadowTint: '#0f1738', shadowLift: 0.045 },
  },
  policeRaid: {
    key: '#bad0f5', ki: 1.95, dir: [-0.75, 0.54, 0.55], fill: '#8f657c', fi: 0.88,
    sky: '#3c4c7d', skyG: '#281e28', si: 0.84, leak: '#331c3d', wrap: 0.36, glow: 1.55, lamp: 5.5,
    post: { exposure: 0.95, tint: [1.0, 0.97, 1.03], saturation: 0.94, haze: '#1a1a32', hazeStart: 20, hazeEnd: 62, hazeAmount: 0.58, vignette: 0.14, vignetteColor: '#120b1c', shadowTint: '#1c183b', shadowLift: 0.04 },
  },
  warmChildhood: {
    key: '#ffd896', ki: 2.65, dir: [-0.65, 0.62, 0.55], fill: '#dea978', fi: 0.98,
    sky: '#f5cf93', skyG: '#8f6944', si: 0.94, leak: '#8c4c27', wrap: 0.42, glow: 1.35, lamp: 3.8,
    post: { exposure: 0.98, tint: [1.05, 1.0, 0.92], saturation: 0.96, haze: '#e8cfa6', hazeStart: 22, hazeEnd: 68, hazeAmount: 0.46, vignette: 0.12, vignetteColor: '#2e1d10', shadowTint: '#3b2618', shadowLift: 0.05 },
  },
  falseEndingDim: {
    key: '#8fa0bf', ki: 1.35, dir: [0.55, 0.52, 0.62], fill: '#4e5873', fi: 0.65,
    sky: '#2b334d', skyG: '#1f1b1a', si: 0.72, leak: '#211c2e', wrap: 0.34, glow: 0.9, lamp: 2.4,
    post: { exposure: 0.88, tint: [0.96, 0.97, 1.02], saturation: 0.72, haze: '#191c29', hazeStart: 18, hazeEnd: 58, hazeAmount: 0.65, vignette: 0.16, vignetteColor: '#0b0c12', shadowTint: '#151829', shadowLift: 0.035 },
  },
  brazierCalm: {
    key: '#ffb478', ki: 2.18, dir: [0.65, 0.46, 0.6], fill: '#5b688a', fi: 0.7,
    sky: '#2f3959', skyG: '#2c1e18', si: 0.75, leak: '#5c2618', wrap: 0.36, glow: 1.65, lamp: 5.8,
    post: { exposure: 0.94, tint: [1.04, 0.98, 0.95], saturation: 0.92, haze: '#1f1822', hazeStart: 20, hazeEnd: 64, hazeAmount: 0.56, vignette: 0.15, vignetteColor: '#100a0e', shadowTint: '#261824', shadowLift: 0.035 },
  },
  flashbackBleach: {
    key: '#f5ebd6', ki: 2.8, dir: [-0.7, 0.65, 0.5], fill: '#b8bdd0', fi: 1.0,
    sky: '#dcd8ce', skyG: '#6e655c', si: 0.9, leak: '#523b35', wrap: 0.34, glow: 0.9, lamp: 2.5,
    post: { exposure: 0.98, tint: [1.02, 1.0, 0.97], saturation: 0.66, haze: '#cfc7b8', hazeStart: 24, hazeEnd: 74, hazeAmount: 0.48, vignette: 0.12, vignetteColor: '#241e1c', shadowTint: '#362e32', shadowLift: 0.04 },
  },
};

/** 1a. 男人 */
export function createMan(H, seedBase = 101) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const makeLeg = (name, seed) => jointPart(H, name, { w: 1.0, h: 2.2, pivot: [0, 1.95], seed }, (g, ink) => {
    g.fillStyle = ink('#353d4a');
    D.poly(g, [[-0.21, 0.16], [0.21, 0.16], [0.16, -1.65], [-0.15, -1.65]]);
    g.fillStyle = ink(C.ink);
    D.rect(g, -0.18, -1.88, 0.54, 0.26, 0.06);
  });

  const body = jointPart(H, 'man-body', { w: 1.9, h: 2.2, pivot: [0, 0.25], seed: seedBase + 1 }, (g, ink) => {
    g.fillStyle = ink(C.manSuit);
    D.poly(g, [[-0.58, -0.2], [0.58, -0.2], [0.46, 1.56], [-0.46, 1.56]]);
    g.fillStyle = ink('#dcd8cf');
    D.poly(g, [[0.06, 1.15], [0.44, 1.54], [0.02, 1.56]]);
    g.fillStyle = ink('#2b303a', 'print');
    D.poly(g, [[0.18, 1.36], [0.3, 1.32], [0.34, 0.55], [0.2, 0.48]]);
    g.fillStyle = ink('#363f4e', 'print');
    D.rect(g, -0.32, 0.22, 0.42, 0.08, 0.02);
  });

  const head = jointPart(H, 'man-head', { w: 1.45, h: 1.5, pivot: [0, 0.16], seed: seedBase + 3 }, (g, ink) => {
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.02, 0.48, 0.41);
    D.poly(g, [[0.35, 0.52], [0.55, 0.41], [0.35, 0.34]]);
    g.fillStyle = ink('#2a2927');
    D.poly(g, [[-0.43, 0.52], [-0.4, 0.92], [0.18, 0.96], [0.44, 0.74], [0.24, 0.64], [-0.14, 0.56]]);
    g.fillStyle = ink('#8c7b6e', 'print');
    circle(g, 0.21, 0.48, 0.09);
    g.fillStyle = ink(C.ink, 'print');
    circle(g, 0.23, 0.49, 0.042);
    D.rect(g, 0.14, 0.24, 0.18, 0.035, 0.01);
  });

  const armBriefcase = jointPart(H, 'man-arm-bag', { w: 1.5, h: 2.3, pivot: [0, 1.75], seed: seedBase + 5 }, (g, ink) => {
    g.fillStyle = ink(C.manSuit);
    D.poly(g, [[-0.19, 0.16], [0.19, 0.16], [0.22, -0.88], [-0.1, -0.88]]);
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.06, -0.94, 0.14);
    g.fillStyle = ink('#523c2d');
    D.rect(g, -0.44, -1.62, 0.96, 0.68, 0.06);
    g.fillStyle = ink('#cbb692', 'print');
    D.rect(g, -0.06, -1.04, 0.2, 0.08, 0.02);
  });

  const armFree = jointPart(H, 'man-arm-free', { w: 1.1, h: 1.8, pivot: [0, 1.38], seed: seedBase + 7 }, (g, ink) => {
    g.fillStyle = ink('#3e4859');
    D.poly(g, [[-0.18, 0.14], [0.18, 0.14], [0.28, -0.86], [-0.04, -0.88]]);
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.13, -0.94, 0.14);
  });

  const heldLipstick = makeCard(P2.shape.rect(0.14, 0.38), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.02, pxPerUnit: 80, seed: seedBase + 17, back: 'mirror',
    glowColor: C.crimson, glow: 0.3,
    paint: (P) => {
      P.fill('#1c191d');
      P.layer((g) => { g.fillStyle = C.crimson; g.fillRect(-0.06, 0.22, 0.12, 0.15); }, C.crimson, { depth: 0.5 });
    },
  });
  heldLipstick.position.set(0.22, -0.98, 0.05);
  heldLipstick.rotation.z = -1.1;
  heldLipstick.visible = false;
  armFree.add(heldLipstick);

  const sackPts = P2.roughen(P2.shape.mound(P2.rng(seedBase + 19), { w: 2.1, h: 1.45, lobes: 5, depth: 0.12 }), P2.rng(9));
  const sack = makeCard(sackPts, {
    paper: H.paper, thickness: 0.09, edgeWidth: 0.06, pxPerUnit: 52, seed: seedBase + 21, back: 'mirror',
    paint: (P) => {
      P.gradient('#252830', '#17191f');
      P.deboss((rg) => {
        rg.lineWidth = 0.06;
        rg.beginPath(); rg.moveTo(-0.55, 0.35); rg.lineTo(0.45, 0.95); rg.moveTo(-0.35, 1.05); rg.lineTo(0.55, 0.45); rg.stroke();
      }, { depth: 0.85, groove: 0.35 });
      P.felt(0.5);
    },
  });
  sack.position.set(-0.55, 0.72, 0.24);
  sack.rotation.z = 0.28;
  sack.visible = false;
  body.add(sack);

  const far = makeLeg('man-far-leg', seedBase + 9), near = makeLeg('man-near-leg', seedBase + 11);
  far.position.set(-0.04, 1.88, -0.14);
  near.position.set(0.04, 1.88, 0.14);
  body.position.set(0, 1.88, 0);
  head.position.set(0.04, 1.5, 0.06);
  armFree.position.set(0.05, 1.28, 0.18);
  armBriefcase.position.set(-0.02, 1.28, -0.17);
  body.add(head, armFree, armBriefcase);
  rig.add(far, body, near);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({
    x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, hunch = 0.22,
    kneel = 0, reach = 0, carrySack = false, showBriefcase = false, holdLipstick = false, headTilt = 0,
  } = {}) => {
    const ph = (x / 1.45) * Math.PI;
    const sw = Math.sin(ph) * 0.46 * walk;
    root.position.set(x, y, z);
    root.rotation.y = yaw + (facing < 0 ? Math.PI : 0);
    sack.visible = !!carrySack;
    armBriefcase.visible = !!showBriefcase;
    heldLipstick.visible = !!holdLipstick;
    far.rotation.z = lerp(sw, 0.88, kneel);
    near.rotation.z = lerp(-sw, -0.62, kneel);
    rig.position.y = -0.92 * kneel + 0.06 * walk * Math.abs(Math.cos(ph));
    body.rotation.z = -hunch - 0.26 * (carrySack ? 1 : 0) - 0.28 * kneel;
    head.rotation.z = -0.14 * hunch + headTilt + 0.04 * Math.sin(ph * 0.5) * walk;
    armBriefcase.rotation.z = 0.12 * Math.sin(ph) * walk + 0.1 * hunch;
    armFree.rotation.z = lerp(-0.08 - 0.2 * Math.sin(ph) * walk, 0.82, reach) + (carrySack ? 0.95 : 0);
  };
  root.userData.dofLabel = '男人';
  root.userData.dofRole = 'actor';
  pose({});
  return { root, head, body, pose, focusY: 2.5 };
}

/** 1b. 妻子 */
export function createWife(H, seedBase = 201) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const makeLeg = (name, seed) => jointPart(H, name, { w: 0.9, h: 2.0, pivot: [0, 1.75], seed }, (g, ink) => {
    g.fillStyle = ink('#47363f');
    D.poly(g, [[-0.17, 0.14], [0.17, 0.14], [0.12, -1.52], [-0.12, -1.52]]);
    g.fillStyle = ink('#261b21');
    D.rect(g, -0.15, -1.72, 0.46, 0.22, 0.05);
  });

  const body = jointPart(H, 'wife-body', { w: 1.85, h: 2.25, pivot: [0, 0.3], seed: seedBase + 1 }, (g, ink) => {
    g.fillStyle = ink(C.wifeDress);
    D.poly(g, [[-0.64, -0.24], [0.66, -0.24], [0.42, 1.54], [-0.42, 1.54]]);
    g.fillStyle = ink('#d8cfc2');
    D.poly(g, [[0.02, -0.2], [0.62, -0.2], [0.38, 1.16], [0.08, 1.16]]);
    g.fillStyle = ink('#8c7a78', 'print');
    D.rect(g, 0.12, 0.56, 0.32, 0.06, 0.02);
  });

  const head = jointPart(H, 'wife-head', { w: 1.75, h: 1.6, pivot: [0, 0.16], seed: seedBase + 3 }, (g, ink) => {
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.02, 0.46, 0.39);
    D.poly(g, [[0.34, 0.48], [0.57, 0.4], [0.34, 0.32]]);
    g.fillStyle = ink('#291f24');
    D.poly(g, [[-0.44, 0.45], [-0.66, 0.65], [-0.42, 0.88], [0.22, 0.92], [0.41, 0.68], [0.12, 0.58]]);
    g.fillStyle = ink(C.ink, 'print');
    circle(g, 0.22, 0.48, 0.045);
    D.poly(g, [[0.12, 0.58], [0.31, 0.54], [0.31, 0.57], [0.12, 0.61]]);
  });

  const arm = jointPart(H, 'wife-arm', { w: 1.2, h: 1.8, pivot: [0, 1.38], seed: seedBase + 5 }, (g, ink) => {
    g.fillStyle = ink(C.wifeDress);
    D.poly(g, [[-0.17, 0.14], [0.17, 0.14], [0.3, -0.84], [0.0, -0.88]]);
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.16, -0.93, 0.13);
  });

  const far = makeLeg('wife-far-leg', seedBase + 7), near = makeLeg('wife-near-leg', seedBase + 9);
  far.position.set(-0.04, 1.72, -0.13);
  near.position.set(0.04, 1.72, 0.13);
  body.position.set(0, 1.72, 0);
  head.position.set(0.03, 1.48, 0.06);
  arm.position.set(0.06, 1.24, 0.18);
  body.add(head, arm);
  rig.add(far, body, near);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, panic = 0, point = 0, recoil = 0 } = {}) => {
    const ph = (x / 1.35) * Math.PI;
    const sw = Math.sin(ph) * 0.45 * walk;
    root.position.set(x, y, z);
    root.rotation.y = yaw + (facing < 0 ? Math.PI : 0);
    far.rotation.z = sw - 0.18 * recoil;
    near.rotation.z = -sw + 0.22 * recoil;
    body.rotation.z = 0.18 * recoil - 0.1 * point + 0.05 * Math.sin(ph * 2) * panic;
    head.rotation.z = 0.16 * recoil + 0.08 * Math.sin(x * 4 + panic * 9) * panic;
    arm.rotation.z = lerp(-0.15, 1.18, Math.max(point, panic * 0.85, recoil * 0.9));
  };
  root.userData.dofLabel = '妻子';
  root.userData.dofRole = 'actor';
  pose({});
  return { root, head, body, pose, focusY: 2.4 };
}

/** 1c. 儿子 */
export function createSon(H, seedBase = 301) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const makeLeg = (name, seed) => jointPart(H, name, { w: 1.1, h: 2.0, pivot: [0, 1.75], seed }, (g, ink) => {
    g.fillStyle = ink('#2d3440');
    D.poly(g, [[-0.22, 0.14], [0.22, 0.14], [0.18, -1.5], [-0.18, -1.5]]);
    g.fillStyle = ink('#d4d0c8');
    D.rect(g, -0.18, -1.7, 0.52, 0.22, 0.06);
  });

  const body = jointPart(H, 'son-body', { w: 2.0, h: 2.15, pivot: [0, 0.28], seed: seedBase + 1 }, (g, ink) => {
    g.fillStyle = ink(C.sonHoodie);
    D.poly(g, [[-0.64, -0.22], [0.64, -0.22], [0.5, 1.5], [-0.54, 1.5]]);
    g.fillStyle = ink('#203d63', 'print');
    D.poly(g, [[-0.1, 0.02], [0.54, 0.02], [0.44, 0.56], [-0.02, 0.56]]);
  });

  const head = jointPart(H, 'son-head', { w: 1.6, h: 1.6, pivot: [0, 0.16], seed: seedBase + 3 }, (g, ink) => {
    g.fillStyle = ink(C.sonHoodie);
    D.poly(g, [[-0.54, 0.12], [0.34, 0.12], [0.52, 0.86], [-0.05, 1.12], [-0.56, 0.82]]);
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.16, 0.46, 0.33);
    g.fillStyle = ink('#161d29');
    circle(g, 0.02, 0.52, 0.19);
    D.rect(g, 0.04, 0.34, 0.32, 0.035, 0.01);
    g.fillStyle = ink(C.sonScreen, 'print');
    circle(g, 0.02, 0.52, 0.095);
    g.fillStyle = ink(C.ink, 'print');
    D.rect(g, 0.28, 0.48, 0.14, 0.04, 0.01);
  });

  const arm = jointPart(H, 'son-arm', { w: 1.45, h: 1.8, pivot: [0, 1.32], seed: seedBase + 5 }, (g, ink) => {
    g.fillStyle = ink(C.sonHoodie);
    D.poly(g, [[-0.19, 0.14], [0.19, 0.14], [0.44, -0.7], [0.12, -0.8]]);
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.36, -0.78, 0.13);
    g.fillStyle = ink('#181c24');
    D.rect(g, 0.24, -0.92, 0.44, 0.24, 0.07);
    g.fillStyle = ink(C.sonScreen, 'print');
    D.rect(g, 0.56, -0.86, 0.09, 0.09, 0.02);
  });

  const far = makeLeg('son-far-leg', seedBase + 7), near = makeLeg('son-near-leg', seedBase + 9);
  far.position.set(-0.04, 1.72, -0.13);
  near.position.set(0.04, 1.72, 0.13);
  body.position.set(0, 1.72, 0);
  head.position.set(0.06, 1.42, 0.06);
  arm.position.set(0.08, 1.18, 0.19);
  body.add(head, arm);
  rig.add(far, body, near);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, sit = 0, walk = 0, playTime = 0, lookUp = 0 } = {}) => {
    const ph = (x / 1.4) * Math.PI;
    const sw = Math.sin(ph) * 0.42 * walk;
    root.position.set(x, y, z);
    root.rotation.y = yaw + (facing < 0 ? Math.PI : 0);
    const bob = sit * (0.04 * Math.sin(playTime * 7.5) + 0.025 * Math.cos(playTime * 13.0));
    far.rotation.z = lerp(sw, 1.32, sit);
    near.rotation.z = lerp(-sw, 1.18, sit);
    rig.position.y = -0.84 * sit + 0.05 * walk * Math.abs(Math.cos(ph));
    body.rotation.z = -0.26 * sit - 0.06 + bob;
    head.rotation.z = -0.12 * sit + 0.32 * lookUp + bob * 1.4;
    arm.rotation.z = lerp(-0.1, 0.86 + 0.09 * Math.sin(playTime * 16.0) + 0.04 * Math.cos(playTime * 23.0), sit);
  };
  root.userData.dofLabel = '儿子';
  root.userData.dofRole = 'actor';
  pose({});
  return { root, head, body, pose, focusY: 1.9 };
}

/** 1d. 老母亲 — Unmistakable Feigned-Dementia (`痴呆`) + Spinning Paper Pinwheel + Reversible 180-deg Cold-Truth Head */
export function createOldMother(H, seedBase = 401) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const skirtPts = P2.deckleOutline(
    [[-0.68, 0], [0.68, 0], [0.54, 1.45], [-0.56, 1.45]],
    P2.rng(seedBase + 1),
    { amp: 0.014, fine: 0.005 },
  );
  const lower = makeCard(skirtPts, {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 58, seed: seedBase + 2, back: 'mirror',
    paint: (P) => {
      P.gradient('#635448', '#4f4238');
      P.deboss((rg) => {
        rg.lineWidth = 0.04;
        rg.beginPath(); rg.moveTo(-0.22, 0.08); rg.lineTo(-0.14, 1.38); rg.moveTo(0.2, 0.08); rg.lineTo(0.16, 1.38); rg.stroke();
      }, { depth: 0.75, groove: 0.28 });
      P.felt(0.55);
    },
  });

  const spine = new H.THREE.Group();
  spine.position.set(0, 1.32, 0.04);

  const torsoPts = P2.deckleOutline(
    [[-0.62, -0.1], [0.62, -0.1], [0.52, 1.32], [-0.52, 1.32]],
    P2.rng(seedBase + 3),
    { amp: 0.014, fine: 0.005 },
  );
  const torso = makeCard(torsoPts, {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 60, seed: seedBase + 4, back: 'mirror',
    paint: (P) => {
      P.gradient(C.motherRobe, '#615145');
      P.layer((g) => {
        g.fillStyle = '#473b33';
        D.poly(g, [[-0.28, 1.28], [0.28, 1.28], [0.06, 0.42], [-0.06, 0.42]]);
        D.rect(g, -0.56, 0.16, 1.12, 0.22, 0.04);
      }, '#473b33', { depth: 0.65 });
      P.felt(0.6);
    },
  });
  spine.add(torso);

  const bibPts = P2.deckleOutline([[-0.34, 0.58], [0.38, 0.52], [0.32, 1.22], [-0.3, 1.24]], P2.rng(seedBase + 5), { amp: 0.015 });
  const bibCard = makeCard(bibPts, {
    paper: H.paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 64, seed: seedBase + 6,
    paint: (P) => {
      P.fill('#ded5c1');
      P.draw((g) => {
        g.fillStyle = 'rgba(150,125,85,0.38)';
        D.ell(g, 0.08, 0.78, 0.14, 0.09);
      });
      P.felt(0.55);
    },
  });
  bibCard.position.set(0.03, 0, 0.06);
  bibCard.rotation.z = -0.11;
  spine.add(bibCard);

  const headPts = (() => {
    const pts = [];
    const profR = [
      [0, 0.04], [0.26, 0.09], [0.43, 0.28], [0.46, 0.56], [0.39, 0.84],
      [0.24, 0.96], [0.25, 1.13], [0.12, 1.25], [0, 1.27],
    ];
    for (const p of profR) pts.push(p);
    for (let i = profR.length - 2; i >= 1; i--) pts.push([-profR[i][0], profR[i][1]]);
    return pts;
  })();

  const paintCommonHairAndSkin = (P, messyStrands = false) => {
    P.fill(C.skinOld);
    P.layer((g) => {
      g.fillStyle = C.motherHair;
      D.poly(g, [[-0.45, 0.62], [-0.39, 0.92], [-0.23, 1.23], [0, 1.27], [0.23, 1.23], [0.39, 0.92], [0.45, 0.62], [0.26, 0.76], [0, 0.72], [-0.26, 0.76]]);
      if (messyStrands) {
        g.strokeStyle = '#e0dbd2';
        g.lineWidth = 0.032;
        g.beginPath();
        g.moveTo(-0.28, 0.82); g.lineTo(-0.36, 0.58);
        g.moveTo(0.18, 0.84);  g.lineTo(0.32, 0.63);
        g.moveTo(-0.05, 0.78); g.lineTo(0.06, 0.61);
        g.stroke();
      }
    }, C.motherHair, { depth: 0.7 });
  };

  const paintSenileFront = (P) => {
    paintCommonHairAndSkin(P, true);
    P.draw((g) => {
      g.fillStyle = 'rgba(204,106,96,0.38)';
      circle(g, -0.24, 0.37, 0.095);
      circle(g, 0.24, 0.35, 0.095);

      g.fillStyle = '#f7f3eb';
      circle(g, -0.17, 0.5, 0.088);
      circle(g, 0.17, 0.48, 0.082);
      g.strokeStyle = '#6e5c4f';
      g.lineWidth = 0.022;
      g.beginPath(); g.arc(-0.17, 0.5, 0.088, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(0.17, 0.48, 0.082, 0, Math.PI * 2); g.stroke();

      g.fillStyle = C.ink;
      circle(g, -0.2, 0.53, 0.036);
      circle(g, 0.14, 0.46, 0.036);

      g.strokeStyle = '#6b6259';
      g.lineWidth = 0.032;
      g.beginPath(); g.arc(-0.17, 0.56, 0.09, 0.2 * Math.PI, 0.8 * Math.PI, false); g.stroke();
      g.beginPath(); g.arc(0.18, 0.53, 0.08, 0.15 * Math.PI, 0.85 * Math.PI, false); g.stroke();

      g.fillStyle = '#592c28';
      D.poly(g, [[-0.14, 0.29], [0.16, 0.25], [0.12, 0.14], [-0.08, 0.16]]);
      g.fillStyle = '#f2eadc';
      g.fillRect(-0.05, 0.23, 0.06, 0.045);
      g.fillStyle = 'rgba(235,244,255,0.82)';
      D.ell(g, 0.14, 0.15, 0.024, 0.055);
    });
    P.felt(0.5);
  };

  const paintColdTruthBack = (P) => {
    paintCommonHairAndSkin(P, false);
    P.deboss((rg) => {
      rg.lineWidth = 0.034;
      rg.beginPath();
      rg.moveTo(-0.22, 0.66); rg.lineTo(0.22, 0.66);
      rg.moveTo(-0.14, 0.36); rg.lineTo(-0.24, 0.2);
      rg.moveTo(0.14, 0.36);  rg.lineTo(0.24, 0.2);
      rg.stroke();
    }, { depth: 0.88, groove: 0.32 });
    P.draw((g) => {
      for (const sx of [-1, 1]) {
        g.fillStyle = '#f5efe6';
        D.ell(g, sx * 0.17, 0.49, 0.088, 0.046);
        g.fillStyle = '#120d0b';
        circle(g, sx * 0.17, 0.49, 0.044);
        g.strokeStyle = '#211713';
        g.lineWidth = 0.044;
        g.beginPath(); g.moveTo(sx * 0.06, 0.55); g.lineTo(sx * 0.28, 0.6); g.stroke();
      }
      g.strokeStyle = '#2b1816';
      g.lineWidth = 0.04;
      g.beginPath(); g.moveTo(-0.13, 0.23); g.lineTo(0.08, 0.23); g.lineTo(0.16, 0.28); g.stroke();
    });
    P.felt(0.5);
  };

  const headPivot = new H.THREE.Group();
  headPivot.position.set(0, 1.24, 0.05);
  const headCard = makeCard(headPts, {
    paper: H.paper, thickness: 0.075, edgeWidth: 0.055, pxPerUnit: 76, seed: seedBase + 7,
    folds: [], paint: paintSenileFront, back: paintColdTruthBack, backRes: 1, contact: false,
  });
  headPivot.add(headCard);
  spine.add(headPivot);

  const makeArm = (side, seed) => {
    const gArm = new H.THREE.Group();
    const sleeve = makeCard([[-0.18, -0.82], [0.18, -0.82], [0.22, 0.12], [-0.22, 0.12]], {
      paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 58, seed, back: 'mirror',
      paint: (P) => { P.fill(P2.shade(C.motherRobe, side * 0.04)); P.felt(0.55); },
    });
    const hand = makeCard(P2.shape.roundedRect(0.28, 0.28, 0.09), {
      paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 64, seed: seed + 1, back: 'mirror',
      paint: (P) => { P.fill(C.skinOld); P.felt(0.45); },
    });
    hand.position.set(0, -1.0, 0.02);
    const nails = makeCard(P2.shape.roundedRect(0.28, 0.13, 0.04), {
      paper: H.paper, thickness: 0.055, edgeWidth: 0.03, pxPerUnit: 64, seed: seed + 2, back: 'mirror',
      glowColor: C.crimson, glow: 0.35,
      paint: (P) => { P.fill(C.crimson); },
    });
    nails.position.set(0, -1.07, 0.045);
    nails.visible = false;
    gArm.add(sleeve, hand, nails);
    return { group: gArm, nails };
  };
  const armL = makeArm(-1, seedBase + 11), armR = makeArm(1, seedBase + 15);
  armL.group.position.set(-0.46, 1.12, 0.09);
  armR.group.position.set(0.46, 1.12, 0.09);
  spine.add(armL.group, armR.group);

  const pinwheel = new H.THREE.Group();
  const stick = makeCard(P2.shape.rect(0.05, 0.72), {
    paper: H.paper, thickness: 0.03, edgeWidth: 0.02, pxPerUnit: 64, seed: seedBase + 31, back: 'mirror',
    paint: (P) => { P.fill('#a88c67'); },
  });
  const wheelPts = P2.fromDrawing((g) => {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const c1 = Math.cos(a), s1 = Math.sin(a), c2 = Math.cos(a + 0.9), s2 = Math.sin(a + 0.9);
      D.poly(g, [[0, 0.5], [c1 * 0.36, 0.5 + s1 * 0.36], [c2 * 0.24, 0.5 + s2 * 0.24]]);
    }
    circle(g, 0, 0.5, 0.09);
  }, { w: 1.05, h: 1.05, name: 'pinwheel-blades' });
  const wheelRotor = new H.THREE.Group();
  const wheelCard = makeCard(wheelPts, {
    paper: H.paper, thickness: 0.035, edgeWidth: 0.02, pxPerUnit: 72, seed: seedBase + 33, back: 'mirror',
    paint: (P) => {
      P.fill('#e3c567');
      P.draw((g) => {
        g.fillStyle = '#6c9ab8';
        D.poly(g, [[0, 0.5], [0.36, 0.5], [0.16, 0.7]]);
        D.poly(g, [[0, 0.5], [-0.36, 0.5], [-0.16, 0.3]]);
        g.fillStyle = '#b86b58';
        circle(g, 0, 0.5, 0.06);
      });
      P.felt(0.45);
    },
  });
  wheelCard.position.set(0, -0.5, 0.04);
  wheelRotor.position.set(0, 0.68, 0.03);
  wheelRotor.add(wheelCard);
  pinwheel.add(stick, wheelRotor);
  pinwheel.position.set(0.06, -0.96, 0.08);
  pinwheel.rotation.x = 0.7;
  armR.group.add(pinwheel);

  rig.add(lower, spine);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({
    x = 0, y = 0, z = 0, yaw = 0, crouch = 0, hunch = 0.9, revealTruth = 0,
    redNails = false, showPinwheel = false, senileTime = 0,
    shuffle = 0, raiseHands = 0, wipeMotion = 0, tremble = 0,
  } = {}) => {
    const dementiaActive = senileTime > 0 && revealTruth < 0.25;
    const rock = dementiaActive ? 0.095 * Math.sin(senileTime * 2.3) : 0;
    const headLollZ = dementiaActive ? 0.17 * Math.sin(senileTime * 1.65 + 0.7) : 0;
    const headNodX = dementiaActive ? 0.08 * Math.sin(senileTime * 3.1) : 0;
    const clap = dementiaActive ? 0.18 * (0.5 + 0.5 * Math.sin(senileTime * 4.2)) : 0;
    const tr = tremble ? Math.sin(x * 7 + tremble * 19) * 0.022 : 0;

    root.position.set(x, y, z);
    root.rotation.y = yaw;
    rig.position.y = -0.45 * crouch + 0.03 * shuffle * Math.abs(Math.sin(x * 3.2));
    lower.rotation.x = -0.38 * crouch;
    spine.rotation.x = 0.44 * hunch + 0.18 * crouch + rock + tr;
    bibCard.visible = revealTruth < 0.5;
    headPivot.rotation.x = -0.22 * hunch + headNodX;
    headPivot.rotation.y = revealTruth * Math.PI;
    headPivot.rotation.z = headLollZ * (1 - revealTruth);

    pinwheel.visible = !!showPinwheel && revealTruth < 0.25;
    if (pinwheel.visible) wheelRotor.rotation.z = senileTime * 3.4;

    armL.nails.visible = armR.nails.visible = !!redNails;
    armL.group.rotation.x = -0.35 * hunch - 0.62 * raiseHands - (pinwheel.visible ? 0.48 + clap : 0) - 0.45 * (wipeMotion > 0 ? 1 : 0);
    armR.group.rotation.x = -0.35 * hunch - 0.62 * raiseHands - (pinwheel.visible ? 0.52 : 0) - (0.45 + 0.14 * Math.sin(wipeMotion * 7)) * (wipeMotion > 0 ? 1 : 0);
    armR.group.rotation.z = wipeMotion > 0 ? -0.32 + 0.08 * Math.cos(wipeMotion * 7) : (raiseHands > 0 ? -0.18 : -0.08);
    armL.group.rotation.z = wipeMotion > 0 ? 0.28 : (pinwheel.visible ? 0.22 - clap * 0.4 : (raiseHands > 0 ? 0.18 : 0.08));
  };
  root.userData.dofLabel = '老母亲';
  root.userData.dofRole = 'actor';
  pose({});
  return { root, headPivot, headCard, spine, pinwheel, pose, focusY: 2.15 };
}

/** 1e. 警察 */
export function createPolice(H, seedBase = 501) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const makeLeg = (name, seed) => jointPart(H, name, { w: 1.0, h: 2.2, pivot: [0, 1.95], seed }, (g, ink) => {
    g.fillStyle = ink('#142847');
    D.poly(g, [[-0.21, 0.16], [0.21, 0.16], [0.16, -1.65], [-0.15, -1.65]]);
    g.fillStyle = ink('#121317');
    D.rect(g, -0.18, -1.88, 0.54, 0.26, 0.05);
  });

  const body = jointPart(H, 'police-body', { w: 1.95, h: 2.25, pivot: [0, 0.25], seed: seedBase + 1 }, (g, ink) => {
    g.fillStyle = ink(C.policeCoat);
    D.poly(g, [[-0.6, -0.22], [0.62, -0.22], [0.48, 1.58], [-0.48, 1.58]]);
    g.fillStyle = ink('#d6b254', 'print');
    for (const y of [0.35, 0.75, 1.15]) circle(g, 0.34, y, 0.055);
  });

  const head = jointPart(H, 'police-head', { w: 1.8, h: 1.65, pivot: [0, 0.16], seed: seedBase + 3 }, (g, ink) => {
    g.fillStyle = ink(C.skinPale);
    circle(g, 0.02, 0.46, 0.39);
    g.fillStyle = ink(C.policeCoat);
    D.poly(g, [[-0.46, 0.62], [0.46, 0.62], [0.38, 1.05], [-0.38, 1.05]]);
    D.poly(g, [[0.26, 0.6], [0.72, 0.56], [0.44, 0.72]]);
    g.fillStyle = ink('#e6c25a', 'print');
    circle(g, 0.36, 0.82, 0.07);
    g.fillStyle = ink(C.ink, 'print');
    circle(g, 0.22, 0.48, 0.045);
  });

  const arm = jointPart(H, 'police-arm', { w: 1.3, h: 1.9, pivot: [0, 1.4], seed: seedBase + 5 }, (g, ink) => {
    g.fillStyle = ink(C.policeCoat);
    D.poly(g, [[-0.18, 0.14], [0.18, 0.14], [0.32, -0.84], [0.02, -0.88]]);
    g.fillStyle = ink('#22262e');
    D.rect(g, 0.12, -1.0, 0.48, 0.16, 0.04);
  });

  const conePts = [[0, -0.08], [3.2, -0.95], [3.2, 0.82], [0, 0.08]];
  const beam = makeCard(conePts, {
    paper: H.paper, thickness: 0.03, edgeWidth: 0, pxPerUnit: 32, seed: seedBase + 11, back: 'mirror',
    glowColor: '#dcebff', glow: 1.45,
    paint: (P) => { P.gradient('#eef6ff', '#7aa2d4', 0.5); P.glow((g) => D.poly(g, conePts)); },
  });
  beam.position.set(0.56, -0.92, 0.02);
  beam.userData.allowOcclusion = true;
  arm.add(beam);

  const far = makeLeg('police-far', seedBase + 7), near = makeLeg('police-near', seedBase + 9);
  far.position.set(-0.04, 1.88, -0.14);
  near.position.set(0.04, 1.88, 0.14);
  body.position.set(0, 1.88, 0);
  head.position.set(0.03, 1.5, 0.06);
  arm.position.set(0.08, 1.28, 0.19);
  body.add(head, arm);
  rig.add(far, body, near);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({ x = 0, y = 0, z = 0, yaw = 0, facing = 1, walk = 0, aimLight = 0.6, flashlight = true } = {}) => {
    const ph = (x / 1.5) * Math.PI;
    const sw = Math.sin(ph) * 0.45 * walk;
    root.position.set(x, y, z);
    root.rotation.y = yaw + (facing < 0 ? Math.PI : 0);
    far.rotation.z = sw;
    near.rotation.z = -sw;
    rig.position.y = 0.05 * walk * Math.abs(Math.cos(ph));
    arm.rotation.z = lerp(-0.1, 0.88, aimLight);
    beam.visible = !!flashlight;
  };
  root.userData.dofLabel = '警察';
  root.userData.dofRole = 'actor';
  beam.userData.dofRole = 'ignore';
  pose({});
  return { root, beam, pose, focusY: 2.5 };
}

/** 1f. 死去的小女孩 */
export function createLittleGirl(H, { flatOnGround = true, seed = 601 } = {}) {
  const [pts, basePaint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.skinPale);
    D.rect(g, -0.26, 0, 0.18, 0.62, 0.05);
    D.rect(g, 0.08, 0, 0.18, 0.62, 0.05);
    g.fillStyle = ink(C.girlDress);
    D.poly(g, [[-0.62, 0.54], [0.62, 0.54], [0.36, 1.66], [-0.36, 1.66]]);
    g.fillStyle = ink(C.skinPale);
    circle(g, 0, 1.95, 0.31);
    g.fillStyle = ink('#262220');
    D.poly(g, [[-0.35, 1.88], [-0.32, 2.28], [0.32, 2.28], [0.35, 1.88], [0.18, 2.04], [-0.18, 2.04]]);
    g.fillStyle = ink(C.crimson);
    D.poly(g, [[0.14, 2.22], [0.42, 2.34], [0.36, 2.1], [0.14, 2.18]]);
  }, { w: 1.5, h: 2.45, name: 'little-girl' });

  const card = makeCard(pts, {
    paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 64, seed, back: 'mirror',
    paint: (P) => {
      basePaint(P);
      P.layer((g) => {
        g.fillStyle = '#dad3c5';
        D.poly(g, [[-0.34, 1.52], [0.36, 1.58], [0.28, 1.74], [-0.28, 1.68]]);
      }, '#dad3c5', { depth: 0.7 });
      P.draw((g) => {
        g.fillStyle = 'rgba(196,30,36,0.55)';
        D.ell(g, 0.2, 1.62, 0.08, 0.035);
      });
      P.felt(0.45);
    },
  });

  const group = new H.THREE.Group();
  if (flatOnGround) {
    card.rotation.x = -Math.PI / 2 + 0.05;
    card.rotation.z = 0.42;
    card.position.set(0, 0.07, 0);
  }
  group.userData.dofLabel = '死去的小女孩';
  group.userData.dofRole = 'actor';
  group.add(card);
  group.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { root: group, card, focusY: flatOnGround ? 0.35 : 1.5 };
}

/** 1g. 儿时的男人 & 年轻母亲 (Golden-Hour Warm Childhood Memory Flashback!) */
export function createYoungBoy(H, seedBase = 621) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const makeLeg = (name, seed) => jointPart(H, name, { w: 0.85, h: 1.45, pivot: [0, 1.15], seed }, (g, ink) => {
    g.fillStyle = ink(C.skinPale);
    D.rect(g, -0.11, -0.88, 0.22, 0.85, 0.05);
    g.fillStyle = ink('#2b3b54');
    D.poly(g, [[-0.18, 0.12], [0.18, 0.12], [0.16, -0.35], [-0.16, -0.35]]);
    g.fillStyle = ink('#4a3525');
    D.rect(g, -0.13, -1.04, 0.36, 0.18, 0.05);
  });

  const body = jointPart(H, 'boy-body', { w: 1.4, h: 1.5, pivot: [0, 0.2], seed: seedBase + 1 }, (g, ink) => {
    g.fillStyle = ink(C.boyShirt);
    D.poly(g, [[-0.4, -0.14], [0.4, -0.14], [0.34, 1.04], [-0.34, 1.04]]);
    g.fillStyle = ink('#f5ebd6', 'print');
    D.poly(g, [[-0.12, 1.02], [0.24, 1.02], [0.14, 0.82], [-0.08, 0.82]]);
  });

  const head = jointPart(H, 'boy-head', { w: 1.35, h: 1.35, pivot: [0, 0.14], seed: seedBase + 3 }, (g, ink) => {
    g.fillStyle = ink('#f0d8be');
    circle(g, 0.02, 0.4, 0.34);
    g.fillStyle = ink('#292421');
    D.poly(g, [[-0.36, 0.42], [-0.33, 0.78], [0.22, 0.8], [0.37, 0.56], [0.12, 0.52], [-0.16, 0.48]]);
    g.fillStyle = ink('rgba(218,118,98,0.42)', 'print');
    circle(g, 0.15, 0.34, 0.07);
    g.fillStyle = ink(C.ink, 'print');
    circle(g, 0.19, 0.43, 0.042);
    D.poly(g, [[0.14, 0.23], [0.28, 0.27], [0.24, 0.19]]);
  });

  const arm = jointPart(H, 'boy-arm', { w: 1.2, h: 1.45, pivot: [0, 0.98], seed: seedBase + 5 }, (g, ink) => {
    g.fillStyle = ink(C.boyShirt);
    D.poly(g, [[-0.14, 0.1], [0.14, 0.1], [0.28, -0.56], [0.02, -0.62]]);
    g.fillStyle = ink('#f0d8be');
    circle(g, 0.18, -0.64, 0.11);
  });

  const giftPlaque = makeCard(P2.shape.roundedRect(0.38, 0.58, 0.05), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 84, seed: seedBase + 11, back: 'mirror',
    paint: (P) => {
      P.fill('#c7925c');
      P.layer((g) => { g.fillStyle = C.crimson; D.rect(g, -0.03, 0.48, 0.06, 0.18, 0.02); }, C.crimson, { depth: 0.5 });
      P.felt(0.45);
    },
  });
  giftPlaque.position.set(0.28, -0.72, 0.05);
  giftPlaque.rotation.z = -0.5;
  arm.add(giftPlaque);

  const far = makeLeg('boy-far', seedBase + 7), near = makeLeg('boy-near', seedBase + 9);
  far.position.set(-0.03, 1.08, -0.1);
  near.position.set(0.03, 1.08, 0.1);
  body.position.set(0, 1.08, 0);
  head.position.set(0.03, 0.98, 0.05);
  arm.position.set(0.05, 0.84, 0.15);
  body.add(head, arm);
  rig.add(far, body, near);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({ x = 0, y = 0, z = 0, facing = 1, walk = 0, offer = 0, hug = 0, showGift = true } = {}) => {
    const ph = (x / 0.95) * Math.PI;
    const sw = Math.sin(ph) * 0.42 * walk;
    root.position.set(x, y, z);
    root.rotation.y = facing < 0 ? Math.PI : 0;
    far.rotation.z = sw;
    near.rotation.z = -sw;
    rig.position.y = 0.05 * walk * Math.abs(Math.cos(ph));
    body.rotation.z = 0.12 * hug;
    head.rotation.z = 0.18 * offer + 0.12 * hug;
    arm.rotation.z = lerp(-0.1, 1.18, Math.max(offer, hug * 0.9));
    giftPlaque.visible = !!showGift;
  };
  root.userData.dofLabel = '儿时的他';
  root.userData.dofRole = 'actor';
  pose({});
  return { root, pose, focusY: 1.65 };
}

export function createYoungMother(H, seedBase = 641) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group();
  root.add(rig);

  const skirt = makeCard(P2.deckleOutline([[-0.66, 0], [0.66, 0], [0.46, 1.65], [-0.48, 1.65]], P2.rng(seedBase), { amp: 0.01 }), {
    paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 58, seed: seedBase + 1, back: 'mirror',
    paint: (P) => { P.gradient('#7d6352', '#614b3d'); P.felt(0.5); },
  });
  const body = jointPart(H, 'ymom-body', { w: 1.75, h: 1.9, pivot: [0, 0.2], seed: seedBase + 3 }, (g, ink) => {
    g.fillStyle = ink('#9e7e67');
    D.poly(g, [[-0.48, -0.15], [0.48, -0.15], [0.4, 1.38], [-0.4, 1.38]]);
    g.fillStyle = ink('#efe6d5');
    D.poly(g, [[0.0, -0.15], [0.46, -0.15], [0.34, 1.08], [0.06, 1.08]]);
  });
  const head = jointPart(H, 'ymom-head', { w: 1.75, h: 1.6, pivot: [0, 0.15], seed: seedBase + 5 }, (g, ink) => {
    g.fillStyle = ink('#edd4ba');
    circle(g, 0.02, 0.46, 0.38);
    g.fillStyle = ink('#302621');
    D.poly(g, [[-0.42, 0.46], [-0.62, 0.64], [-0.4, 0.88], [0.22, 0.9], [0.4, 0.68], [0.1, 0.58]]);
    g.fillStyle = ink('rgba(216,120,104,0.35)', 'print');
    circle(g, 0.18, 0.38, 0.075);
    g.fillStyle = ink(C.ink, 'print');
    D.rect(g, 0.16, 0.48, 0.13, 0.038, 0.015);
    D.rect(g, 0.16, 0.27, 0.14, 0.035, 0.015);
  });
  const arm = jointPart(H, 'ymom-arm', { w: 1.25, h: 1.75, pivot: [0, 1.32], seed: seedBase + 7 }, (g, ink) => {
    g.fillStyle = ink('#9e7e67');
    D.poly(g, [[-0.17, 0.12], [0.17, 0.12], [0.3, -0.78], [0.02, -0.84]]);
    g.fillStyle = ink('#edd4ba');
    circle(g, 0.18, -0.88, 0.13);
  });

  body.position.set(0, 1.52, 0);
  head.position.set(0.03, 1.32, 0.06);
  arm.position.set(0.06, 1.14, 0.18);
  body.add(head, arm);
  rig.add(skirt, body);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  const pose = ({ x = 0, y = 0, z = 0, facing = -1, kneel = 0.65, embrace = 0 } = {}) => {
    root.position.set(x, y, z);
    root.rotation.y = facing < 0 ? Math.PI : 0;
    rig.position.y = -0.62 * kneel;
    skirt.rotation.x = -0.28 * kneel;
    body.rotation.z = -0.18 * kneel - 0.14 * embrace;
    head.rotation.z = -0.16 - 0.12 * embrace;
    arm.rotation.z = lerp(0.45, 0.98, embrace);
  };
  root.userData.dofLabel = '年轻母亲';
  root.userData.dofRole = 'actor';
  pose({});
  return { root, pose, focusY: 1.95 };
}
