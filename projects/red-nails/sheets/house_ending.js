// projects/red-nails/sheets/house_ending.js
// Sheet 4 (`house_ending`, 195.0 - 300.0s, Bars 78-120, 42 bars) v2 Director's Cut:
// - Act 6 (`act6_plaque`, 195.0 - 245.0s, 20 bars):
//   1. Police escort shuffling red-nailed Old Mother; aged cedar wooden plaque (“娘 长命百岁”) drops onto the COMPLETELY
//      UNOBSTRUCTED foreground floor apron propped toward the macro lens (Shots 6.1 - 6.3).
//   2. Golden-Hour Childhood Warm Memory Flashback (210.0 - 222.5s, Shots 6.4 - 6.5): Under a blooming sunlit apricot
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
import {
  PLAQUE_ROOT_POS,
  WARM_FB_POS,
  MOTHER_CENTER_POS,
  BRAZIER_POS,
  DRAWER_POS,
  WIPE_NAIL_POS,
  MAN_CONFESS_POS,
  motherAct7At,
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
  fillU, sp, cap, ell, box,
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
  });

  // 1. Richly Furnished Living Room (x: -7.0..7.0, z: -4.0..3.4)
  const room = buildCutawayRoom(H, {
    x: 0, z: -0.4, w: 14.0, d: 7.4, wallH: 4.1,
    leftWall: true, rightWall: true, furnish: true, tableOffsetX: -3.4, seed: 711,
  });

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
  frontDoor.group.userData.dofLabel = '入户木门';
  frontDoor.group.userData.dofRole = 'setPiece';
  H.cue(A.act6_plaque + 48.6, () => H.fold(frontDoor, true));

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
  cabinet.group.userData.dofLabel = '矮抽屉柜';
  cabinet.group.userData.dofRole = 'setPiece';

  // the top drawer: it slides out toward the lens when she pulls it
  const drawer = makeCard(P2.shape.rect(2.0, 0.56), {
    paper: H.paper, thickness: 0.34, edgeWidth: 0.05, pxPerUnit: 60, seed: 719,
    paint: (P) => { P.gradient('#644a39', '#4a3528'); P.emboss((rg) => rg.fillRect(-0.22, 0.24, 0.44, 0.08), { color: '#b89456', depth: 0.9 }); P.felt(0.5); },
  });
  drawer.userData.dofLabel = '抽屉'; drawer.userData.dofRole = 'setPiece'; drawer.userData.allowOcclusion = true;
  H.scene.add(drawer);

  const brazier = createCharcoalBrazier(H, { x: BRAZIER_POS[0], z: BRAZIER_POS[2], seed: 881 });
  brazier.group.position.y = 0.36;
  const rope = createBloodiedRope(H, { seed: 911 });

  const plaque = createWoodenPlaque(H, { x: PLAQUE_ROOT_POS[0], z: PLAQUE_ROOT_POS[2], scale: 0.5, seed: 851 });
  plaque.root.position.y = 0.36;
  // the same plaque again, small in her fist, and once more for the afternoon she put it up her sleeve
  const handPlaque = createWoodenPlaque(H, { x: 0, z: 0, scale: 0.44, seed: 853, lean: 0 });
  const fbPlaque = createWoodenPlaque(H, { x: 0, z: 0, scale: 0.44, seed: 855, lean: 0 });

  const uprightWipeStage = createUprightNailStage(H, {
    x: WIPE_NAIL_POS[0], y: WIPE_NAIL_POS[1], z: WIPE_NAIL_POS[2], yaw: 0, seed: 825,
  });

  H.lamp(-6.0, 2.8, 2.4, 1.6, 15);
  H.lamp(PLAQUE_ROOT_POS[0], 2.6, PLAQUE_ROOT_POS[2] + 1.1, 1.2, 6.5);
  H.lamp(WARM_FB_POS[0] - 0.5, 4.4, WARM_FB_POS[2] + 1.8, 1.8, 14);
  H.lamp(2.5, 4.4, -10.2, 1.5, 16);

  const putTree = makeDeadTreeFactory(H, 731);
  const putShrub = makeShrubFactory(H, 741, '#3e463d', '#525c50');
  for (const [x, z] of [[-14, -8], [14, -8], [-17, 1], [17, 1]]) putTree(x, z);
  for (const [x, z] of [[-12.5, -5.2], [12.5, -5.2]]) {
    const sh = putShrub(x, z);
    sh.group.userData.allowOcclusion = true;
  }

  // 2. Present-Time Puppets
  const man = createMan(H, 131);
  const wife = createWife(H, 231);
  const son = createSon(H, 331);
  const mother = createOldMother(H, 431);
  const cop1 = createPolice(H, 531, { build: 0 });
  const cop2 = createPolice(H, 541, { build: 1 });
  H.scene.add(man.root, wife.root, son.root, mother.root, cop1.root, cop2.root);
  handPlaque.root.position.set(0.0, -0.1, -0.03); handPlaque.root.rotation.z = Math.PI; mother.hands.R.add(handPlaque.root);

  // 3. GOLDEN-HOUR CHILDHOOD WARM MEMORY DIORAMA (`warmFbGroup` at WARM_FB_POS = [-4.2, 1.75, -11.5], 210.0 - 222.5s!)
  const warmFbGroup = new H.THREE.Group();
  warmFbGroup.visible = false;
  H.scene.add(warmFbGroup);

  const rb = P2.rng(923);
  const blossoms = Array.from({ length: 70 }, () => { const a = rb() * Math.PI * 2, d = Math.sqrt(rb()); return [-2.3 + Math.cos(a) * d * 2.5, 3.9 + Math.sin(a) * d * 1.15, 0.16 + rb() * 0.2]; });
  const warmBackdrop = makeCard(P2.shape.roundedRect(10.5, 5.6, 0.22), {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 60, seed: 921,
    glowColor: C.warmSun, glow: 0.45,
    paint: (P) => {
      P.gradient('#ffeec6', '#f4bf78');
      P.glow((gc) => { gc.beginPath(); gc.arc(2.6, 4.1, 1.0, 0, Math.PI * 2); gc.fill(); });
      P.draw((g) => { g.fillStyle = 'rgba(255,250,232,0.9)'; fillU(g, ell(2.6, 4.1, 0.9)); g.fillStyle = 'rgba(214,150,92,0.5)'; fillU(g, sp([[-5.3, 0.4, 1], [-5.3, 1.3], [-2.5, 1.7], [0.5, 1.25], [3, 1.6], [5.3, 1.2], [5.3, 0.4, 1]], 5)); });
      P.layer((g) => fillU(g, box(1.2, 0.45, 3.4, 1.7), [[1.0, 2.1], [4.8, 2.1], [4.3, 2.75], [1.5, 2.75]]), '#c99a66', { depth: 0.6 });      // the old house, when its walls were new
      P.draw((g) => { g.fillStyle = '#7c5334'; g.fillRect(2.3, 0.45, 0.7, 1.25); g.fillStyle = '#f7e6bf'; g.fillRect(3.4, 1.1, 0.8, 0.6); });
      P.layer((g) => fillU(g, sp([[-2.75, 0.4, 1], [-2.15, 0.4, 1], [-2.2, 1.6], [-1.7, 2.6], [-0.6, 3.3], [-0.7, 3.5], [-2.0, 2.9], [-2.4, 3.9], [-2.7, 3.9], [-2.75, 2.9], [-4.0, 3.6], [-4.1, 3.4], [-2.9, 2.5], [-2.8, 1.5]], 4)), '#5e402c', { depth: 0.7 });
      P.layer((g) => { for (const [bx, by, br] of blossoms) fillU(g, ell(bx, by, br, br * 0.9)); }, '#fff3e0', { depth: 0.5 });
      P.draw((g) => { g.fillStyle = '#f2b9a6'; for (const [bx, by, br] of blossoms) fillU(g, ell(bx + br * 0.2, by - br * 0.1, br * 0.35)); g.fillStyle = '#fff3e0'; for (let k = 0; k < 16; k++) fillU(g, ell(-4.6 + rb() * 5.2, 0.7 + rb() * 2.2, 0.05, 0.035, rb() * 3)); });
      P.layer((g) => { g.fillRect(-5.3, 0, 10.6, 0.48); }, '#8f623d', { depth: 0.65 });
      P.felt(0.5);
    },
  });
  warmBackdrop.position.set(WARM_FB_POS[0], 0, -12.7);
  warmBackdrop.userData.dofLabel = '暖阳儿时背景幕';
  warmBackdrop.userData.dofRole = 'backdrop';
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
  crimeBackdrop.userData.dofLabel = '惨白真相背景幕';
  crimeBackdrop.userData.dofRole = 'backdrop';
  crimeFbGroup.add(crimeBackdrop);

  const fbSonFlee = createSon(H, 963);
  fbSonFlee.root.userData.dofLabel = '逃跑的孙子';
  const fbGirl = createLittleGirl(H, { flatOnGround: true, seed: 967 });
  fbGirl.root.userData.dofLabel = '晕厥的小女孩';
  const fbMomKiller = createOldMother(H, 971);
  fbMomKiller.root.userData.dofLabel = '补刀的老母亲';
  const fbMomPlaque = createOldMother(H, 979);
  fbMomPlaque.root.userData.dofLabel = '藏牌的老母亲';
  fbPlaque.root.position.set(0.0, -0.1, -0.03); fbPlaque.root.rotation.z = Math.PI; fbMomPlaque.hands.R.add(fbPlaque.root);
  crimeFbGroup.add(fbSonFlee.root, fbGirl.root, fbMomKiller.root, fbMomPlaque.root);
  fbGirl.root.rotation.y = -Math.PI / 2;     // her head toward where the old woman will come from

  H.cue(A.act6_plaque + 6.7,  () => H.recordFlap({ size: 0.42, up: false, pan: -0.1, distance: 2 }));
  H.cue(A.act6_plaque + 6.92, () => H.recordFlap({ size: 0.25, up: true, pan: -0.1, distance: 2 }));
  H.cue(A.act7_truth + 8.8,  () => H.recordFlap({ size: 0.52, up: true, pan: 0, distance: 1.4 }));
  H.cue(A.act7_truth + 18.0, () => H.recordFlap({ size: 0.42, up: true, pan: 0.2, distance: 2 }));

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 79, wind: [0.18, 0.08] });
  life.motes({ count: 44, rise: true, glow: true, colors: ['#ffba66', '#e05826'], day: 0.4, night: 1.0 });

  const MOTHER_FIRE_X = 3.55;
  H.onStep((t, dt) => {
    const inAct7 = t >= A.act7_truth, u = t - A.act6_plaque, w = t - A.act7_truth;
    const inWarmFb = u >= 15.0 && u < 27.5;        // 210.0 - 222.5s
    const inCrimeFb = w >= 25.0 && w < 40.0;       // 270.0 - 285.0s
    const inWipeCloseup = w >= 12.5 && w < 17.5;   // 257.5 - 262.5s
    const inSilence = inAct7 && w < 5.8;
    const hidePresent = inWarmFb || inCrimeFb || inWipeCloseup;

    room.setVisible(!hidePresent);
    frontDoor.group.visible = cabinet.group.visible = brazier.group.visible = !hidePresent;
    warmFbGroup.visible = inWarmFb;
    crimeFbGroup.visible = inCrimeFb;

    // light
    if (inWarmFb) H.mixMood('warmChildhood');
    else if (inCrimeFb) H.mixMood('flashbackBleach');
    else if (!inAct7) H.mixMood('policeRaid', 'falseEndingDim', smooth(47.0, 50.0, u));
    else if (inSilence) H.mixMood('falseEndingDim');
    else H.mixMood('falseEndingDim', 'brazierCalm', smooth(5.8, 11.5, w));

    const M7 = inAct7 ? motherAct7At(t) : null;
    const flick = 0.84 + 0.16 * Math.sin(t * 11.3) + 0.08 * Math.cos(t * 17.7);
    const flare = inAct7 ? 1 + 1.3 * Math.max(pulse(41.0, 44.5, w, 0.5), pulse(49.3, 53, w, 0.5)) : 1;
    if (H.lampLights[0]) H.lampLights[0].intensity = lerp(0.4, 6.8 * flick * flare, inAct7 && !inCrimeFb ? smooth(6.0, 12.0, w) : 0);
    if (H.lampLights[1]) {
      const pOn = !inAct7 && !inWarmFb ? 1 - smooth(47.0, 49.8, u) : 0;
      H.lampLights[1].color.set(Math.sin(t * 9.0) > 0 ? C.crimson : C.policeLightB);
      H.lampLights[1].intensity = 7.5 * pOn;
    }
    if (H.lampLights[2]) H.lampLights[2].intensity = !inAct7 && !inWarmFb && u >= 6.5 ? 4.2 : 0;
    if (H.lampLights[3]) H.lampLights[3].intensity = inWarmFb ? 6.2 : 0;
    if (H.lampLights[4]) H.lampLights[4].intensity = inCrimeFb ? 5.5 : 0;

    // the hand stage: the red comes off
    uprightWipeStage.setState({ visible: inWipeCloseup, paintedCount: 5.0 * (1 - smooth(12.7, 17.2, w)), mode: inWipeCloseup ? 'wipe' : 'idle' });

    // the plaque: out of her sleeve, onto the boards
    const plaqueVisible = !hidePresent && u >= 6.6 && w < 12.5;      // it lies there through the silence; she has it by the time her hands are clean
    plaque.root.visible = plaqueVisible;
    if (plaqueVisible) {
      const dropK = smooth(6.6, 7.05, u), skid = smooth(7.05, 7.5, u);
      plaque.root.position.set(lerp(-1.3, PLAQUE_ROOT_POS[0], dropK), lerp(1.7, 0.36, dropK * dropK), lerp(1.5, PLAQUE_ROOT_POS[2], 0.75 * dropK + 0.25 * skid));
      plaque.card.rotation.z = lerp(1.2, -0.12, dropK);
    }

    // ...and at the very end the plaque follows the rope
    if (inAct7 && w >= 48.95 && !hidePresent) {
      const fall = smooth(48.95, 49.45, w), ash = smooth(49.6, 54.5, w);
      plaque.root.visible = true;
      plaque.root.position.set(lerp(MOTHER_FIRE_X + 1.0, BRAZIER_POS[0] - 0.05, fall), 0.36 + lerp(2.9, 0.98 - 0.45 * ash, fall * fall), lerp(-0.1, BRAZIER_POS[2] + 0.5, fall));
      plaque.card.rotation.z = lerp(0.3, 1.45, fall);
    }

    // the drawer and the rope
    drawer.visible = !hidePresent;
    drawer.position.set(2.85 - 0.02, 0.36 + 0.82, -1.72 + 0.2 + 0.5 * (inAct7 ? smooth(19.3, 19.9, w) : 0));
    drawer.rotation.y = -0.15;
    const inFire = inAct7 && w >= 41.2 && w < 53 && !hidePresent;
    rope.root.visible = inFire;
    if (inFire) {
      const fall = smooth(41.2, 41.7, w), ash = smooth(42, 52, w);
      rope.root.position.set(BRAZIER_POS[0] - 0.1, 0.36 + lerp(1.75, 0.95 - 0.3 * ash, fall), BRAZIER_POS[2] + 0.5);
      rope.card.rotation.x = lerp(-0.2, -1.1, fall); rope.root.scale.setScalar(1 - 0.5 * ash);
    }

    // 1960-something, the apricot tree in flower
    if (inWarmFb) {
      const wu = u - 15.0, runUp = smooth(0.3, 3.6, wu), hugK = smooth(8.0, 9.2, wu);
      youngBoy.pose({ x: lerp(-7.6, lerp(-4.75, -4.3, hugK), runUp), y: 0.48, z: WARM_FB_POS[2], facing: 1, walk: pulse(0.3, 3.6, wu, 0.3), offer: smooth(3.4, 4.4, wu) * (1 - hugK), hug: hugK, tiptoe: smooth(3.6, 4.4, wu) * (1 - hugK), showGift: wu < 7.2 });
      youngMom.pose({ x: -3.4, y: 0.48, z: WARM_FB_POS[2], facing: -1, kneel: 1, receive: smooth(4.6, 6.2, wu) * (1 - hugK), embrace: hugK });
    }

    // that afternoon, as it was
    if (inCrimeFb) {
      const cu = w - 25.0, sceneA = cu < 7.5;
      fbSonFlee.root.visible = fbGirl.root.visible = fbMomKiller.root.visible = sceneA;
      fbMomPlaque.root.visible = !sceneA;
      if (sceneA) {
        const flee = smooth(0.2, 2.6, cu);
        fbSonFlee.pose({ x: lerp(-0.6, -6.5, flee), y: 0, z: -11.2, facing: -1, run: 1, phase: cu * 9, hold: false });
        fbGirl.root.position.set(-0.6, 0.02, -10.9);
        fbGirl.card.rotation.z = 0.035 * Math.sin(cu * 7) * pulse(1.2, 5.6, cu, 0.5);          // she is breathing
        const come = smooth(1.6, 4.6, cu), down = smooth(4.7, 5.9, cu);
        fbMomKiller.pose({ x: lerp(8.6, 2.15, come), y: 0, z: -11.7, hunch: 0.05 + 0.65 * down, crouch: 1.4 * down, revealTruth: 1, holdRope: 1 - 0.3 * down, reachDown: down, shuffle: come < 1 ? 1 : 0, headTilt: 0.05 * Math.sin(cu * 30) * pulse(5.9, 7.4, cu, 0.3) });
      } else {
        const out = smooth(7.9, 9.0, cu), tuck = smooth(10.6, 12.2, cu), again = smooth(12.6, 13.6, cu);
        fbMomPlaque.pose({
          x: 5.4, y: 0, z: -11.45, hunch: lerp(0.15, 0.9, again), crouch: 0.5, revealTruth: 1 - again, senileTime: again > 0.9 ? cu : 0,
          armR: again > 0.5 ? null : [lerp(0.9, 0.3, tuck), lerp(2.0, -1.7, tuck), lerp(0.45, 0.7, tuck)], armL: again > 0.5 ? null : [lerp(0.2, 0.6, tuck), lerp(0.4, -1.2, tuck), lerp(0.4, 0.7, tuck)],
        });
        fbPlaque.root.visible = out > 0.1 && tuck < 0.97;
      }
    }

    // the room, now
    const set = (o, v) => { o.root.visible = v; return v; };
    if (hidePresent) {
      for (const o of [man, wife, son, mother, cop1, cop2]) o.root.visible = false;
    } else if (!inAct7) {
      const stopAt = 7.0, resume = smooth(27.6, 28.6, u) * (1 - smooth(28.2, 29.2, u)), exit = smooth(43.0, 48.2, u), gone = u >= 48.5;
      const go = smooth(0.6, stopAt, u), freed = smooth(39.0, 44.0, u);
      const mx = lerp(lerp(0.9, -1.25, go) - 0.25 * resume, MOTHER_CENTER_POS[0], freed), mz = lerp(lerp(0.3, 1.2, go), MOTHER_CENTER_POS[2], freed);
      set(mother, true);
      mother.pose({ x: mx, y: 0.36, z: mz, yaw: 0, hunch: 0.95, crouch: 0.1, redNails: true, senileTime: gone ? 0 : t, shuffle: u < stopAt || freed > 0.02 ? 1 : 0 });
      handPlaque.root.visible = false;

      const walkK = exit > 0.02 && exit < 0.98 ? 0.8 : 0;
      if (set(man, !gone)) {
        const toPlaque = smooth(7.6, 9.4, u), kneel = smooth(9.3, 10.3, u) * (1 - smooth(42.0, 42.8, u)), shout = pulse(27.9, 32.0, u, 0.3), confess = smooth(32.0, 33.0, u) * (1 - smooth(41, 42, u));
        man.pose({
          x: lerp(lerp(2.6, MAN_CONFESS_POS[0], toPlaque), -6.2, exit), y: 0.36, z: lerp(lerp(0.7, MAN_CONFESS_POS[2], toPlaque), 2.1, exit), facing: -1,
          walk: Math.max(pulse(7.6, 9.4, u, 0.3), walkK), kneel2: kneel, hunch: 0.3 + 0.3 * confess, nod: 0.3 * confess - 0.25 * shout,
          reach: kneel * (1 - shout) * (1 - confess) * 0.75, armN: shout > 0.05 ? [lerp(0.9, 1.3, shout), 0.12] : null, tremble: kneel, t,
        });
      }
      if (set(wife, !gone)) {
        const rush = smooth(36.6, 37.6, u);
        wife.pose({ x: lerp(lerp(3.8, 1.9, rush), -7.2, exit), y: 0.36, z: lerp(lerp(0.3, 1.9, rush), 2.2, exit), facing: -1, walk: Math.max(pulse(36.6, 37.6, u, 0.25), walkK), panic: Math.max(0.3, pulse(31.0, 43.0, u, 0.5)), point: 0.6 * pulse(37.4, 40.6, u, 0.3), cover: 0.8 * pulse(7.2, 14.8, u, 0.5), t });
      }
      if (set(son, u >= 39.6 && !gone)) {
        const pullIn = smooth(39.6, 42.2, u);
        son.pose({ x: lerp(lerp(7.4, 4.2, pullIn), -8.0, exit), y: 0.36, z: lerp(-0.6, 2.3, exit), facing: -1, walk: Math.max(pulse(39.6, 42.2, u, 0.3), walkK), cower: 0.8, hold: false });
      }
      set(cop1, !gone); set(cop2, !gone);
      if (!gone) {
        // the tall one leads the way to the door; the heavy one has her by the arm, and lets go to fetch the boy
        const toFamily = smooth(41.0, 42.4, u), fetch = smooth(38.2, 39.6, u), back = smooth(39.6, 42.2, u);
        cop1.pose({ x: lerp(lerp(lerp(-1.4, -3.9, go), 1.4, toFamily), -5.4, exit), y: 0.36, z: lerp(lerp(0.9, 1.5, toFamily), 1.95, exit), facing: exit > 0.05 || (toFamily < 0.5 && u < 7.0) ? -1 : 1, walk: Math.max(pulse(0.6, stopAt, u, 0.3) * 0.5, pulse(41, 42.4, u, 0.2), walkK), flashlight: false, note: false, hold: 0.8 * toFamily * (1 - exit), nod: u > 7 && u < 15 ? 0.3 : 0, t });
        cop2.pose({ x: lerp(lerp(lerp(mx + 1.25, 6.4, fetch), 5.3, back), -6.9, exit), y: 0.36, z: lerp(lerp(mz - 0.1, -0.6, fetch), 2.05, exit), facing: fetch > 0.05 && back < 0.05 ? 1 : -1, walk: Math.max(pulse(0.6, stopAt, u, 0.3) * 0.5, pulse(38.2, 42.2, u, 0.3), walkK), flashlight: false, note: false, hold: Math.max(1 - fetch, back * (1 - exit)), t });
      }
    } else {
      for (const o of [man, wife, son, cop1, cop2]) o.root.visible = false;
      mother.root.visible = true;
      mother.pose({ ...M7.pose, y: 0.36 });
      handPlaque.root.visible = M7.plaque;
    }

    life.setNight(inWarmFb ? 0.0 : (inAct7 && !inCrimeFb && !inSilence ? 1.0 : 0.25));
    life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));

  const cinema = createCinema(H, { duration: PLAN.duration, shots: shotsHouseEnding() });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'house_ending', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema });
}
