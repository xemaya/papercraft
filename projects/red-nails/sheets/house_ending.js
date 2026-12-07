// projects/red-nails/sheets/house_ending.js
// Sheet 4 (`house_ending`, 195.0 - 300.0s, Bars 78-120, 42 bars) v2 Director's Cut:
// - Act 6 (`act6_plaque`, 195.0 - 245.0s, 20 bars):
//   1. Police escort shuffling red-nailed Old Mother; aged cedar wooden plaque (“娘 长命百岁”) drops onto the COMPLETELY
//      UNOBSTRUCTED foreground floor apron propped at 38° toward the macro lens (Shots 6.1 - 6.3).
//   2. NEW Golden-Hour Childhood Warm Memory Flashback (210.0 - 222.5s, Shots 6.4 - 6.5): Under a blooming sunlit apricot
//      tree, 8-year-old Little Boy tiptoes up gifting the newly-carved plaque to his loving Young Mother, who hugs him tightly.
//   3. Return to cold police strobe: Hitchcock Dolly-Zoom guilt breakdown, full confession, and Man, Wife & Son hauled out
//      before the front wooden door folds shut (Shots 6.6 - 6.8).
// - Act 7 (`act7_truth`, 245.0 - 300.0s, 22 bars):
//   1. 5.8-SECOND FALSE-ENDING DEAD SILENCE (245.0 - 250.8s): Dim room, zero music, zero captions, Old Mother completely
//      motionless & bowed so viewers believe the tragedy is over.
//   2. Transformation (250.8 - 257.5s): Spine straightens vertebra by vertebra & head snaps 180° to icy lethal clarity!
//   3. Upright 3D Hand Stage wipes off red lipstick -> drawer opens for blood-stained hemp rope -> dropped into glowing
//      charcoal brazier -> True Murder & Calculated Plaque-Trap Flashback (270.0 - 285.0s) -> rope turns to ash & curtain close!

import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { makeCard } from '../papercraft/lib/paperkit-3d.js';
import { createCinema, createCyclorama } from '../papercraft/lib/paper-cinema.js';
import { createLife } from '../papercraft/lib/paper-life.js';
import { createFilm, smooth, pulse, lerp } from '../papercraft/lib/paper-film.js';
import { createHarness } from '../harness.js';
import { PLAN, A, LINES, FLATS, GAIN, PALETTE as C } from '../plan.js';
import { SCORE } from '../score.js';
import {
  PLAQUE_FLOOR_POS,
  WARM_FB_POS,
  MOTHER_CENTER_POS,
  BRAZIER_POS,
  DRAWER_POS,
  WIPE_NAIL_POS,
  FB_MURDER_POS,
  FB_PLAQUE_TRAP_POS,
  shotsHouseEnding,
} from '../shots.js';
import {
  NOIR_MOODS,
  createMan,
  createWife,
  createSon,
  createOldMother,
  createPolice,
  createLittleGirl,
  createYoungBoy,
  createYoungMother,
  createUprightNailStage,
  createWoodenPlaque,
  createCharcoalBrazier,
  createBloodiedRope,
  buildCutawayRoom,
  makeShrubFactory,
  makeDeadTreeFactory,
} from '../cast.js';

const D = P2.draw2;

export function buildHouseEnding() {
  const H = createHarness({
    bounds: { x0: -46, x1: 46, z0: -46, z1: 36 },
    ground: '#4a453e',
    stock: C.stockHouse,
    moods: NOIR_MOODS,
    mood: 'policeRaid',
    standing: true,
    autoOpen: false,
    roam: true,
    crossTurn: 30,
    view: { yaw: 6, pitch: 19, dist: 15.6, target: [-0.3, 2.05, 0.8] },
  });

  H.printGround(({ g, ppu, rnd: r, washes, torn, drifts }) => {
    washes(['#4a453e', '#3c3832', '#575047']);
    torn([[-14, -8], [14, -8], [14, 8], [-14, 8]], '#6e6252');
    drifts((px, py) => {
      g.fillStyle = r() < 0.5 ? 'rgba(34,28,24,0.34)' : 'rgba(204,192,172,0.24)';
      g.beginPath(); g.arc(px, py, (0.08 + r() * 0.13) * ppu, 0, Math.PI * 2); g.fill();
    }, { n: 4800 });
  });

  createCyclorama(H, {
    preset: 'nightSky',
    center: [0, -4],
    radius: 40,
    arcDeg: 196,
    segments: 9,
    height: 27,
    wings: { pairs: 2, spreadX: 25, zStart: -11, zStep: 11, width: 12, height: 16 },
  });

  // 1. Richly Furnished Living Room (x: -7.0..7.0, z: -4.0..3.4, tableOffsetX: 3.4 so foreground plaque zone [-0.55, 2.38] is 100% CLEAR!)
  buildCutawayRoom(H, {
    x: 0, z: -0.4, w: 14.0, d: 7.4, wallH: 4.1,
    leftWall: true, rightWall: true, furnish: true, tableOffsetX: 3.5, seed: 711,
  });

  // Hinged front entrance door on left threshold (-5.5, 2.4) — open during raid, folds shut at t = 243.6s!
  const frontDoor = H.popup(P2.shape.rect(2.0, 3.6), (P) => {
    P.gradient('#4f3c2f', '#3b2c22');
    P.layer((g) => {
      g.fillStyle = '#cfc2aa';
      for (let y = 1.6; y < 3.2; y += 0.55) g.fillRect(-0.74, y, 1.48, 0.38);
    }, '#4f3c2f', { depth: 0.6 });
    P.felt(0.5);
  }, { x: -5.5, z: 2.35, yaw: 0.28, level: true, startFlat: true, sight: false });
  frontDoor.group.position.y = 0.36;
  frontDoor.group.userData.allowOcclusion = true;
  H.cue(A.act6_plaque + 48.6, () => H.fold(frontDoor, true));

  // Low chest of drawers (矮柜) at (2.85, -1.75) containing the blood-stained hemp rope
  const cabinet = H.popup(P2.shape.rect(2.3, 1.55), (P) => {
    P.gradient('#594132', '#422f24');
    P.deboss((rg) => {
      rg.lineWidth = 0.04;
      rg.strokeRect(-1.0, 0.14, 2.0, 0.56);
      rg.strokeRect(-1.0, 0.82, 2.0, 0.56);
    }, { depth: 0.85, groove: 0.3 });
    P.emboss((rg) => {
      rg.fillRect(-0.22, 0.38, 0.44, 0.08);
      rg.fillRect(-0.22, 1.06, 0.44, 0.08);
    }, { color: '#b89456', depth: 0.9 });
    P.felt(0.5);
  }, { x: 2.85, z: -1.75, yaw: -0.15, level: true, sight: false });
  cabinet.group.position.y = 0.36;
  cabinet.group.userData.allowOcclusion = true;

  // Hero Props:
  // - Brazier registers H.lampLights[0] internally
  const brazier = createCharcoalBrazier(H, { x: BRAZIER_POS[0], z: BRAZIER_POS[2], seed: 881 });
  brazier.group.position.y = 0.36;
  const rope = createBloodiedRope(H, { seed: 911 });

  // Unobstructed 38°-propped Carved Cedar Wooden Plaque in completely clear center-foreground apron!
  const plaque = createWoodenPlaque(H, { x: PLAQUE_FLOOR_POS[0], z: PLAQUE_FLOOR_POS[2], scale: 1.22, seed: 851 });
  plaque.root.position.y = 0.36;

  // Upright 3D Hand Stage for Shot 7.3 Wiping Off the Red Nails
  const uprightWipeStage = createUprightNailStage(H, {
    x: WIPE_NAIL_POS[0], y: WIPE_NAIL_POS[1], z: WIPE_NAIL_POS[2], yaw: 0, seed: 825,
  });

  // Additional controllable lamps:
  // lampLights[1]: Police red/blue strobe outside front door
  // lampLights[2]: Dedicated warm spotlight on the fallen Wooden Plaque so it gleams legibly
  // lampLights[3]: Golden afternoon sun lamp over Warm Childhood Flashback Veranda
  // lampLights[4]: Stark white overhead lamp over Murder Flashback Stage
  H.lamp(-6.0, 2.8, 2.4, 1.6, 15);
  H.lamp(PLAQUE_FLOOR_POS[0], 2.6, PLAQUE_FLOOR_POS[2] + 1.1, 1.2, 6.5);
  H.lamp(WARM_FB_POS[0] - 0.5, 4.4, WARM_FB_POS[2] + 1.8, 1.8, 14);
  H.lamp(2.5, 4.4, -10.2, 1.5, 16);

  const putTree = makeDeadTreeFactory(H, 731);
  const putShrub = makeShrubFactory(H, 741, '#3e463d', '#525c50');
  for (const [x, z] of [[-14, -8], [14, -8], [-17, 1], [17, 1]]) putTree(x, z);
  for (const [x, z] of [[-10.5, 3.8], [10.5, 3.8]]) {
    const sh = putShrub(x, z);
    sh.group.userData.allowOcclusion = true;
  }

  // 2. Present-Time Puppets
  const man = createMan(H, 131);
  const wife = createWife(H, 231);
  const son = createSon(H, 331);
  const mother = createOldMother(H, 431);
  const cop1 = createPolice(H, 531);
  const cop2 = createPolice(H, 541);
  H.scene.add(man.root, wife.root, son.root, mother.root, cop1.root, cop2.root);

  // 3. NEW GOLDEN-HOUR CHILDHOOD WARM MEMORY DIORAMA (`warmFbGroup` at WARM_FB_POS = [-4.2, 1.75, -11.5], 210.0 - 222.5s!)
  const warmFbGroup = new H.THREE.Group();
  warmFbGroup.visible = false;
  H.scene.add(warmFbGroup);

  const warmBackdrop = makeCard(P2.shape.roundedRect(10.5, 5.4, 0.22), {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 48, seed: 921,
    glowColor: C.warmSun, glow: 0.45,
    paint: (P) => {
      P.gradient('#ffe8b8', '#f2b86e');
      // Golden afternoon sun disc & warm blooming paper apricot branch!
      P.glow((gc) => { gc.beginPath(); gc.arc(-2.6, 3.8, 1.15, 0, Math.PI * 2); gc.fill(); });
      P.layer((g) => {
        g.fillStyle = '#5e402c';
        D.poly(g, [[-5.2, 4.4], [-1.2, 3.5], [-1.4, 3.3], [-5.2, 4.0]]);
        // Warm golden-pink paper blossoms
        g.fillStyle = '#fff3db';
        for (const [bx, by, br] of [[-3.8, 4.1, 0.28], [-2.9, 3.9, 0.32], [-2.1, 3.7, 0.26], [-1.3, 3.5, 0.24]]) {
          g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
        }
        // Sunlit wooden home porch rail at bottom
        g.fillStyle = '#8f623d';
        g.fillRect(-5.2, 0, 10.4, 0.48);
      }, '#8f623d', { depth: 0.65 });
      P.felt(0.5);
    },
  });
  warmBackdrop.position.set(WARM_FB_POS[0], 0, -12.7);
  warmFbGroup.add(warmBackdrop);
  H.glowing(warmBackdrop);

  const youngBoy = createYoungBoy(H, 621);
  const youngMom = createYoungMother(H, 641);
  warmFbGroup.add(youngBoy.root, youngMom.root);

  // 4. STARK WHITE CRIME FLASHBACK DIORAMA (`crimeFbGroup` at z = -11.5, 270.0 - 285.0s!)
  const crimeFbGroup = new H.THREE.Group();
  crimeFbGroup.visible = false;
  H.scene.add(crimeFbGroup);

  const crimeBackdrop = makeCard(P2.shape.rect(14.5, 5.2), {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 36, seed: 941,
    paint: (P) => { P.gradient('#e3dcd0', '#bfb5a2'); P.felt(0.6); },
  });
  crimeBackdrop.position.set(3.0, 0, -12.8);
  crimeFbGroup.add(crimeBackdrop);

  const fbSonFlee = createSon(H, 963);
  const fbGirl = createLittleGirl(H, { flatOnGround: true, seed: 967 });
  const fbMomKiller = createOldMother(H, 971);
  const tautRope = makeCard(P2.shape.rect(1.22, 0.1), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 64, seed: 975,
    paint: (P) => { P.fill(C.crimsonDark); },
  });
  const fbMomPlaque = createOldMother(H, 979);
  const fbMiniPlaque = makeCard(P2.shape.roundedRect(0.4, 0.62, 0.05), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 80, seed: 983,
    paint: (P) => { P.fill('#a87446'); P.felt(0.45); },
  });
  crimeFbGroup.add(fbSonFlee.root, fbGirl.root, fbMomKiller.root, tautRope, fbMomPlaque.root, fbMiniPlaque);

  // Foley cues (STRICTLY ZERO foley during 244.2 .. 250.8s false-ending dead silence!):
  // 1. Wooden plaque hitting floor unobstructed at 201.7s
  H.cue(A.act6_plaque + 6.7,  () => H.recordFlap({ size: 0.42, up: false, pan: -0.1, distance: 2 }));
  H.cue(A.act6_plaque + 6.92, () => H.recordFlap({ size: 0.25, up: true, pan: -0.1, distance: 2 }));
  // 2. AFTER 5.8s DEAD SILENCE: crisp paper head-card 180° flip snap at 253.8s (Act 7 + 8.8s)!
  H.cue(A.act7_truth + 8.8,  () => H.recordFlap({ size: 0.52, up: true, pan: 0, distance: 1.4 }));
  // 3. Cabinet drawer sliding open at 263.0s (Act 7 + 18.0s)
  H.cue(A.act7_truth + 18.0, () => H.recordFlap({ size: 0.42, up: true, pan: 0.2, distance: 2 }));

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 79, wind: [0.18, 0.08] });
  life.motes({ count: 44, rise: true, glow: true, colors: ['#ffba66', '#e05826'], day: 0.4, night: 1.0 });

  H.onStep((t, dt) => {
    const inAct7 = t >= A.act7_truth;
    const inWarmFb = t >= A.act6_plaque + 15.0 && t < A.act6_plaque + 27.5;     // 210.0 - 222.5s
    const inCrimeFb = t >= A.act7_truth + 25.0 && t < A.act7_truth + 40.0;     // 270.0 - 285.0s
    const inWipeCloseup = t >= A.act7_truth + 12.5 && t < A.act7_truth + 17.5; // 257.5 - 262.5s
    const inFalseEndingSilence = inAct7 && t < A.act7_truth + 5.8;             // 245.0 - 250.8s (5.8s stillness!)

    warmFbGroup.visible = inWarmFb;
    crimeFbGroup.visible = inCrimeFb;

    // 1. Mood & Lighting Transitions
    if (inWarmFb) {
      H.mixMood('warmChildhood');
    } else if (inCrimeFb) {
      H.mixMood('flashbackBleach');
    } else if (!inAct7) {
      const doorShutting = smooth(A.act6_plaque + 47.0, A.act6_plaque + 50.0, t);
      H.mixMood('policeRaid', 'falseEndingDim', doorShutting);
    } else if (inFalseEndingSilence) {
      H.mixMood('falseEndingDim');
    } else {
      H.mixMood('falseEndingDim', 'brazierCalm', smooth(A.act7_truth + 5.8, A.act7_truth + 11.5, t));
    }

    // Practical Lamps: [0] brazier, [1] police strobe, [2] plaque spot, [3] warm childhood sun, [4] crime flashback
    const flick = 0.84 + 0.16 * Math.sin(t * 11.3) + 0.08 * Math.cos(t * 17.7);
    const ropeFlare = 1 + 1.1 * pulse(A.act7_truth + 21.2, A.act7_truth + 24.8, t, 0.5);
    if (H.lampLights[0]) {
      const brazierWake = inAct7 && !inCrimeFb ? smooth(A.act7_truth + 6.0, A.act7_truth + 12.0, t) : 0;
      H.lampLights[0].intensity = lerp(0.4, 6.8 * flick * ropeFlare, brazierWake);
    }
    if (H.lampLights[1]) {
      const pOn = !inAct7 && !inWarmFb ? 1 - smooth(A.act6_plaque + 47.0, A.act6_plaque + 49.8, t) : 0;
      H.lampLights[1].color.set(Math.sin(t * 9.0) > 0 ? C.crimson : C.policeLightB);
      H.lampLights[1].intensity = 7.5 * pOn;
    }
    if (H.lampLights[2]) {
      const showPlaqueSpot = !inAct7 && !inWarmFb && t >= A.act6_plaque + 6.5;
      H.lampLights[2].intensity = showPlaqueSpot ? 4.2 : 0;
    }
    if (H.lampLights[3]) H.lampLights[3].intensity = inWarmFb ? 6.2 : 0;
    if (H.lampLights[4]) H.lampLights[4].intensity = inCrimeFb ? 5.5 : 0;

    // 2. Upright 3D Hand Wiping Stage (Shot 7.3: 257.5 - 262.5s, paintedCount 5 -> 0!)
    const wipeRem = 5.0 * (1 - smooth(A.act7_truth + 12.7, A.act7_truth + 17.2, t));
    uprightWipeStage.setState({
      visible: inWipeCloseup,
      paintedCount: wipeRem,
      mode: inWipeCloseup ? 'wipe' : 'idle',
    });

    // 3. Unobstructed Fallen Wooden Plaque (“娘 长命百岁”): slips out at 201.6s (Act 6 + 6.6s) into clear foreground!
    const plaqueVisible = !inAct7 && !inWarmFb && t >= A.act6_plaque + 6.6;
    plaque.root.visible = plaqueVisible;
    if (plaqueVisible) {
      const dropK = smooth(A.act6_plaque + 6.6, A.act6_plaque + 7.1, t);
      plaque.root.position.set(PLAQUE_FLOOR_POS[0], lerp(1.45, 0.36, dropK), lerp(1.65, PLAQUE_FLOOR_POS[2], dropK));
    }

    // 4. Blood-Stained Hemp Rope: pulled from drawer (263.0s) -> dropped into glowing brazier (266.2s) -> shrinks to ash (290s)
    const showRope = inAct7 && !inCrimeFb && !inWipeCloseup && t >= A.act7_truth + 18.0 && t < A.act7_truth + 45.5;
    rope.root.visible = showRope;
    if (showRope) {
      const toFire = smooth(A.act7_truth + 20.4, A.act7_truth + 22.0, t);
      const burnAsh = smooth(A.act7_truth + 22.2, A.act7_truth + 44.5, t);
      rope.root.position.set(
        lerp(DRAWER_POS[0] - 0.25, BRAZIER_POS[0], toFire),
        lerp(1.08, 0.96 - 0.34 * burnAsh, toFire),
        lerp(DRAWER_POS[2] + 0.35, BRAZIER_POS[2], toFire),
      );
      rope.card.rotation.x = lerp(-0.35, -Math.PI / 2, toFire);
    }

    // 5. Golden-Hour Childhood Warm Memory Choreography (210.0 - 222.5s)
    if (inWarmFb) {
      const wu = t - (A.act6_plaque + 15.0);
      const runUp = smooth(0.3, 4.2, wu);
      const hugK = smooth(7.4, 8.8, wu);
      youngBoy.pose({
        x: lerp(-5.45, lerp(-4.55, -4.15, hugK), runUp),
        y: 0.48,
        z: WARM_FB_POS[2],
        facing: 1,
        walk: pulse(0.3, 4.2, wu, 0.4) * 0.85,
        offer: smooth(3.6, 4.8, wu) * (1 - hugK * 0.3),
        hug: hugK,
        showGift: true,
      });
      youngMom.pose({
        x: -3.55,
        y: 0.48,
        z: WARM_FB_POS[2],
        facing: -1,
        kneel: 0.72,
        embrace: hugK,
      });
    }

    // 6. Stark White Crime Flashback Choreography (270.0 - 285.0s)
    if (inCrimeFb) {
      const cu = t - (A.act7_truth + 25.0);
      // Tableau A (FB_MURDER_POS = [0.8, 1.65, -11.5], 270.0 - 277.5s): Grandson flees waking girl; erect Old Mother steps up with rope!
      const sonFlee = smooth(0.4, 3.0, cu);
      fbSonFlee.pose({
        x: lerp(0.35, -2.2, sonFlee), y: 0, z: -11.3,
        facing: -1, walk: pulse(0.4, 3.0, cu, 0.3) * 0.9,
      });
      fbGirl.root.position.set(0.95, 0.02, -11.55);
      // Girl stirs/twitches faintly before the Old Mother steps up with the rope!
      fbGirl.card.rotation.z = 0.42 + 0.11 * Math.sin(cu * 9.5) * pulse(1.5, 4.2, cu, 0.3);
      const killerStep = smooth(2.6, 4.8, cu);
      fbMomKiller.pose({
        x: lerp(2.45, 1.22, killerStep), y: 0, z: -11.45,
        yaw: -0.22, hunch: 0.02,
        crouch: smooth(4.6, 5.8, cu) * 0.48,
        revealTruth: 1,
        raiseHands: smooth(4.4, 5.8, cu) * 0.9,
      });
      tautRope.visible = cu >= 3.8;
      tautRope.position.set(1.04, 0.86, -11.32);

      // Tableau B (FB_PLAQUE_TRAP_POS = [5.4, 1.95, -11.5], 277.5 - 285.0s): Coldly tucking the plaque loose into her cuff, then faking hunch!
      const tuckK = smooth(8.0, 11.2, cu);
      const fakeSenileAgain = smooth(12.2, 14.2, cu);
      fbMomPlaque.pose({
        x: 5.4, y: 0, z: -11.45,
        yaw: 0.0,
        hunch: lerp(0.0, 0.9, fakeSenileAgain),
        revealTruth: 1 - fakeSenileAgain,
        raiseHands: 0.55 * (1 - fakeSenileAgain),
      });
      fbMiniPlaque.position.set(lerp(6.05, 4.98, tuckK), lerp(1.3, 1.56, tuckK), -11.26);
      fbMiniPlaque.rotation.z = lerp(0.22, -0.34, tuckK);
    }

    // 7. Present-Time Puppets Choreography
    const hidePresent = inWarmFb || inCrimeFb || inWipeCloseup;
    if (hidePresent) {
      man.root.visible = wife.root.visible = son.root.visible = mother.root.visible = cop1.root.visible = cop2.root.visible = false;
    } else if (!inAct7) {
      // ACT 6 PRESENT: Escort -> Plaque Drop (6.6s) -> [Warm FB 15..27.5s] -> Dolly-Zoom Breakdown (27.5s) -> Arrest Exit (43..48.5s)
      const u = t - A.act6_plaque;
      const arrestExit = smooth(43.0, 48.2, u);
      const gone = u >= 48.5;

      // Old Mother escorted to (-0.45, 1.35) where plaque drops onto clear foreground (-0.55, 2.38), then steps back to center (0.2, 0.25)
      mother.root.visible = true;
      const momFwd = smooth(0.5, 6.5, u);
      const momCenter = smooth(39.0, 44.5, u);
      mother.pose({
        x: lerp(lerp(0.35, -0.45, momFwd), MOTHER_CENTER_POS[0], momCenter),
        y: 0.36,
        z: lerp(lerp(0.25, 1.32, momFwd), MOTHER_CENTER_POS[2], momCenter),
        yaw: lerp(-0.35, 0.0, momCenter),
        hunch: 0.95,
        crouch: 0.1,
        revealTruth: 0,
        redNails: true,
        showPinwheel: false,
        senileTime: gone ? 0 : t, // Stops rocking the instant the door shuts!
        shuffle: pulse(0.5, 6.5, u, 0.4),
      });

      man.root.visible = !gone;
      if (!gone) {
        const kneelK = pulse(27.6, 42.5, u, 1.0);
        man.pose({
          x: lerp(1.45, -6.2, arrestExit),
          y: 0.36,
          z: lerp(0.75, 2.1, arrestExit),
          facing: -1,
          walk: arrestExit > 0.02 && arrestExit < 0.98 ? 0.8 : 0,
          kneel: kneelK,
          hunch: 0.34,
          reach: pulse(29.0, 41.0, u, 0.6) * 0.9,
        });
      }

      wife.root.visible = !gone;
      son.root.visible = u >= 36.5 && !gone;
      if (!gone) {
        wife.pose({
          x: lerp(2.55, -7.2, arrestExit),
          y: 0.36,
          z: lerp(0.25, 2.2, arrestExit),
          facing: -1,
          walk: arrestExit > 0.02 && arrestExit < 0.98 ? 0.8 : 0,
          panic: pulse(31.0, 43.0, u, 0.5),
          recoil: pulse(35.0, 40.0, u, 0.5) * 0.75,
        });
      }
      if (son.root.visible) {
        const pullIn = smooth(36.5, 39.5, u);
        son.pose({
          x: lerp(lerp(4.8, 3.1, pullIn), -8.0, arrestExit),
          y: 0.36,
          z: lerp(-1.1, 2.3, arrestExit),
          facing: -1,
          sit: 0,
          walk: Math.max(pulse(36.5, 39.5, u, 0.3), arrestExit > 0.02 && arrestExit < 0.98 ? 0.75 : 0),
        });
      }

      // Keep cops slightly left (-1.75, -2.75) so center-foreground plaque at (-0.55, 2.38) has ZERO occlusion!
      cop1.root.visible = cop2.root.visible = !gone;
      if (!gone) {
        const toFamily = smooth(32.0, 36.0, u);
        cop1.pose({
          x: lerp(lerp(-1.75, 0.25, toFamily), -5.6, arrestExit),
          y: 0.36,
          z: lerp(1.15, 1.95, arrestExit),
          facing: arrestExit > 0.1 ? -1 : 1,
          walk: arrestExit > 0.02 && arrestExit < 0.98 ? 0.8 : 0,
          flashlight: false,
          aimLight: 0.25,
        });
        cop2.pose({
          x: lerp(lerp(-2.75, 2.0, smooth(35.0, 38.5, u)), -6.8, arrestExit),
          y: 0.36,
          z: lerp(0.65, 2.05, arrestExit),
          facing: arrestExit > 0.1 ? -1 : 1,
          walk: arrestExit > 0.02 && arrestExit < 0.98 ? 0.8 : 0,
          flashlight: false,
          aimLight: 0.3,
        });
      }
    } else {
      // ACT 7 PRESENT:
      // u = 0.0 .. 5.8s (245.0 - 250.8s): 100% STILL & SILENT FALSE ENDING!
      // u = 5.8 .. 8.6s (250.8 - 253.6s): Spine slowly straightens vertebra by vertebra!
      // u = 8.8 .. 9.5s (253.8 - 254.5s): Head card snaps 180° to icy razor-eyed clarity!
      man.root.visible = wife.root.visible = son.root.visible = cop1.root.visible = cop2.root.visible = false;
      mother.root.visible = true;
      const u = t - A.act7_truth;
      const hunch = 0.95 * (1 - smooth(5.8, 8.6, u));
      const revealTruth = smooth(8.8, 9.48, u);
      const toDrawer = pulse(17.6, 22.4, u, 0.8);
      const sitCalm = smooth(40.5, 42.5, u);
      mother.pose({
        x: lerp(MOTHER_CENTER_POS[0], DRAWER_POS[0] - 0.75, toDrawer),
        y: 0.36,
        z: lerp(MOTHER_CENTER_POS[2], DRAWER_POS[2] + 0.65, toDrawer),
        yaw: lerp(0.0, 0.35, toDrawer),
        hunch,
        crouch: 0.34 * sitCalm,
        revealTruth,
        redNails: u < 17.2,
        showPinwheel: false,
        senileTime: 0,
        tremble: 0,
        raiseHands: pulse(20.2, 22.8, u, 0.5) * 0.55,
      });
    }

    life.setNight(inWarmFb ? 0.0 : (inAct7 && !inCrimeFb && !inFalseEndingSilence ? 1.0 : 0.25));
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsHouseEnding() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'house_ending', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema, score: SCORE });
}
