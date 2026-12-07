// projects/red-nails/sheets/street_night.js
// Sheet 1 (`street_night`, 0.0 - 40.0s, Bars 0-16, Act 1 `act1_commute`) v2 Director's Cut:
// Exhausted man trudges down a damp suburban night street. As his monologue introduces his suffocating family,
// three roadside apartment TV/window screens click ON brightly behind crisp pitch-black shadow silhouettes
// (nagging wife, TV-addicted gaming son, bullied demented old mother), ending at the embossed 《寻人启事》 poster.

import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { makeCard } from '../papercraft/lib/paperkit-3d.js';
import { createCinema, createCyclorama } from '../papercraft/lib/paper-cinema.js';
import { createLife } from '../papercraft/lib/paper-life.js';
import { createFilm, pulse } from '../papercraft/lib/paper-film.js';
import { createHarness } from '../harness.js';
import { PLAN, LINES, FLATS, GAIN, PALETTE as C } from '../plan.js';
import { SCORE } from '../score.js';
import { roadZ, MEM_BOX_POS, manStreetAt, shotsStreetNight } from '../shots.js';
import {
  NOIR_MOODS,
  createMan,
  createMissingPosterPole,
  makeSuburbanBlock,
  makeShrubFactory,
  makeDeadTreeFactory,
} from '../cast.js';

const D = P2.draw2;
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };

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
    wings: { pairs: 2, spreadX: 24, zStart: -11, zStep: 11, width: 12, height: 16 },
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
   * High-contrast Lit Television / Window Shadow-Play Screen:
   * - Dark CRT bezel casing (2.8 x 2.35) mounted on a low wall plinth;
   * - Standby dark glass card when off;
   * - Bright self-luminous glowing phosphor screen + scanlines + crisp PITCH-BLACK (#07080c) shadow puppet figures
   *   directly in front of the glowing phosphor so when the TV clicks ON, the black silhouettes read razor-sharp!
   */
  const makeLitShadowTV = (pos, screenTopCol, screenBotCol, drawBlackShadow, seed) => {
    const group = new H.THREE.Group();
    // Dark concrete plinth + TV/window bezel frame
    const bezel = makeCard(P2.shape.roundedRect(2.85, 3.25, 0.12), {
      paper: H.paper, thickness: 0.12, edgeWidth: 0.06, pxPerUnit: 56, seed, back: 'kraft',
      paint: (P) => {
        P.gradient('#3c404a', '#262930');
        // Dark TV housing & antenna/window trim
        P.layer((g) => {
          g.fillStyle = '#181a20';
          D.rect(g, -1.28, 1.02, 2.56, 2.02, 0.1);
        }, '#181a20', { depth: 0.65 });
        P.deboss((rg) => { rg.lineWidth = 0.04; rg.strokeRect(-1.16, 1.14, 2.32, 1.78); }, { depth: 0.8 });
        P.felt(0.45);
      },
    });
    group.add(bezel);

    // Dark standby CRT screen (shown when TV is off)
    const offScreen = makeCard(P2.shape.roundedRect(2.24, 1.7, 0.08), {
      paper: H.paper, thickness: 0.03, edgeWidth: 0, pxPerUnit: 56, seed: seed + 1,
      paint: (P) => {
        P.gradient('#232833', '#161922');
        P.draw((g) => {
          g.fillStyle = 'rgba(255,255,255,0.06)';
          D.poly(g, [[-0.95, 1.55], [-0.35, 1.55], [-0.75, 0.15], [-1.05, 0.15]]);
        });
      },
    });
    offScreen.position.set(0, 1.18, 0.07);
    group.add(offScreen);

    // Bright Self-Luminous TV Screen with CRT Scanlines + Stark Pitch-Black Shadow Silhouette!
    const litScreen = makeCard(P2.shape.roundedRect(2.24, 1.7, 0.08), {
      paper: H.paper, thickness: 0.035, edgeWidth: 0, pxPerUnit: 84, seed: seed + 2,
      glowColor: screenBotCol, glow: 1.85,
      paint: (P) => {
        P.gradient(screenTopCol, screenBotCol);
        // Full-screen phosphor glow EXCEPT where the black shadow silhouette blocks the light!
        P.glow((gc) => {
          gc.fillStyle = '#ffffff';
          gc.fillRect(-1.12, 0, 2.24, 1.7);
          gc.fillStyle = '#000000';
          drawBlackShadow(gc);
        });
        P.draw((g) => {
          // Subtle CRT horizontal scanlines
          g.fillStyle = 'rgba(12,14,22,0.16)';
          for (let yy = 0.04; yy < 1.68; yy += 0.07) g.fillRect(-1.12, yy, 2.24, 0.026);
          // Pitch-black shadow-theatre silhouette figures (#06070a)
          g.fillStyle = '#06070a';
          drawBlackShadow(g);
        });
      },
    });
    litScreen.position.set(0, 1.18, 0.085);
    litScreen.visible = false;
    group.add(litScreen);

    const light = new H.THREE.PointLight(screenBotCol, 0, 8.5);
    light.position.set(0, 2.1, 0.95);
    group.add(light);

    const handle = H.popup(null, null, { node: group, height: 3.25, x: pos[0], z: pos[2], yaw: 0, level: true });
    handle.focusY = 2.05;
    H.glowing(handle.group);

    return {
      handle,
      setPower(level, t = 0) {
        const on = level > 0.08;
        litScreen.visible = on;
        offScreen.visible = !on;
        const crtFlicker = 0.88 + 0.12 * Math.sin(t * 23.0 + seed);
        const p = level * crtFlicker;
        litScreen.traverse((o) => o.userData?.setGlow?.(1.9 * p));
        light.intensity = 3.6 * p;
      },
    };
  };

  // Screen 1: Nagging wife waving bills & pointing accusingly
  const tvWife = makeLitShadowTV(MEM_BOX_POS[0], '#ffd996', '#f2a65a', (g) => {
    g.fillRect(-1.12, 0, 2.24, 0.14);
    circle(g, -0.36, 1.24, 0.23);
    circle(g, -0.58, 1.32, 0.11); // tight hair bun
    D.poly(g, [[-0.66, 0.14], [-0.06, 0.14], [-0.18, 1.04], [-0.54, 1.04]]);
    D.poly(g, [[-0.14, 0.94], [0.68, 1.16], [0.64, 1.04], [-0.14, 0.8]]); // sharp pointing arm
    // Floating bill papers in her other hand
    D.poly(g, [[0.42, 0.52], [0.78, 0.64], [0.72, 0.92], [0.36, 0.8]]);
  }, 401);

  // Screen 2: Shut-in son hunched with headset before an arcade screen inside the screen
  const tvSon = makeLitShadowTV(MEM_BOX_POS[1], '#8cf0ff', '#38b6ff', (g) => {
    g.fillRect(-1.12, 0, 2.24, 0.14);
    D.rect(g, 0.34, 0.32, 0.56, 0.84, 0.05); // inner monitor silhouette
    D.rect(g, 0.52, 0.14, 0.18, 0.2, 0.02);
    circle(g, -0.35, 0.98, 0.27); // oversized hood
    D.poly(g, [[-0.82, 0.14], [-0.04, 0.14], [-0.12, 0.84], [-0.68, 0.78]]);
    D.poly(g, [[-0.14, 0.64], [0.22, 0.56], [0.2, 0.46], [-0.16, 0.52]]); // controller hands
  }, 411);

  // Screen 3: Wife towering & shoving the hunched old mother crouched over her bowl on the floor
  const tvMother = makeLitShadowTV(MEM_BOX_POS[2], '#ffd28a', '#e8984a', (g) => {
    g.fillRect(-1.12, 0, 2.24, 0.14);
    // Towering wife on left
    circle(g, -0.48, 1.32, 0.21);
    circle(g, -0.68, 1.38, 0.1);
    D.poly(g, [[-0.74, 0.14], [-0.22, 0.14], [-0.32, 1.12], [-0.64, 1.12]]);
    D.poly(g, [[-0.26, 0.98], [0.25, 0.66], [0.19, 0.56], [-0.3, 0.86]]);
    // Cowering hunched old mother on floor right + spilled bowl
    circle(g, 0.44, 0.66, 0.19);
    D.poly(g, [[0.14, 0.14], [0.82, 0.14], [0.7, 0.56], [0.26, 0.52]]);
    D.poly(g, [[-0.06, 0.14], [0.14, 0.14], [0.18, 0.25], [-0.1, 0.25]]);
  }, 421);

  const tvScreens = [tvWife, tvSon, tvMother];

  const putTree = makeDeadTreeFactory(H, 51);
  const putShrub = makeShrubFactory(H, 61, '#3e473f', '#515c52');
  for (const [x, z, s] of [[-28, -8, 1.1], [-17, -8.2, 0.95], [-8, -8.5, 1.05], [4, -8.4, 1.0], [15, -8.2, 1.1], [26, -7.8, 0.95]]) {
    putTree(x, z, { scale: s });
  }
  const r = P2.rng(707);
  for (let x = -38; x <= 36; x += 3.8) {
    if (Math.abs(x - 6) > 2.4) putShrub(x + (r() - 0.5), -5.6 + (r() - 0.5) * 0.8, { scale: 0.75 + r() * 0.35 });
    if (r() < 0.65) {
      const fg = putShrub(x + 1.2, 5.2 + r() * 3.5, { scale: 0.85 + r() * 0.4 });
      fg.group.userData.allowOcclusion = true;
    }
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
    H.popup(null, null, { node: card, height: 5.6, x: lx, z: -0.7, yaw: 0, level: true });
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
  // Subtle TV click-on foley snaps when each screen illuminates!
  for (const tvT of [12.3, 16.7, 20.4]) {
    H.cue(tvT, () => H.recordFlap({ size: 0.22, up: true, pan: 0.1, distance: 3 }));
  }

  H.onStep((t, dt) => {
    const m = manStreetAt(t);
    man.pose({ ...m, showBriefcase: true, facing: 1 });
    H.mixMood('coldStreet');
    // Click ON each roadside TV shadow-screen crisply as his inner monologue speaks of Wife, Son, and Old Mother
    const powers = [
      pulse(12.2, 17.8, t, 0.35),
      pulse(16.6, 22.0, t, 0.35),
      pulse(20.2, 29.2, t, 0.35),
    ];
    tvScreens.forEach((tv, idx) => tv.setPower(powers[idx], t));
    life.setNight(1);
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsStreetNight() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'street_night', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema, score: SCORE });
}
