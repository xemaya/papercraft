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
import { SCORE } from '../score.js';
import {
  COUPLE_WINDOW_POS,
  SON_ACT4_TV_POS,
  MOTHER_ACT4_POS,
  VANITY_ACT5_POS,
  MOTHER_ACT5_POS,
  UPRIGHT_NAIL_POS,
  shotsSplitPanic,
} from '../shots.js';
import {
  NOIR_MOODS,
  createMan,
  createWife,
  createSon,
  createOldMother,
  createPolice,
  createWife as createNeighbor,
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
    // Courtyard & house stone apron on x > -4.2
    torn([[-4.2, -14], [22, -14], [22, 12], [-4.2, 12]], '#6d6558');
    drifts((px, py) => {
      g.fillStyle = r() < 0.5 ? 'rgba(28,34,46,0.36)' : 'rgba(198,192,180,0.26)';
      g.beginPath(); g.arc(px, py, (0.08 + r() * 0.13) * ppu, 0, Math.PI * 2); g.fill();
    }, { n: 5000 });
    // Wet street curb & stepping stones up to front gate (-4.0, 1.0)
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
    wings: { pairs: 2, spreadX: 25, zStart: -11, zStep: 11, width: 12, height: 16 },
  });

  // 2. Exterior Street & Two Neighbor Houses on Left (x: -17.5 .. -5.0) + Courtyard Stone Gate Post at x = -3.6
  makeSuburbanBlock(H, { x: -15.8, z: -3.2, yaw: 0.04, w: 4.8, d: 3.4, wallH: 4.4, roofH: 1.5, wall: '#5f6470', lit: true, seed: 301 });
  makeSuburbanBlock(H, { x: -9.6,  z: -3.2, yaw: 0.02, w: 4.8, d: 3.4, wallH: 4.5, roofH: 1.6, wall: '#686d78', lit: true, seed: 303 });

  // Low courtyard boundary wall & wooden gate pillar at x = -3.7 (bridging the lateral tilt-shift track into the house!)
  const gatePost = H.popup(P2.shape.rect(1.35, 2.45), (P) => {
    P.gradient('#635f58', '#494640');
    P.layer((g) => {
      g.fillStyle = C.timber;
      g.fillRect(0.22, 0, 0.42, 2.35);
      g.fillStyle = '#d6cfc0'; // house nameplate
      g.fillRect(-0.35, 1.65, 0.34, 0.52);
    }, C.timber, { depth: 0.65 });
    P.felt(0.5);
  }, { x: -3.65, z: 1.55, yaw: 0.12, level: true, sight: false });
  gatePost.group.userData.allowOcclusion = true;

  const putTree = makeDeadTreeFactory(H, 311);
  const putShrub = makeShrubFactory(H, 321, '#3d4740', '#505c53');
  for (const [x, z] of [[-19.5, -7.5], [-12.6, -8.2], [-6.2, -8.0], [13.5, -8.2], [16.5, -2.5]]) putTree(x, z);
  for (const [x, z] of [[-18.0, 3.8], [-12.2, 4.0], [-5.4, 3.2], [11.8, 3.6]]) {
    const sh = putShrub(x, z, { scale: 0.9 });
    sh.group.userData.allowOcclusion = true;
  }

  // Dynamic Police Lights & Interior Hallway Lamp:
  // lampLights[0]: Moving street police red/blue strobe following officers
  // lampLights[1]: Police red/blue window slash inside living room (grows stronger as police approach!)
  // lampLights[2]: Warm interior lamp over Old Mother's tatami corner
  H.lamp(-14.0, 3.2, 2.5, 1.6, 16);
  H.lamp(0.2,   2.8, 0.8, 1.0, 13);
  H.lamp(7.2,   3.1, -0.2, 1.15, 8);

  const cop1 = createPolice(H, 511);
  const cop2 = createPolice(H, 521);
  const neighbor = createNeighbor(H, 535); // Next-door neighbor pointing toward corner house in Shot 4.4
  H.scene.add(cop1.root, cop2.root, neighbor.root);

  // 3. Richly Furnished Family Living Room (x: -2.8 .. +10.0, centered at x = 3.6, z = -0.6, deckY = 0.36)
  // Low window-wall on left threshold so Husband can peek out at approaching police while lateral camera glides right over!
  buildCutawayRoom(H, {
    x: 3.6, z: -0.6, w: 12.8, d: 7.2, wallH: 4.1,
    leftWall: false, rightWall: true, furnish: true, tableOffsetX: 2.3, seed: 341,
  });

  // Left-side half-height window sill & lattice frame at x = -2.65 (Husband peeks over it!)
  const leftWindowWall = H.popup(P2.shape.rect(4.8, 1.35), (P) => {
    P.gradient('#6b5340', '#4f3c2e');
    P.deboss((rg) => { rg.lineWidth = 0.04; rg.strokeRect(-2.1, 0.15, 4.2, 0.98); }, { depth: 0.75 });
    P.felt(0.5);
  }, { x: -2.65, z: -0.3, yaw: Math.PI * 0.48, level: true, sight: false });
  leftWindowWall.group.position.y = 0.36;
  leftWindowWall.group.userData.allowOcclusion = true;

  // Vanity Dressing Table (x = 1.6, z = -2.3) with gleaming mirror & crimson lipstick prop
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

  const vanityLipstick = makeCard(P2.shape.rect(0.15, 0.38), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.02, pxPerUnit: 80, seed: 785,
    glowColor: C.crimson, glow: 0.35,
    paint: (P) => {
      P.fill('#1c191d');
      P.layer((g) => { g.fillStyle = C.crimson; g.fillRect(-0.06, 0.22, 0.12, 0.15); }, C.crimson, { depth: 0.5 });
    },
  });
  vanityLipstick.position.set(2.05, 1.24, -2.18);
  H.scene.add(vanityLipstick);

  // Zero-Clipping Animated Gaming TV Rig inside room (x = 3.5, z = -2.2, angled toward seated Son at 4.8, -1.2)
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

  // Escalating door-knocking foley cues: distant neighbor (117s) -> next door (133.5s) -> thunderous pounding on OUR door (190.4s)!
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

    // Escalating Police Strobe Pressure: closer in Act 4 (0 -> 1), max intensity at 190s door pounding!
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

    // Live TV screen animation (dimmed during upright nail diorama close-up so background stays dark)
    tvRig.root.visible = !inNailCloseup;
    if (!inNailCloseup) tvRig.update(t, true);

    // Upright 3D Hand & Lipstick Hero Stage (170.0 - 182.5s: paintedCount sweeps 0 -> 5 across all 5 sculpted nails!)
    const paintProgress = smooth(A.act5_red_nails + 15.3, A.act5_red_nails + 27.0, t) * 5.0;
    uprightNailStage.setState({
      visible: inNailCloseup,
      paintedCount: paintProgress,
      mode: inNailCloseup ? 'paint' : 'idle',
      trembleTime: t,
    });

    // Vanity tabletop lipstick disappears once Wife grabs it at Act 5 + 3.0s
    vanityLipstick.visible = !inNailCloseup && t < A.act5_red_nails + 3.0;

    // Exterior Police & Next-Door Neighbor choreography across Act 4's escalating cross-cuts
    const showPolice = !inAct5 && !inNailCloseup;
    cop1.root.visible = cop2.root.visible = showPolice;
    neighbor.root.visible = showPolice && t >= A.act4_split + 16.5 && t < A.act4_split + 24.0;
    if (showPolice) {
      const u = t - A.act4_split;
      // Beat 1 (0..17s): Neighbor #1 (-15.5 -> -13.5); Beat 2 (17..32s): Neighbor #2 (-9.5 -> -8.2); Beat 3 (32..40s): Front Gate (-5.4 -> -3.9)!
      let cx = -14.8, walk = 0.4;
      if (u < 17.5) {
        cx = lerp(-15.6, -13.6, smooth(0.5, 7.0, u));
        walk = pulse(0.5, 7.0, u, 0.5) * 0.7;
      } else if (u < 32.5) {
        cx = lerp(-9.8, -8.4, smooth(17.5, 22.0, u));
        walk = pulse(17.5, 22.0, u, 0.4) * 0.65;
      } else {
        cx = lerp(-5.8, -3.95, smooth(32.5, 38.5, u));
        walk = pulse(32.5, 38.5, u, 0.5) * 0.8;
      }
      cop1.pose({ x: cx, z: 0.85, facing: 1, walk, aimLight: 0.72 + 0.14 * Math.sin(t * 2.8), flashlight: true });
      cop2.pose({ x: cx - 1.65, z: 1.38, facing: 1, walk, aimLight: 0.5, flashlight: true });
      if (neighbor.root.visible) {
        neighbor.pose({ x: -7.5, z: -0.4, facing: 1, point: 0.92, panic: 0.25 });
      }
    }

    // Interior Family Puppets
    man.root.visible = wife.root.visible = son.root.visible = mother.root.visible = !inNailCloseup;
    if (!inNailCloseup) {
      if (!inAct5) {
        // Act 4: Man peeks nervously out left window; Wife clutches his arm & paces; Son games; Old Mother rocks & spins pinwheel!
        man.pose({
          x: 0.15, y: 0.36, z: 0.85,
          facing: -1, walk: 0, hunch: 0.26,
          reach: 0.4 + 0.12 * Math.sin(t * 3.6),
        });
        const pace = Math.sin(t * 2.1) * 0.55;
        wife.pose({
          x: 1.35 + pace, y: 0.36, z: 0.55,
          facing: -1, walk: 0.45,
          panic: lerp(0.55, 1.0, approach),
        });
        son.pose({
          x: SON_ACT4_TV_POS[0], y: 0.36, z: SON_ACT4_TV_POS[2],
          yaw: -0.32, facing: -1, sit: 1, playTime: t,
        });
        mother.pose({
          x: MOTHER_ACT4_POS[0], y: 0.36, z: MOTHER_ACT4_POS[2],
          yaw: -0.25, crouch: 0.58, hunch: 0.92,
          revealTruth: 0, redNails: false,
          showPinwheel: true, senileTime: t,
        });
      } else {
        // Act 5: Vanity conspiracy (0-7.5s) -> Man kneels before Mother with crimson lipstick (7.5-15s) ->
        // [15-27.5s Upright Nail Stage] -> Mother wiggles 10 red nails beaming (27.5-35s) -> Police pound on door (35-40s)
        const u = t - A.act5_red_nails;
        const toMom = smooth(7.2, 10.5, u);
        const recoilDoor = smooth(34.8, 36.8, u);
        man.pose({
          x: lerp(lerp(1.15, 5.45, toMom), 3.4, recoilDoor),
          y: 0.36,
          z: lerp(lerp(-1.25, -0.45, toMom), -0.6, recoilDoor),
          facing: recoilDoor > 0.3 ? -1 : 1,
          walk: Math.max(pulse(7.2, 10.5, u, 0.4), pulse(34.8, 36.8, u, 0.4)),
          kneel: pulse(10.2, 34.6, u, 0.6) * 0.85,
          reach: pulse(10.5, 15.0, u, 0.5) * 0.85,
          holdLipstick: u >= 3.2 && u < 28.0,
          hunch: 0.25,
        });
        wife.pose({
          x: lerp(2.35, 2.0, recoilDoor),
          y: 0.36,
          z: -1.3,
          facing: recoilDoor > 0.3 ? -1 : (toMom > 0.4 ? 1 : -1),
          point: pulse(2.5, 9.5, u, 0.5) * 0.85,
          panic: recoilDoor * 0.95,
        });
        son.pose({
          x: SON_ACT4_TV_POS[0], y: 0.36, z: SON_ACT4_TV_POS[2],
          yaw: -0.32, facing: -1, sit: 1, playTime: t,
        });
        const nailsDone = u >= 27.0;
        mother.pose({
          x: MOTHER_ACT5_POS[0], y: 0.36, z: MOTHER_ACT5_POS[2],
          yaw: -0.22,
          crouch: 0.48,
          hunch: 0.88,
          revealTruth: 0,
          redNails: nailsDone,
          showPinwheel: u < 9.5,
          senileTime: t,
          raiseHands: nailsDone ? smooth(27.5, 28.8, u) * 0.95 : (u >= 10.5 ? 0.45 : 0),
        });
      }
    }

    life.setNight(0.8);
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsSplitPanic() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'split_panic', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema, score: SCORE });
}
