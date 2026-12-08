// projects/red-nails/props.js
// Hero props, Zero-Clipping CRT Gaming TV Rig, Rebuilt Upright 3D Nail-Painting & Wiping Sculpture Stage,
// Unobstructed 38°-Tilted Carved Wooden Plaque (“娘 长命百岁”), Bloodied Rope, Charcoal Brazier & Rich Home Interior.

import * as P2 from './papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, platform } from './papercraft/lib/paperkit-3d.js';
import { lerp } from './papercraft/lib/paper-film.js';
import { PALETTE as C } from './plan.js';
import { fillU, sp, cap, ell, box, createBodyBundle } from './puppets.js';

const D = P2.draw2;
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const FONT_SERIF = "'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Source Han Serif SC', serif";

/** 2a. Street Utility Pole with deckle-edged, embossed 《寻人启事》 poster */
export function createMissingPosterPole(H, { x = 6, z = -0.8, seed = 701 } = {}) {
  const group = new H.THREE.Group();
  const polePts = P2.fromDrawing((g) => {
    D.rect(g, -0.24, 0, 0.48, 7.6, 0.05);
    D.rect(g, -1.25, 6.4, 2.5, 0.22, 0.04);
    D.rect(g, -0.95, 5.8, 1.9, 0.18, 0.04);
  }, { w: 3.1, h: 8.0, name: 'utility-pole' });

  const pole = makeCard(polePts, {
    paper: H.paper, thickness: 0.1, edgeWidth: 0.07, pxPerUnit: 48, seed, back: 'kraft',
    paint: (P) => {
      P.gradient('#696660', '#4f4d48');
      P.deboss((rg) => {
        rg.lineWidth = 0.04;
        for (let y = 0.6; y < 7.2; y += 1.1) { rg.beginPath(); rg.moveTo(-0.24, y); rg.lineTo(0.24, y); rg.stroke(); }
      }, { depth: 0.7, groove: 0.25 });
      P.felt(0.5);
    },
  });
  group.add(pole);

  const lampHead = makeCard(P2.shape.roundedRect(0.9, 0.34, 0.1), {
    paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 52, seed: seed + 2,
    glowColor: C.streetLamp, glow: 1.6,
    paint: (P) => { P.fill('#353942'); P.glow((g) => D.rect(g, -0.34, 0.04, 0.68, 0.18, 0.05)); },
  });
  lampHead.position.set(0.45, 5.15, 0.18);
  group.add(lampHead);

  const flyerPts = P2.deckleOutline(P2.shape.rect(1.18, 1.56), P2.rng(seed + 5), { amp: 0.014, fine: 0.005 });
  const flyer = makeCard(flyerPts, {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 200, seed: seed + 7,
    paint: (P) => {
      P.fill('#f0eadc');
      P.emboss((rg) => { rg.fillRect(-0.5, 1.18, 1.0, 0.26); }, { color: C.crimson, depth: 0.9, bevelPx: 3.2 });
      P.layer((g) => { g.fillStyle = '#d5cec0'; g.fillRect(-0.42, 0.5, 0.84, 0.62); }, '#d5cec0', { depth: 0.55 });
      P.draw((g) => {   // the photograph: a child with a fringe and two bunches, looking straight out
        g.save(); g.beginPath(); g.rect(-0.42, 0.5, 0.84, 0.62); g.clip();
        g.fillStyle = '#efe9dc'; fillU(g, sp([[-0.26, 0.5, 1], [0.26, 0.5, 1], [0.2, 0.62], [0.07, 0.68], [-0.07, 0.68], [-0.2, 0.62]], 4));
        g.fillStyle = '#211c1a'; fillU(g, ell(0, 0.87, 0.2, 0.2), ell(-0.2, 0.8, 0.07, 0.11), ell(0.2, 0.8, 0.07, 0.11));
        g.fillStyle = '#e6d6c0'; fillU(g, sp([[-0.14, 0.88], [-0.13, 0.76], [-0.06, 0.69], [0.06, 0.69], [0.13, 0.76], [0.14, 0.88], [0, 0.93]], 4), box(-0.035, 0.64, 0.07, 0.07));
        g.fillStyle = '#211c1a'; fillU(g, ell(-0.06, 0.81, 0.016, 0.02), ell(0.06, 0.81, 0.016, 0.02), sp([[-0.15, 0.86], [-0.05, 0.95], [0.06, 0.955], [0.15, 0.86], [0.1, 0.9], [0, 0.9], [-0.1, 0.9]], 3));
        g.strokeStyle = '#7a5a50'; g.lineWidth = 0.01; g.beginPath(); g.moveTo(-0.03, 0.735); g.quadraticCurveTo(0, 0.725, 0.03, 0.735); g.stroke();
        g.restore();
      });
      P.emboss((rg) => { fillU(rg, sp([[0.14, 0.94], [0.2, 1.06, 1], [0.25, 0.96], [0.33, 0.98, 1], [0.26, 0.88], [0.3, 0.78, 1], [0.2, 0.86]], 3)); }, { color: C.crimson, depth: 0.95, bevelPx: 2.4 });
      P.draw((g) => {
        g.save();
        g.scale(1 / 110, -1 / 110);
        g.font = `700 17px ${FONT_SERIF}`;
        g.fillStyle = '#faf4e8';
        g.textAlign = 'center';
        g.fillText('寻 人 启 事', 0, -1.25 * 110);
        g.restore();
        g.fillStyle = '#3a322d';
        for (const [yy, ww] of [[0.36, 0.82], [0.26, 0.76], [0.16, 0.58]]) {
          g.fillRect(-ww * 0.5, yy, ww, 0.045);
        }
      });
      P.felt(0.45);
    },
  });
  flyer.position.set(0.02, 1.82, 0.13);
  flyer.rotation.z = -0.035;
  flyer.userData.dofLabel = '寻人启事海报';
  flyer.userData.dofRole = 'heroProp';
  group.add(flyer);

  const handle = H.popup(null, null, { node: group, height: 7.8, x, z, yaw: 0, level: true });
  handle.group.userData.dofLabel = '路灯电线杆';
  handle.group.userData.dofRole = 'backdrop';
  handle.focusY = 2.55;
  H.glowing(handle.group);
  H.lamp(x + 0.4, 4.9, z + 0.5, 1.35, 13);
  return { handle, flyer, posterPos: [x + 0.02, 2.58, z + 0.16] };
}

/** 2b. Zero-Clipping Living-Room TV Cabinet & Live Arcade Gaming Screen (`createGamingTVRig`) */
export function createGamingTVRig(H, { x = -6.2, y = 0.36, z = -1.6, yaw = 0.52, seed = 661 } = {}) {
  const root = new H.THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = yaw;
  root.userData.allowOcclusion = true;

  const standCard = makeCard(P2.shape.rect(2.35, 0.72), {
    paper: H.paper, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 64, seed, back: 'kraft',
    paint: (P) => {
      P.gradient('#543e30', '#3d2c22');
      P.deboss((rg) => {
        rg.lineWidth = 0.035;
        rg.strokeRect(-1.02, 0.1, 0.96, 0.5);
        rg.strokeRect(0.06, 0.1, 0.96, 0.5);
      }, { depth: 0.8, groove: 0.28 });
      P.layer((g) => {
        g.fillStyle = '#1b1f29';
        g.fillRect(0.16, 0.18, 0.72, 0.22);
        g.fillStyle = '#48ff9b';
        circle(g, 0.76, 0.29, 0.035);
      }, '#1b1f29', { depth: 0.6 });
      P.felt(0.5);
    },
  });
  root.add(standCard);

  const tvBezel = makeCard(P2.shape.roundedRect(2.2, 1.48, 0.08), {
    paper: H.paper, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 64, seed: seed + 2, back: 'kraft',
    paint: (P) => {
      P.fill('#1b1e26');
      P.deboss((rg) => { rg.strokeRect(-0.98, 0.14, 1.96, 1.2); }, { depth: 0.75 });
      P.felt(0.35);
    },
  });
  tvBezel.position.set(0, 0.72, 0.02);
  root.add(tvBezel);

  const makeGameFrame = (poseIdx, seedOff) => makeCard(P2.shape.rect(1.92, 1.16), {
    paper: H.paper, thickness: 0.03, edgeWidth: 0, pxPerUnit: 76, seed: seed + seedOff,
    glowColor: C.sonScreen, glow: 1.55,
    paint: (P) => {
      P.gradient('#2673a8', '#68e2ff');
      P.glow((g) => g.fillRect(-0.96, 0, 1.92, 1.16));
      P.draw((g) => {
        g.fillStyle = 'rgba(10,16,28,0.22)';
        for (let yy = 0.04; yy < 1.14; yy += 0.08) g.fillRect(-0.96, yy, 1.92, 0.03);
        g.fillStyle = '#0e131d';
        g.fillRect(-0.96, 0, 1.92, 0.18);
        g.fillStyle = '#ffd154';
        g.fillRect(-0.84, 0.98, 0.68, 0.07);
        g.fillRect(0.16, 0.98, poseIdx === 0 ? 0.56 : 0.34, 0.07);

        g.fillStyle = '#090b10';
        const shift = poseIdx === 0 ? 0 : 0.14;
        circle(g, -0.38 + shift, 0.62, 0.11);
        D.poly(g, [[-0.56 + shift, 0.18], [-0.2 + shift, 0.18], [-0.26 + shift, 0.54], [-0.5 + shift, 0.52]]);
        D.poly(g, [[-0.24 + shift, 0.48], [0.16 + shift, 0.58], [0.14 + shift, 0.48], [-0.24 + shift, 0.4]]);
        circle(g, 0.44 + shift * 0.5, 0.58, 0.11);
        D.poly(g, [[0.28 + shift * 0.5, 0.18], [0.64 + shift * 0.5, 0.18], [0.56 + shift * 0.5, 0.5], [0.34 + shift * 0.5, 0.5]]);

        if (poseIdx === 1) {
          g.fillStyle = '#ffffff';
          D.poly(g, [[0.02, 0.55], [0.28, 0.74], [0.18, 0.52], [0.34, 0.38], [0.06, 0.46]]);
        }
      });
    },
  });

  const screenA = makeGameFrame(0, 11);
  const screenB = makeGameFrame(1, 13);
  screenA.position.set(0, 0.87, 0.08);
  screenB.position.set(0, 0.87, 0.08);
  screenB.visible = false;
  root.add(screenA, screenB);

  const snacksPts = P2.fromDrawing((g) => {
    D.rect(g, -0.45, 0, 0.18, 0.32, 0.03);
    D.rect(g, -0.2, 0, 0.18, 0.28, 0.03);
    D.poly(g, [[0.06, 0], [0.46, 0], [0.4, 0.34], [0.1, 0.3]]);
  }, { w: 1.2, h: 0.5, name: 'gaming-clutter' });
  const snacks = makeCard(snacksPts, {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 64, seed: seed + 19, back: 'mirror',
    paint: (P) => {
      P.fill('#3c6e9c');
      P.draw((g) => {
        g.fillStyle = '#c98838';
        D.poly(g, [[0.06, 0], [0.46, 0], [0.4, 0.34], [0.1, 0.3]]);
      });
      P.felt(0.45);
    },
  });
  snacks.position.set(0.85, 0, 0.42);
  root.add(snacks);

  const glowLight = new H.THREE.PointLight(C.sonScreen, 2.8, 7.5);
  glowLight.position.set(0, 1.35, 0.85);
  root.add(glowLight);

  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  H.scene.add(root);
  H.glowing(root);

  const update = (t, active = true) => {
    root.visible = true;
    const swap = Math.sin(t * 9.5) + 0.5 * Math.cos(t * 17.0) > 0.15;
    screenA.visible = active && !swap;
    screenB.visible = active && swap;
    const pulseI = active ? 2.6 + 0.9 * Math.sin(t * 15.0) + 0.45 * Math.cos(t * 27.0) : 0.15;
    glowLight.intensity = pulseI;
  };
  root.userData.dofLabel = '客厅游戏电视';
  root.userData.dofRole = 'heroProp';
  return { root, glowLight, update, screenWorldPos: [x, y + 1.35, z] };
}

/** 2c. Rebuilt Upright 3D Sculpted Hand & Crimson Lipstick Diorama Stage (`createUprightNailStage`) */
export function createUprightNailStage(H, { x = 6.5, y = 0.36, z = 2.2, yaw = 0, seed = 801, backdropSize = [4.8, 3.2] } = {}) {
  const root = new H.THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = yaw;

  const easel = new H.THREE.Group();
  easel.position.set(0, 0.3, 0);
  easel.rotation.x = -0.16;
  root.add(easel);

  const backdrop = makeCard(P2.deckleOutline(P2.shape.roundedRect(backdropSize[0], backdropSize[1], 0.18), P2.rng(seed), { amp: 0.02 }), {
    paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 56, seed: seed + 1,
    paint: (P) => {
      P.gradient('#2c2422', '#1c1716');
      P.marks('weave', { color: '#3b302c', alpha: 0.35, size: 0.09 });
      P.felt(0.65);
    },
  });
  easel.add(backdrop);

  const sleeveCuff = makeCard(P2.deckleOutline([[-1.65, 0.02], [0.55, 0.02], [0.42, 0.86], [-1.52, 0.74]], P2.rng(seed + 2), { amp: 0.016 }), {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 72, seed: seed + 3,
    paint: (P) => {
      P.gradient(C.motherRobe, '#54453a');
      P.deboss((rg) => { rg.lineWidth = 0.04; rg.strokeRect(-1.4, 0.1, 1.75, 0.62); }, { depth: 0.8 });
      P.felt(0.6);
    },
  });
  sleeveCuff.position.set(-0.2, 0.0, 0.07);
  easel.add(sleeveCuff);

  const palmPts = P2.deckleOutline(P2.shape.roundedRect(2.15, 1.18, 0.36), P2.rng(seed + 4), { amp: 0.014 });
  const palm = makeCard(palmPts, {
    paper: H.paper, thickness: 0.09, edgeWidth: 0.05, pxPerUnit: 88, seed: seed + 5,
    paint: (P) => {
      P.gradient(C.skinOld, '#bfa284');
      P.deboss((rg) => {
        rg.lineWidth = 0.032;
        for (const xx of [-0.56, -0.18, 0.2, 0.56]) {
          rg.beginPath(); rg.moveTo(xx, 0.22); rg.lineTo(xx * 1.1, 0.98); rg.stroke();
        }
        rg.beginPath(); rg.moveTo(-0.75, 0.28); rg.lineTo(0.75, 0.26); rg.stroke();
      }, { depth: 0.9, groove: 0.34 });
      P.felt(0.5);
    },
  });
  palm.position.set(0.0, 0.48, 0.13);
  easel.add(palm);

  const fingerSpecs = [
    { x: -1.05, y: 1.12, ang: 0.36,  len: 1.05, w: 0.34 },
    { x: -0.52, y: 1.42, ang: 0.14,  len: 1.38, w: 0.33 },
    { x:  0.02, y: 1.48, ang: 0.0,   len: 1.48, w: 0.34 },
    { x:  0.55, y: 1.42, ang: -0.13, len: 1.36, w: 0.33 },
    { x:  1.04, y: 1.24, ang: -0.28, len: 1.12, w: 0.30 },
  ];

  const nailAnchorsLocal = [];
  const redCoats = [];
  const fingerGroups = [];

  fingerSpecs.forEach((f, idx) => {
    const fg = new H.THREE.Group();
    fg.position.set(f.x, f.y, 0.18);
    fg.rotation.z = f.ang;

    const fCard = makeCard(P2.deckleOutline(P2.shape.roundedRect(f.w, f.len, 0.14), P2.rng(seed + 10 + idx), { amp: 0.008 }), {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.04, pxPerUnit: 96, seed: seed + 20 + idx,
      paint: (P) => {
        P.gradient(C.skinOld, '#c7ab8e');
        P.layer((g) => {
          g.fillStyle = '#eadfcd';
          D.rect(g, -f.w * 0.34, f.len - 0.38, f.w * 0.68, 0.32, 0.09);
        }, '#eadfcd', { depth: 0.45 });
        P.deboss((rg) => {
          rg.lineWidth = 0.028;
          rg.beginPath();
          rg.moveTo(-f.w * 0.36, f.len * 0.36); rg.lineTo(f.w * 0.36, f.len * 0.36);
          rg.moveTo(-f.w * 0.34, f.len * 0.62); rg.lineTo(f.w * 0.34, f.len * 0.62);
          rg.stroke();
        }, { depth: 0.88, groove: 0.3 });
        P.felt(0.45);
      },
    });
    fg.add(fCard);

    const redPts = P2.deckleOutline(P2.shape.roundedRect(f.w * 0.84, 0.4, 0.11), P2.rng(seed + 30 + idx), { amp: 0.014 });
    const redCard = makeCard(redPts, {
      paper: H.paper, thickness: 0.045, edgeWidth: 0.02, pxPerUnit: 104, seed: seed + 40 + idx,
      glowColor: C.crimson, glow: 0.32,
      paint: (P) => {
        P.fill(C.crimson);
        P.emboss((rg) => { D.rect(rg, -f.w * 0.28, 0.06, f.w * 0.56, 0.28, 0.07); }, { color: '#e3242b', depth: 0.95, bevelPx: 3.4 });
      },
    });
    redCard.position.set(idx === 1 || idx === 3 ? 0.02 : -0.01, f.len - 0.41, 0.055);
    redCard.visible = false;
    fg.add(redCard);
    easel.add(fg);

    const tipDist = f.len - 0.22;
    nailAnchorsLocal.push([
      f.x - Math.sin(f.ang) * tipDist,
      f.y + Math.cos(f.ang) * tipDist,
      0.28,
    ]);
    redCoats.push(redCard);
    fingerGroups.push(fg);
  });

  const painterRig = new H.THREE.Group();
  const lipPts = [[-0.16, -0.05], [0.16, 0.07], [0.16, 0.56], [-0.16, 0.56]];
  const bulletCard = makeCard(lipPts, {
    paper: H.paper, thickness: 0.09, edgeWidth: 0.03, pxPerUnit: 96, seed: seed + 61,
    glowColor: C.crimson, glow: 0.35,
    paint: (P) => {
      P.fill(C.crimson);
      P.emboss((rg) => { D.poly(rg, [[-0.11, 0.03], [0.11, 0.11], [0.11, 0.5], [-0.11, 0.5]]); }, { color: '#e8272e', depth: 0.95, bevelPx: 3.2 });
    },
  });
  const tubeCard = makeCard(P2.shape.roundedRect(0.44, 1.35, 0.05), {
    paper: H.paper, thickness: 0.11, edgeWidth: 0.04, pxPerUnit: 92, seed: seed + 63,
    paint: (P) => {
      P.fill('#18161b');
      P.emboss((rg) => { rg.fillRect(-0.21, 0.02, 0.42, 0.46); }, { color: '#d9ae57', depth: 0.94, bevelPx: 3.4 });
      P.felt(0.35);
    },
  });
  tubeCard.position.set(0, 0.48, 0.01);
  const gripFingers = makeCard(P2.deckleOutline(P2.shape.roundedRect(0.82, 0.95, 0.22), P2.rng(seed + 65), { amp: 0.012 }), {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.04, pxPerUnit: 84, seed: seed + 66,
    paint: (P) => {
      P.gradient('#f3d2c4', '#dcae9d');
      P.layer((g) => { g.fillStyle = C.manSuit; g.fillRect(-0.4, 0.58, 0.8, 0.38); }, C.manSuit, { depth: 0.65 });
      P.deboss((rg) => { rg.lineWidth = 0.03; rg.strokeRect(-0.32, 0.12, 0.64, 0.38); }, { depth: 0.8 });
      P.felt(0.45);
    },
  });
  gripFingers.position.set(0.18, 0.92, 0.04);

  const lipAssembly = new H.THREE.Group();
  lipAssembly.add(bulletCard, tubeCard, gripFingers);
  lipAssembly.rotation.z = -0.58;
  painterRig.add(lipAssembly);
  painterRig.visible = false;
  easel.add(painterRig);

  // the other hand of whoever is painting: it has her by the heel of the palm, its thumb laid across, a dark sleeve behind it
  const clamp = new H.THREE.Group();
  {
    const sd = seed + 81, manSkin = '#f3d2c4', manSkinDeep = '#dcae9d';
    const cuff = makeCard(P2.shape.roundedRect(1.3, 1.5, 0.06), {
      paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 80, seed: sd,
      paint: (P) => { P.fill(C.manSuit); P.layer((gg) => { gg.fillStyle = '#d9d4c8'; gg.fillRect(-0.65, 1.3, 1.3, 0.2); }, '#d9d4c8', { depth: 0.6 }); P.felt(0.5); },
    });
    cuff.rotation.z = -Math.PI / 2; cuff.position.set(-3.3, -0.15, -0.012);
    const fist = makeCard(P2.deckleOutline(P2.shape.roundedRect(1.05, 1.25, 0.32), P2.rng(sd + 1), { amp: 0.012 }), {
      paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 88, seed: sd + 2,
      paint: (P) => {
        P.gradient(manSkin, manSkinDeep);
        P.deboss((rg) => { rg.lineWidth = 0.03; for (const xx of [-0.26, 0.0, 0.26]) { rg.beginPath(); rg.moveTo(xx, 0.5); rg.lineTo(xx, 1.14); rg.stroke(); } }, { depth: 0.85, groove: 0.3 });
        P.felt(0.45);
      },
    });
    fist.rotation.z = -Math.PI / 2; fist.position.set(-2.0, -0.15, 0);
    const thumb = makeCard(P2.deckleOutline(P2.shape.roundedRect(0.42, 1.3, 0.2), P2.rng(sd + 3), { amp: 0.008 }), {
      paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 96, seed: sd + 4,
      paint: (P) => {
        P.gradient(manSkinDeep, manSkin);
        P.layer((gg) => { gg.fillStyle = '#f6e6dc'; D.rect(gg, -0.13, 0.92, 0.26, 0.3, 0.1); }, '#f6e6dc', { depth: 0.45 });
        P.deboss((rg) => { rg.lineWidth = 0.026; rg.beginPath(); rg.moveTo(-0.15, 0.62); rg.lineTo(0.15, 0.62); rg.moveTo(-0.14, 0.72); rg.lineTo(0.14, 0.72); rg.stroke(); }, { depth: 0.85, groove: 0.3 });
        P.felt(0.45);
      },
    });
    thumb.rotation.z = -Math.PI / 2; thumb.position.set(-1.05, 0.02, 0.055);
    clamp.add(cuff, fist, thumb);
    clamp.visible = false;
    easel.add(clamp);
  }

  const wipeCloth = makeCard(P2.deckleOutline(P2.shape.roundedRect(0.95, 0.74, 0.18), P2.rng(seed + 71), { amp: 0.02 }), {
    paper: H.paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 88, seed: seed + 73,
    paint: (P) => {
      P.fill('#f0ebe0');
      P.draw((g) => {
        g.fillStyle = 'rgba(196,30,36,0.75)';
        D.ell(g, -0.06, 0.32, 0.24, 0.12);
        g.fillStyle = 'rgba(139,21,26,0.55)';
        D.ell(g, 0.12, 0.26, 0.15, 0.08);
      });
      P.felt(0.6);
    },
  });
  wipeCloth.visible = false;
  easel.add(wipeCloth);

  const keyLight = new H.THREE.PointLight('#ffe2ba', 0, 8.5);
  keyLight.position.set(0.4, 2.5, 2.2);
  root.add(keyLight);

  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  H.scene.add(root);

  /**
   * setState({ visible, mode: 'idle' | 'paint' | 'wipe' | 'slow', paintedCount, trembleTime })
   * 'slow' paints one nail at a time and is driven directly:
   *   coats: how much of each nail is red (0..1, from the cuticle up), coatWide: 0..1 the paint pushed out past the nail's edges,
   *   target: which finger, stroke: 0 cuticle .. 1 tip (where the lipstick touches), lift: how far it is off the nail,
   *   grip: 0 (the other hand away) .. 1 (it has her by the palm), press: a little more of that, flinch: the finger's jerk
   */
  const setState = ({ visible = false, paintedCount = 0, mode = 'idle', trembleTime = 0, coats = null, coatWide = null, target = 0, stroke = 0, lift = 0, grip = 0, press = 0, flinch = 0 } = {}) => {
    root.visible = visible;
    keyLight.intensity = visible ? 3.8 : 0;
    if (!visible) {
      painterRig.visible = false;
      wipeCloth.visible = false;
      clamp.visible = false;
      return;
    }
    if (mode === 'slow') {
      wipeCloth.visible = false;
      fingerGroups.forEach((fg, i) => {
        const shake = Math.sin(trembleTime * 23 + i * 1.9) * 0.008 + Math.sin(trembleTime * 7.3 + i) * 0.009;
        fg.rotation.z = fingerSpecs[i].ang + shake + flinch * (i === target ? 1 : 0.25 * Math.cos(i * 2.1));
        const k = Math.max(0, Math.min(1, coats ? coats[i] : 0)), wide = coatWide ? coatWide[i] : 1;
        redCoats[i].visible = k > 0.02;
        redCoats[i].rotation.x = 0;
        redCoats[i].scale.set(lerp(0.8, 1, wide), Math.max(0.03, k), 1);
      });
      const f = fingerSpecs[target], fg = fingerGroups[target], ang = fg.rotation.z, ax = -Math.sin(ang), ay = Math.cos(ang);
      // the lipstick comes down the line of the finger from beyond its tip, leaning outward, so it never lies across the next finger
      const out = f.x < 0 ? 1 : -1, tubeAng = ang + out * 0.3, tx = -Math.sin(tubeAng), ty = Math.cos(tubeAng);
      const along = lerp(f.len - 0.44, f.len - 0.04, stroke), sh = Math.sin(trembleTime * 29) * 0.006;
      painterRig.visible = true;
      painterRig.position.set(f.x + ax * along + tx * lift * 0.9 + sh, f.y + ay * along + ty * lift * 0.9, 0.46 + 0.12 * Math.min(1, lift));
      lipAssembly.rotation.z = tubeAng + 0.05 * Math.min(1, lift);
      clamp.visible = grip > 0.01;
      if (clamp.visible) {
        clamp.rotation.z = 0.1 + 0.25 * (1 - grip) - 0.02 * press;
        clamp.position.set(0.05 - 1.3 * (1 - grip) + 0.035 * press, 1.05 - 0.3 * (1 - grip), 0.3);
      }
      return;
    }
    clamp.visible = false;
    fingerGroups.forEach((fg, i) => { fg.rotation.z = fingerSpecs[i].ang; });
    redCoats.forEach((rc) => rc.scale.set(1, 1, 1));
    lipAssembly.rotation.z = -0.58;

    redCoats.forEach((rc, i) => {
      const k = Math.max(0, Math.min(1, paintedCount - i));
      rc.visible = k > 0.05;
      rc.rotation.x = (1 - k) * 0.45;
    });

    const rawIdx = mode === 'wipe' ? paintedCount : Math.max(0, paintedCount - 0.12);
    const clamped = Math.max(0, Math.min(4, rawIdx));
    const i0 = Math.min(3, Math.floor(clamped)), frac = clamped - i0;
    const p0 = nailAnchorsLocal[i0], p1 = nailAnchorsLocal[i0 + 1];
    const lx = lerp(p0[0], p1[0], frac);
    const ly = lerp(p0[1], p1[1], frac);
    const lz = lerp(p0[2], p1[2], frac);

    painterRig.visible = mode === 'paint';
    if (painterRig.visible) {
      const strokeY = Math.sin(paintedCount * Math.PI * 2) * 0.14;
      const shakeX = Math.sin(trembleTime * 29) * 0.018;
      painterRig.position.set(lx + 0.06 + shakeX, ly - 0.1 + strokeY, lz + 0.06);
    }

    wipeCloth.visible = mode === 'wipe';
    if (wipeCloth.visible) {
      const rubX = Math.sin(paintedCount * 16) * 0.14;
      const rubY = Math.cos(paintedCount * 16) * 0.08;
      wipeCloth.position.set(lx + rubX, ly - 0.34 + rubY, lz + 0.08);
    }
  };
  root.userData.dofLabel = '涂抹红指甲特写台';
  root.userData.dofRole = 'heroProp';
  backdrop.userData.dofRole = 'setPiece';
  backdrop.userData.dofLabel = '特写台底板';
  setState({ visible: false });
  return { root, setState, focusWorld: [x, y + 2.18, z - 0.08] };
}

export const createMacroNailRig = createUprightNailStage;

/** 2d. Unobstructed 38°-Propped Carved Cedar Wooden Plaque (旧木牌: “娘 长命百岁”) */
export function createWoodenPlaque(H, { x = 0, z = 2.35, scale = 0.5, seed = 851, lean = -0.45 } = {}) {
  const pts = P2.deckleOutline(P2.shape.roundedRect(1.05, 1.66, 0.11), P2.rng(seed), { amp: 0.012, fine: 0.004 });
  const card = makeCard(pts, {
    paper: H.paper, thickness: 0.1, edgeWidth: 0.06, pxPerUnit: 300, seed: seed + 1, back: 'mirror',
    paint: (P) => {
      P.gradient('#b88352', '#8c5d36');
      P.deboss((rg) => {
        rg.lineWidth = 0.026;
        for (const xx of [-0.35, -0.12, 0.16, 0.36]) {
          rg.beginPath(); rg.moveTo(xx, 0.1); rg.lineTo(xx + 0.03, 1.54); rg.stroke();
        }
        rg.lineWidth = 0.048;
        rg.strokeRect(-0.42, 0.12, 0.84, 1.36);
      }, { depth: 0.92, bevelPx: 3.2, groove: 0.34 });
      P.draw((g) => {
        g.fillStyle = '#2e190b';
        circle(g, 0, 1.5, 0.06);
        g.save();
        g.scale(1 / 128, -1 / 128);
        g.font = `700 25px ${FONT_SERIF}`;
        g.fillStyle = '#291508';
        g.textAlign = 'center';
        const chars = ['娘', '长', '命', '百', '岁'];
        chars.forEach((ch, i) => {
          g.fillText(ch, (i % 2 ? 2.5 : -2.5), -(1.22 - i * 0.24) * 128);
        });
        g.restore();
      });
      P.layer((g) => {
        g.fillStyle = C.crimsonDark;
        D.rect(g, -0.04, 1.48, 0.08, 0.26, 0.03);
        D.poly(g, [[-0.04, 1.62], [-0.28, 1.52], [-0.24, 1.44], [0, 1.56]]);
      }, C.crimsonDark, { depth: 0.6 });
      P.felt(0.45);
    },
  });
  const group = new H.THREE.Group();
  card.scale.setScalar(scale);
  card.rotation.x = lean;
  card.rotation.z = -0.12;
  card.position.y = 0.06;
  group.userData.dofLabel = '旧木牌“娘 长命百岁”';
  group.userData.dofRole = 'heroProp';
  group.position.set(x, 0, z);
  group.add(card);
  group.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  H.scene.add(group);
  return { root: group, card };
}

/** 2e. Glowing Charcoal Brazier (炭火盆) */
export function createCharcoalBrazier(H, { x = 1.6, z = 1.2, seed = 881 } = {}) {
  const outer = [[-0.95, 0], [0.95, 0], [1.12, 1.18], [-1.12, 1.18]];
  const hole = [[-0.76, 0.42], [0.76, 0.42], [0.84, 0.98], [-0.84, 0.98]];
  const brazier = H.vellumBox({
    x, z, yaw: 0.08, res: 1.5, w: 2.24, h: 1.25, depth: 0.92, pts: outer,
    casing: true, hood: false, casingColor: '#362d2a',
    lampPower: 1.65, lampDist: 11,
    layers: [
      {
        kind: 'cutout',
        paint: (P) => {
          P.fill('#211917');
          P.emboss((rg) => {
            for (const cx of [-0.4, 0, 0.4]) { rg.beginPath(); rg.arc(cx, 0.68, 0.22, 0, Math.PI * 2); rg.fill(); }
          }, { color: C.crimson, depth: 0.9 });
        },
      },
      {
        kind: 'vellum',
        color: '#ff9442',
        opacity: 0.88,
        translucency: 1.0,
        glow: 0.85,
        glowColor: C.brazierGlow,
        paint: (P) => { P.marks('dab', { color: C.crimson, alpha: 0.45, size: 0.1 }); },
      },
      {
        kind: 'cutout',
        deckle: { amp: 0.01, fine: 0.004 },
        holes: [hole],
        paint: (P) => {
          P.gradient('#453a36', '#2c2422');
          P.emboss((rg) => {
            rg.fillRect(-1.05, 1.02, 2.1, 0.12);
            for (const rx of [-0.65, 0, 0.65]) { rg.beginPath(); rg.arc(rx, 0.22, 0.05, 0, Math.PI * 2); rg.fill(); }
          }, { color: '#63534c', depth: 0.88 });
          P.felt(0.5);
        },
      },
    ],
  });
  brazier.group.userData.dofLabel = '炭火盆';
  brazier.group.userData.dofRole = 'heroProp';
  brazier.focusY = 0.85;
  return brazier;
}

/** 2f. Blood-Stained Hemp Rope (沾血的绳索) */
export function createBloodiedRope(H, { seed = 911 } = {}) {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#a8906d'); fillU(g, ell(0, 0.3, 0.5, 0.27), cap(0.3, 0.2, 0.74, 0.06, 0.05, 0.045), cap(-0.3, 0.42, -0.7, 0.6, 0.05, 0.045));
    g.fillStyle = ink('#8a7350'); fillU(g, ell(0.0, 0.3, 0.3, 0.14));
    g.fillStyle = ink('#3a2a1a', 'print'); fillU(g, ell(0.0, 0.3, 0.16, 0.06));
    g.strokeStyle = ink('rgba(66,48,30,0.6)', 'print'); g.lineWidth = 0.014;
    for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a); g.beginPath(); g.moveTo(c * 0.33, 0.3 + s2 * 0.16); g.lineTo(c * 0.48 + 0.02, 0.3 + s2 * 0.255); g.stroke(); }
    g.beginPath(); g.ellipse(0, 0.3, 0.4, 0.2, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = ink('rgba(139,21,26,0.9)', 'print'); fillU(g, ell(0.2, 0.2, 0.2, 0.1, -0.4), ell(0.56, 0.12, 0.14, 0.05, -0.3));
    g.fillStyle = ink('rgba(196,30,36,0.8)', 'print'); fillU(g, ell(0.24, 0.18, 0.1, 0.05, -0.4));
  }, { w: 1.7, h: 0.75, res: 120, name: 'rope-coil' });
  const card = makeCard(pts, { paper: H.paper, thickness: 0.07, edgeWidth: 0.04, pxPerUnit: 150, seed: seed + 1, back: 'mirror', folds: [], contact: false, paint });
  const group = new H.THREE.Group();
  group.userData.dofLabel = '染血麻绳';
  group.userData.dofRole = 'heroProp';
  group.add(card);
  group.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  H.scene.add(group);
  return { root: group, card };
}

/** 2g. Exterior Suburban Houses & Foliage Factories */
export function makeSuburbanBlock(H, { x, z, yaw = 0, w = 5.4, d = 4.0, wallH = 4.2, roofH = 1.6, wall = '#747882', roof = C.roofDark, lit = true, seed = 41 } = {}) {
  const node = boxFold({
    w, d, wallH, roofH, paper: H.paper, seed, print: H.cardOpts(x, z),
    paints: {
      front: (P) => {
        P.gradient(wall, P2.shade(wall, -0.14));
        P.deboss((rg) => {
          rg.lineWidth = 0.04;
          rg.beginPath(); rg.moveTo(-w * 0.5, wallH * 0.52); rg.lineTo(w * 0.5, wallH * 0.52); rg.stroke();
        }, { depth: 0.65, groove: 0.22 });
        P.layer((g) => {
          g.fillStyle = '#323640';
          D.rect(g, -0.52, 0, 1.04, 1.75, 0.03);
          for (const yy of [0.95, 2.55]) for (const xx of [-w * 0.32, w * 0.16]) {
            g.fillStyle = lit ? '#d9bc82' : '#2a303b';
            g.fillRect(xx, yy, 0.82, 0.86);
          }
        }, '#323640', { depth: 0.7 });
        if (lit) {
          P.glow((gc) => {
            gc.fillRect(-w * 0.32 + 0.06, 2.61, 0.7, 0.74);
            gc.fillRect(w * 0.16 + 0.06, 1.01, 0.7, 0.74);
          });
        }
        P.felt(0.45);
      },
      gable: (P) => { P.fill(P2.shade(wall, -0.1)); P.felt(0.45); },
      roof: (P) => { P.fill(roof); P2.scallopTiles(P, P.box, { color: P2.shade(roof, 0.06), rows: 4 }); },
    },
  });
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, level: true });
  h.group.userData.dofLabel = '街区邻宅';
  h.group.userData.dofRole = 'backdrop';
  if (lit) H.glowing(h.group);
  return h;
}

export function makeShrubFactory(H, seed = 91, colA = '#4e594a', colB = '#64705e') {
  const r = P2.rng(seed);
  const pts = P2.roughen(P2.shape.mound(r, { w: 2.8, h: 1.45, lobes: 7, depth: 0.14 }), r);
  const mat = H.printed(pts, (P) => {
    P.gradient(colA, colB);
    P.marks('leaf', { color: P2.shade(colB, 0.14), alpha: 0.4, size: 0.08 });
    P.felt(0.5);
  });
  return (x, z, opts = {}) => {
    const h = H.popup(pts, null, { materials: mat, x, z, sway: 0.45, ...opts });
    h.group.userData.dofLabel = '灌木草丛';
    h.group.userData.dofRole = 'backdrop';
    return h;
  };
}

export function makeDeadTreeFactory(H, seed = 131) {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#473b34');
    D.rect(g, -0.26, 0, 0.52, 2.4);
    g.fillStyle = ink('#3b433c');
    D.poly(g, [[-1.7, 2.1], [1.7, 2.1], [1.2, 4.1], [-1.3, 4.1]]);
    g.fillStyle = ink('#4c564d');
    D.poly(g, [[-1.3, 3.6], [1.3, 3.6], [0, 5.6]]);
  }, { w: 3.6, h: 5.8, name: 'night-tree' });
  const mat = H.printed(pts, paint, { cross: true });
  return (x, z, opts = {}) => {
    const h = H.popup(pts, null, { materials: mat, cross: 'full', x, z, sway: 0.55, ...opts });
    h.group.userData.dofLabel = '枯树';
    h.group.userData.dofRole = 'backdrop';
    return h;
  };
}

export function makeReedFactory(H, seed = 171) {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#6e654f');
    D.rect(g, -0.85, 0, 1.7, 0.24);
    for (const [xx, hh, tilt] of [[-0.68, 2.5, -0.2], [-0.32, 2.9, 0.1], [0.04, 3.1, -0.08], [0.38, 2.75, 0.18], [0.7, 2.35, 0.24]]) {
      D.poly(g, [[xx - 0.09, 0.16], [xx + 0.09, 0.16], [xx + tilt, hh], [xx + tilt - 0.1, hh]]);
    }
  }, { w: 2.1, h: 3.3, name: 'reed-clump' });
  const mat = H.printed(pts, paint);
  return (x, z, opts = {}) => {
    const h = H.popup(pts, null, { materials: mat, x, z, sway: 0.85, ...opts });
    h.group.userData.dofLabel = '河滩芦苇';
    h.group.userData.dofRole = 'backdrop';
    return h;
  };
}

/** 2h. Richly Furnished East-Asian Cutaway Home Interior (`buildCutawayRoom`) */
export function buildCutawayRoom(H, {
  x = 0, z = 0, w = 12.6, d = 7.2, wallH = 4.1,
  floorCol = C.tatami, wallCol = C.wallInt,
  leftWall = true, rightWall = true, furnish = true, tableOffsetX = 1.6,
  leftDoorway = 0,           // leave this much of the left wall's front end open: a way out (see `doorHinge` on the result)
  seed = 311,
} = {}) {
  const deckY = 0.36;
  const baseNode = platform({
    w, d, h: deckY, paper: H.paper, seed, print: H.cardOpts(x, z),
    paints: {
      face: (P) => { P.gradient(C.timber, '#38291e'); P.felt(0.45); },
      deck: (P) => {
        P.fill(floorCol);
        P.draw((g) => {
          g.strokeStyle = 'rgba(62,52,38,0.42)';
          g.lineWidth = 0.07;
          for (let tx = -w * 0.5 + 2.1; tx < w * 0.5; tx += 2.1) {
            g.beginPath(); g.moveTo(tx, 0); g.lineTo(tx, d); g.stroke();
          }
          g.beginPath(); g.moveTo(-w * 0.5, d * 0.5); g.lineTo(w * 0.5, d * 0.5); g.stroke();
          if (furnish) {
            g.fillStyle = 'rgba(104,58,48,0.42)';
            g.fillRect(tableOffsetX - 1.5, d * 0.34, 3.0, 1.9);
            g.strokeStyle = 'rgba(58,34,28,0.5)';
            g.strokeRect(tableOffsetX - 1.4, d * 0.36, 2.8, 1.7);
          }
        });
        P.marks('panel', { color: P2.shade(floorCol, -0.12), alpha: 0.35, size: 0.2 });
        P.felt(0.5);
      },
      support: (P) => { P.fill(C.timber); },
    },
  });
  const floor = H.popup(null, null, { node: baseNode, height: 0.4, x, z: z + d * 0.5, yaw: 0, level: true, sight: false });
  floor.group.userData.allowOcclusion = true;
  floor.group.userData.dofLabel = '室内榻榻米地板';
  floor.group.userData.dofRole = 'setPiece';

  const backWall = H.popup(P2.shape.rect(w, wallH), (P) => {
    P.gradient(wallCol, P2.shade(wallCol, -0.1));
    P.layer((g) => {
      g.fillStyle = '#6e5541';
      g.fillRect(-w * 0.5, 0, w, 0.85);
      for (const wx of [-w * 0.26, w * 0.24]) {
        g.fillStyle = '#e8dfc8';
        g.fillRect(wx - 1.15, 1.25, 2.3, 1.75);
      }
    }, '#6e5541', { depth: 0.55 });
    P.glow((gc) => {
      for (const wx of [-w * 0.26, w * 0.24]) {
        gc.fillRect(wx - 1.08, 1.32, 2.16, 1.6);
      }
    });
    P.layer((g) => {
      g.fillStyle = C.timber;
      g.fillRect(-w * 0.5, 0.82, w, 0.1);
      g.fillRect(-w * 0.5, 3.05, w, 0.14);
      for (let xx = -w * 0.5; xx <= w * 0.5 + 0.01; xx += w / 4) {
        g.fillRect(xx - 0.08, 0, 0.16, wallH);
      }
      for (const wx of [-w * 0.26, w * 0.24]) {
        for (const dx of [-0.58, 0, 0.58]) g.fillRect(wx + dx - 0.025, 1.25, 0.05, 1.75);
        for (const dy of [1.68, 2.12, 2.56]) g.fillRect(wx - 1.15, dy, 2.3, 0.045);
      }
      g.fillRect(-0.85, 2.35, 1.7, 0.1);
      g.fillStyle = '#3b2a1e';
      g.fillRect(-0.42, 2.45, 0.84, 0.56);
    }, C.timber, { depth: 0.7 });
    P.draw((g) => {
      g.fillStyle = '#423024';
      circle(g, -0.02, 3.52, 0.28);
      g.fillStyle = '#f2eadc';
      circle(g, -0.02, 3.52, 0.22);
      g.strokeStyle = C.ink;
      g.lineWidth = 0.03;
      g.beginPath(); g.moveTo(-0.02, 3.52); g.lineTo(-0.02, 3.67); g.moveTo(-0.02, 3.52); g.lineTo(0.1, 3.48); g.stroke();
      g.fillStyle = '#f0eadc';
      g.fillRect(1.15, 1.75, 0.58, 0.78);
      g.fillStyle = '#8b302d';
      g.fillRect(1.15, 2.35, 0.58, 0.18);
      g.fillStyle = '#cfa34e';
      g.fillRect(-0.58, 2.45, 0.1, 0.18);
      g.fillRect(0.48, 2.45, 0.1, 0.18);
    });
    P.felt(0.5);
  }, { x, z: z - d * 0.5 + 0.05, yaw: 0, level: true, sight: false });
  backWall.group.position.y = deckY;
  backWall.group.userData.allowOcclusion = true;
  backWall.group.userData.dofLabel = '室内后墙与障子窗';
  backWall.group.userData.dofRole = 'setPiece';
  H.glowing(backWall.group);

  let doorHinge = null;
  const makeSideWall = (side) => {
    const full = d * 0.92, gap = side < 0 ? leftDoorway : 0, sw = full - gap, yaw = -side * (Math.PI * 0.44);
    // the wall's own +x runs toward the back of the room; a doorway shortens it from the front and slides it back
    const cx = x + side * (w * 0.5 - 0.12) + 0.5 * gap * Math.cos(yaw), cz = z - 0.15 - 0.5 * gap * Math.sin(yaw);
    if (gap > 0) doorHinge = { x: cx - 0.5 * sw * Math.cos(yaw), z: cz + 0.5 * sw * Math.sin(yaw), yaw, width: gap };
    const wall = H.popup(P2.shape.rect(sw, wallH), (P) => {
      P.gradient(P2.shade(wallCol, -0.04), P2.shade(wallCol, -0.14));
      P.layer((g) => {
        g.fillStyle = '#6b5340';
        g.fillRect(-sw * 0.5, 0, sw, 0.82);
        g.fillStyle = '#cfc3ab';
        g.fillRect(-1.55, 0.85, 1.48, 2.18);
        g.fillRect(0.02, 0.85, 1.48, 2.18);
        g.fillStyle = C.timber;
        g.fillRect(-sw * 0.5, 3.03, sw, 0.13);
        g.fillRect(-1.62, 0.82, 0.09, 2.24);
        g.fillRect(-0.04, 0.82, 0.08, 2.24);
        g.fillRect(1.52, 0.82, 0.09, 2.24);
      }, C.timber, { depth: 0.65 });
      P.felt(0.5);
    }, { x: cx, z: cz, yaw, level: true, sight: false });
    wall.group.position.y = deckY;
    wall.group.userData.allowOcclusion = true;
    wall.group.userData.dofLabel = side < 0 ? '室内左侧墙' : '室内右侧墙';
    wall.group.userData.dofRole = 'setPiece';
    return wall;
  };

  const leftWing = leftWall ? makeSideWall(-1) : null;
  const rightWing = rightWall ? makeSideWall(1) : null;

  const props = [];
  if (furnish) {
    const hutch = H.popup(P2.shape.rect(1.95, 2.65), (P) => {
      P.gradient('#574031', '#3f2d22');
      P.deboss((rg) => {
        rg.lineWidth = 0.035;
        rg.strokeRect(-0.84, 0.12, 1.68, 0.72);
        rg.strokeRect(-0.84, 0.96, 1.68, 0.72);
        rg.strokeRect(-0.84, 1.8, 1.68, 0.68);
      }, { depth: 0.82, groove: 0.3 });
      P.layer((g) => {
        const cols = ['#8c6d53', '#5c6b73', '#9e8c72', '#6e4f47', '#7c8471'];
        for (let row = 0; row < 2; row++) {
          const sy = 1.02 + row * 0.84;
          for (let b = 0; b < 7; b++) {
            g.fillStyle = cols[(b + row * 3) % cols.length];
            g.fillRect(-0.76 + b * 0.21, sy, 0.17, 0.42 + (b % 3) * 0.08);
          }
        }
      }, '#574031', { depth: 0.55 });
      P.felt(0.5);
    }, { x: x - w * 0.12, z: z - d * 0.5 + 0.45, yaw: 0, level: true, sight: false });
    hutch.group.position.y = deckY;
    hutch.group.userData.allowOcclusion = true;
    hutch.group.userData.dofLabel = '室内书柜';
    hutch.group.userData.dofRole = 'setPiece';
    props.push(hutch);

    const tablePts = P2.fromDrawing((g) => {
      D.rect(g, -1.05, 0, 0.16, 0.64, 0.02);
      D.rect(g, 0.89, 0, 0.16, 0.64, 0.02);
      D.rect(g, -1.22, 0.58, 2.44, 0.16, 0.04);
      D.poly(g, [[-0.45, 0.74], [-0.08, 0.74], [-0.14, 1.02], [-0.38, 1.02]]);
      D.rect(g, 0.15, 0.74, 0.16, 0.16, 0.02);
      D.rect(g, 0.48, 0.74, 0.44, 0.18, 0.03);
    }, { w: 2.8, h: 1.25, name: 'chabudai-table' });
    const teaTable = H.popup(tablePts, (P) => {
      P.gradient('#664936', '#4a3426');
      P.draw((g) => {
        g.fillStyle = '#cfc7b8';
        D.rect(g, 0.48, 0.74, 0.44, 0.18, 0.03);
        g.fillStyle = '#4d5d66';
        D.poly(g, [[-0.45, 0.74], [-0.08, 0.74], [-0.14, 1.02], [-0.38, 1.02]]);
      });
      P.felt(0.45);
    }, { x: x + tableOffsetX, z: z - 0.15, yaw: 0.06, level: true, sight: false });
    teaTable.group.position.y = deckY;
    teaTable.group.userData.allowOcclusion = true;
    teaTable.group.userData.dofLabel = '矮茶几';
    teaTable.group.userData.dofRole = 'setPiece';
    props.push(teaTable);

    const shoeBox = H.popup(P2.shape.rect(1.55, 1.25), (P) => {
      P.gradient('#523d2e', '#3b2b20');
      P.deboss((rg) => { rg.lineWidth = 0.035; rg.strokeRect(-0.65, 0.12, 1.3, 0.96); }, { depth: 0.8 });
      P.felt(0.5);
    }, { x: x - w * 0.41, z: z + d * 0.25, yaw: 0.35, level: true, sight: false });
    shoeBox.group.position.y = deckY;
    shoeBox.group.userData.allowOcclusion = true;
    shoeBox.group.userData.dofLabel = '玄关鞋柜';
    shoeBox.group.userData.dofRole = 'setPiece';
    props.push(shoeBox);

    const lampPts = [[-0.68, 0], [0.68, 0], [0.42, 0.48], [-0.42, 0.48]];
    const lampCard = makeCard(lampPts, {
      paper: H.paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 41, back: 'mirror',
      glowColor: '#ffd99e', glow: 1.35,
      paint: (P) => {
        P.gradient('#f2e2c4', '#d6be96');
        P.glow((g) => D.poly(g, [[-0.56, 0.04], [0.56, 0.04], [0.34, 0.42], [-0.34, 0.42]]));
        P.felt(0.45);
      },
    });
    lampCard.position.set(x + 0.3, deckY + 3.5, z - 1.6);
    lampCard.userData.allowOcclusion = true;
    lampCard.userData.dofLabel = '室内纸吊灯';
    lampCard.userData.dofRole = 'setPiece';
    H.scene.add(lampCard);
    H.glowing(lampCard);
    props.push({ group: lampCard });
  }

  const setVisible = (v) => {
    floor.group.visible = v;
    backWall.group.visible = v;
    if (leftWing) leftWing.group.visible = v;
    if (rightWing) rightWing.group.visible = v;
    for (const p of props) p.group.visible = v;
  };

  return { floor, backWall, leftWing, rightWing, props, deckY, setVisible, doorHinge };
}


// ---------------------------------------------------------------------------------------------------------------
// v3 additions
// ---------------------------------------------------------------------------------------------------------------

/**
 * The upper storey over the room's back wall: weatherboard, a tiled roof, one window. The window can hold the old
 * mother's shadow and her pinwheel (which only turns when told to).
 *   set({ lit: 0..1, watcher: bool, spin: seconds of turning })
 */
export function createUpperStorey(H, { x = 0, z = 0, w = 12.4, deckY = 0.36, wallH = 4.1, winX = -2.2, seed = 331 } = {}) {
  const T = H.THREE, hh = 3.0, group = new T.Group();
  const pts = P2.fromDrawing((g) => fillU(g, box(-w / 2, 0, w, hh), [[-w / 2 - 0.7, hh - 0.1], [w / 2 + 0.7, hh - 0.1], [w / 2 - 0.9, hh + 1.7], [-w / 2 + 0.9, hh + 1.7]]), { w: w + 2, h: hh + 1.9, res: 40, name: 'upper-storey' });
  const facade = makeCard(pts, {
    paper: H.paper, thickness: 0.1, edgeWidth: 0.06, pxPerUnit: 52, seed, back: 'kraft',
    paint: (P) => {
      P.gradient('#5f6068', '#4a4c55');
      P.draw((g) => { g.strokeStyle = 'rgba(24,26,34,0.4)'; g.lineWidth = 0.035; for (let y = 0.3; y < hh; y += 0.3) { g.beginPath(); g.moveTo(-w / 2, y); g.lineTo(w / 2, y); g.stroke(); } });
      P.layer((g) => fillU(g, [[-w / 2 - 0.7, hh - 0.1], [w / 2 + 0.7, hh - 0.1], [w / 2 - 0.9, hh + 1.7], [-w / 2 + 0.9, hh + 1.7]]), C.roofDark, { depth: 0.9 });
      P.draw((g) => { g.strokeStyle = 'rgba(12,14,20,0.5)'; g.lineWidth = 0.03; for (let k = 0; k < 5; k++) { const y = hh + 0.15 + k * 0.33; g.beginPath(); g.moveTo(-w / 2 - 0.5 + k * 0.3, y); g.lineTo(w / 2 + 0.5 - k * 0.3, y); g.stroke(); } });
      P.layer((g) => fillU(g, box(winX - 1.25, 0.55, 2.5, 2.0)), C.timber, { depth: 0.7 });
      P.layer((g) => fillU(g, box(winX - 1.1, 0.7, 2.2, 1.7)), '#191a20', { depth: 0.5 });
      P.felt(0.5);
    },
  });
  group.add(facade);
  const pane = makeCard(P2.shape.rect(2.2, 1.7), {
    paper: H.paper, thickness: 0.03, edgeWidth: 0, pxPerUnit: 70, seed: seed + 3, glowColor: '#e8b872', glow: 1.2,
    paint: (P) => {
      P.gradient('#f0cf96', '#d9a860');
      P.glow((gc) => { gc.fillStyle = '#fff'; gc.fillRect(-1.1, 0, 2.2, 1.7); });
      P.draw((g) => { g.fillStyle = '#3a2c22'; g.fillRect(-0.03, 0, 0.06, 1.7); g.fillRect(-1.1, 0.82, 2.2, 0.06); });
    },
  });
  pane.position.set(winX, 0.7, 0.07);
  group.add(pane);
  // her shadow on the paper: the bun, the hunched shoulders, one fist holding the stick
  const shadowPts = P2.fromDrawing((g) => fillU(g, sp([[-0.62, 0, 1], [0.62, 0, 1], [0.6, 0.5], [0.42, 0.78], [0.14, 0.86], [-0.14, 0.86], [-0.42, 0.78], [-0.6, 0.5]], 4), ell(0.02, 1.08, 0.27, 0.3), ell(0.1, 1.4, 0.13, 0.11),
    cap(0.5, 0.4, 0.78, 0.74, 0.07, 0.06), cap(0.78, 0.7, 0.8, 1.42, 0.022)), { w: 2.0, h: 1.7, res: 90, name: 'window-watcher' });
  const watcher = makeCard(shadowPts, { paper: H.paper, thickness: 0.02, edgeWidth: 0, pxPerUnit: 90, seed: seed + 5, paint: (P) => { P.fill('#0b0a0c'); } });
  watcher.position.set(winX - 0.2, 0.7, 0.1);
  const wheelPts = P2.fromDrawing((g) => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, c = Math.cos(a), s2 = Math.sin(a), q = (px, py) => [px * c - py * s2, 0.34 + px * s2 + py * c]; fillU(g, [q(0, 0), q(0.3, 0.02), q(0.3, 0.16), q(0.1, 0.14)]); } fillU(g, ell(0, 0.34, 0.06)); }, { w: 0.8, h: 0.7, res: 110, name: 'window-pinwheel' });
  const wheel = makeCard(wheelPts, { paper: H.paper, thickness: 0.02, edgeWidth: 0, pxPerUnit: 110, seed: seed + 7, paint: (P) => { P.fill('#0b0a0c'); } });
  wheel.position.set(0, -0.34, 0);
  const rotor = new T.Group(); rotor.position.set(winX + 0.6, 0.7 + 1.42, 0.115); rotor.add(wheel);
  group.add(watcher, rotor);
  const light = new T.PointLight('#f0c080', 0, 9); light.position.set(winX, 1.5, 1.4); group.add(light);
  const handle = H.popup(null, null, { node: group, height: hh + 1.7, x, z, yaw: 0, level: true, sight: false });
  handle.group.position.y = deckY + wallH;
  handle.group.userData.allowOcclusion = true; handle.group.userData.dofLabel = '二楼与窗'; handle.group.userData.dofRole = 'backdrop';
  H.glowing(handle.group);
  const set = ({ lit = 0.5, watcher: on = false, spin = 0 } = {}) => {
    watcher.visible = rotor.visible = !!on;
    rotor.rotation.z = spin * 3.2;
    handle.group.traverse((o) => o.userData?.setGlow?.(1.25 * lit));
    light.intensity = 1.6 * lit;
  };
  set({});
  return { handle, set, windowPos: [x + winX, deckY + wallH + 1.55, z + 0.1] };
}

/** Rain as thin paper threads: every thread's place is a pure function of film time. update(t, amount 0..1) */
export function createRain(H, { x0 = -20, x1 = 40, z0 = -10, z1 = 14, top = 15, count = 520, seed = 5, slant = 0.22 } = {}) {
  const T = H.THREE, r = P2.rng(seed);
  const geo = new T.PlaneGeometry(0.028, 1);
  const mat = new T.MeshBasicMaterial({ color: '#c9d6ee', transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide, fog: false });
  const mesh = new T.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.renderOrder = 4;
  mesh.userData.dofRole = 'ignore'; mesh.userData.allowOcclusion = true;
  const seeds = Array.from({ length: count }, () => [r(), r(), r(), 0.7 + r() * 0.6, 0.6 + r() * 0.9]);
  const m = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -slant)), v = new T.Vector3(), sc = new T.Vector3();
  H.scene.add(mesh);
  return {
    mesh,
    update(t, amount = 1) {
      mesh.visible = amount > 0.01; if (!mesh.visible) return;
      mat.opacity = 0.34 * amount;
      for (let i = 0; i < count; i++) {
        const [a, b, c, sp0, len] = seeds[i], fall = (c + t * sp0 * 1.25) % 1;
        const y = top * (1 - fall);
        v.set(x0 + a * (x1 - x0) + (top - y) * slant, y, z0 + b * (z1 - z0)); sc.set(1, len, 1);
        m.compose(v, q, sc); mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * The grave on the river bank: a dark pit, the rolled mat laid in it, and the earth that goes back on top.
 *   set({ mat: bool (the mat is in the pit), fill: 0..1 (earth shovelled in), squash: 0..1 (beaten flat), jolt })
 */
export function createBurial(H, { x = 23.2, z = 2.2, seed = 961 } = {}) {
  const T = H.THREE, r = P2.rng(seed), group = new T.Group();
  const flat = (card, y) => { const g = new T.Group(); card.rotation.x = -Math.PI / 2; g.add(card); g.position.y = y; return g; };
  const pitPts = P2.roughen(sp([[-1.9, 0], [-1.5, 0.62], [0, 0.78], [1.5, 0.66], [1.95, 0], [1.5, -0.66], [0, -0.8], [-1.5, -0.62]], 5), r);
  const pit = makeCard(pitPts, { paper: H.paper, thickness: 0.02, edgeWidth: 0, pxPerUnit: 60, seed, folds: [], contact: false, paint: (P) => { P.gradient('#17130f', '#0d0b09'); P.innerShade('#000000', { alpha: 0.6, blurPx: 16 }); } });
  group.add(flat(pit, 0.03));
  const mat = createBodyBundle(H, seed + 2); mat.rotation.x = -Math.PI / 2;
  const matG = new T.Group(); matG.add(mat); matG.position.y = 0.1; matG.rotation.y = 0.08;
  group.add(matG);
  // the spoil heap beside the pit, and the earth over her
  const earth = (w, h, sd) => makeCard(P2.roughen(P2.shape.mound(P2.rng(sd), { w, h, lobes: 4, depth: 0.08 }), P2.rng(sd + 1)), {
    paper: H.paper, thickness: 0.09, edgeWidth: 0.05, pxPerUnit: 70, seed: sd, back: 'mirror',
    paint: (P) => { P.gradient('#5a4a3a', '#3b3026'); P.marks('dot', { color: '#201811', alpha: 0.45, size: 0.035, density: 1.4 }); P.marks('dot', { color: '#8a7860', alpha: 0.35, size: 0.02, density: 0.8 }); P.felt(0.5); },
  });
  const heap = earth(2.3, 1.0, seed + 5); heap.position.set(-2.3, 0, -0.7);
  const cover = earth(3.9, 0.95, seed + 8); cover.position.set(0, 0, 0.5);
  const coverFlat = flat(earth(3.9, 1.5, seed + 11), 0.14); coverFlat.children[0].position.z = 0.75;
  group.add(heap, cover, coverFlat);
  group.position.set(x, 0, z);
  group.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  group.userData.dofLabel = '埋尸坑'; group.userData.dofRole = 'heroProp'; group.userData.allowOcclusion = true;
  H.scene.add(group);
  const set = ({ mat: on = false, fill = 0, squash = 0, jolt = 0 } = {}) => {
    group.visible = true; matG.visible = !!on && fill < 0.98;
    heap.scale.set(1, Math.max(0.02, 1 - 0.8 * fill), 1);
    cover.visible = fill > 0.02; cover.scale.set(0.5 + 0.5 * fill, Math.max(0.02, fill * (1 - 0.45 * squash) - 0.05 * jolt), 1);
    coverFlat.visible = fill > 0.5;
  };
  set({});
  return { group, set, pos: [x, 0.5, z] };
}
