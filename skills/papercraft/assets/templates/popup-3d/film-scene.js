// papercraft / templates / popup-3d / film-scene.js
// WORKED EXAMPLE of the long form (references/film.md), kept short: "The Lamplighter", 30 seconds, three acts on TWO
// sheets (two sets, two pages), cut on the bar lines of its score. It shows the whole wiring a five-minute film uses:
//   - filmPlan: one clock, acts, sheets; plan.shots() puts each act's shots on the clock for createCinema
//   - sets that STAND at frame one (createHarness({ standing: true })): nothing folds up before the story starts
//   - a profile puppet of jointed two-sided parts (jointPart), every pose a pure function of the film time
//   - narration and dialogue as paper cards (LINES), a paper flat crossing the lens on a cut (FLATS),
//     a film that opens out of paper white (gainTrack) and a MATCH CUT between the sheets: lamp globe -> moon
//   - window.__film: stills, strips, every frame, the stems; ?render renders the whole film in one navigation
// Open film.html (the first sheet) or film.html?sheet=home. Replace the story, the sets and the puppet with yours.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse } from 'papercraft/examples/built-ground.js';
import { createCinema, createCyclorama } from 'papercraft/lib/paper-cinema.js';
import { filmPlan, gainTrack, matchCutDist, createFilm, jointPart, smooth, pulse, lerp } from 'papercraft/lib/paper-film.js';
import { createHarness } from './harness.js';

const Q = new URLSearchParams(location.search);
const D = P2.draw2, circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };

// ---- the plan: one clock for the whole film ---------------------------------------------------------------------------------
// 96 bpm, 4/4: one bar = 2.5 s. Every act and every shot is a whole number of bars, so every cut lands on a bar line.
const PLAN = filmPlan({ fps: 30, bpm: 96, duration: 30, acts: [
  { id: 'dusk', sheet: 'road', at: 0 },        // he comes down the road and lights the first lamp
  { id: 'lamps', sheet: 'road', at: 12.5 },    // (a flat of leaves crosses the lens: time has passed) the second, the third
  { id: 'home', sheet: 'home', at: 20 },       // (match cut: the lamp's globe -> the moon) the last lamp is his own
] });
const A = PLAN.A;
const SHEET = PLAN.sheets.includes(Q.get('sheet')) ? Q.get('sheet') : PLAN.sheets[0];

// every card of the film, on the film's clock. Narration has no tab; a speaker has a name on a coloured tab.
const LINES = [
  { t0: 1.0, t1: 4.6, sub: 'A  P A P E R  F I L M', text: 'The Lamplighter', size: 72, tilt: -0.01 },
  { t0: 5.6, t1: 10.4, text: 'Every evening, when the light went amber, he came down the road.', x: -0.2, tilt: 0.008 },
  { t0: A.lamps + 1.1, t1: A.lamps + 4.4, who: 'Lamplighter', tab: '#5f7890', text: 'One for the baker. One for the bridge.', x: 0.3, tilt: -0.01 },
  { t0: A.lamps + 4.7, t1: A.lamps + 7.3, text: 'One he always left for last.', x: -0.2, tilt: 0.008 },
  { t0: A.home + 1.6, t1: A.home + 5.6, text: 'The last light of the day was his own.', x: 0.1, tilt: -0.008 },
  { t0: A.home + 6.4, t1: A.home + 9.6, sub: 'M A D E  O F  P A P E R', text: 'The End', size: 64, tilt: 0.008 },
];
const FLATS = [{ t: A.lamps, kind: 'slide', style: 'leaves' }];            // covers the frame exactly on the cut at 12.5 s
const GAIN = gainTrack([{ kind: 'whiteIn', t: 0, dur: 1.8, from: 3.4 }]);   // the film opens out of the white of the page

// the match cut: the lit globe ends shot 4 as a disc of MATCH.frac of the frame's height; the moon starts shot 5 as the same disc
const MATCH = { frac: 0.42, pitch: 16, fov: 22, globeR: 0.55, moonR: 1.7 };

// the score, 12 bars: a felt piano; the tune climbs through the dusk, thins out for the lamps, comes home in the major
const bar = (chord, melody = [], bass = []) => ({ beats: 4, chord, melody: melody.map(([b, m, v]) => [b, m, v ?? 0.22]), bass: bass.map(([b, m, v]) => [b, m, v ?? 0.18]) });
const Am = [57, 60, 64], F = [53, 57, 60], Cm = [48, 55, 64], G = [55, 59, 62];
const SCORE = { bpm: 96, gain: 0.9, wet: 0.34, seed: 207, startOffset: 0, fadeIn: 0.05, fadeOut: 2.5, bars: [
  bar(Am, [[0, 69, 0.16], [2, 72, 0.16]], [[0, 45]]), bar(F, [[0, 69, 0.17], [2, 77, 0.17]], [[0, 41]]),
  bar(Cm, [[0, 72], [1, 76], [2, 79], [3, 76]], [[0, 48], [2, 55, 0.14]]), bar(G, [[0, 74], [1, 79], [2, 83], [3, 79]], [[0, 43], [2, 50, 0.14]]),
  bar(Am, [[0, 76], [1, 81], [2, 84, 0.25], [3.5, 88, 0.2]], [[0, 45], [2, 52, 0.14]]),
  bar(F, [[0, 77, 0.18], [2, 72, 0.16]], [[0, 41]]), bar(G, [[1, 79, 0.17], [3, 74, 0.16]], [[0, 43]]), bar(Am, [[0, 76, 0.2], [1, 81, 0.21], [2, 84, 0.22], [3, 88, 0.24]], [[0, 45], [2, 52, 0.15]]),
  bar(Cm, [[0, 84, 0.24], [1, 79], [2, 76], [3, 79]], [[0, 36, 0.2], [2, 48, 0.14]]), bar(F, [[0, 81], [1, 77], [2, 72], [3, 77]], [[0, 41], [2, 48, 0.14]]),
  bar(G, [[0, 79, 0.2], [2, 74, 0.18]], [[0, 43]]), bar(Cm, [[0, 72, 0.18], [0, 76, 0.16], [0, 79, 0.16]], [[0, 36, 0.2], [0, 48, 0.15]]),
] };

const C = { ground: '#cdbf98', wash: '#a9ad82', washWarm: '#d6caa2', path: '#f1e3c2', leafA: '#d98a34', leafB: '#b85a2c', leafC: '#c99a3c', pine: '#5e7a40', bush: '#4c8068',
  trunk: '#6d4128', wall: '#ead2ae', roof: '#b9523c', roofB: '#8f5a3c', window: '#ffc45a', door: '#3f6f78', ink: '#3a2412', iron: '#3c3a44', coat: '#40587a', scarf: '#c7533a', skin: '#f0cfa8', cap: '#2f3b52' };
const rnd = P2.rng(4107), between = (a, b) => a + (b - a) * rnd();
const tree = (h) => [P2.roughen(EX.shape.tree(rnd, { w: h * 0.8, h, lobes: 7, canopy: 0.76, trunk: 0.26 }), rnd), EX.paintTree({ leaf: [C.leafA, C.leafB, C.leafC][Math.floor(rnd() * 3)], trunk: C.trunk, ink: C.ink }, { trunkTop: 0.24 })];
const pine = (h) => [P2.roughen(EX.shape.pine(rnd, { w: h * 0.6, h }), rnd), EX.paintPine({ leaf: C.pine, trunk: C.trunk, ink: C.ink })];
const shrub = (w) => [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.6, lobes: 8, depth: 0.14 }), rnd), EX.paintBush({ leaf: C.bush }, { bands: 2 })];

// ---- the puppet: seen in profile, facing +x; six parts, each pinned at its joint ----------------------------------------------
function lamplighter(H) {
  const root = new H.THREE.Group(), rig = new H.THREE.Group(); root.add(rig);
  const leg = (name, seed) => jointPart(H, name, { w: 1.0, h: 2.3, pivot: [0, 2.05], seed }, (g, ink) => {
    g.fillStyle = ink(C.cap); D.poly(g, [[-0.2, 0.18], [0.2, 0.18], [0.14, -1.72], [-0.14, -1.72]]);
    g.fillStyle = ink(C.ink); D.rect(g, -0.18, -1.95, 0.52, 0.26, 0.06);
  });
  const body = jointPart(H, 'coat', { w: 1.9, h: 2.2, pivot: [0, 0.3], seed: 11 }, (g, ink) => {
    g.fillStyle = ink(C.coat); D.poly(g, [[-0.6, -0.25], [0.62, -0.25], [0.42, 1.55], [-0.38, 1.55]]);
    g.fillStyle = ink(C.scarf); D.poly(g, [[-0.42, 1.28], [0.46, 1.28], [0.44, 1.56], [-0.4, 1.56]]); D.poly(g, [[-0.36, 1.3], [-0.72, 0.62], [-0.5, 0.56], [-0.16, 1.3]]);
    g.fillStyle = ink('#e9d9b6', 'print'); for (const y of [0.2, 0.62, 1.02]) circle(g, 0.3, y, 0.055);
  });
  const head = jointPart(H, 'head', { w: 1.5, h: 1.5, pivot: [0, 0.14], seed: 13 }, (g, ink) => {
    g.fillStyle = ink(C.skin); circle(g, 0.02, 0.46, 0.42); D.poly(g, [[0.36, 0.5], [0.58, 0.4], [0.36, 0.32]]);
    g.fillStyle = ink(C.cap); D.poly(g, [[-0.46, 0.62], [0.44, 0.62], [0.36, 1.08], [-0.34, 1.08]]); D.poly(g, [[0.3, 0.6], [0.72, 0.6], [0.44, 0.74]]);
    g.fillStyle = ink(C.ink, 'print'); circle(g, 0.2, 0.5, 0.05);
  });
  const arm = jointPart(H, 'arm and pole', { w: 1.1, h: 4.1, pivot: [0, 1.3], seed: 17 }, (g, ink) => {
    g.fillStyle = ink('#8a6238'); D.rect(g, 0.08, -1.12, 0.12, 3.62, 0.03);                 // the pole, wick end up
    g.fillStyle = ink(C.coat); D.poly(g, [[-0.2, 0.16], [0.2, 0.16], [0.3, -0.86], [0.02, -0.92]]);
    g.fillStyle = ink(C.skin); circle(g, 0.16, -0.94, 0.15);
    g.fillStyle = ink('#f2a23a'); D.poly(g, [[0.02, 2.44], [0.26, 2.44], [0.14, 2.82]]);
  });
  const far = leg('far leg', 21), near = leg('near leg', 23);
  far.position.set(-0.04, 1.95, -0.14); near.position.set(0.04, 1.95, 0.14); body.position.set(0, 1.95, 0);
  head.position.set(0.02, 1.52, 0.06); arm.position.set(0.06, 1.28, 0.2); body.add(head, arm); rig.add(far, body, near);
  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  /** pose from the state of that instant: x along the road, s = 0..1 walking, reach = 0..1 lifting the pole to a lamp */
  const pose = ({ x, z = 0.6, s = 1, reach = 0 }) => {
    const ph = (x / 1.55) * Math.PI, sw = Math.sin(ph) * 0.52 * s;
    root.position.set(x, 0, z);
    far.rotation.z = sw; near.rotation.z = -sw;
    rig.position.y = 0.07 * s * Math.abs(Math.cos(ph)); body.rotation.z = -0.05 * s - 0.03 * reach;
    head.rotation.z = 0.04 * Math.sin(ph * 0.5) * s + 0.2 * reach;                 // he looks up at the lamp
    arm.rotation.z = lerp(-0.16 + 0.05 * Math.sin(ph) * s, -0.61, reach);         // the pole over his shoulder -> its wick at the globe
  };
  return { root, pose };
}
// a street lamp: an iron post and a glass globe; setGlow(v) lights it
function lampPost(H, seed) {
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.13, 0, 0.26, 4.7, 0.04); D.rect(g, -0.42, 0, 0.84, 0.3, 0.06); D.rect(g, -0.34, 4.5, 0.68, 0.18, 0.05); circle(g, 0, 5.2, MATCH.globeR); D.rect(g, -0.2, 5.68, 0.4, 0.2, 0.05); }, { w: 1.6, h: 6.2, name: 'street lamp' });
  return makeCard(pts, { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 60, seed, back: 'mirror', glowColor: '#ffd98a', glow: 0.05,
    paint: (P) => { P.fill(C.iron); P.felt(0.5); P.draw((g) => { g.fillStyle = '#efe6cf'; circle(g, 0, 5.2, MATCH.globeR - 0.07); }); P.glow((g) => circle(g, 0, 5.2, MATCH.globeR - 0.07)); } });
}

// ---- sheet 1: the road at dusk ----------------------------------------------------------------------------------------------------
function road() {
  const H = createHarness({ bounds: { x0: -48, x1: 48, z0: -46, z1: 36 }, ground: C.ground, stock: '#f6eedc', standing: true, autoOpen: false, roam: true, crossTurn: 30,
    view: { yaw: 8, pitch: 44, dist: 48, target: [-8, 2, -1] } });
  const roadZ = (x) => 0.6 + Math.sin(x * 0.11) * 0.5, pathPts = Array.from({ length: 49 }, (_, i) => [-48 + i * 2, roadZ(-48 + i * 2)]);
  H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, drifts }) => {
    washes([C.wash, C.wash, C.washWarm, C.washWarm, C.wash]);
    torn(bandOf(pathPts, 2.1), C.path);
    drifts((px, py) => { g.fillStyle = r() < 0.5 ? 'rgba(96,110,62,0.3)' : 'rgba(246,236,210,0.38)'; g.beginPath(); g.arc(px, py, (0.08 + r() * 0.13) * ppu, 0, Math.PI * 2); g.fill(); }, { n: 5200 });
    g.fillStyle = 'rgba(160,138,100,0.5)'; for (let x = -46; x < 46; x += 1.9) { g.beginPath(); g.ellipse(X(x + r() * 0.5), Z(roadZ(x) + (r() - 0.5) * 2.2), 0.3 * ppu, 0.2 * ppu, r(), 0, Math.PI * 2); g.fill(); }
  });
  createCyclorama(H, { preset: 'storybook', center: [0, -4], arcDeg: 200, height: 26 });
  // the street: two houses, trees behind and beside them, shrubs along the road (dense where the shots look, bare nowhere)
  const houseColors = (roof) => ({ wall: C.wall, roof, window: C.window, door: C.door, ink: C.ink });
  for (const [x, z, yaw, roof, seed] of [[-6.5, -7.5, 0.1, C.roof, 61], [5.5, -8.5, -0.12, C.roofB, 67], [-21, -9, 0.2, C.roofB, 71], [20, -9.5, -0.2, C.roof, 73]])
    H.glowing(H.popup(null, null, { node: boxHouse({ w: 5.2, d: 4, wallH: 3.5, roofH: 2.6, colors: houseColors(roof), paper: H.paper, seed }), height: 6.1, x, z, yaw }).group);
  for (const [x, z, h] of [[-14, -11, 9], [-1, -13, 10], [13, -12, 9], [27, -13, 10], [-29, -12, 9.5], [-36, -6, 8], [36, -7, 8.5], [-12, -17, 11], [9, -18, 11]]) H.popup(...tree(h), { x, z, cross: true, sway: 0.6 });
  for (const [x, z, h] of [[-25, -16, 10], [22, -17, 11], [-40, -14, 9], [40, -15, 10], [1, -21, 12]]) H.popup(...pine(h), { x, z, cross: true });
  for (let x = -44; x <= 44; x += between(3.6, 5.4)) { const z = roadZ(x) + (rnd() < 0.5 ? -1 : 1) * between(3.2, 5.2); if (Math.abs(x) % 12 > 2) H.popup(...shrub(between(2.4, 3.6)), { x, z, sway: 0.4 }); }
  for (let x = -40; x <= 40; x += between(6, 9)) H.popup(...shrub(between(3, 4.4)), { x, z: between(7, 13) });
  // three lamps; he lights one in the first act and two in the second
  const LAMPS = [{ x: -12, lit: 10.4 }, { x: 0, lit: A.lamps + 2.4 }, { x: 7.5, lit: A.lamps + 6.4 }];
  for (const [i, L] of LAMPS.entries()) { L.card = lampPost(H, 31 + i); H.popup(null, null, { node: L.card, height: 6.1, x: L.x, z: -0.6, yaw: 0, level: true }); H.lamp(L.x, 5.2, 0.2, 0.9, 16); }
  const GLOBE3 = [LAMPS[2].x, 5.2, -0.6];
  const man = lamplighter(H); H.scene.add(man.root);
  // where he is: a pure function of the film time (any frame can be rendered without playing the film up to it)
  const manAt = (t) => {
    if (t < A.lamps) { const x = lerp(-27, -13.4, smooth(0.2, 9.4, t)); return { x, s: pulse(0, 9.4, t, 0.5), reach: pulse(9.5, 11.6, t, 0.7) }; }
    const u = t - A.lamps;
    const x = u < 3.2 ? lerp(-5, -1.4, smooth(-0.6, 1.7, u)) : lerp(-1.4, 6.1, smooth(3.3, 5.9, u));
    return { x, s: Math.max(1 - smooth(1.2, 1.7, u), pulse(3.3, 5.9, u, 0.45)), reach: Math.max(pulse(1.7, 3.2, u, 0.6), pulse(5.9, 7.6, u, 0.6)) };
  };
  H.onStep((t) => {
    const m = manAt(t); man.pose({ ...m, z: roadZ(m.x) });
    H.mixMood('golden', 'dusk', smooth(2, 16, t));                                  // the light goes from amber to violet through the sheet
    LAMPS.forEach((L, i) => { const k = smooth(L.lit, L.lit + 0.5, t) * (0.9 + 0.1 * Math.sin(t * 13 + i)); L.card.userData.setGlow(0.05 + 2.6 * k); if (H.lampLights[i]) H.lampLights[i].intensity = 5 * k; });
  });
  for (const L of LAMPS) H.cue(L.lit, () => H.recordFlap({ size: 0.2, up: true, pan: 0, distance: 6 }));     // a lamp catches: a small paper tick
  const follow = (dx = 1.5, y = 2.6) => (t) => { const x = manAt(t).x; return [x + dx, y, roadZ(x)]; };
  const cinema = createCinema(H, { duration: PLAN.duration, shots: [
    ...PLAN.shots('dusk', [
      { bars: 2, preset: 'establishing', target: [-14, 2, -1], move: { kind: 'orbit', fromDeg: 6, deltaDeg: 8 }, focus: [-16, 2, 0] },   // the street, from above
      { bars: 3, preset: 'medium', target: follow(), azimDeg: -8, pitchDeg: 17, dist: 22 },                                                 // with him, at eye level
    ]),
    ...PLAN.shots('lamps', [
      { bars: 2, from: { target: [-2, 3, 0], azimDeg: 8, pitchDeg: 22, dist: 31 }, to: { target: [3.2, 3.2, 0], azimDeg: 4, pitchDeg: 20, dist: 28 }, focus: follow(0, 2.6) },
      // in to the third globe, to rest on it at exactly the size the moon will have: the match cut
      { bars: 1, from: { target: [6.4, 4.4, -0.3], azimDeg: 0, pitchDeg: 19, dist: 17, fov: MATCH.fov }, to: { target: GLOBE3, azimDeg: 0, pitchDeg: MATCH.pitch, dist: matchCutDist({ radius: MATCH.globeR, frac: MATCH.frac, fov: MATCH.fov }), fov: MATCH.fov }, focus: GLOBE3, drift: 0 },
    ]),
  ] });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'road', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema, score: SCORE });
}

// ---- sheet 2: his own door, at night ----------------------------------------------------------------------------------------------
function home() {
  const H = createHarness({ bounds: { x0: -48, x1: 48, z0: -46, z1: 36 }, ground: '#8f9a84', stock: '#f6eedc', standing: true, autoOpen: false, roam: true, crossTurn: 30, mood: 'night',
    view: { yaw: 6, pitch: 30, dist: 44, target: [0, 3, -3] } });
  const pathPts = [[-48, 1], [-20, 0.8], [-6, 0.6], [2, -1.2], [4.2, -3.6]];
  H.printGround(({ g, ppu, rnd: r, washes, torn, bandOf, drifts }) => {
    washes(['#8a9a80', '#7d9078', '#98a488']);
    torn(bandOf(pathPts, 1.9), '#d8ccac');
    drifts((px, py) => { g.fillStyle = r() < 0.5 ? 'rgba(60,84,60,0.32)' : 'rgba(226,226,200,0.3)'; g.beginPath(); g.arc(px, py, (0.08 + r() * 0.13) * ppu, 0, Math.PI * 2); g.fill(); }, { n: 5200 });
  });
  createCyclorama(H, { preset: 'nightSky', center: [0, -4], arcDeg: 200, height: 26 });
  const MOON = [-7, 10.4, -16];
  const moonPts = P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 9, 0.03); D.rect(g, -0.7, 0, 1.4, 0.3, 0.06); circle(g, 0, MOON[1], MATCH.moonR); }, { w: 4, h: 12.4, name: 'paper moon' });
  const moon = makeCard(moonPts, { paper: H.paper, thickness: 0.08, edgeWidth: 0.07, pxPerUnit: 44, seed: 5, back: 'kraft', glowColor: '#fff0c4', glow: 1.5,
    paint: (P) => { P.fill('#77705e'); P.draw((g) => { g.fillStyle = '#f6edd2'; circle(g, 0, MOON[1], MATCH.moonR - 0.1); g.fillStyle = 'rgba(190,176,140,0.5)'; circle(g, -0.5, MOON[1] + 0.4, 0.34); circle(g, 0.55, MOON[1] - 0.5, 0.26); circle(g, 0.2, MOON[1] + 0.8, 0.16); }); P.glow((g) => circle(g, 0, MOON[1], MATCH.moonR - 0.1)); } });
  H.popup(null, null, { node: moon, height: 12.4, x: MOON[0], z: MOON[2], yaw: 0, level: true });       // a paper moon on its wire: lit by setGlow, not by the mood
  const house = H.popup(null, null, { node: boxHouse({ w: 6, d: 4.4, wallH: 3.7, roofH: 2.8, colors: { wall: '#e6d2b4', roof: '#7f5a52', window: C.window, door: C.door, ink: C.ink }, paper: H.paper, seed: 83 }), height: 6.5, x: 5.5, z: -6.5, yaw: -0.16 });
  H.glowing(house.group); H.lamp(5, 2.4, -3.6, 0.8, 12);
  for (const [x, z, h] of [[-14, -9, 10], [14, -10, 10.5], [-24, -12, 9.5], [25, -13, 10], [-33, -6, 8.5], [0, -17, 11], [34, -7, 9]]) H.popup(...tree(h), { x, z, cross: true, sway: 0.6 });
  for (const [x, z, h] of [[-19, -16, 11], [19, -17, 11.5], [-40, -13, 10], [41, -14, 10], [9, -20, 12]]) H.popup(...pine(h), { x, z, cross: true });
  for (let x = -44; x <= 44; x += between(3.8, 5.6)) if (x < -3 || x > 10) H.popup(...shrub(between(2.4, 3.8)), { x, z: between(-4.6, -3) - (x > 10 ? 2 : 0), sway: 0.4 });
  for (let x = -40; x <= 40; x += between(5, 8)) H.popup(...shrub(between(3, 4.6)), { x, z: between(6, 13) });
  const LAMP = { x: -2.6, lit: A.home + 4.4, card: lampPost(H, 41) };
  H.popup(null, null, { node: LAMP.card, height: 6.1, x: LAMP.x, z: -0.9, yaw: 0, level: true }); H.lamp(LAMP.x, 5.2, 0, 1, 18);
  const man = lamplighter(H); H.scene.add(man.root);
  const manAt = (t) => { const u = t - A.home; const x = u < 5.6 ? lerp(-13, -4, smooth(-0.4, 3.4, u)) : lerp(-4, 0.4, smooth(5.8, 8.6, u)); return { x, s: Math.max(1 - smooth(2.9, 3.4, u), pulse(5.8, 8.6, u, 0.5)), reach: pulse(3.4, 5.4, u, 0.7) }; };
  H.onStep((t) => {
    man.pose({ ...manAt(t), z: 0.7 });
    H.mixMood('night');
    const k = smooth(LAMP.lit, LAMP.lit + 0.5, t) * (0.9 + 0.1 * Math.sin(t * 13));
    LAMP.card.userData.setGlow(0.05 + 2.6 * k);
    if (H.lampLights[1]) H.lampLights[1].intensity = 6 * k;                     // lampLights follow the order of H.lamp(): [the window, the street lamp]
  });
  H.cue(LAMP.lit, () => H.recordFlap({ size: 0.2, up: true, pan: 0, distance: 6 }));
  const cinema = createCinema(H, { duration: PLAN.duration, shots: PLAN.shots('home', [
    // out from the moon (the same disc the globe was) to the whole yard
    { bars: 2, from: { target: MOON, azimDeg: 0, pitchDeg: MATCH.pitch, dist: matchCutDist({ radius: MATCH.moonR, frac: MATCH.frac, fov: MATCH.fov }), fov: MATCH.fov }, to: { target: [-1, 1.8, -2], azimDeg: 6, pitchDeg: 25, dist: 42, fov: 26 }, focus: [{ at: 0, target: MOON }, { at: 1.1, to: [LAMP.x, 3, 0], duration: 1.6 }], drift: 0 },   // a focus PULL, never a step: check() flags a jump
    { bars: 2, preset: 'medium', target: (t) => [manAt(t).x + 1.2, 3, 0.7], azimDeg: -6, pitchDeg: 18, dist: 25, move: { kind: 'push', by: -4 } },
  ]) });
  H.start();
  return createFilm(H, { plan: PLAN, sheet: 'home', lines: LINES, flats: FLATS, gain: GAIN, camera: cinema, score: SCORE });
}

window.__sheet = SHEET;
({ road, home })[SHEET]();
