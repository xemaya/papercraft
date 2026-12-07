// Unit tests of the kit's engine-free parts (no browser): node tests/unit.mjs
// The browser side (templates, look gates, hero clipping, formats, video colour, audio levels): python tests/browser.py
import assert from 'node:assert/strict';

const LIB = new URL('../skills/papercraft/assets/lib/', import.meta.url);
const P2 = await import(new URL('paperkit-2d.js', LIB));
const PM = await import(new URL('paper-motion.js', LIB));
const PS = await import(new URL('paper-sound.js', LIB));
const PMU = await import(new URL('paper-music.js', LIB));
const PC = await import(new URL('paper-cinema.js', LIB));
const PF = await import(new URL('paper-film.js', LIB));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

function bandEnergyPct(buf, sr, cutoffHz) {
  // Exact radix-2 Cooley-Tukey FFT over the full buffer (power-of-2 zero-padded)
  let N = 1;
  while (N < buf.length && N < 16384) N <<= 1;
  const re = new Float64Array(N), im = new Float64Array(N);
  const len = Math.min(N, buf.length);
  for (let i = 0; i < len; i++) re[i] = buf[i];
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; }
  }
  for (let l = 2; l <= N; l <<= 1) {
    const ang = (-2 * Math.PI) / l, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < N; i += l) {
      let cr = 1, ci = 0;
      for (let j = 0; j < l / 2; j++) {
        const u = i + j, v = u + l / 2;
        const tr = re[v] * cr - im[v] * ci, ti = re[v] * ci + im[v] * cr;
        re[v] = re[u] - tr; im[v] = im[u] - ti;
        re[u] += tr; im[u] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  let tot = 0, low = 0;
  for (let k = 1; k <= N / 2; k++) {
    const p = re[k] * re[k] + im[k] * im[k];
    tot += p;
    if ((k * sr) / N <= cutoffHz) low += p;
  }
  return tot > 0 ? (100 * low) / tot : 100;
}

console.log('=== 1. paperkit-2d.js ===');
test('shape.ngon builds clean regular polygons', () => {
  const hex = P2.shape.ngon(6, 2.5);
  assert.equal(hex.length, 6);
  for (const [x, y] of hex) assert.ok(Math.abs(Math.hypot(x, y) - 2.5) < 1e-9);
  const v = P2.validateOutline(hex);
  assert.equal(v.ok, true, v.issues.join('; '));
  assert.ok(v.area > 15 && v.area < 17);
});

test('shape.roundedRect builds smooth rectangle resting on y=0', () => {
  const rr = P2.shape.roundedRect(4, 2, 0.4, 8);
  const v = P2.validateOutline(rr);
  assert.equal(v.ok, true, v.issues.join('; '));
  const b = P2.bbox(rr);
  assert.ok(Math.abs(b.x0 + 2) < 1e-6 && Math.abs(b.x1 - 2) < 1e-6);
  assert.ok(Math.abs(b.y0) < 1e-6 && Math.abs(b.y1 - 2) < 1e-6);
});

test('shape.cloud builds smooth round-puffed cloud on flat base (no spikes)', () => {
  const cl = P2.shape.cloud(P2.rng(7), { w: 4.4, h: 2.0, puffs: 5 });
  const cl2 = P2.shape.cloud({ w: 4.4, h: 2.0, puffs: 5 });
  for (const c of [cl, cl2]) {
    const v = P2.validateOutline(c);
    assert.equal(v.ok, true, v.issues.join('; '));
    const b = P2.bbox(c);
    assert.ok(b.y0 >= -1e-6, `cloud base should sit at y>=0, got ${b.y0}`);
    assert.ok(b.w > 3.5 && b.h > 1.5);
  }
});

test('validateOutline catches self-intersections, NaN, and degenerate polygons', () => {
  const bowtie = [[-1, 0], [1, 2], [1, 0], [-1, 2]];
  const v1 = P2.validateOutline(bowtie);
  assert.equal(v1.ok, false);
  assert.ok(v1.issues.some((s) => s.includes('self-intersect')));

  const nanPoly = [[0, 0], [1, NaN], [1, 1]];
  assert.equal(P2.validateOutline(nanPoly).ok, false);

  const linePoly = [[0, 0], [1, 0], [2, 0]];
  assert.equal(P2.validateOutline(linePoly).ok, false);
});

console.log('=== 2. paper-motion.js ===');
test('FlapSpring meets rise overshoot & settle acceptance bands', () => {
  const f = new PM.FlapSpring({ p: 0, size: 0.4 });
  f.set(1);
  let maxP = 0, tUp = null;
  for (let i = 1; i <= 120; i++) {
    const p = f.step(1 / 60);
    if (p > maxP) maxP = p;
    if (tUp === null && p >= 1) tUp = i / 60;
  }
  assert.ok(maxP >= 1.08 && maxP <= 1.16, `overshoot ${maxP}`);
  assert.ok(tUp >= 0.16 && tUp <= 0.34, `tUp ${tUp}`);
  assert.ok(Math.abs(f.p - 1) < 0.005, `settled p=${f.p}`);
});

test('smootherstep endpoints, midpoint, descending range, and monotonicity', () => {
  assert.equal(PM.smootherstep(0, 1, -0.5), 0);
  assert.equal(PM.smootherstep(0, 1, 0), 0);
  assert.equal(PM.smootherstep(0, 1, 0.5), 0.5);
  assert.equal(PM.smootherstep(0, 1, 1), 1);
  assert.equal(PM.smootherstep(0, 1, 2), 1);
  assert.equal(PM.smootherstep(-2, -10, 0), 0);
  assert.equal(PM.smootherstep(-2, -10, -6), 0.5);
  assert.equal(PM.smootherstep(-2, -10, -12), 1);
});

test('glideSchedule holds cleanly, slows at dips, and is strictly monotonic', () => {
  const g = PM.glideSchedule({
    duration: 10, fps: 60, holdStart: 1.0, easeIn: 1.0, easeOut: 1.2, holdEnd: 1.0,
    dips: [{ u: 0.5, width: 0.08, factor: 0.3 }],
  });
  assert.equal(g(0), 0);
  assert.equal(g(0.95), 0);
  assert.equal(g(9.1), 1);
  assert.equal(g(10), 1);
  let prev = 0;
  let speedAtDip = null, speedFast = null;
  for (let i = 1; i <= 600; i++) {
    const t = i / 60, u = g(t);
    assert.ok(u >= prev - 1e-12, `non-monotonic at t=${t}: ${prev} -> ${u}`);
    const du = u - prev;
    if (Math.abs(u - 0.5) < 0.01 && speedAtDip === null) speedAtDip = du;
    if (Math.abs(u - 0.25) < 0.01 && speedFast === null) speedFast = du;
    prev = u;
  }
  assert.ok(speedAtDip < speedFast * 0.65, `expected dip slowdown (${speedAtDip} vs ${speedFast})`);
});

test('polarCameraPos computes exact spherical coordinates', () => {
  const p = PM.polarCameraPos({ target: [1, 2, 3], azim: 0, pitchDeg: 45, dist: 20, time: 0, drift: 0 });
  const c = 20 * Math.SQRT1_2;
  assert.ok(Math.abs(p[0] - 1) < 1e-9);
  assert.ok(Math.abs(p[1] - (2 + c)) < 1e-9);
  assert.ok(Math.abs(p[2] - (3 + c)) < 1e-9);
});

test('checkContinuity passes smooth paths (incl. PI wrap) and catches teleports', () => {
  // Smooth continuous circular walk that wraps yaw across +/- PI
  const good = PM.checkContinuity((t) => {
    const a = -Math.PI + t * 1.2;
    const yaw = Math.atan2(Math.sin(a), Math.cos(a));
    return { pos: [Math.cos(a) * 3, 0, Math.sin(a) * 3], yaw, dist: 30 + Math.sin(t) * 2 };
  }, { duration: 4, fps: 60 });
  assert.equal(good.ok, true, JSON.stringify(good.issues));

  // Simulated fal 5.15s teleport & 5.4s camera distance jump
  const bad = PM.checkContinuity((t) => ({
    pos: [t < 2.0 ? -0.635 : 0.0, 0, 0],
    yaw: 0,
    dist: t < 2.5 ? 32.2 : 35.0,
  }), { duration: 3, fps: 60 });
  assert.equal(bad.ok, false);
  assert.ok(bad.issues.some((x) => x.kind === 'pos'));
  assert.ok(bad.issues.some((x) => x.kind === 'dist'));
});

test('checkContinuity skips the step across a cut and checks a loop seam', () => {
  // two shots: the camera jumps 40 units at t = 2 (a cut), and each shot is smooth
  const film = (t) => ({ pos: [t < 2 ? t : 40 + t, 0, 0], yaw: t < 2 ? 0 : 2, dist: 30 });
  assert.equal(PM.checkContinuity(film, { duration: 4, fps: 30 }).ok, false, 'an unmarked cut is a jump');
  assert.equal(PM.checkContinuity(film, { duration: 4, fps: 30, cuts: [2] }).ok, true, 'a marked cut is not');
  assert.equal(PM.checkContinuity(film, { duration: 4, fps: 30, cuts: [1] }).ok, false, 'a cut marked at the wrong time does not hide the jump');
  assert.equal(PM.checkContinuity(film, { duration: 4, fps: 30, cuts: 2 }).ok, true, 'one cut may be given as a number');
  // a cut that falls on a frame time, at every common rate: the step that carries the jump is the one skipped
  for (const fps of [24, 25, 30, 60]) {
    for (let j = 1; j < 5 * fps; j += 7) {
      const c = j / fps, shot = (t) => ({ pos: [t < c ? 0 : 50, 0, 0] });
      assert.equal(PM.checkContinuity(shot, { duration: 6, fps, cuts: [c] }).ok, true, `cut at ${c} s, ${fps} fps`);
    }
    for (const c of [0.1, 0.7, 1.8, 2.3, 4.9]) {
      const shot = (t) => ({ pos: [t < c ? 0 : 50, 0, 0] });
      assert.equal(PM.checkContinuity(shot, { duration: 6, fps, cuts: [c] }).ok, true, `cut at ${c} s, ${fps} fps`);
    }
  }
  // a loop: an orbit that closes, and one that stops a quarter turn short
  const orbit = (turns) => (t) => ({ pos: [Math.cos(t / 8 * turns * 2 * Math.PI) * 30, 20, Math.sin(t / 8 * turns * 2 * Math.PI) * 30], azim: t / 8 * turns * 2 * Math.PI });
  assert.equal(PM.checkContinuity(orbit(1), { duration: 8, fps: 30, loop: true }).ok, true, 'a full turn closes');
  const open = PM.checkContinuity(orbit(0.75), { duration: 8, fps: 30, loop: true });
  assert.equal(open.ok, false, 'three quarters of a turn does not close');
  assert.ok(open.issues.every((i) => i.seam && i.t === 8), 'the only issues are at the seam');
  assert.equal(PM.checkContinuity(orbit(0.75), { duration: 8, fps: 30 }).ok, true, 'without loop the open orbit is a fine one-way move');
});

test('checkContinuity flags non-finite values and pitch snaps', () => {
  const nan = PM.checkContinuity((t) => ({ pos: [t, t > 1 ? NaN : 0, 0], yaw: 0, dist: 30 }), { duration: 2, fps: 30 });
  assert.equal(nan.ok, false);
  assert.ok(nan.issues.some((x) => x.kind === 'nan' && x.field === 'pos.y'));
  const pitch = PM.checkContinuity((t) => ({ pos: [0, 0, 0], pitchDeg: t < 1 ? 44 : 80 }), { duration: 2, fps: 60 });
  assert.equal(pitch.ok, false);
  assert.ok(pitch.issues.some((x) => x.kind === 'pitch'));
  const calm = PM.checkContinuity((t) => ({ pos: [0, 0, 0], pitchDeg: 44 + 4 * Math.sin(t) }), { duration: 4, fps: 60 });
  assert.equal(calm.ok, true, JSON.stringify(calm.issues));
});

console.log('=== 3. paper-sound.js ===');
test('FLAP_PRESETS warm/crisp/soft exist and warm is default', () => {
  assert.equal(PS.FLAP, PS.FLAP_PRESETS.warm);
  assert.ok(PS.FLAP_PRESETS.soft.lpHz < PS.FLAP_PRESETS.warm.lpHz);
  assert.ok(PS.FLAP_PRESETS.warm.lpHz < PS.FLAP_PRESETS.crisp.lpHz);
});

test('synthFlap passes hygiene, determinism, and spectral warmth', () => {
  const sr = 48000;
  for (const [name, preset] of Object.entries(PS.FLAP_PRESETS)) {
    for (const size of [0.2, 0.75]) {
      for (const up of [true, false]) {
        const P = PS.flapParams({ size, up, seed: 42 }, preset);
        const buf = PS.synthFlap({ size, up, pitch: P.pitch, dur: P.dur, seed: P.synthSeed, sr }, preset);
        const buf2 = PS.synthFlap({ size, up, pitch: P.pitch, dur: P.dur, seed: P.synthSeed, sr }, preset);
        // Bit-identical determinism
        assert.equal(buf.length, buf2.length);
        for (let i = 0; i < buf.length; i++) {
          assert.ok(Number.isFinite(buf[i]), `${name} non-finite sample`);
          assert.equal(buf[i], buf2[i]);
        }
        let peak = 0, at = 0, tail = 0;
        for (let i = 0; i < buf.length; i++) {
          const a = Math.abs(buf[i]);
          if (a > peak) { peak = a; at = i; }
          if (i >= buf.length - sr / 1000) tail = Math.max(tail, a);
        }
        const attackMs = (at / sr) * 1000;
        const firstRel = Math.abs(buf[0]) / peak;
        const tailDb = 20 * Math.log10(tail / peak + 1e-12);
        assert.ok(attackMs <= 8.0, `${name} s=${size} up=${up} attackMs=${attackMs.toFixed(2)}`);
        assert.ok(firstRel < 0.02, `${name} firstRel=${firstRel}`);
        assert.ok(tailDb < -35, `${name} tailDb=${tailDb.toFixed(1)}`);
        if (name === 'warm' && up) {
          const e15 = bandEnergyPct(buf, sr, 1500);
          const e25 = bandEnergyPct(buf, sr, 2500);
          assert.ok(e15 >= 75, `warm s=${size} <1.5kHz was ${e15.toFixed(1)}%`);
          assert.ok(e25 >= 90, `warm s=${size} <2.5kHz was ${e25.toFixed(1)}%`);
        }
      }
    }
  }
});

test('encodeWav16 produces valid 16-bit PCM RIFF/WAVE bytes', () => {
  const ch0 = new Float32Array([0, 0.5, -0.5, 1.0]);
  const ch1 = new Float32Array([0, -0.25, 0.25, -1.0]);
  const wav = PS.encodeWav16({ numberOfChannels: 2, length: 4, sampleRate: 48000, channels: [ch0, ch1] });
  assert.equal(wav.byteLength, 44 + 4 * 2 * 2);
  const txt = (a, b) => String.fromCharCode(...wav.subarray(a, b));
  assert.equal(txt(0, 4), 'RIFF');
  assert.equal(txt(8, 12), 'WAVE');
  assert.equal(txt(12, 16), 'fmt ');
  assert.equal(txt(36, 40), 'data');
  const dv = new DataView(wav.buffer);
  assert.equal(dv.getUint16(20, true), 1); // PCM
  assert.equal(dv.getUint16(22, true), 2); // stereo
  assert.equal(dv.getUint32(24, true), 48000);
  assert.equal(dv.getInt16(44 + 4, true), Math.round(0.5 * 32767));
});

test('createFlapCollector picks nearest/largest single winner and deduplicates keys', () => {
  const fired = [];
  const col = PS.createFlapCollector((ev) => fired.push(ev), { falloff: 9, groupWindow: 0.5 });
  col.add({ key: 'far', size: 0.9, distance: 20 });
  col.add({ key: 'nearSmall', size: 0.2, distance: 1 });
  col.add({ key: 'nearBig', size: 0.85, distance: 1.2 });
  col.flush(1.0);
  assert.equal(fired.length, 1);
  assert.equal(fired[0].key, 'nearBig');
  // Same key within groupWindow is suppressed
  col.add({ key: 'nearBig', size: 0.85, distance: 1.2 });
  col.flush(1.2);
  assert.equal(fired.length, 1);
  // After groupWindow expires it fires again
  col.add({ key: 'nearBig', size: 0.85, distance: 1.2 });
  col.flush(1.7);
  assert.equal(fired.length, 2);
});

test('createFlapCollector still speaks after the clock restarts', () => {
  const fired = [];
  const col = PS.createFlapCollector((ev) => fired.push(ev), { groupWindow: 0.5 });
  col.add({ key: 'a', size: 0.6 }); col.flush(9.9);
  col.add({ key: 'a', size: 0.6 }); col.flush(0.6);        // restart(): the clock went back; 0.6 is far from 9.9
  assert.equal(fired.length, 2);
  col.reset();
  col.add({ key: 'a', size: 0.6 }); col.flush(0.7);        // reset() forgets the window
  assert.equal(fired.length, 3);
});

console.log('=== 4. paper-music.js ===');
test('synthFeltPiano generates clean, warm, click-free notes', () => {
  assert.equal(PMU.midiToHz(69), 440);
  assert.equal(PMU.midiToHz(57), 220);
  for (const midi of [48, 60, 76]) {
    const pcm = PMU.synthFeltPiano(midi, 7, 48000);
    assert.ok(pcm.length > 48000);
    let peak = 0;
    for (let i = 0; i < pcm.length; i++) {
      assert.ok(Number.isFinite(pcm[i]));
      peak = Math.max(peak, Math.abs(pcm[i]));
    }
    assert.ok(peak > 0.85 && peak <= 0.96, `midi ${midi} peak=${peak}`);
    assert.ok(Math.abs(pcm[0]) < 0.01, `onset click on midi ${midi}`);
    assert.ok(Math.abs(pcm[pcm.length - 1]) < 0.01, `tail click on midi ${midi}`);
    const warmPct = bandEnergyPct(pcm.subarray(1000, 3048), 48000, 2500);
    assert.ok(warmPct >= 88, `midi ${midi} <2.5kHz was ${warmPct.toFixed(1)}%`);
  }
});

console.log('=== 5. paper-cinema.js ===');
test('resolveShotPreset scales with heroHeight and switches low angles to pure optical DOF', () => {
  const est = PC.resolveShotPreset('establishing', {}, 3.6);
  assert.equal(est.pitchDeg, 46);
  assert.ok(Math.abs(est.dist - 13.5 * 3.6) < 1e-6);
  assert.equal(est.lens.depthWeight, 0.8);
  assert.equal(est.lens.depthScale, null);

  const low = PC.resolveShotPreset('lowHero', {}, 4.0);
  assert.equal(low.pitchDeg, 5);
  assert.ok(Math.abs(low.dist - 4.4 * 4.0) < 1e-6);
  assert.equal(low.lens.depthWeight, 1.0);
  assert.ok(low.lens.depthScale >= 3.0);

  const customLow = PC.resolveShotPreset('establishing', { pitchDeg: 10 }, 3.6);
  assert.ok(customLow.lens.depthWeight > 0.98, `expected auto depthWeight -> 1 at 10 deg, got ${customLow.lens.depthWeight}`);
  assert.ok(customLow.lens.depthScale > 2.8);
});

test('dollyZoomDist preserves exact apparent subject screen height across FOV sweeps', () => {
  const anchorDist = 18, fov0 = 18, subjectH = 3.6;
  const apparent0 = subjectH / (2 * anchorDist * Math.tan((fov0 * Math.PI) / 360));
  for (const fov of [14, 22, 28, 36, 45]) {
    const d = PC.dollyZoomDist(anchorDist, fov0, fov);
    const apparent = subjectH / (2 * d * Math.tan((fov * Math.PI) / 360));
    assert.ok(Math.abs(apparent - apparent0) < 1e-12, `fov=${fov} apparent mismatch`);
  }
});

test('opticalFocusLerp interpolates log-depth geometrically and supports C2 focusPull overshoot', () => {
  const cam = [0, 2, 20];
  const nearPt = [0, 2, 16]; // dA = 4
  const farPt = [0, 2, -16]; // dB = 36 -> geometric mean sqrt(4 * 36) = 12 -> z = 20 - 12 = 8
  const mid = PC.opticalFocusLerp(cam, nearPt, farPt, 0.5, { ease: 'linear' });
  assert.ok(Math.abs(mid[2] - 8) < 1e-9, `expected log-depth midpoint z=8, got ${mid[2]}`);

  // C2 focusPull curve overshoots at u=0.72 and settles to exact target at u=1.0
  const peak = PC.opticalFocusLerp(cam, nearPt, farPt, 0.72, { ease: 'focusPull', overshoot: 0.05 });
  const dPeak = Math.hypot(peak[0] - cam[0], peak[1] - cam[1], peak[2] - cam[2]);
  assert.ok(dPeak > 36.1, `expected slight optical focus overshoot past 36, got ${dPeak}`);
  const settled = PC.opticalFocusLerp(cam, nearPt, farPt, 1.0, { ease: 'focusPull', overshoot: 0.05 });
  assert.ok(Math.abs(settled[2] - (-16)) < 1e-9);
});

test('createCinema sequences multi-shot cuts, glides, rackFocus and continuity checks', () => {
  const cinema = PC.createCinema({
    heroHeight: 3.6,
    shots: [
      { id: 'est', duration: 3.0, preset: 'establishing', target: [0, 2, 0], move: { kind: 'orbit', deltaDeg: 16 } },
      {
        id: 'ots', duration: 3.5, preset: 'ots', target: [0, 2.4, 0], azimDeg: -18,
        focus: [
          { at: 0, target: [-1.2, 1.8, 7], focusBand: 0.14 },
          { at: 0.8, to: [0, 2.4, 0], duration: 0.9, overshoot: 0.03 },
          { at: 2.1, to: [0, 5.5, -9], duration: 0.9, focusBand: 0.22 },
        ],
      },
      { id: 'hero', duration: 2.5, preset: 'lowHero', transition: { type: 'glide', duration: 0.8 }, target: [0, 5.5, -9], move: { kind: 'dollyZoom', fovFrom: 20, fovTo: 32 } },
    ],
  });
  assert.equal(cinema.duration, 9.0);
  assert.deepEqual(cinema.cuts, [3]);
  const cont = cinema.checkContinuity({ fps: 60 });
  assert.equal(cont.ok, true, JSON.stringify(cont.issues));

  const fEarly = cinema.evaluate(3.2).focus;
  const fMid = cinema.evaluate(4.9).focus;
  const fLate = cinema.evaluate(6.3).focus;
  assert.ok(Math.abs(fEarly[2] - 7) < 1e-6);
  assert.ok(Math.abs(fMid[2] - 0) < 1e-6);
  assert.ok(Math.abs(fLate[2] - (-9)) < 1e-6);

  cinema.rackFocus({ at: 1.5, from: [0, 2, 12], to: [0, 2, -25], duration: 0.001 });
  const broken = cinema.checkContinuity({ fps: 60 });
  assert.equal(broken.ok, false);
  assert.ok(broken.issues.some((x) => x.kind === 'focus'));
});

test('cycloramaArcLayout produces valid outlines with seamless crease heights and inward normals', () => {
  const layout = PC.cycloramaArcLayout({
    center: [0, -2], radius: 34, arcDeg: 190, facingDeg: 0, segments: 9, height: 26, overlap: 0.2, profile: 'mountains', seed: 19,
  });
  assert.equal(layout.panels.length, 9);
  for (let i = 0; i < layout.panels.length; i++) {
    const p = layout.panels[i];
    const v = P2.validateOutline(p.pts);
    assert.equal(v.ok, true, `panel ${i} invalid: ${v.issues.join('; ')}`);
    const nx = Math.sin(p.yaw), nz = Math.cos(p.yaw);
    const toCx = layout.center[0] - p.x, toCz = layout.center[1] - p.z;
    const dot = (nx * toCx + nz * toCz) / Math.hypot(toCx, toCz);
    assert.ok(dot > 0.999, `panel ${i} normal does not face stage center (dot=${dot})`);
    if (i > 0) {
      const prevRightTopY = layout.panels[i - 1].pts[2][1];
      const curLeftTopY = p.pts[p.pts.length - 1][1];
      assert.ok(Math.abs(prevRightTopY - curLeftTopY) < 1e-9, `crease step between panel ${i - 1} and ${i}`);
    }
  }
});

test('createCyclorama (accordion & curved) and createCinema attach cleanly to a 3D Harness interface', () => {
  class Vec3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
    subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
    crossVectors(a, b) { this.x = a.y * b.z - a.z * b.y; this.y = a.z * b.x - a.x * b.z; this.z = a.x * b.y - a.y * b.x; return this; }
    normalize() { const l = Math.hypot(this.x, this.y, this.z) || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
    applyAxisAngle() { return this; }
    distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  }
  class BufGeo {
    constructor() { this.attrs = {}; this.groups = []; }
    setAttribute(k, v) { this.attrs[k] = v; }
    setIndex(idx) { this.index = idx; }
    clearGroups() { this.groups = []; }
    addGroup(start, count, matIdx) { this.groups.push({ start, count, matIdx }); }
    translate() { return this; }
  }
  class Mesh {
    constructor(geo, mat) { this.isMesh = true; this.geometry = geo; this.material = mat; this.userData = {}; }
    traverse(fn) { fn(this); }
  }
  let controller = null;
  const cues = [], popups = [], glowed = [];
  const mockH = {
    heroHeight: 3.6,
    bounds: { x0: -48, x1: 48, z0: -48, z1: 40 },
    THREE: { Vector3: Vec3, BufferGeometry: BufGeo, Float32BufferAttribute: function (a, s) { this.array = a; this.itemSize = s; }, Mesh },
    popup(pts, paint, opts = {}) {
      const m = opts.node || new Mesh({ type: 'ExtrudeGeometry' }, []);
      const group = { position: new Vec3(opts.x || 0, 0, opts.z || 0), userData: {}, traverse(fn) { fn(group); if (m.traverse) m.traverse(fn); } };
      const h = { group, pts, paint, opts };
      popups.push(h);
      return h;
    },
    printed() { return ['front', 'side', 'back']; },
    glowing(g) { glowed.push(g); },
    cue(t, fn) { cues.push({ t, fn }); },
    fold() {},
    setCameraController(fn) { controller = fn; },
  };

  const cycAcc = PC.createCyclorama(mockH, { preset: 'harbour', mode: 'accordion', segments: 7, wings: { pairs: 1 } });
  // sky (7) + farHorizon (7) + midRelief (max(5, 7-2) = 5) + 1 pair wings (2) = 21 hinged pieces
  assert.equal(cycAcc.handles.length, 21);
  assert.ok(glowed.length >= 14, 'sky and harbour horizon panels register glowing masks');

  const prevCount = popups.length;
  const cycCurved = PC.createCyclorama(mockH, { preset: 'alpine', mode: 'curved', wings: false });
  assert.equal(cycCurved.handles.length, 3);
  assert.equal(popups.length - prevCount, 3);
  const skyMesh = cycCurved.handles[0].opts.node;
  assert.equal(skyMesh.castShadow, false, 'outer sky sweep must not block low directional key light');
  assert.equal(skyMesh.geometry.groups.length, 3, 'curved cardstock geometry has front, side-core and kraft-back groups');

  let entered = 0;
  PC.createCinema(mockH, {
    shots: [
      { id: 's1', duration: 2.0, preset: 'establishing', target: [0, 2, 0], onEnter: () => { entered++; } },
      { id: 's2', duration: 2.0, preset: 'ecu', target: [0, 2.5, 4], focus: [0, 2.5, 5], rollDeg: 4 },
    ],
  });
  assert.ok(typeof controller === 'function');
  assert.equal(cues.length, 1);
  cues[0].fn(0);
  assert.equal(entered, 1);

  const cam = { fov: 26, near: 5, position: new Vec3(), up: new Vec3(0, 1, 0), lookAt() {}, updateProjectionMatrix() { this.updated = true; } };
  const post = { o: {}, focus: new Vec3() };
  const ctx = {
    camera: cam, target: new Vec3(), post, lights: {}, fitShadow() {},
    view: { closer: 1.33 }, frame: { aspect: 9 / 16 }, shadowAt: new Vec3(),
    setFocus(x, y, z) { post.focus.set(x, y, z); },
  };
  controller(2.5, 1 / 60, ctx);
  assert.equal(cam.updated, true);
  assert.equal(cam.near, 5, 'the near plane belongs to the harness (fitNear follows every camera controller in), not to the cinema');
  assert.equal(post.o.depthWeight, 1.0);
  assert.ok(post.o.depthScale >= 4.5);
  assert.equal(post.focus.z, 5);
});

console.log('=== 6. micro-craft (deckle, emboss/deboss normals, risograph, vellumShadowBox) ===');
test('deckleOutline / shape.deckle produces fibrous outlines without self-intersections while preserving fold lines', () => {
  const rect = P2.shape.rect(2.4, 3.6);
  const deckled = P2.shape.deckle(rect, 42, { amp: 0.035, fine: 0.012, tufts: 0.4, keepBase: true });
  assert.ok(deckled.length > 40, `expected subdivided fibrous outline, got ${deckled.length} pts`);
  const vr = P2.validateOutline(deckled);
  assert.equal(vr.ok, true, `deckled rect invalid: ${vr.issues.join('; ')}`);

  // Bottom hinge line (-1.2, 0) -> (1.2, 0) must stay flat on y=0 (first two vertices un-subdivided on base)
  assert.equal(deckled[0][0], -1.2);
  assert.equal(deckled[0][1], 0);
  assert.equal(deckled[1][0], 1.2);
  assert.equal(deckled[1][1], 0);

  // Non-base edges must deviate organically from x = +-1.2 and y = 3.6
  const rightSideDev = deckled.filter(([, y]) => y > 0.3 && y < 3.3).some(([x]) => Math.abs(Math.abs(x) - 1.2) > 0.005);
  assert.equal(rightSideDev, true, 'expected torn fibrous deviation on cut sides');

  // Acute & concave silhouettes (keeper-like coat + star spire) must never self-intersect
  const concave = [[-0.9, 0], [0.9, 0], [0.55, 1.8], [0.95, 2.1], [0, 3.6], [-0.95, 2.1], [-0.55, 1.8]];
  for (let s = 1; s <= 12; s++) {
    const dc = P2.deckleOutline(concave, s * 17, { amp: 0.03, fine: 0.01 });
    const vc = P2.validateOutline(dc);
    assert.equal(vc.ok, true, `seed ${s} concave deckle self-intersected: ${vc.issues.join('; ')}`);
  }
});

test('heightToNormalRGBA encodes accurate emboss/deboss 3D slope normals and calenders paper fibre inside dies', () => {
  const w = 33, h = 33, cx = 16, cy = 16;
  const embossH = new Float32Array(w * h);
  const debossH = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const r = Math.hypot(x - cx, y - cy);
      const dome = Math.max(0, 1 - r / 9);
      embossH[y * w + x] = dome;
      debossH[y * w + x] = -dome;
    }
  }
  const nEmb = P2.heightToNormalRGBA(embossH, w, h, { strength: 3.5 });
  const nDeb = P2.heightToNormalRGBA(debossH, w, h, { strength: 3.5 });
  const pxAt = (arr, x, y) => { const p = (y * w + x) * 4; return [arr[p], arr[p + 1], arr[p + 2], arr[p + 3]]; };

  // Flat exterior corner -> neutral tangent normal (128, 128, 255, 255)
  assert.deepEqual(pxAt(nEmb, 1, 1), [128, 128, 255, 255]);

  // Raised emboss dome: left slope faces -X (R < 115), right slope faces +X (R > 140),
  // upper canvas slope (y < cy, top of standing card) faces +Y upward (G > 140), lower slope faces -Y (G < 115)
  assert.ok(pxAt(nEmb, cx - 4, cy)[0] < 115, `emboss left slope R=${pxAt(nEmb, cx - 4, cy)[0]}`);
  assert.ok(pxAt(nEmb, cx + 4, cy)[0] > 140, `emboss right slope R=${pxAt(nEmb, cx + 4, cy)[0]}`);
  assert.ok(pxAt(nEmb, cx, cy - 4)[1] > 140, `emboss upper slope G=${pxAt(nEmb, cx, cy - 4)[1]}`);
  assert.ok(pxAt(nEmb, cx, cy + 4)[1] < 115, `emboss lower slope G=${pxAt(nEmb, cx, cy + 4)[1]}`);

  // Sunken deboss trench: exact inverse slope directions
  assert.ok(pxAt(nDeb, cx - 4, cy)[0] > 140, `deboss left inner wall R=${pxAt(nDeb, cx - 4, cy)[0]}`);
  assert.ok(pxAt(nDeb, cx + 4, cy)[0] < 115, `deboss right inner wall R=${pxAt(nDeb, cx + 4, cy)[0]}`);
  assert.ok(pxAt(nDeb, cx, cy - 4)[1] < 115, `deboss upper inner wall G=${pxAt(nDeb, cx, cy - 4)[1]}`);
  assert.ok(pxAt(nDeb, cx, cy + 4)[1] > 140, `deboss lower catch-lip G=${pxAt(nDeb, cx, cy + 4)[1]}`);

  // Whiteout paper-fibre normal blending + pressed-die calendering dampening (period-4 fibre ridges sampled on slopes x=5 vs x=25)
  const sw = 16, sh = 16, sheet = new Uint8ClampedArray(sw * sh * 4);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const p = (y * sw + x) * 4, v = (x & 2) === 0 ? 230 : 212;
    sheet[p] = sheet[p + 1] = sheet[p + 2] = v; sheet[p + 3] = 255;
  }
  const flatPressed = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) flatPressed[y * w + x] = x > 18 ? -1 : 0;
  const nBlended = P2.heightToNormalRGBA(flatPressed, w, h, { strength: 3.0, sheetRGBA: sheet, sheetW: sw, sheetH: sh, fibreStrength: 1.4, calender: 0.45 });
  const unpressedTilt = Math.abs(pxAt(nBlended, 5, 8)[0] - 128);
  const calenderedTilt = Math.abs(pxAt(nBlended, 25, 8)[0] - 128);
  assert.ok(unpressedTilt > 20, `unpressed stock keeps crisp fibre normals (${unpressedTilt})`);
  assert.ok(calenderedTilt < unpressedTilt * 0.72, `pressed die calenders fibre grain (${calenderedTilt} vs ${unpressedTilt})`);
});

test('applyRisographRGBA preserves clean blank stock, screens midtones into halftone dots, and shifts colour plates', () => {
  const w = 48, h = 48, data = new Uint8ClampedArray(w * h * 4);
  const [pr, pg, pb] = P2.toRGB('#f3ead9');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      if (x < 14) {
        data[p] = pr; data[p + 1] = pg; data[p + 2] = pb; data[p + 3] = 255;
      } else if (x < 34) {
        data[p] = 132; data[p + 1] = 144; data[p + 2] = 128; data[p + 3] = 255;
      } else {
        data[p] = 0; data[p + 1] = 0; data[p + 2] = 0; data[p + 3] = 0;
      }
    }
  }
  P2.applyRisographRGBA(data, w, h, { dotPx: 4.0, angleDeg: 18, misregPx: [2, -1], strength: 0.65, grain: 0.15, paperColor: '#f3ead9', seed: 31 });

  for (let y = 4; y < h - 4; y++) {
    const p = (y * w + 4) * 4;
    assert.equal(data[p], pr);
    assert.equal(data[p + 1], pg);
    assert.equal(data[p + 2], pb);
  }
  assert.equal(data[(20 * w + 42) * 4 + 3], 0);
  let sum = 0, sum2 = 0, cnt = 0;
  for (let y = 8; y < h - 8; y++) {
    for (let x = 18; x < 30; x++) {
      const v = data[(y * w + x) * 4];
      sum += v; sum2 += v * v; cnt++;
    }
  }
  const mean = sum / cnt, std = Math.sqrt(Math.max(0, sum2 / cnt - mean * mean));
  assert.ok(std > 10, `expected Risograph halftone dot contrast in midtones, got std=${std.toFixed(2)}`);
  const fringeP = (24 * w + 15) * 4;
  assert.ok(data[fringeP] !== data[fringeP + 1], 'expected warm/cool plate misregistration separation along graphic edge');
});

await (async () => {
  const mod = await import('node:module');
  if (typeof mod.registerHooks !== 'function') return;
  mod.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === 'three') return { url: 'virtual:///three-stub.mjs', shortCircuit: true };
      return nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
      if (url === 'virtual:///three-stub.mjs') {
        return {
          format: 'module',
          shortCircuit: true,
          source: `
            export const FrontSide = 0, DoubleSide = 2, SRGBColorSpace = 'srgb', RepeatWrapping = 1000;
            export const BasicShadowMap = 0, NoToneMapping = 0, HalfFloatType = 1016, LinearSRGBColorSpace = 'srgb-linear', RGBADepthPacking = 3201;
            export const ShaderChunk = {
              lights_fragment_begin: 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, directionalLightShadows[ i ].shadowIntensity, directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
              shadowmap_pars_fragment: '#ifdef USE_SHADOWMAP\\nfloat getShadow( sampler2D shadowMap ) { float depth = texture2D( shadowMap, shadowCoord.xy ).r; return 1.0; }\\n#endif'
            };
            export const MathUtils = { degToRad: (d) => d * Math.PI / 180, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), lerp: (a, b, t) => a + (b - a) * t };
            export class Vector2 { constructor(x=0,y=0){this.x=x;this.y=y;} set(x,y){this.x=x;this.y=y;return this;} copy(v){this.x=v.x;this.y=v.y;return this;} }
            export class Vector3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;} set(x,y,z){this.x=x;this.y=y;this.z=z;return this;} copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;} normalize(){return this;} addScaledVector(){return this;} }
            export class Vector4 { constructor(x=0,y=0,z=0,w=0){this.x=x;this.y=y;this.z=z;this.w=w;} set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w;return this;} }
            export class Matrix4 { constructor(){this.elements=new Float32Array(16);} copy(){return this;} clone(){return new Matrix4();} invert(){return this;} }
            export class Color { constructor(c='#ffffff'){this.hex=c;this.r=1;this.g=1;this.b=1;} set(c){this.hex=c;return this;} setRGB(r,g,b){this.r=r;this.g=g;this.b=b;return this;} copy(c){this.hex=c.hex;this.r=c.r;this.g=c.g;this.b=c.b;return this;} multiplyScalar(k){this.r*=k;this.g*=k;this.b*=k;return this;} convertLinearToSRGB(){return this;} }
            export class CanvasTexture { constructor(image){this.image=image;this.repeat=new Vector2(1,1);this.offset=new Vector2(0,0);this.anisotropy=4;} clone(){return new CanvasTexture(this.image);} }
            export class Shape { constructor(pts=[]){this.pts=pts;this.holes=[];} getPoints(){return this.pts;} }
            export class Path { constructor(pts=[]){this.pts=pts;} }
            export class ExtrudeGeometry {
              constructor(shape, opts={}){ this.shape=shape; this.opts=opts; this.groups=[{start:0,count:12,materialIndex:0},{start:12,count:18,materialIndex:1}]; }
              translate(){return this;} clearGroups(){this.groups=[];} addGroup(s,c,m){this.groups.push({start:s,count:c,materialIndex:m});}
            }
            export class PlaneGeometry { constructor(w,h){this.w=w;this.h=h;} dispose(){} }
            export class MeshLambertMaterial {
              constructor(o={}){ Object.assign(this, o); this.color=new Color(o.color||'#ffffff'); this.emissive=new Color(o.emissive||'#000000'); this.emissiveIntensity=o.emissiveIntensity??1; this.normalScale=new Vector2(1,1); this.userData={}; }
              clone(){ return new MeshLambertMaterial(this); }
            }
            export class Object3D {
              constructor(){ this.position=new Vector3(); this.rotation=new Vector3(); this.scale=new Vector3(1,1,1); this.children=[]; this.userData={}; this.visible=true; }
              add(...oo){ for(const o of oo){ o.parent=this; this.children.push(o); } return this; }
              traverse(fn){ fn(this); for(const c of this.children) c.traverse?.(fn); }
            }
            export class Group extends Object3D {}
            export class Mesh extends Object3D { constructor(g,m){ super(); this.isMesh=true; this.geometry=g; this.material=m; } }
          `,
        };
      }
      return nextLoad(url, context);
    },
  });

  globalThis.Path2D = class Path2D { moveTo(){} lineTo(){} arc(){} ellipse(){} rect(){} closePath(){} };
  const makeMockCanvas = (w = 64, h = 64) => {
    const buf = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < buf.length; i += 4) { buf[i] = 235; buf[i + 1] = 222; buf[i + 2] = 198; buf[i + 3] = 255; }
    const ctx = {
      width: w, height: h, fillStyle: '#efe6d2', strokeStyle: '#000', globalAlpha: 1, globalCompositeOperation: 'source-over',
      shadowColor: '', shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0, lineWidth: 1, lineCap: 'round', lineJoin: 'round',
      save(){}, restore(){}, setTransform(){}, translate(){}, rotate(){}, scale(){}, clearRect(){},
      beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, quadraticCurveTo(){}, bezierCurveTo(){}, rect(){}, roundRect(){}, closePath(){},
      clip(){}, fill(){}, stroke(){}, fillRect(){}, strokeRect(){}, setLineDash(){}, drawImage(){},
      createLinearGradient(){ return { addColorStop(){} }; },
      createRadialGradient(){ return { addColorStop(){} }; },
      createPattern(){ return {}; },
      createImageData(iw, ih){ return { width: iw, height: ih, data: new Uint8ClampedArray(iw * ih * 4) }; },
      getImageData(x, y, iw, ih){
        if (iw === w && ih === h) return { width: iw, height: ih, data: buf };
        const sub = new Uint8ClampedArray(iw * ih * 4);
        for (let i = 0; i < sub.length; i += 4) { sub[i] = 230; sub[i + 1] = 215; sub[i + 2] = 190; sub[i + 3] = 255; }
        return { width: iw, height: ih, data: sub };
      },
      putImageData(img){ if (img.data.length === buf.length) buf.set(img.data); },
    };
    return {
      _buf: buf,
      get width(){ return w; }, set width(nw){ w = nw; },
      get height(){ return h; }, set height(nh){ h = nh; },
      getContext(){ return ctx; },
    };
  };
  globalThis.document = { createElement: () => makeMockCanvas(64, 64) };

  const P3 = await import(new URL('paperkit-3d.js', LIB));

  test('paperkit-3d makeCard binds relief normalMap, deckle outline & risograph, and vellumShadowBox folds flat cleanly', () => {
    const mockPaper = {
      sheet: makeMockCanvas(64, 64),
      map: { anisotropy: 4 },
      normalMap: { isSharedPaperNormal: true },
    };

    const card = P3.makeCard(P2.shape.rect(2.0, 3.0), {
      paper: mockPaper,
      deckle: { amp: 0.02, fine: 0.006 },
      risograph: { dotPx: 3.0 },
      paint: (P) => {
        P.fill('#d89c3c');
        P.deboss((rg) => { rg.moveTo(0, 0.5); rg.lineTo(0, 2.5); rg.stroke(); }, { depth: 0.85 });
        P.emboss((rg) => { rg.arc(0, 1.8, 0.2, 0, Math.PI * 2); rg.fill(); }, { color: '#e5b74e', depth: 0.9 });
      },
    });
    assert.equal(card.userData.card.hasRelief, true, 'card records baked 3D relief normal map');
    assert.equal(card.userData.card.deckle, true, 'card records deckle outline');
    assert.equal(card.userData.card.risograph, true, 'card records risograph pass');
    assert.ok(card.userData.card.outline.length > 20, 'deckled card geometry is subdivided');
    assert.notEqual(card.material[0].normalMap, mockPaper.normalMap, 'front face binds dedicated relief normalMap instead of shared flat sheet normalMap');

    const vMat = P3.vellumMaterial({ opacity: 0.84, translucency: 0.98, transTint: '#ffd088' });
    assert.equal(vMat.transparent, true);
    assert.equal(vMat.depthWrite, true, 'vellumMaterial must write depth so PaperPost DoF does not punch through');
    assert.equal(vMat.customProgramCacheKey(), 'papercraft-vellum');
    const mockShader = { uniforms: {}, fragmentShader: '#include <lights_lambert_pars_fragment>\n#include <lights_fragment_begin>' };
    vMat.onBeforeCompile(mockShader);
    assert.ok(mockShader.uniforms.uVellumTrans.value === 0.98);
    assert.ok(mockShader.fragmentShader.includes('uVellumRim'));

    const box = P3.vellumShadowBox({
      w: 2.0, h: 2.8, depth: 0.9, paper: mockPaper, casing: true, hood: true,
      layers: [
        { kind: 'cutout' },
        { kind: 'vellum', opacity: 0.85, glow: 0.5 },
        { kind: 'hybrid', holes: [P2.shape.rect(0.8, 1.2).map(([x, y]) => [x, y + 0.6])] },
        { kind: 'cutout', deckle: true, holes: [P2.shape.rect(1.1, 1.6).map(([x, y]) => [x, y + 0.4])] },
      ],
    });
    const planes = box.userData.planes;
    assert.equal(planes.length, 4);

    box.userData.follow(1);
    assert.ok(Math.abs(planes[0].node.position.z - (-0.9)) < 1e-6);
    assert.ok(Math.abs(planes[3].node.position.z - 0) < 1e-6);

    box.userData.follow(0);
    for (let i = 1; i < planes.length; i++) {
      const dz = planes[i].node.position.z - planes[i - 1].node.position.z;
      assert.ok(dz > 0.06 && dz < 0.12, `folded stack spacing must prevent coplanar z-fighting (dz=${dz})`);
    }

    let vellumMeshes = 0;
    box.userData.setGlow(1.4);
    box.traverse((o) => {
      if (o.userData?.vellum) {
        vellumMeshes++;
        assert.ok(o.material.emissiveIntensity > 1.3, `vellum pane glow updated (${o.material.emissiveIntensity})`);
      }
    });
    assert.equal(vellumMeshes, 2, 'expected 1 standalone vellum sheet + 1 hybrid laminated vellum sheet');
  });
})();

console.log('\n=== 7. paper-film.js (the long form: one clock, acts on sheets, cards, cuts on the bar) ===');
test('barGrid gives bar lines and filmPlan puts acts, sheets and frames on one clock', () => {
  const g = PF.barGrid(96);
  assert.equal(g.bar, 2.5);
  assert.equal(g.at(4), 10);
  assert.equal(g.snap(11.4), 12.5);
  assert.ok(g.onGrid(7.5) && !g.onGrid(7.6));
  // a sheet the film comes back to has two ranges; two acts in a row on one sheet are one range (no page change)
  const plan = PF.filmPlan({ fps: 30, bpm: 96, duration: 40, acts: [
    { id: 'study', sheet: 'study', at: 0 }, { id: 'road', sheet: 'plain', at: 10 }, { id: 'mill', sheet: 'plain', at: 20 }, { id: 'home', sheet: 'study', at: 30 },
  ] });
  assert.deepEqual(plan.issues, []);
  assert.deepEqual(plan.sheets, ['study', 'plain']);
  assert.deepEqual(plan.rangesOf('study'), [[0, 10], [30, 40]]);
  assert.deepEqual(plan.rangesOf('plain'), [[10, 30]]);
  assert.equal(plan.frames, 1200);
  assert.equal(plan.A.mill, 20);
  assert.equal(plan.A.end, 40);
  assert.equal(plan.sheetAt(25), 'plain');
  assert.deepEqual(plan.nextAfter(12), { sheet: 'study', at: 30 });
  assert.equal(plan.nextAfter(35), null);
  assert.equal(plan.acts[2].f0, 600);
});

test('filmPlan.shots lays bars on the clock and the plan reports what does not add up', () => {
  const plan = PF.filmPlan({ fps: 30, bpm: 96, duration: 20, acts: [{ id: 'a', sheet: 's', at: 0 }, { id: 'b', sheet: 's', at: 10 }] });
  const shots = plan.shots('b', [{ bars: 1, preset: 'wide' }, { bars: 3, preset: 'medium' }]);
  assert.deepEqual(shots.map((s) => [s.id, s.start, s.end]), [['b.1', 10, 12.5], ['b.2', 12.5, 20]]);
  assert.equal(shots[0].preset, 'wide');
  assert.ok(!('bars' in shots[0]));
  assert.deepEqual(plan.issues, []);
  plan.shots('a', [{ bars: 3 }]);                                   // 7.5 s of shots in a 10 s act
  assert.equal(plan.issues.length, 1);
  assert.equal(plan.issues[0].kind, 'shots');
  const off = PF.filmPlan({ fps: 30, bpm: 96, duration: 21, acts: [{ id: 'a', sheet: 's', at: 0 }, { id: 'b', sheet: 's', at: 9 }] });
  assert.deepEqual(off.issues.map((i) => i.kind), ['grid', 'grid'], 'an act and an ending off the bar grid are both reported');
  assert.throws(() => plan.shots('nope', []));
});

test('readingTime and checkCaptions catch cards that are too brief, overlap, or outlive their sheet', () => {
  assert.equal(PF.readingTime('Go.'), 1.5);
  assert.ok(Math.abs(PF.readingTime('那不是风车，桑丘，那是三十个巨人') - (0.5 + 14 / 6)) < 1e-9);
  assert.ok(Math.abs(PF.readingTime('Every evening he came down the road') - (0.5 + 7 / 3.2)) < 1e-9);
  const plan = PF.filmPlan({ fps: 30, duration: 20, acts: [{ id: 'a', sheet: 's1', at: 0 }, { id: 'b', sheet: 's2', at: 10 }] });
  const ok = [{ t0: 1, t1: 4, text: 'Every evening he came down the road' }, { t0: 4.5, t1: 7, text: 'One for the baker.' }];
  assert.deepEqual(PF.checkCaptions(ok, { plan }), []);
  const kinds = (lines) => PF.checkCaptions(lines, { plan }).map((i) => i.kind);
  assert.deepEqual(kinds([{ t0: 1, t1: 2, text: 'Every evening he came down the road' }]), ['fast']);
  assert.deepEqual(kinds([ok[0], { t0: 3.8, t1: 7, text: 'One for the baker.' }]), ['overlap']);
  assert.deepEqual(kinds([{ t0: 8, t1: 11, text: 'One for the baker.' }]), ['crossesSheet']);
  assert.deepEqual(kinds([{ t0: 18, t1: 21, text: 'One for the baker.' }]), ['outside']);
});

test('gainTrack burns to white on the cut and matchCutDist frames two discs alike', () => {
  const g = PF.gainTrack([{ kind: 'whiteOut', t: 10, dur: 2, to: 3 }, { kind: 'whiteIn', t: 10, dur: 2, from: 3 }, { kind: 'dip', t: 30, dur: 1, amount: 0.6 }]);
  assert.equal(g(5), 1);
  assert.ok(g(9.999) > 2.99 && Math.abs(g(10) - 3) < 1e-9, 'the same white on both sides of the cut');
  assert.equal(g(12.5), 1);
  let last = 1; for (let t = 8; t < 10; t += 0.05) { const v = g(t); assert.ok(v >= last - 1e-9); last = v; }
  assert.ok(Math.abs(g(30) - 0.4) < 1e-9 && g(28.9) === 1 && g(31.1) === 1);
  // the apparent size of a disc: radius / (dist * tan(fov / 2)) is the same for a lamp globe and a moon three times its size
  const fov = 22, frac = 0.42, tan = Math.tan((fov * Math.PI) / 360);
  for (const radius of [0.55, 1.7, 40]) assert.ok(Math.abs(radius / (PF.matchCutDist({ radius, frac, fov }) * tan) - frac) < 1e-12);
});

test('wrapLine breaks at punctuation and spaces, never inside a word, in at most three rows', () => {
  const w = (s) => [...s].reduce((a, ch) => a + (/[㐀-鿿]/.test(ch) ? 2 : 1), 0);
  assert.deepEqual(PF.wrapLine('short', w, 20), ['short']);
  const en = PF.wrapLine('Every evening, when the light went amber, he came down the road.', w, 36);
  assert.equal(en.length, 2);
  assert.equal(en.join(' '), 'Every evening, when the light went amber, he came down the road.');
  for (const row of en) assert.ok(w(row) <= 44, `row "${row}" stays near the measure`);
  const zh = PF.wrapLine('那不是风车，桑丘，那是三十个不知天高地厚的巨人', w, 26);
  assert.equal(zh.length, 2);
  assert.ok(/[，。]$/.test(zh[0]), `a CJK line breaks after punctuation ("${zh[0]}")`);
  assert.ok(PF.wrapLine('a '.repeat(200), w, 20).length <= 3);
});

console.log('\n=== 8. Optical DoF & Blur Checker (evalPaperDofCoc, dofSharpSlab, auditSceneDof, checkDof) ===');
test('evalPaperDofCoc & dofSharpSlab match PaperPost GLSL coc(uv) math and sharp depth intervals', () => {
  const camState = {
    pos: [0, 2, 10],
    target: [0, 2, 0],
    focus: [0, 2, 0],
    fov: 28,
    lens: { depthWeight: 1.0, depthScale: 1.0, focusBand: 0.4, ramp: 0.4, nearGain: 1.5, farGain: 1.0, maxBlur: 12 },
  };
  const atFocus = PC.evalPaperDofCoc(camState, [0, 2, 0]);
  assert.equal(atFocus.cocPx, 0);
  assert.equal(atFocus.isSharp, true);
  assert.ok(Math.abs(atFocus.focusZ - 10) < 1e-6);

  const nearPt = PC.evalPaperDofCoc(camState, [0, 2, 6]); // viewZ = 4 < focusZ = 10 -> signedC = -0.6
  assert.equal(nearPt.isNearBlur, true);
  assert.ok(Math.abs(nearPt.cocPx - 12) < 1e-9);

  const farPt = PC.evalPaperDofCoc(camState, [0, 2, -6]); // viewZ = 16 > focusZ = 10 -> signedC = +0.6
  assert.equal(farPt.isFarBlur, true);
  assert.ok(Math.abs(farPt.cocPx - 12) < 1e-9);

  const slab = PC.dofSharpSlab(camState, { maxCocPx: 1.2 });
  assert.ok(slab.nearSharpZ < 10 && slab.farSharpZ > 10);
  const edgeFar = PC.evalPaperDofCoc(camState, [0, 2, 10 - slab.farSharpZ]);
  assert.ok(Math.abs(edgeFar.cocPx - 1.2) < 0.06, `expected ~1.2px at farSharpZ, got ${edgeFar.cocPx}`);
});

test('auditSceneDof catches target-blur, tilt-shift-bleed, subject-blur, foreground-smear & interior-scatter, and passes calibrated shots', () => {
  const makeTestMesh = ({ label, role, z, h = 2.0, y = 1.0 }) => ({
    isMesh: true,
    visible: true,
    parent: null,
    position: { x: 0, y, z },
    userData: {
      dofLabel: label,
      dofRole: role,
      card: { box: { x0: -0.6, x1: 0.6, y0: 0, y1: h, w: 1.2, h } },
    },
    matrixWorld: {
      elements: new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, y, z, 1,
      ]),
    },
    traverse(fn) { fn(this); },
  });

  const actor = makeTestMesh({ label: '主角', role: 'actor', z: 0, y: 0.5, h: 2.6 });
  const fgBush = makeTestMesh({ label: '近景灌木', role: 'backdrop', z: 6.5, y: 0.6, h: 1.6 });
  const backWall = makeTestMesh({ label: '室内后墙', role: 'setPiece', z: -5.5, y: 0.5, h: 3.2 });
  const scene = {
    children: [actor, fgBush, backWall],
    updateMatrixWorld() {},
    traverse(fn) {
      fn(scene);
      for (const c of scene.children) {
        c.parent = scene;
        c.traverse(fn);
      }
    },
  };
  const mockH = { scene, frame: { w: 1920, h: 1080, aspect: 16 / 9 }, view: { closer: 1.33 } };

  // Bad camera: wrong focus (z=-4 instead of 0), low depthWeight (0.4 -> tilt-shift bleed), steep depthScale (3.8) & high nearGain (1.9)
  const badCam = {
    time: 1.5,
    shotId: 'bad_shot',
    pos: [0, 2.0, 10],
    target: [0, 1.8, 0],
    focus: [0, 1.8, -4],
    fov: 28,
    lens: { depthWeight: 0.4, depthScale: 3.8, focusBand: 0.16, ramp: 0.22, nearGain: 1.9, farGain: 1.2, maxBlur: 18 },
  };
  const badRep = PC.auditSceneDof(mockH, badCam);
  assert.equal(badRep.ok, false);
  const kinds = new Set(badRep.issues.map((i) => i.kind));
  assert.ok(kinds.has('dof:target-blur'), 'catches target-blur');
  assert.ok(kinds.has('dof:tilt-shift-bleed'), 'catches vertical tilt-shift-bleed');
  assert.ok(kinds.has('dof:subject-blur'), 'catches misfocused actor');
  assert.ok(kinds.has('dof:foreground-smear'), 'catches foreground hard-stencil near-blur smear');

  // Good calibrated camera: focused on actor, depthWeight=1.0, gentle depthScale & low nearGain
  fgBush.visible = false;
  const goodCam = {
    time: 1.5,
    shotId: 'good_shot',
    pos: [0, 2.0, 10],
    target: [0, 1.8, 0],
    focus: [0, 1.8, 0],
    fov: 28,
    lens: { depthWeight: 1.0, depthScale: 0.58, focusBand: 0.64, ramp: 0.44, nearGain: 0.28, farGain: 0.88, maxBlur: 6.2 },
  };
  const goodRep = PC.auditSceneDof(mockH, goodCam);
  assert.equal(goodRep.ok, true, JSON.stringify(goodRep.issues));
});

console.log(`\nALL ${passed} UNIT TESTS PASSED!`);
