// projects/red-nails/sheets/split_panic.js
// Sheet 3 (`split_panic`, 115.0 - 195.0s, Bars 46-78, 32 bars) v2 Director's Cut:
// - Act 4 (`act4_split`, 115.0 - 155.0s, 16 bars): NO split-screen divider! One contiguous horizontal street-to-home world:
//   Police knock on distant Neighbor #1 -> Lateral Tilt-Shift Track (移轴横移) glides across the yard wall into the living room
//   (parents panicking at window, Son mashing controller before live arcade TV) -> Hard Cut back outside as Police reach
//   next-door Neighbor #2 -> Hard Cut inside as red/blue strobe slashes across the Couple's faces & the Demented Old Mother
//   rocking vacantly with her spinning paper pinwheel -> Hard Cut outside as Police boots & flashlight hit THEIR front gate!
// - Act 5 (`act5_red_nails`, 155.0 - 195.0s, 16 bars): Tight vanity conspiracy -> Man kneels before Old Mother with open
//   crimson lipstick -> Rebuilt Upright 3D Hand & Gold-Crimson Lipstick Hero Stage (Shots 5.3 & 5.4) paints all 5 withered
//   fingernails vivid crimson -> Portrait Close-Up of Old Mother wiggling 10 red nails beside her beaming childlike smile ->
//   thunderous police pounding at the door!

import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { makeCard } from '../papercraft/lib/paperkit-3d.js';
import { createCinema, createCyclorama } from '../papercraft/lib/paper-cinema.js';
import { createLife } from '../papercraft/lib/paper-life.js';
import { createFilm, smooth, pulse, lerp } from '../papercraft/lib/paper-film.js';
import { createHarness } from '../harness.js';
import { PLAN, A, LINES, FLATS, GAIN, PALETTE as C } from '../plan.js';
import {
  COUPLE_WINDOW_POS,
  SON_ACT4_TV_POS,
  MOTHER_ACT4_POS,
  VANITY_ACT5_POS,
  MOTHER_ACT5_POS,
  UPRIGHT_NAIL_POS,
  policeAt,
  shotsSplitPanic,
} from '../shots.js';
import {
  NOIR_MOODS,
  createMan,
  createWife,
  createSon,
  createOldMother,
  createPolice,
  createNeighbor,
  createGamingTVRig,
  createUprightNailStage,
  buildCutawayRoom,
  makeSuburbanBlock,
  makeShrubFactory,
  makeDeadTreeFactory,
} from '../cast.js';

export function buildSplitPanic() {
  const H = createHarness({
    bounds: { x0: -46, x1: 46, z0: -44, z1: 36 },
    ground: C.asphaltDark,
    stock: C.stockCold,
    moods: NOIR_MOODS,
    mood: 'tenseHouse',
    standing: true,
    autoOpen: false,
    roam: true,
    crossTurn: 30,
    view: { yaw: 10, pitch: 16, dist: 14.2, target: [-14.8, 2.2, 0.4] },
  });

  // 1. Contiguous Street-to-Courtyard Ground Sheet
  H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, drifts }) => {
    washes([C.asphalt, C.asphaltDark, '#434a56']);
    torn([[-4.2, -14], [22, -14], [22, 12], [-4.2, 12]], '#6d6558');
    drifts((px, py) => {
      g.fillStyle = r() < 0.5 ? 'rgba(28,34,46,0.36)' : 'rgba(198,192,180,0.26)';
      g.beginPath(); g.arc(px, py, (0.08 + r() * 0.13) * ppu, 0, Math.PI * 2); g.fill();
    }, { n: 5000 });
    g.fillStyle = '#8b887f';
    g.fillRect(X(-26), Z(2.4), 22 * ppu, 0.22 * ppu);
  });

  createCyclorama(H, {
    preset: 'nightSky',
    center: [-2, -4],
    radius: 40,
    arcDeg: 196,
    segments: 9,
    height: 27,
  });

  // 2. Exterior Street & Two Neighbor Houses on Left (x: -17.5 .. -5.0) + Courtyard Stone Gate Post at x = -3.6
  makeSuburbanBlock(H, { x: -15.8, z: -3.2, yaw: 0.04, w: 4.8, d: 3.4, wallH: 4.4, roofH: 1.5, wall: '#5f6470', lit: true, seed: 301 });
  makeSuburbanBlock(H, { x: -9.6,  z: -3.2, yaw: 0.02, w: 4.8, d: 3.4, wallH: 4.5, roofH: 1.6, wall: '#686d78', lit: true, seed: 303 });

  const gatePost = H.popup(P2.shape.rect(1.35, 2.45), (P) => {
    P.gradient('#635f58', '#494640');
    P.layer((g) => {
      g.fillStyle = C.timber;
      g.fillRect(0.22, 0, 0.42, 2.35);
      g.fillStyle = '#d6cfc0';
      g.fillRect(-0.35, 1.65, 0.34, 0.52);
    }, C.timber, { depth: 0.65 });
    P.felt(0.5);
  }, { x: -3.65, z: 1.35, yaw: 0.12, level: true, sight: false });
  gatePost.group.userData.allowOcclusion = true;
  gatePost.group.userData.dofLabel = '院门石柱';
  gatePost.group.userData.dofRole = 'setPiece';

  const putTree = makeDeadTreeFactory(H, 311);
  const putShrub = makeShrubFactory(H, 321, '#3d4740', '#505c53');
  for (const [x, z] of [[-20.8, -8.4], [-12.6, -8.6], [-6.2, -8.0], [13.5, -8.2], [16.5, -2.5]]) putTree(x, z);      // clear of the neighbours' walls and eaves
  for (const [x, z] of [[-19.6, -5.8], [-12.7, -7.4], [-9.6, -8.0], [12.4, -4.8]]) {
    const sh = putShrub(x, z, { scale: 0.9 });
    sh.group.userData.allowOcclusion = true;
  }

  H.lamp(-14.0, 3.2, 2.5, 1.6, 16);
  H.lamp(0.2,   2.8, 0.8, 1.0, 13);
  H.lamp(7.2,   3.1, -0.2, 1.15, 8);

  // the two neighbours' gates on the street: a post, a wooden leaf, a lit paper lantern over each
  const makeGate = (x, seed) => {
    const g = H.popup(P2.shape.rect(2.3, 2.7), (P) => {
      P.gradient('#5d5952', '#45423c');
      P.layer((gg) => { gg.fillStyle = '#4c3a2c'; gg.fillRect(-0.7, 0, 1.4, 2.3); gg.fillStyle = C.timber; gg.fillRect(-0.82, 0, 0.14, 2.5); gg.fillRect(0.68, 0, 0.14, 2.5); gg.fillRect(-0.95, 2.36, 1.9, 0.16); }, C.timber, { depth: 0.65 });
      P.deboss((rg) => { rg.lineWidth = 0.03; for (const xx of [-0.35, 0, 0.35]) { rg.beginPath(); rg.moveTo(xx, 0.1); rg.lineTo(xx, 2.2); rg.stroke(); } }, { depth: 0.6 });
      P.layer((gg) => { gg.fillStyle = '#e9d9b0'; gg.fillRect(0.88, 1.5, 0.2, 0.34); }, '#e9d9b0', { depth: 0.4 });
      P.glow((gc) => gc.fillRect(0.9, 1.52, 0.16, 0.3));
      P.felt(0.5);
    }, { x, z: 0.1, yaw: 0.06, level: true, sight: false });
    g.group.userData.allowOcclusion = true; g.group.userData.dofLabel = '邻居院门'; g.group.userData.dofRole = 'setPiece';
    H.glowing(g.group);
    return g;
  };
  makeGate(-13.0, 351); makeGate(-7.3, 353);

  const cop1 = createPolice(H, 511, { build: 0 });      // the tall one with the torch
  const cop2 = createPolice(H, 521, { build: 1 });      // the heavy one with the notebook: he does the knocking
  const neighbor = createNeighbor(H, 535);
  H.scene.add(cop1.root, cop2.root, neighbor.root);
  // the torch in the back yard, seen from inside through the paper windows
  const yardTorch = new H.THREE.PointLight('#d6e6ff', 0, 7.5);
  H.scene.add(yardTorch);

  // 3. Richly Furnished Family Living Room (x: -2.8 .. +10.0, centered at x = 3.6, z = -0.6, deckY = 0.36)
  const room = buildCutawayRoom(H, {
    x: 3.6, z: -0.6, w: 12.8, d: 7.2, wallH: 4.1,
    leftWall: false, rightWall: true, furnish: true, tableOffsetX: 2.3, seed: 341,
  });

  const leftWindowWall = H.popup(P2.shape.rect(4.8, 1.35), (P) => {
    P.gradient('#6b5340', '#4f3c2e');
    P.deboss((rg) => { rg.lineWidth = 0.04; rg.strokeRect(-2.1, 0.15, 4.2, 0.98); }, { depth: 0.75 });
    P.felt(0.5);
  }, { x: -2.65, z: -0.3, yaw: Math.PI * 0.48, level: true, sight: false });
  leftWindowWall.group.position.y = 0.36;
  leftWindowWall.group.userData.allowOcclusion = true;
  leftWindowWall.group.userData.dofLabel = '左窗矮墙';
  leftWindowWall.group.userData.dofRole = 'setPiece';

  const vanity = H.popup(P2.shape.rect(1.85, 1.55), (P) => {
    P.gradient('#5c4638', '#453328');
    P.layer((g) => {
      g.fillStyle = '#a8bdd1';
      g.fillRect(-0.56, 0.86, 1.12, 0.58);
    }, '#5c4638', { depth: 0.65 });
    P.felt(0.5);
  }, { x: 1.6, z: -2.35, yaw: 0.08, level: true, sight: false });
  vanity.group.position.y = 0.36;
  vanity.group.userData.allowOcclusion = true;
  vanity.group.userData.dofLabel = '梳妆台';
  vanity.group.userData.dofRole = 'setPiece';

  const vanityLipstick = makeCard(P2.shape.rect(0.15, 0.38), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.02, pxPerUnit: 80, seed: 785,
    glowColor: C.crimson, glow: 0.35,
    paint: (P) => {
      P.fill('#1c191d');
      P.layer((g) => { g.fillStyle = C.crimson; g.fillRect(-0.06, 0.22, 0.12, 0.15); }, C.crimson, { depth: 0.5 });
    },
  });
  vanityLipstick.position.set(2.05, 1.24, -2.18);
  vanityLipstick.userData.dofLabel = '梳妆台口红';
  vanityLipstick.userData.dofRole = 'heroProp';
  H.scene.add(vanityLipstick);

  const tvRig = createGamingTVRig(H, { x: 3.4, y: 0.36, z: -2.25, yaw: 0.46, seed: 675 });

  // Rebuilt Upright 3D Sculpted Hand & Gold-Crimson Lipstick Stage (visible solely during Shots 5.3 & 5.4: 170.0 - 182.5s!)
  const uprightNailStage = createUprightNailStage(H, {
    x: UPRIGHT_NAIL_POS[0], y: UPRIGHT_NAIL_POS[1], z: UPRIGHT_NAIL_POS[2], yaw: 0, seed: 801,
  });

  const man = createMan(H, 121);
  const wife = createWife(H, 221);
  const son = createSon(H, 321);
  const mother = createOldMother(H, 421);
  H.scene.add(man.root, wife.root, son.root, mother.root);

  for (const [kt, sz, dist] of [
    [A.act4_split + 1.8, 0.42, 7], [A.act4_split + 2.2, 0.42, 7],
    [A.act4_split + 18.2, 0.58, 4.5], [A.act4_split + 18.55, 0.58, 4.5],
    [A.act5_red_nails + 35.3, 0.85, 2], [A.act5_red_nails + 35.65, 0.85, 2], [A.act5_red_nails + 36.0, 0.88, 2],
  ]) {
    H.cue(kt, () => H.recordFlap({ size: sz, up: true, pan: -0.3, distance: dist }));
  }

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 53, wind: [0.5, 0.15] });
  life.motes({ count: 38, rise: true, glow: false, colors: ['#bfb8aa', '#9299ad'], day: 0.4, night: 0.7 });

  H.onStep((t, dt) => {
    const inAct5 = t >= A.act5_red_nails;
    // Shots 5.3 & 5.4 occupy Bars 68-73 -> 170.0s .. 182.5s (Act 5 + 15.0s .. 27.5s)
    const inNailCloseup = t >= A.act5_red_nails + 15.0 && t < A.act5_red_nails + 27.5;

    const approach = smooth(A.act4_split, A.act4_split + 40.0, t);
    const raidPulse = 0.5 + 0.5 * Math.sin(t * (7.5 + approach * 3.0));
    H.mixMood('tenseHouse', 'policeRaid', lerp(0.25, 0.85, approach));

    if (H.lampLights[0]) {
      H.lampLights[0].position.x = lerp(-15.0, -4.2, approach);
      H.lampLights[0].color.set(raidPulse > 0.5 ? C.crimson : C.policeLightB);
      H.lampLights[0].intensity = inNailCloseup ? 1.2 : lerp(5.5, 9.0, approach);
    }
    if (H.lampLights[1]) {
      H.lampLights[1].color.set(raidPulse > 0.5 ? C.policeLightB : C.crimson);
      const doorPound = inAct5 ? smooth(A.act5_red_nails + 34.5, A.act5_red_nails + 36.0, t) * 5.0 : 0;
      H.lampLights[1].intensity = inNailCloseup ? 0.6 : lerp(1.0, 5.2, approach) + doorPound;
    }

    // Hide living room walls/furniture behind the dedicated dark-velvet macro diorama stage during Shots 5.3 & 5.4
    room.setVisible(!inNailCloseup);
    leftWindowWall.group.visible = !inNailCloseup;
    vanity.group.visible = !inNailCloseup;
    gatePost.group.visible = !inNailCloseup;

    tvRig.root.visible = !inNailCloseup;
    if (!inNailCloseup) tvRig.update(t, true);

    const paintProgress = smooth(A.act5_red_nails + 15.3, A.act5_red_nails + 27.0, t) * 5.0;
    uprightNailStage.setState({
      visible: inNailCloseup,
      paintedCount: paintProgress,
      mode: inNailCloseup ? 'paint' : 'idle',
      trembleTime: t,
    });

    vanityLipstick.visible = !inNailCloseup && t < A.act5_red_nails + 3.0;

    const showPolice = !inAct5 && !inNailCloseup;
    cop1.root.visible = cop2.root.visible = showPolice;
    const u4 = t - A.act4_split;
    neighbor.root.visible = showPolice && u4 >= 17.5 && u4 < 24.0;
    if (showPolice) {
      const P4 = policeAt(t);
      cop1.pose({ ...P4.cop1, t });
      cop2.pose({ ...P4.cop2, t });
      if (neighbor.root.visible) neighbor.pose({ x: lerp(-6.0, -6.5, smooth(17.6, 18.6, u4)), z: 0.75, facing: -1, armN: [lerp(0.1, -1.45, smooth(19.2, 20.2, u4)), 0.1], shrug: 0.5 * pulse(18.4, 19.6, u4, 0.4), nod: 0.1 });
    }
    // their torch goes along the back of the house while the two of them are still whispering
    {
      const u5 = t - A.act5_red_nails, sweep = inAct5 ? Math.max(pulse(3.6, 8.4, u5, 0.6), pulse(28.6, 33.4, u5, 0.6)) : 0;
      const sx = u5 < 15 ? lerp(-1.5, 9.5, smooth(3.6, 8.4, u5)) : lerp(9.5, -1.5, smooth(28.6, 33.4, u5));
      yardTorch.position.set(sx, 2.6 + 0.3 * Math.sin(t * 5), -3.2); yardTorch.intensity = (inNailCloseup ? 0 : 5.5) * sweep;
    }

    man.root.visible = wife.root.visible = son.root.visible = mother.root.visible = !inNailCloseup;
    if (!inNailCloseup) {
      if (!inAct5) {
        // at the window: he holds the frame and watches; she cannot keep still until the lights reach the next house
        const atWin = smooth(16.6, 17.6, u4), pace = Math.sin(t * 1.25) * 0.85 * (1 - atWin), dir = Math.cos(t * 1.25) >= 0 ? 1 : -1;
        man.pose({ x: 0.0, y: 0.36, z: 0.85, facing: -1, hunch: 0.3, armN: [1.05 + 0.04 * Math.sin(t * 3.6), 0.9], nod: -0.05, t });
        wife.pose({
          x: lerp(2.3 + pace, 1.35, atWin), y: 0.36, z: 0.5, facing: atWin > 0.5 ? -1 : dir, walk: 0.7 * (1 - atWin) * Math.abs(Math.cos(t * 1.25)), phase: t * 4,
          panic: lerp(0.6, 1.0, approach), cover: 0.8 * smooth(23.0, 24.0, u4), t,
        });
        son.pose({ x: SON_ACT4_TV_POS[0], y: 0.36, z: SON_ACT4_TV_POS[2], yaw: -0.32, facing: -1, sit: 1, playTime: t, lookUp: 0.3 * pulse(12.8, 14.2, u4, 0.3) });
        mother.pose({
          x: MOTHER_ACT4_POS[0], y: 0.36, z: MOTHER_ACT4_POS[2], yaw: -0.25, crouch: 0.58, hunch: 0.92,
          showPinwheel: true, senileTime: t,
        });
      } else {
        const u = t - A.act5_red_nails;
        const toMom = smooth(7.6, 10.4, u), recoilDoor = smooth(35.0, 36.4, u), kneel = smooth(10.3, 11.2, u) * (1 - smooth(34.4, 35.0, u));
        man.pose({
          x: lerp(lerp(0.75, 5.75, toMom), 4.4, recoilDoor), y: 0.36, z: lerp(lerp(-1.2, 1.25, toMom), 0.2, recoilDoor),
          facing: recoilDoor > 0.3 ? -1 : 1, walk: Math.max(pulse(7.6, 10.4, u, 0.4), pulse(35.0, 36.4, u, 0.3)),
          kneel, reach: 0.8 * kneel, holdLipstick: u >= 3.3 && u < 34.4, hunch: 0.22 + 0.15 * smooth(3.3, 6, u) * (1 - toMom),
          armN: u < 7.6 && u >= 2.6 ? [lerp(0.06, 0.95, pulse(2.6, 5.4, u, 0.5)), 0.8] : null, tremble: kneel * 0.6, t,
        });
        const give = pulse(2.2, 3.5, u, 0.35), toMother = pulse(4.3, 7.5, u, 0.4);
        wife.pose({
          x: lerp(2.6, 2.2, recoilDoor), y: 0.36, z: -1.25,
          facing: recoilDoor > 0.3 ? -1 : toMother > 0.5 || u > 7.5 ? 1 : -1,
          point: Math.max(0.55 * give, 0.9 * toMother), panic: Math.max(0.35 * (1 - give) * (1 - toMother) * (u < 7.5 ? 1 : 0), recoilDoor), cover: 0.7 * smooth(36.2, 37, u), t,
        });
        son.pose({ x: SON_ACT4_TV_POS[0], y: 0.36, z: SON_ACT4_TV_POS[2], yaw: -0.32, facing: -1, sit: 1, playTime: t, lookUp: 0.5 * smooth(35.2, 36, u) });
        const nailsDone = u >= 27.0, give2 = smooth(10.8, 12.0, u) * (nailsDone ? 0 : 1);
        mother.pose({
          x: MOTHER_ACT5_POS[0], y: 0.36, z: MOTHER_ACT5_POS[2], yaw: -0.22, crouch: 0.48, hunch: 0.88,
          redNails: nailsDone, showPinwheel: u < 9.8, senileTime: t, wiggle: t,
          raiseHands: nailsDone ? smooth(27.5, 28.8, u) : 0,
          armL: give2 > 0.02 ? [lerp(0.1, 1.15, give2), lerp(0.25, 0.3, give2), 0.35] : null,
        });
      }
    }

    life.setNight(0.8);
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsSplitPanic() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'split_panic', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema });
}
