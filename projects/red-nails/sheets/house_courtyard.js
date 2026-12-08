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
import {
  CORPSE_POS,
  TV_RIG_POS,
  SON_SEAT_POS,
  MOTHER_HALL_POS,
  GRAVE_POS,
  T_FOUND,
  manAct23At,
  wifeAct2At,
  motherClock,
  burialAt,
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
  createUpperStorey,
  createRain,
  createBurial,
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
    wings: false,          // the side flats stood in the reed bank and the reeds grew through them
  });

  // 2. Richly Furnished Family Home Interior (x: -10.5..1.9, z: -4.4..2.4, deckY = 0.36)
  buildCutawayRoom(H, {
    x: -4.3, z: -1.0, w: 12.4, d: 6.8, wallH: 4.1,
    leftWall: true, rightWall: false, furnish: true, tableOffsetX: 2.1, seed: 311,
  });

  H.lamp(MOTHER_HALL_POS[0], 3.1, MOTHER_HALL_POS[2] + 0.8, 1.15, 7.5);

  const tvRig = createGamingTVRig(H, {
    x: TV_RIG_POS[0], y: 0.36, z: TV_RIG_POS[2], yaw: 0.58, seed: 661,
  });

  // the storey above, and the window she will be standing at when he looks back from the river
  const upper = createUpperStorey(H, { x: -4.3, z: -1.0 - 3.4 + 0.02, w: 12.4, winX: 2.1, seed: 331 });

  makeSuburbanBlock(H, { x: -16.5, z: -10, yaw: 0.18, w: 5.8, wallH: 4.5, wall: '#5e626b', lit: false, seed: 51 });
  makeSuburbanBlock(H, { x: 8.5, z: -11.5, yaw: -0.15, w: 6.0, wallH: 4.6, wall: '#585c64', lit: true, seed: 55 });

  const putTree = makeDeadTreeFactory(H, 63);
  const putShrub = makeShrubFactory(H, 73, '#434f41', '#596655');
  const putReed = makeReedFactory(H, 83);

  for (const [x, z, s] of [[-13.5, -5.5, 1.05], [3.5, -8.5, 1.15], [13, -7, 1.0], [17, -9, 1.1], [28, -8, 0.95]]) {
    putTree(x, z, { scale: s });
  }
  for (const [x, z, s] of [[8.6, 1.2, 0.95], [9.8, 3.4, 0.85], [12.5, -2.5, 0.85], [-12.5, -2.2, 1.0], [6.0, -2.6, 1.0]]) {
    const sh = putShrub(x, z, { scale: s });
    sh.group.userData.allowOcclusion = true;
  }

  // the two bushes she is lying behind: the wife pulls them down at T_FOUND
  const revealBushes = [[4.25, 4.2, 1.25], [6.0, 4.15, 1.12]].map(([x, z, scale]) => {
    const b = putShrub(x, z, { scale, level: true, yaw: Math.PI });
    b.group.userData.allowOcclusion = true; b.group.userData.dofLabel = '遮住她的灌木'; b.group.userData.dofRole = 'setPiece';
    H.cue(T_FOUND - 0.15, () => H.fold(b, false));
    return b;
  });

  const girl = createLittleGirl(H, { flatOnGround: true, seed: 601 });
  girl.root.position.set(CORPSE_POS[0], 0, CORPSE_POS[2]);
  girl.root.rotation.y = Math.PI / 2;      // lying along the bushes, her head toward the house
  H.scene.add(girl.root);

  const r = P2.rng(808);
  const reeds = [];
  for (let i = 0; i < 34; i++) {
    const rx = 17.5 + r() * 15, rz = -6.0 + r() * 7.8;
    if (Math.hypot(rx - GRAVE_POS[0], rz - GRAVE_POS[2]) < 3.4) continue;
    if (rz > 0.6 && rx < 27.5) continue;
    const rd = putReed(rx, rz, { scale: 0.85 + r() * 0.4 });
    rd.group.userData.allowOcclusion = true;
    reeds.push(rd);
  }
  const burial = createBurial(H, { x: GRAVE_POS[0], z: GRAVE_POS[2], seed: 961 });
  const rain = createRain(H, { x0: -14, x1: 36, z0: -8, z1: 13, top: 15, count: 620, seed: 17 });

  // 3. Puppets: Man, Wife, Son, and Unmistakably Demented Old Mother
  const man = createMan(H, 111);
  const wife = createWife(H, 211);
  const son = createSon(H, 311);
  const mother = createOldMother(H, 411);
  H.scene.add(man.root, wife.root, son.root, mother.root);

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 47, wind: [0.95, 0.35] });
  life.motes({ count: 56, rise: false, glow: false, colors: ['#aebad0', '#8492ab'], day: 0.35, night: 0.95 });

  for (let st = A.act3_disposal + 1.0; st < A.act3_disposal + 13.2; st += 1.2) {
    H.cue(st, () => H.recordStep({ surface: 'grass', foot: Math.round(st) & 1, pan: 0.15 }));
  }

  H.onStep((t, dt) => {
    const inAct3 = t >= A.act3_disposal, u = t - A.act2_courtyard, v = t - A.act3_disposal;
    if (!inAct3) H.mixMood('tenseHouse', 'rainMidnight', smooth(A.act2_courtyard + 36, A.act2_courtyard + 45, t));
    else H.mixMood('rainMidnight');
    rain.update(t, inAct3 ? 1 : 0);
    tvRig.update(t, !inAct3);
    girl.root.visible = !inAct3;

    const m = manAct23At(t);
    man.pose({ ...m, t });

    wife.root.visible = !inAct3;
    if (!inAct3) wife.pose({ ...wifeAct2At(t), t });

    son.root.visible = !inAct3;
    if (!inAct3) {
      son.pose({
        x: SON_SEAT_POS[0], y: 0.36, z: SON_SEAT_POS[2], yaw: -0.35, facing: -1, sit: 1, playTime: t,
        lookUp: 0.35 * pulse(A.act2_courtyard + 29.4, A.act2_courtyard + 32.2, t, 0.5),
      });
    }

    // she is in the lit room the whole time. Her pinwheel stops when the scream comes; so does she.
    mother.root.visible = !inAct3;
    if (!inAct3) {
      const still = smooth(43.4, 43.9, u);
      mother.pose({
        x: MOTHER_HALL_POS[0], y: 0.36, z: MOTHER_HALL_POS[2], yaw: -0.12, crouch: 0.58, hunch: 0.92,
        showPinwheel: true, senileTime: 0.001 + motherClock(t), spin: motherClock(t), headTurn: 0.3 * still, headTilt: -0.05 * still,
      });
    }
    upper.set({ lit: inAct3 ? 0.95 : 0.3, watcher: inAct3, spin: inAct3 ? Math.max(0, v - 28.2) : 0 });

    const b = burialAt(t);
    burial.group.visible = inAct3;
    if (inAct3) {
      burial.set(b);
      for (const rd of reeds) rd.group.rotation.z = 0.05 * b.jolt * Math.sin(t * 40 + rd.group.position.x);
    }

    life.setNight(inAct3 ? 1.0 : 0.45);
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsHouseCourtyard() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'house_courtyard', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema });
}
