// projects/red-nails/sheets/house_courtyard.js
// Sheet 2 (`house_courtyard`, 40.0 - 115.0s, Bars 16-46) v2 Director's Cut:
// - Act 2 (`act2_courtyard`, 40.0 - 85.0s, 18 bars): Richly furnished East-Asian home interior (shoji lattice windows,
//   side fusuma walls, wall clock, calendar, bookshelf, low tea table, overhead pendant lamp); zero-clipping CRT Gaming TV
//   with live animated arcade fighter silhouettes illuminating the button-mashing Son; courtyard bushes folding open to
//   reveal the dead little girl; dedicated close-up on the Demented Old Mother rocking, drooling-smiling & spinning her
//   tattered paper pinwheel ("嘿嘿……风车转转……好玩呀……").
// - Act 3 (`act3_disposal`, 85.0 - 115.0s, 12 bars): Rain-shoji transition into midnight rain; father hauls the black sack
//   to the riverbank reed marsh while the upstairs frosted window holds a watching silhouette.

import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { makeCard } from '../papercraft/lib/paperkit-3d.js';
import { createCinema, createCyclorama } from '../papercraft/lib/paper-cinema.js';
import { createLife } from '../papercraft/lib/paper-life.js';
import { createFilm, smooth, pulse, lerp } from '../papercraft/lib/paper-film.js';
import { createHarness } from '../harness.js';
import { PLAN, A, LINES, FLATS, GAIN, PALETTE as C } from '../plan.js';
import { SCORE } from '../score.js';
import {
  CORPSE_POS,
  TV_RIG_POS,
  SON_SEAT_POS,
  MOTHER_HALL_POS,
  UPSTAIRS_WIN_POS,
  manAct23At,
  shotsHouseCourtyard,
} from '../shots.js';
import {
  NOIR_MOODS,
  createMan,
  createWife,
  createSon,
  createOldMother,
  createLittleGirl,
  createGamingTVRig,
  buildCutawayRoom,
  makeSuburbanBlock,
  makeShrubFactory,
  makeDeadTreeFactory,
  makeReedFactory,
} from '../cast.js';

export function buildHouseCourtyard() {
  const H = createHarness({
    bounds: { x0: -44, x1: 52, z0: -44, z1: 36 },
    ground: C.courtyard,
    stock: C.stockHouse,
    moods: NOIR_MOODS,
    mood: 'tenseHouse',
    standing: true,
    autoOpen: false,
    roam: true,
    crossTurn: 32,
    view: { yaw: 6, pitch: 22, dist: 17.5, target: [-3.8, 2.0, -0.6] },
  });

  // 1. Printed Ground: Mossy courtyard stones, muddy riverbank trail & dark river water
  const dumpTrail = P2.pathLine([[4.5, 2.8], [11.5, 3.2], [18.0, 2.5], [24.5, 2.2]]);
  H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, drifts, water }) => {
    washes([C.courtyard, C.moss, C.reedMud]);
    water([[18, -32], [48, -32], [48, 16], [25, 8], [21, -4], [17, -16]], {
      colors: ['#2b3b47', '#1d2833'],
      rim: '#7a7568',
      flow: 0.2,
      density: 0.7,
    });
    torn([[-14, -8], [9, -8], [9, 8], [-14, 8]], '#7d7a70');
    torn(bandOf(dumpTrail.pts, 1.35), '#5b5347');
    drifts((px, py) => {
      g.fillStyle = r() < 0.5 ? 'rgba(54,62,48,0.36)' : 'rgba(196,188,170,0.28)';
      g.beginPath(); g.arc(px, py, (0.08 + r() * 0.14) * ppu, 0, Math.PI * 2); g.fill();
    }, { n: 5600 });
    g.fillStyle = '#999488';
    for (const [sx, sz] of [[0.5, 2.2], [2.0, 2.8], [3.5, 3.1], [5.2, 2.9]]) {
      g.beginPath(); g.ellipse(X(sx), Z(sz), 0.45 * ppu, 0.3 * ppu, 0.1, 0, Math.PI * 2); g.fill();
    }
  });

  createCyclorama(H, {
    preset: 'nightSky',
    center: [4, -4],
    radius: 40,
    arcDeg: 196,
    segments: 9,
    height: 27,
    wings: { pairs: 2, spreadX: 26, zStart: -11, zStep: 11, width: 13, height: 16 },
  });

  // 2. Richly Furnished Family Home Interior (x: -10.5..1.9, z: -4.4..2.4, deckY = 0.36)
  // Right wall left open toward courtyard (rightWall: false) so camera & characters move freely between room & yard!
  buildCutawayRoom(H, {
    x: -4.3, z: -1.0, w: 12.4, d: 6.8, wallH: 4.1,
    leftWall: true, rightWall: false, furnish: true, tableOffsetX: 2.1, seed: 311,
  });

  // Warm hallway pool lamp illuminating the Demented Old Mother so her face & spinning pinwheel read crystal-clear!
  H.lamp(MOTHER_HALL_POS[0], 3.1, MOTHER_HALL_POS[2] + 0.8, 1.15, 7.5);

  // Zero-clipping CRT Gaming TV Cabinet & Live Arcade Screen on left tatami (y = 0.36, clear of walls & seated son!)
  const tvRig = createGamingTVRig(H, {
    x: TV_RIG_POS[0], y: 0.36, z: TV_RIG_POS[2], yaw: 0.58, seed: 661,
  });

  // Upstairs frosted window holding the watching Old Mother silhouette for Shot 3.5
  const upstairsSil = H.vellumBox({
    x: UPSTAIRS_WIN_POS[0], z: UPSTAIRS_WIN_POS[2], yaw: 0.08, res: 1.4, w: 2.8, h: 2.5, depth: 0.75,
    pts: P2.shape.rect(2.8, 2.5).map(([x, y]) => [x, y + 4.1]),
    casing: false, hood: false, lampPower: 1.1, lampDist: 10,
    layers: [
      {
        kind: 'cutout',
        pts: P2.shape.rect(2.8, 2.5).map(([x, y]) => [x, y + 4.1]),
        paint: (P) => {
          P.fill('#252220');
          P.layer((g) => {
            g.fillStyle = '#0c0a09';
            g.beginPath(); g.arc(0, 5.35, 0.28, 0, Math.PI * 2); g.fill();
            P2.draw2.poly(g, [[-0.56, 4.2], [0.56, 4.2], [0.42, 5.15], [-0.46, 5.15]]);
          }, '#0c0a09', { depth: 0.7 });
        },
      },
      {
        kind: 'vellum',
        pts: P2.shape.rect(2.2, 1.9).map(([x, y]) => [x, y + 4.35]),
        color: '#d8be8f',
        opacity: 0.78,
        translucency: 1.0,
        glow: 0.78,
        glowColor: '#e0b878',
      },
    ],
  });
  upstairsSil.group.userData.allowOcclusion = true;

  makeSuburbanBlock(H, { x: -16.5, z: -10, yaw: 0.18, w: 5.8, wallH: 4.5, wall: '#5e626b', lit: false, seed: 51 });
  makeSuburbanBlock(H, { x: 8.5, z: -11.5, yaw: -0.15, w: 6.0, wallH: 4.6, wall: '#585c64', lit: true, seed: 55 });

  const putTree = makeDeadTreeFactory(H, 63);
  const putShrub = makeShrubFactory(H, 73, '#434f41', '#596655');
  const putReed = makeReedFactory(H, 83);

  for (const [x, z, s] of [[-13.5, -5.5, 1.05], [3.5, -8.5, 1.15], [13, -7, 1.0], [17, -9, 1.1], [28, -8, 0.95]]) {
    putTree(x, z, { scale: s });
  }
  for (const [x, z, s] of [[2.2, 4.6, 0.85], [6.8, 4.2, 1.0], [8.0, 1.5, 0.95], [11.5, 4.8, 0.85], [-11.8, 4.0, 1.0]]) {
    const sh = putShrub(x, z, { scale: s });
    sh.group.userData.allowOcclusion = true;
  }

  // Story hinge 1: Courtyard bush concealing the dead little girl — folds flat at t = 45.2s
  const revealBush = putShrub(4.7, 4.15, { scale: 1.15, level: true });
  revealBush.group.userData.allowOcclusion = true;
  H.cue(A.act2_courtyard + 5.2, () => H.fold(revealBush, false));

  const girl = createLittleGirl(H, { flatOnGround: true, seed: 601 });
  girl.root.position.set(CORPSE_POS[0], 0, CORPSE_POS[2]);
  H.scene.add(girl.root);

  const r = P2.rng(808);
  for (let i = 0; i < 34; i++) {
    const rx = 18.5 + r() * 14, rz = -5.5 + r() * 13;
    if (Math.hypot(rx - 23.2, rz - 2.2) < 1.8) continue;
    const rd = putReed(rx, rz, { scale: 0.85 + r() * 0.45 });
    rd.group.userData.allowOcclusion = true;
  }
  const coverReed = putReed(23.4, 3.05, { scale: 1.25, startFlat: true });
  coverReed.group.userData.allowOcclusion = true;
  H.cue(A.act3_disposal + 16.8, () => H.fold(coverReed, true));

  const dumpedPts = P2.roughen(P2.shape.mound(P2.rng(99), { w: 2.2, h: 1.25, lobes: 5 }), P2.rng(101));
  const dumpedSack = makeCard(dumpedPts, {
    paper: H.paper, thickness: 0.09, edgeWidth: 0.06, pxPerUnit: 50, seed: 905,
    paint: (P) => { P.gradient('#23262e', '#15171c'); P.felt(0.5); },
  });
  dumpedSack.position.set(23.3, 0.05, 2.2);
  dumpedSack.visible = false;
  H.scene.add(dumpedSack);

  // 3. Puppets: Man, Wife, Son, and Unmistakably Demented Old Mother
  const man = createMan(H, 111);
  const wife = createWife(H, 211);
  const son = createSon(H, 311);
  const mother = createOldMother(H, 411);
  H.scene.add(man.root, wife.root, son.root, mother.root);

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 47, wind: [0.95, 0.35] });
  life.motes({ count: 56, rise: false, glow: false, colors: ['#aebad0', '#8492ab'], day: 0.35, night: 0.95 });

  for (let st = A.act3_disposal + 1.0; st < A.act3_disposal + 16.5; st += 1.35) {
    H.cue(st, () => H.recordStep({ surface: 'grass', foot: Math.round(st) & 1, pan: 0.15 }));
  }

  H.onStep((t, dt) => {
    const inAct3 = t >= A.act3_disposal;
    girl.root.visible = !inAct3;
    dumpedSack.visible = t >= A.act3_disposal + 17.5;

    if (!inAct3) {
      H.mixMood('tenseHouse', 'rainMidnight', smooth(A.act2_courtyard + 34, A.act2_courtyard + 45, t));
    } else {
      H.mixMood('rainMidnight');
    }

    // Live animated arcade game TV screen & flickering cyan PointLight
    tvRig.update(t, !inAct3);

    const m = manAct23At(t);
    const manInside = !inAct3 && m.x < 1.8;
    man.pose({ ...m, y: manInside ? 0.36 : 0 });

    if (!inAct3) {
      const u = t - A.act2_courtyard;
      const inRoom = smooth(13.5, 16.2, u);
      wife.root.visible = true;
      const wx = lerp(3.1, -2.3, inRoom);
      const wz = lerp(3.3, 0.15, inRoom);
      wife.pose({
        x: wx,
        y: wx < 1.8 ? 0.36 : 0,
        z: wz,
        facing: inRoom > 0.5 ? -1 : 1,
        walk: pulse(13.5, 16.2, u, 0.4),
        recoil: pulse(5.0, 13.5, u, 0.6),
        panic: smooth(16.0, 37.5, u),
      });
    } else {
      wife.root.visible = false;
    }

    // Son: cross-legged at (-5.8, 0.36, -0.55) angled cleanly toward the TV cabinet (-7.8, -1.6), vigorous button-mashing!
    son.root.visible = !inAct3;
    if (!inAct3) {
      son.pose({
        x: SON_SEAT_POS[0],
        y: 0.36,
        z: SON_SEAT_POS[2],
        yaw: -0.35,
        facing: -1,
        sit: 1,
        playTime: t,
        lookUp: pulse(A.act2_courtyard + 18.0, A.act2_courtyard + 31.0, t, 0.8) * 0.45,
      });
    }

    // Old Mother: seated in clear warm hallway light (-0.2, 0.36, -1.55), vacantly rocking, head lolling & spinning her paper pinwheel!
    mother.root.visible = !inAct3;
    if (!inAct3) {
      mother.pose({
        x: MOTHER_HALL_POS[0],
        y: 0.36,
        z: MOTHER_HALL_POS[2],
        yaw: -0.12,
        crouch: 0.58,
        hunch: 0.92,
        revealTruth: 0,
        redNails: false,
        showPinwheel: true,
        senileTime: t,
      });
    }

    life.setNight(inAct3 ? 1.0 : 0.45);
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsHouseCourtyard() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'house_courtyard', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema, score: SCORE });
}
