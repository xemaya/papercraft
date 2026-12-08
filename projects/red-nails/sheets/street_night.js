// projects/red-nails/sheets/street_night.js
// Sheet 1 (`street_night`, 0.0 - 40.0s, Bars 0-16, Act 1 `act1_commute`) v2 Director's Cut:
// Exhausted man trudges down a damp suburban night street. As his monologue introduces his suffocating family,
// three roadside apartment TV/window screens click ON brightly behind crisp pitch-black shadow silhouettes
// (nagging wife, TV-addicted gaming son, bullied demented old mother), ending at the embossed 《寻人启事》 poster.

import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { makeCard } from '../papercraft/lib/paperkit-3d.js';
import { createCinema, createCyclorama } from '../papercraft/lib/paper-cinema.js';
import { createLife } from '../papercraft/lib/paper-life.js';
import { createFilm, smooth } from '../papercraft/lib/paper-film.js';
import { createHarness } from '../harness.js';
import { PLAN, LINES, FLATS, GAIN, PALETTE as C } from '../plan.js';
import { roadZ, MEM_BOX_POS, TV_ON, manStreetAt, shotsStreetNight } from '../shots.js';
import {
  NOIR_MOODS,
  createMan,
  createMissingPosterPole,
  makeSuburbanBlock,
  makeShrubFactory,
  makeDeadTreeFactory,
  fillU, sp, cap, ell, box,
} from '../cast.js';

const D = P2.draw2;

export function buildStreetNight() {
  const H = createHarness({
    bounds: { x0: -46, x1: 46, z0: -44, z1: 36 },
    ground: C.asphaltDark,
    stock: C.stockCold,
    moods: NOIR_MOODS,
    mood: 'coldStreet',
    standing: true,
    autoOpen: false,
    roam: true,
    crossTurn: 32,
    view: { yaw: 10, pitch: 34, dist: 30, target: [-10, 2.3, -1.2] },
  });

  // 1. Damp suburban asphalt street, concrete sidewalk & rainwater puddles
  const roadPts = Array.from({ length: 47 }, (_, i) => {
    const x = -46 + i * 2;
    return [x, roadZ(x)];
  });
  const curbPts = roadPts.map(([x, z]) => [x, z - 2.3]);
  H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, drifts }) => {
    washes([C.asphalt, C.asphaltDark, '#555d69']);
    torn(bandOf(curbPts, 1.8), C.sidewalk);
    torn(bandOf(roadPts, 2.35), '#3c424c');
    g.fillStyle = 'rgba(222,218,208,0.42)';
    for (let x = -40; x <= 38; x += 5.5) {
      g.fillRect(X(x), Z(roadZ(x)) - 0.08 * ppu, 2.4 * ppu, 0.16 * ppu);
    }
    drifts((px, py) => {
      g.fillStyle = r() < 0.5 ? 'rgba(30,36,46,0.38)' : 'rgba(195,198,206,0.28)';
      g.beginPath(); g.arc(px, py, (0.08 + r() * 0.14) * ppu, 0, Math.PI * 2); g.fill();
    }, { n: 5400 });
    g.fillStyle = 'rgba(110,130,160,0.28)';
    for (const [px, pz, rw] of [[-16, 1.5, 1.4], [-7, 0.8, 1.8], [3.5, 1.4, 1.5], [12, 1.0, 1.3]]) {
      g.beginPath(); g.ellipse(X(px), Z(pz), rw * ppu, rw * 0.45 * ppu, 0.08, 0, Math.PI * 2); g.fill();
    }
  });

  createCyclorama(H, {
    preset: 'nightSky',
    center: [0, -4],
    radius: 38,
    arcDeg: 196,
    segments: 9,
    height: 27,
  });

  for (const [x, z, yaw, w, wallH, wall, lit, seed] of [
    [-22, -10.5, 0.12, 6.2, 4.8, '#666b75', true,  21],
    [-12, -11.2, 0.04, 6.8, 5.2, '#5d626c', false, 23],
    [-1,  -11.5, -0.05, 6.4, 4.6, '#6b6f78', true,  25],
    [10,  -10.8, -0.12, 6.0, 5.0, '#595e68', true,  27],
    [21,  -10.2, -0.2, 5.8, 4.4, '#656972', false, 29],
  ]) {
    makeSuburbanBlock(H, { x, z, yaw, w, wallH, wall, lit, seed });
  }

  /**
   * A junked television left on the kerb: when it clicks on, a burst of snow, then a shadow play in two frames.
   * frames: [drawA, drawB], each (g) => fills the black figures in screen units (x -1.12..1.12, y 0..1.7).
   */
  const SW = 2.24, SH = 1.7;
  const makeShadowTV = (label, pos, top, bot, frames, seed, { tilt = 0 } = {}) => {
    const group = new H.THREE.Group();
    const casePts = P2.fromDrawing((g) => {
      fillU(g, sp([[-1.5, 0.34, 1], [1.5, 0.34, 1], [1.56, 1.4], [1.5, 2.72], [1.3, 2.86], [-1.3, 2.86], [-1.5, 2.72], [-1.56, 1.4]], 5),
        box(-1.3, 0, 0.2, 0.4), box(1.1, 0, 0.2, 0.4), cap(-0.3, 2.8, -1.05, 3.9, 0.035, 0.03), cap(0.2, 2.8, 0.75, 3.75, 0.035, 0.03), ell(-0.05, 2.9, 0.3, 0.14));
    }, { w: 3.4, h: 4.1, res: 60, name: 'crt-case' });
    const bezel = makeCard(casePts, {
      paper: H.paper, thickness: 0.14, edgeWidth: 0.06, pxPerUnit: 64, seed, back: 'kraft',
      paint: (P) => {
        P.gradient('#4b4439', '#2e2a26');
        P.layer((g) => fillU(g, sp([[-1.26, 0.74, 1], [0.92, 0.74, 1], [0.98, 1.6], [0.92, 2.6, 1], [-1.26, 2.6, 1], [-1.32, 1.6]], 5)), '#15161b', { depth: 0.8 });
        P.layer((g) => fillU(g, ell(1.24, 2.3, 0.14), ell(1.24, 1.9, 0.14)), '#8f866f', { depth: 0.6 });
        P.draw((g) => {
          g.strokeStyle = 'rgba(20,18,16,0.7)'; g.lineWidth = 0.03;
          for (let y = 0.8; y < 1.6; y += 0.09) { g.beginPath(); g.moveTo(1.1, y); g.lineTo(1.38, y); g.stroke(); }
          g.beginPath(); g.moveTo(1.24, 2.3); g.lineTo(1.31, 2.38); g.moveTo(1.24, 1.9); g.lineTo(1.16, 1.96); g.stroke();
          g.strokeStyle = 'rgba(190,170,130,0.35)'; g.lineWidth = 0.025; g.beginPath(); g.moveTo(-1.4, 0.56); g.lineTo(1.4, 0.56); g.stroke();
          g.fillStyle = 'rgba(120,70,40,0.35)'; fillU(g, ell(-1.1, 0.5, 0.3, 0.1), ell(0.6, 2.75, 0.4, 0.06));
        });
        P.felt(0.5);
      },
    });
    group.add(bezel);
    const screenPts = sp([[-SW / 2, 0, 1], [SW / 2, 0, 1], [SW / 2 + 0.04, SH / 2], [SW / 2, SH, 1], [-SW / 2, SH, 1], [-SW / 2 - 0.04, SH / 2]], 5);
    const screen = (o) => { const c = makeCard(screenPts, { paper: H.paper, thickness: 0.035, edgeWidth: 0, seed: seed + 1, ...o }); c.position.set(-0.17, 0.82, 0.09); group.add(c); return c; };
    const offScreen = screen({ pxPerUnit: 56, paint: (P) => { P.gradient('#232833', '#14171f'); P.draw((g) => { g.fillStyle = 'rgba(255,255,255,0.07)'; fillU(g, [[-0.95, 1.55], [-0.35, 1.55], [-0.75, 0.15], [-1.05, 0.15]]); }); } });
    const lit = frames.map((drawShadow, k) => screen({
      pxPerUnit: 150, seed: seed + 2 + k, glowColor: bot, glow: 1.85,
      paint: (P) => {
        P.gradient(top, bot);
        P.glow((gc) => { gc.fillStyle = '#ffffff'; gc.fillRect(-1.2, 0, 2.4, SH); gc.fillStyle = '#000000'; drawShadow(gc); });
        P.draw((g) => {
          const v = g.createRadialGradient(0, SH / 2, 0.3, 0, SH / 2, 1.5); v.addColorStop(0, 'rgba(255,255,255,0.16)'); v.addColorStop(1, 'rgba(40,20,0,0.3)');
          g.fillStyle = v; g.fillRect(-1.2, 0, 2.4, SH);
          g.fillStyle = 'rgba(12,14,22,0.13)'; for (let yy = 0.02; yy < SH; yy += 0.05) g.fillRect(-1.2, yy, 2.4, 0.018);
          g.fillStyle = '#06070a'; drawShadow(g);
        });
      },
    }));
    const rs = P2.rng(seed + 9);
    const snow = screen({
      pxPerUnit: 90, seed: seed + 5, glowColor: '#dfe6f2', glow: 0.5,
      paint: (P) => {
        P.fill('#8f959f');
        P.glow((gc) => { gc.fillStyle = '#ffffff'; gc.fillRect(-1.2, 0, 2.4, SH); });
        P.draw((g) => { for (let n = 0; n < 2600; n++) { g.fillStyle = rs() < 0.5 ? 'rgba(10,12,18,0.75)' : 'rgba(250,250,255,0.8)'; g.fillRect(-1.12 + rs() * 2.24, rs() * SH, 0.03 + rs() * 0.05, 0.016); } g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(-1.2, 0.74, 2.4, 0.08); });
      },
    });
    const light = new H.THREE.PointLight(bot, 0, 9);
    light.position.set(0, 1.9, 1.2);
    group.add(light);
    group.rotation.z = tilt;
    const handle = H.popup(null, null, { node: group, height: 3.3, x: pos[0], z: pos[2], yaw: 0, level: true });
    handle.group.userData.dofLabel = label; handle.group.userData.dofRole = 'backdrop'; handle.focusY = 1.7;
    H.glowing(handle.group);
    return {
      handle,
      /** level 0..1; since = seconds since it clicked on (the first 0.45 s is snow) */
      setPower(level, t = 0, since = 9) {
        const on = level > 0.08, noise = on && since < 0.45;
        handle.group.userData.dofRole = on ? 'heroProp' : 'backdrop';
        const k = Math.floor(t * 2.4 + seed) % 2;
        lit.forEach((c, n) => { c.visible = on && !noise && n === k; });
        snow.visible = noise; offScreen.visible = !on;
        const p = level * (0.9 + 0.1 * Math.sin(t * 23.0 + seed)) * (noise ? 0.3 + 0.12 * Math.sin(t * 90) : 1);
        group.traverse((o) => o.userData?.setGlow?.(1.9 * p));
        light.intensity = 3.8 * p;
      },
    };
  };

  // the shadow players (all facing as the scene needs; x -1.12..1.12, y 0..1.7)
  const floor = () => box(-1.2, 0, 2.4, 0.12);
  const permHead = (x, y, r, dir) => [ell(x, y, r, r * 1.08), ell(x - dir * r * 0.5, y + r * 0.62, r * 0.6), ell(x + dir * r * 0.1, y + r * 0.9, r * 0.55), ell(x - dir * r * 0.95, y + r * 0.1, r * 0.5), ell(x - dir * r * 0.9, y - r * 0.6, r * 0.42), sp([[x + dir * r * 0.8, y + r * 0.1], [x + dir * r * 1.32, y - r * 0.2], [x + dir * r * 0.85, y - r * 0.3]], 3)];
  const wifeShadow = (g, x, dir, arm) => {   // standing, an arm thrust out with a fistful of bills
    const [sx, sy, ex, ey, hx, hy] = arm.map((v, n) => (n % 2 ? v : x + dir * v));
    fillU(g, ...permHead(x, 1.3, 0.16, dir), box(x - 0.045, 1.04, 0.09, 0.14),
      sp([[x - 0.17, 1.08], [x + 0.17, 1.08], [x + 0.2, 0.7], [x + 0.34, 0.1, 1], [x - 0.34, 0.1, 1], [x - 0.2, 0.7]], 4), cap(sx, sy, ex, ey, 0.055, 0.045), cap(ex, ey, hx, hy, 0.045, 0.038),
      cap(x - dir * 0.14, 1.02, x - dir * 0.26, 0.74, 0.05, 0.04), cap(x - dir * 0.26, 0.74, x - dir * 0.1, 0.62, 0.04, 0.035));
    fillU(g, [[hx - 0.02, hy - 0.02], [hx + dir * 0.2, hy + 0.14], [hx + dir * 0.24, hy + 0.02], [hx + dir * 0.03, hy - 0.1]], [[hx, hy], [hx + dir * 0.14, hy + 0.24], [hx + dir * 0.22, hy + 0.17], [hx + dir * 0.06, hy - 0.04]]);
  };
  // 1. 妻子: bills in her fist, the man at the table with his head in his hand
  const tvWifeFrame = (k) => (g) => {
    fillU(g, floor(), box(-0.02, 1.34, 0.025, 0.4), sp([[-0.2, 1.3], [0.0, 1.46], [0.2, 1.3, 1]], 3));                          // the hanging lamp
    wifeShadow(g, 0.52, -1, k ? [0.12, 0.98, 0.34, 1.22, 0.52, 1.4] : [0.12, 0.98, 0.4, 1.02, 0.66, 1.1]);
    fillU(g, box(-0.86, 0.5, 0.8, 0.05), box(-0.8, 0.1, 0.05, 0.42), box(-0.14, 0.1, 0.05, 0.42), box(-1.02, 0.1, 0.05, 0.5), box(-1.02, 0.36, 0.3, 0.05), box(-1.02, 0.36, 0.05, 0.56));   // table and chair
    fillU(g, sp([[-0.94, 0.4], [-0.66, 0.4], [-0.58, 0.72], [-0.5, 0.96], [-0.66, 1.02], [-0.84, 0.96], [-0.96, 0.7]], 4), ell(-0.5 + (k ? 0.0 : 0.02), 1.02 - (k ? 0.03 : 0), 0.13, 0.14),
      cap(-0.62, 0.9, -0.4, 0.58, 0.05, 0.04), cap(-0.4, 0.58, -0.42, 0.9, 0.04, 0.04), box(-0.3, 0.55, 0.12, 0.09), cap(-0.24, 0.6, -0.24, 0.74, 0.03));
  };
  // 2. 儿子: hunched on the floor in his hood and headphones before a screen
  const tvSonFrame = (k) => (g) => {
    fillU(g, floor());
    fillU(g, sp([[-0.92, 0.12, 1], [-0.24, 0.12, 1], [-0.2, 0.36], [-0.3, 0.74], [-0.5, 0.96], [-0.74, 0.9], [-0.9, 0.6]], 5), ell(-0.36, 1.0 - (k ? 0.015 : 0), 0.19, 0.2), ell(-0.5, 1.02, 0.13, 0.22, 0.2),
      sp([[-0.56, 1.06], [-0.5, 1.26], [-0.3, 1.26], [-0.24, 1.06], [-0.3, 1.2], [-0.5, 1.2]], 3), ell(-0.42, 0.98, 0.075, 0.1),
      cap(-0.34, 0.78, -0.08, 0.56 + (k ? 0.02 : 0), 0.06, 0.05), cap(-0.08, 0.56, 0.12, 0.62 - (k ? 0.02 : 0), 0.05, 0.04), box(0.08, 0.56, 0.16, 0.1),
      cap(-0.3, 0.2, 0.2, 0.34, 0.07, 0.06), cap(0.2, 0.34, 0.32, 0.14, 0.06, 0.05));
    fillU(g, box(0.56, 0.12, 0.44, 0.3), box(0.48, 0.42, 0.6, 0.62), box(0.7, 1.04, 0.02, 0.3), cap(0.71, 1.04, 0.92, 1.32, 0.012));       // his own set on a crate
    fillU(g, cap(-1.0, 0.16, -1.0, 0.36, 0.05), cap(-0.86 + 0.24, 0.17, -0.5, 0.17, 0.05), ell(0.34, 0.16, 0.1, 0.04));   // cans, a bowl
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';                                                            // the lit screen: a hole in the shadow
    g.fillRect(0.53, 0.48, 0.5, 0.5); g.restore();
    g.fillRect(0.56 + (k ? 0.1 : 0.26), 0.56, 0.1, 0.22); g.fillRect(0.56, 0.9, k ? 0.4 : 0.3, 0.04);
  };
  // 3. 老母亲: on the floor over a spilled bowl, the wife above her with a broom
  const tvMotherFrame = (k) => (g) => {
    fillU(g, floor());
    wifeShadow(g, -0.5, 1, k ? [0.12, 0.98, 0.34, 0.84, 0.5, 0.62] : [0.12, 0.98, 0.3, 1.2, 0.34, 1.46]);
    const hx = -0.5 + (k ? 0.5 : 0.34), hy = k ? 0.62 : 1.46;                                                                                 // the broom in her hand
    g.save(); g.translate(hx, hy); g.rotate(k ? -0.5 : 0.35); fillU(g, box(-0.02, -0.3, 0.04, 0.9), sp([[-0.14, -0.3, 1], [0.14, -0.3, 1], [0.2, -0.56, 1], [-0.2, -0.56, 1]], 2)); g.restore();
    const d = k ? 0.03 : 0;
    fillU(g, sp([[0.3, 0.12, 1], [1.0, 0.12, 1], [1.02, 0.36], [0.86, 0.6 - d], [0.62, 0.64 - d], [0.4, 0.46]], 5), ell(0.52, 0.7 - d, 0.14, 0.15), ell(0.62, 0.84 - d, 0.07),
      cap(0.6, 0.52 - d, 0.36, k ? 0.8 : 0.4, 0.045, 0.04), cap(0.36, k ? 0.8 : 0.4, k ? 0.3 : 0.2, k ? 0.98 : 0.24, 0.04, 0.035));
    fillU(g, sp([[-0.02, 0.12, 1], [0.2, 0.12, 1], [0.24, 0.2], [-0.06, 0.2]], 2), ell(0.3, 0.14, 0.06, 0.025), ell(-0.14, 0.14, 0.05, 0.02));   // the bowl knocked over
  };
  const tvWife = makeShadowTV('路边电视1（妻子的怨气）', MEM_BOX_POS[0], '#ffe2a6', '#f2a65a', [tvWifeFrame(0), tvWifeFrame(1)], 401, { tilt: -0.02 });
  const tvSon = makeShadowTV('路边电视2（缩在屏幕前的儿子）', MEM_BOX_POS[1], '#b4f4ff', '#38b6ff', [tvSonFrame(0), tvSonFrame(1)], 411, { tilt: 0.03 });
  const tvMother = makeShadowTV('路边电视3（地上的老母亲）', MEM_BOX_POS[2], '#ffdc9c', '#e8984a', [tvMotherFrame(0), tvMotherFrame(1)], 421, { tilt: -0.015 });

  const tvScreens = [tvWife, tvSon, tvMother];

  const putTree = makeDeadTreeFactory(H, 51);
  const putShrub = makeShrubFactory(H, 61, '#3e473f', '#515c52');
  for (const [x, z, s] of [[-28, -8, 1.1], [-17, -8.2, 0.95], [-8, -8.5, 1.05], [4, -8.4, 1.0], [15, -8.2, 1.1], [26, -7.8, 0.95]]) {
    putTree(x, z, { scale: s });
  }
  const r = P2.rng(707);
  for (let x = -38; x <= 36; x += 4.2) {
    if (Math.abs(x - 6) > 2.6) putShrub(x + (r() - 0.5), -6.2 + (r() - 0.5) * 0.8, { scale: 0.75 + r() * 0.35 });
  }

  for (const lx of [-18.5, -6.5, 17.5]) {
    const lPts = P2.fromDrawing((g) => {
      D.rect(g, -0.14, 0, 0.28, 5.4, 0.04);
      D.rect(g, -0.14, 5.2, 0.9, 0.18, 0.04);
    }, { w: 1.6, h: 5.6, name: 'street-light' });
    const card = makeCard(lPts, {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 46, seed: 80 + Math.abs(Math.round(lx)),
      glowColor: C.streetLamp, glow: 1.2,
      paint: (P) => { P.fill('#454952'); P.glow((g) => D.rect(g, 0.28, 5.16, 0.42, 0.12, 0.03)); },
    });
    const lampH = H.popup(null, null, { node: card, height: 5.6, x: lx, z: -0.7, yaw: 0, level: true });
    lampH.group.userData.dofLabel = '路边街灯';
    lampH.group.userData.dofRole = 'backdrop';
    H.lamp(lx + 0.4, 5.0, -0.3, 0.85, 13);
  }
  createMissingPosterPole(H, { x: 6.0, z: -0.7, seed: 701 });

  const man = createMan(H, 101);
  H.scene.add(man.root);

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 31, wind: [0.65, 0.2] });
  life.motes({ count: 44, rise: false, glow: false, colors: ['#b8c2d4', '#8e99ad'], day: 0.6, night: 0.8 });

  for (let st = 1.2; st < 28.0; st += 1.25) {
    H.cue(st, () => H.recordStep({ surface: 'stone', foot: Math.round(st) & 1, pan: -0.1 }));
  }
  for (const tvT of TV_ON) {
    H.cue(tvT, () => H.recordFlap({ size: 0.22, up: true, pan: 0.1, distance: 3 }));
  }

  H.onStep((t, dt) => {
    const m = manStreetAt(t);
    man.pose({ ...m, showBriefcase: true, facing: 1 });
    H.mixMood('coldStreet');
    // each set clicks on behind him as he names them, and they all stay on: the house follows him down the street
    tvScreens.forEach((tv, idx) => tv.setPower(Math.min(smooth(TV_ON[idx], TV_ON[idx] + 0.3, t), 1 - 0.75 * smooth(34.5, 36.5, t)), t, t - TV_ON[idx]));
    life.setNight(1);
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsStreetNight() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'street_night', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema });
}
