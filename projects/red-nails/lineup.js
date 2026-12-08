// projects/red-nails/lineup.js: a review page for the cast (not part of the film).
//   http://localhost:5222/lineup.html?capture&size=1280x720   then   __film.shots([[1, 'cast_a'], [3.5, 'cast_b'], ...])
import { createCinema } from './papercraft/lib/paper-cinema.js';
import { createFilm, filmPlan } from './papercraft/lib/paper-film.js';
import { createHarness } from './harness.js';
import { PALETTE as C } from './plan.js';
import { NOIR_MOODS, createMan, createWife, createSon, createOldMother, createPolice, createNeighbor, createLittleGirl, createYoungBoy, createYoungMother, createBodyBundle } from './cast.js';

const PLAN = filmPlan({ fps: 30, bpm: 96, duration: 20, acts: [{ id: 'lineup', sheet: 'lineup', at: 0 }] });
const H = createHarness({ bounds: { x0: -30, x1: 50, z0: -20, z1: 20 }, ground: '#8f8a80', stock: C.stockHouse, moods: NOIR_MOODS, mood: 'flashbackBleach', standing: true, autoOpen: false, view: { yaw: 0, pitch: 12, dist: 20, target: [0, 2, 0] } });
H.printGround(({ washes }) => washes(['#8f8a80', '#858076', '#99948a']));
const add = (p) => { H.scene.add(p.root); return p; };
const man = add(createMan(H, 101)), man2 = add(createMan(H, 111)), man3 = add(createMan(H, 121));
const wife = add(createWife(H, 201)), wife2 = add(createWife(H, 211)), wife3 = add(createWife(H, 221));
const son = add(createSon(H, 301)), son2 = add(createSon(H, 311));
const mom = add(createOldMother(H, 401)), mom2 = add(createOldMother(H, 411)), mom3 = add(createOldMother(H, 421));
const cop = add(createPolice(H, 501)), cop2 = add(createPolice(H, 521, { build: 1 })), nb = add(createNeighbor(H, 261));
const boy = add(createYoungBoy(H, 621)), ym = add(createYoungMother(H, 641));
const girl = add(createLittleGirl(H, { seed: 601 }));
girl.root.position.set(-21, 0, 3);
const bundle = createBodyBundle(H, 951); bundle.position.set(-15, 0.4, 3); H.scene.add(bundle);

H.onStep((t) => {
  H.mixMood('flashbackBleach');
  man.pose({ x: -9 + t * 0.9, walk: 1, showBriefcase: true });
  man2.pose({ x: -5.5, kneel: 1, reach: 0.6, holdLipstick: true });
  man3.pose({ x: -2, carry: true, walk: 0.6, phase: t * 3 });
  wife.pose({ x: 1, point: 1, t });
  wife2.pose({ x: 3.5, panic: 1, t, facing: -1 });
  wife3.pose({ x: 6.5, sit: 1, recoil: 1, cover: 1, t });
  son.pose({ x: 10, sit: 1, playTime: t });
  son2.pose({ x: 13, walk: 1, phase: t * 3 });
  mom.pose({ x: 17.0, z: 0, hunch: 0.9, crouch: 0.5, showPinwheel: true, senileTime: t + 1 });
  mom2.pose({ x: 20.0, z: 0, hunch: 0.9, crouch: 0.4, redNails: true, raiseHands: 1, senileTime: t + 1, wiggle: t });
  mom3.pose({ x: 23.0, z: 0, hunch: 0.05, revealTruth: 1, redNails: true });
  cop.pose({ x: 27.0, z: 0, walk: 0.8, phase: t * 3, aim: 0.7, t });
  cop2.pose({ x: 30.0, z: 0, knock: (t % 2) / 2 });
  nb.pose({ x: 33.0, z: 0, point: 1, facing: -1 });
  boy.pose({ x: 36.0, z: 0, offer: 1, tiptoe: 1 });
  ym.pose({ x: 37.6, z: 0, facing: -1, kneel: 1, receive: 1 });
});
const shot = (target, dist, extra = {}) => ({ bars: 1, fov: 26, target, azimDeg: 0, pitchDeg: 8, dist, focus: target, depthWeight: 1, depthScale: 0.3, focusBand: 0.9, maxBlur: 2, ...extra });
const cinema = createCinema(H, { duration: PLAN.duration, shots: PLAN.shots('lineup', [
  shot([-5.5, 2, 0], 14), shot([4, 2, 0], 14), shot([11.5, 1.8, 0], 11), shot([20, 2, 0], 12), shot([21.5, 2.6, 0], 6.5),
  shot([30, 2, 0], 13), shot([36.8, 1.6, 0], 9), shot([-18, 0.4, 3], 13, { pitchDeg: 62 }),
]) });
H.start();
createFilm(H, { plan: PLAN, sheet: 'lineup', lines: [], flats: [], camera: cinema });
