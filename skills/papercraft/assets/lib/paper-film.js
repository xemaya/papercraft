// papercraft / paper-film.js
// The long form: a narrated papercraft film of one to five minutes, on several sets.
//
// paper-cinema.js is the camera (shot presets, moves, rack focus, the cyclorama). This file is everything around it that
// a story of minutes needs and a 15-second reveal does not:
//   1. one clock for the whole film, cut into acts; each act plays on a SHEET (one set = one page = one harness), and a
//      sheet renders only its own ranges of the clock, naming every frame by its place in the whole film
//   2. a bar grid: every cut on a bar line of the score, so picture and music never drift over five minutes
//   3. dialogue and narration as paper cards that flip up from the bottom edge (no voice needed), with a reading-speed check
//   4. transitions made of paper and light: a flat that crosses the lens, a white-out, a dip, a match cut
//   5. two-sided jointed parts for profile puppets
//   6. the capture hooks (window.__film): stills, motion strips, every frame, the audio stems, the checks
//
// Engine-free at import (the plan, the grid, the caption checks and the light curves run in Node); in the browser it
// binds to the 3D harness H (H.THREE, H.makeCard, H.paper, H.renderer). Worked film: templates/popup-3d/film.html.
// How to plan and shoot one: references/film.md.
import { renderScoreOffline } from './paper-music.js';

// ---------------------------------------------------------------------------------------------------------------
// 1. timing helpers: pure functions of the film time, so any frame can be rendered without having played the film
// ---------------------------------------------------------------------------------------------------------------
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = (a, b, k) => a + (b - a) * k;
/** 0 before a, 1 after b, smooth between. */
export const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** up from a, down again by b (edges e seconds): a window in time, for a light, a glow, a held pose. */
export const pulse = (a, b, t, e = 0.4) => smooth(a, a + e, t) - smooth(b - e, b, t);
/** A flap standing up: 0 -> 1 in `rise` seconds with a small overshoot, then a quiver that dies away (tau = seconds since it started). */
export const springUp = (tau, rise = 0.5, q = 0.035) => {
  if (tau <= 0) return 0;
  const u = Math.min(1, tau / rise), v = u - 1;
  return 1 + 2.4 * v * v * v + 1.4 * v * v + (tau > rise ? q * Math.exp(-(tau - rise) * 6.5) * Math.sin((tau - rise) * Math.PI * 2 * 4.2) : 0);
};

// ---------------------------------------------------------------------------------------------------------------
// 2. the bar grid and the plan
// ---------------------------------------------------------------------------------------------------------------
/** barGrid(96): { bar: 2.5 (seconds), at(n), snap(t), onGrid(t) }. Cut on bar lines: write shot lengths in bars. */
export function barGrid(bpm = 96, beatsPerBar = 4) {
  const bar = (60 / bpm) * beatsPerBar;
  return { bpm, beatsPerBar, bar, beat: 60 / bpm, at: (n) => n * bar, snap: (t) => Math.round(t / bar) * bar, onGrid: (t, eps = 1e-3) => Math.abs(t / bar - Math.round(t / bar)) * bar < eps };
}

/**
 * filmPlan({ fps, bpm, duration, acts: [{ id, sheet, at }] }): the film's one clock.
 * acts are in order; an act runs from its `at` to the next act's `at` (the last one to `duration`) on its `sheet`.
 * Consecutive acts on the same sheet are one range of that sheet (no page change, no gap in the render).
 * Returns { fps, duration, frames, grid, acts, A (act id -> start, plus A.end), sheets, ranges, rangesOf, sheetAt, actAt,
 * nextAfter, frameOf, shots, issues }.
 *   plan.shots('beach', [{ bars: 3, preset: 'wide', ... }, { dur: 5, ... }])  ->  the same shots with start / end / duration
 *   on the film's clock, ready for createCinema({ duration: plan.duration, shots }); their lengths must fill the act.
 */
export function filmPlan({ fps = 30, bpm = null, beatsPerBar = 4, duration = null, acts = [] } = {}) {
  const grid = bpm ? barGrid(bpm, beatsPerBar) : null, issues = [];
  if (!acts.length) issues.push({ kind: 'plan', msg: 'no acts' });
  if (!(duration > 0)) issues.push({ kind: 'plan', msg: 'duration (seconds) is required' });
  const A = {}, out = [];
  acts.forEach((a, i) => {
    const t0 = +a.at, t1 = i + 1 < acts.length ? +acts[i + 1].at : +duration;
    if (!(t1 > t0)) issues.push({ kind: 'plan', msg: `act "${a.id}" has no length (${t0} -> ${t1}): acts must be in order` });
    if (i === 0 && t0 !== 0) issues.push({ kind: 'plan', msg: `the first act starts at ${t0}, not 0` });
    if (grid && !grid.onGrid(t0)) issues.push({ kind: 'grid', t: t0, msg: `act "${a.id}" starts off the bar grid (${grid.bar} s bars)` });
    if (a.id in A) issues.push({ kind: 'plan', msg: `two acts are called "${a.id}"` });
    A[a.id] = t0;
    out.push({ ...a, index: i, t0, t1, f0: Math.round(t0 * fps), f1: Math.round(t1 * fps) });
  });
  A.end = +duration;
  if (grid && duration > 0 && !grid.onGrid(duration)) issues.push({ kind: 'grid', t: duration, msg: 'the film ends off the bar grid' });
  const sheets = [], ranges = {};
  for (const a of out) {
    if (!sheets.includes(a.sheet)) { sheets.push(a.sheet); ranges[a.sheet] = []; }
    const r = ranges[a.sheet], last = r[r.length - 1];
    if (last && Math.abs(last[1] - a.t0) < 1e-9) last[1] = a.t1; else r.push([a.t0, a.t1]);
  }
  const actAt = (t) => out.find((a) => t >= a.t0 && t < a.t1) || (t >= duration ? out[out.length - 1] : out[0]);
  const plan = {
    fps, duration: +duration, frames: Math.round(duration * fps), grid, acts: out, A, sheets, ranges, issues,
    rangesOf: (sheet) => ranges[sheet] || [],
    actAt, sheetAt: (t) => actAt(t)?.sheet,
    /** where the film goes when the range that holds t ends: { sheet, at } (null: the film is over) */
    nextAfter(t) { const s = plan.sheetAt(t), r = plan.rangesOf(s).find(([a, b]) => t >= a - 1e-6 && t < b); const end = r ? r[1] : t; return end >= duration - 1e-6 ? null : { sheet: plan.sheetAt(end + 1e-6), at: end }; },
    frameOf: (t) => Math.round(t * fps),
    shots(actId, list) {
      const act = out.find((a) => a.id === actId);
      if (!act) throw new Error(`papercraft filmPlan.shots: no act "${actId}"`);
      let t = act.t0;
      const res = list.map((s, i) => {
        const dur = s.bars != null ? (grid ? s.bars * grid.bar : NaN) : (s.dur ?? s.duration);
        if (!(dur > 0)) throw new Error(`papercraft filmPlan.shots: shot ${i + 1} of "${actId}" needs bars (with a bpm) or dur`);
        const o = { id: `${actId}.${i + 1}`, ...s, start: t, end: t + dur, duration: dur };
        delete o.bars; delete o.dur;
        t += dur;
        return o;
      });
      if (Math.abs(t - act.t1) > 1e-6) issues.push({ kind: 'shots', act: actId, msg: `the shots of "${actId}" add up to ${+(t - act.t0).toFixed(3)} s, the act is ${+(act.t1 - act.t0).toFixed(3)} s` });
      return res;
    },
  };
  return plan;
}

// ---------------------------------------------------------------------------------------------------------------
// 3. cards: how long a line needs, and what can go wrong with a track of them
// ---------------------------------------------------------------------------------------------------------------
const CJK = /[぀-ヿ㐀-鿿가-힯]/g;
/** Seconds a card must stand to be read once, unhurried: its rise, then ~6 CJK characters or ~3.2 words a second. */
export function readingTime(text) {
  const s = String(text || ''), cjk = (s.match(CJK) || []).length, words = (s.replace(CJK, ' ').match(/[A-Za-z0-9À-ɏ']+/g) || []).length;
  return Math.max(1.5, 0.5 + cjk / 6 + words / 3.2);
}
/**
 * checkCaptions(lines, { plan, gap }): [{ kind, t, msg }] for a card that stands too briefly to read ('fast'), two
 * cards up at once ('overlap'), a card still up when its sheet leaves the screen ('crossesSheet': it would vanish at
 * the page change) and a card outside the film ('outside').
 */
export function checkCaptions(lines, { plan = null, gap = 0.1 } = {}) {
  const issues = [], L = [...lines].sort((a, b) => a.t0 - b.t0);
  L.forEach((c, i) => {
    const need = readingTime(c.text), has = c.t1 - c.t0;
    if (has < need - 0.05) issues.push({ kind: 'fast', t: c.t0, msg: `"${c.text}" stands ${has.toFixed(1)} s, needs ${need.toFixed(1)} s to read` });
    if (i && c.t0 < L[i - 1].t1 + gap) issues.push({ kind: 'overlap', t: c.t0, msg: `"${c.text}" comes up ${(L[i - 1].t1 + gap - c.t0).toFixed(2)} s before "${L[i - 1].text}" is down` });
    if (plan) {
      if (c.t0 < 0 || c.t1 > plan.duration) issues.push({ kind: 'outside', t: c.t0, msg: `"${c.text}" is outside the film` });
      else { const r = plan.rangesOf(plan.sheetAt(c.t0)).find(([a, b]) => c.t0 >= a && c.t0 < b); if (r && c.t1 > r[1] + 1e-6) issues.push({ kind: 'crossesSheet', t: c.t0, msg: `"${c.text}" is still up at ${r[1]} s, when its sheet leaves the screen` }); }
    }
  });
  return issues;
}

// ---------------------------------------------------------------------------------------------------------------
// 4. transitions of light, and the match cut
// ---------------------------------------------------------------------------------------------------------------
/**
 * gainTrack([{ kind, t, dur, ... }]) -> t => exposure multiplier (1 = untouched). The film multiplies the lens exposure
 * by it after the mood has been set, so it works over any light.
 *   { kind: 'whiteOut', t, dur: 2.5, to: 3.4 }   the frame burns out to paper white, reaching `to` at t (the cut)
 *   { kind: 'whiteIn',  t, dur: 2.2, from: 5 }   the next shot starts burnt out at t and settles (pair it with a pale first frame)
 *   { kind: 'dip',      t, dur: 1.3, amount: 0.7 } a shadow passes: darkest at t (a cut hidden in it), clear dur seconds either side
 *   { kind: 'fn', fn: (t) => k }
 */
export function gainTrack(events = []) {
  return (x) => {
    let g = 1;
    for (const e of events) {
      const d = e.dur ?? 1.5;
      if (e.kind === 'whiteOut') { if (x >= e.t - d && x < e.t) g *= 1 + ((e.to ?? 3.4) - 1) * smooth(e.t - d, e.t, x); }
      else if (e.kind === 'whiteIn') { if (x >= e.t && x < e.t + d) g *= 1 + ((e.from ?? 5) - 1) * Math.pow(1 - smooth(e.t, e.t + d, x), 2); }
      else if (e.kind === 'dip') { if (x > e.t - d && x < e.t + d) g *= 1 - (e.amount ?? 0.7) * (smooth(e.t - d, e.t - 0.05, x) - smooth(e.t + 0.05, e.t + d, x)); }
      else if (e.kind === 'fn') g *= e.fn(x);
    }
    return g;
  };
}
/**
 * matchCutDist({ radius, frac, fov }): the camera distance at which a disc of that world radius fills `frac` of the
 * frame's height under a lens of vertical `fov` degrees. A match cut: end one shot on a round thing (the moon) and
 * start the next on another (a shield) at the same frac, the same pitch and the same place in the frame.
 */
export function matchCutDist({ radius, frac = 0.45, fov = 26 }) { return radius / (frac * Math.tan((fov * Math.PI) / 360)); }

// ---------------------------------------------------------------------------------------------------------------
// 5. the cards and the flats: a small scene of real paper drawn over the finished picture, after the lens
// ---------------------------------------------------------------------------------------------------------------
const FONT = "'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Source Han Serif SC', Georgia, 'Times New Roman', serif";
const rnd = (seed) => { let q = seed % 2147483647 || 7; return () => ((q = (q * 16807) % 2147483647) / 2147483647); };

/** Break a line that is too wide for the frame into at most three, at punctuation or a space near the even split. */
export function wrapLine(str, widthOf, maxW) {
  if (widthOf(str) <= maxW) return [str];
  const isCJK = (ch) => /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(ch);
  const n = Math.min(3, Math.ceil(widthOf(str) / maxW)), out = []; let rest = str;
  for (let k = n; k > 1; k--) {
    const want = rest.length / k; let best = -1, score = 1e9;
    for (let i = 2; i < rest.length - 1; i++) {
      const prev = rest[i - 1], here = rest[i];
      // cost of breaking before rest[i]: free after punctuation, cheap at a space, dearer inside CJK text, never inside a word
      const cost = /[，。！？；：、,.!?;:\u2014]/.test(prev) ? 0 : (here === ' ' || prev === ' ') ? 1 : (isCJK(prev) && isCJK(here)) ? 6 : null;
      if (cost === null) continue;
      const sc = Math.abs(i - want) + cost;
      if (sc < score) { score = sc; best = i; }
    }
    if (best < 0) break;
    out.push(rest.slice(0, best).trim()); rest = rest.slice(best).trim();
  }
  out.push(rest);
  return out;
}

/**
 * createCaptions(H, { stock, ink, font, fov, safeBottom }): the card layer of one sheet.
 *   add({ t0, t1, text, who, tab, sub, size, x, tilt })   a card that flips up from the bottom edge at t0 and folds away at
 *        t1. who + tab: the speaker's name on an index tab of that colour (narration has none). sub: a small line above
 *        (a title card). size: px on a 1080 px short side (46). x: sideways in card units, tilt: radians (lean toward the speaker).
 *   addFlat({ t, kind, style, colors })   a paper flat that covers the whole frame at t (put a cut there):
 *        kind 'slide' crosses left to right on its track; kind 'flip' stands up from the bottom edge and falls back.
 *        style 'leaves' | 'waves' | 'plain', colors: [base, ...accents]; or paint: (P, { w, h }) => ... of your own.
 *   update(t), render()   every frame, after the lens (createFilm does both). events() / flatEvents(): for the sound.
 * The words stay sharp because the lens never sees them; the paper is the same stock, fibre, cut edge and thickness.
 */
export function createCaptions(H, { stock = '#f6eedc', ink = '#4a3220', font = FONT, fov = 26, safeBottom = 0 } = {}) {
  const THREE = H.THREE, makeCard = H.makeCard, paper = H.paper, renderer = H.renderer;
  if (!THREE || !makeCard || !paper || !renderer) throw new Error('papercraft createCaptions: pass the 3D harness H (H.THREE, H.makeCard, H.paper, H.renderer)');
  const aspect = H.frame?.aspect || 16 / 9;
  // S: the cards are built 3.4x larger than they need to be and looked at from 3.4x further off, so the stock's fibre and
  // tooth are as fine against a caption as they are against the world
  const scene = new THREE.Scene(), S = 3.4, DIST = 10 * S, cam = new THREE.PerspectiveCamera(fov, aspect, 0.5, 120);
  cam.position.set(0, 0, DIST); cam.lookAt(0, 0, 0);
  const halfH = DIST * Math.tan((fov * Math.PI) / 360), halfW = halfH * aspect, U = 1080 / (2 * Math.min(halfH, halfW));   // px per unit on a 1080 px short side
  const key = new THREE.DirectionalLight('#fff0dc', 3.1); key.position.set(-4, 5, 7); scene.add(key);
  const fill = new THREE.DirectionalLight('#f4e2c8', 0.9); fill.position.set(2, 1, 8); scene.add(fill);
  const sky = new THREE.HemisphereLight('#fff6e8', '#cbb894', 1.3); scene.add(sky);
  const measure = document.createElement('canvas').getContext('2d');
  const items = [], flats = [];
  const inkRGBA = (a) => { const m = /^#?([0-9a-f]{6})$/i.exec(ink); const n = m ? parseInt(m[1], 16) : 0x4a3220; return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  const rounded = (w, h, r = 0.06 * S, n = 4) => { const out = []; for (const [cx, cy, a0] of [[w / 2 - r, r, -Math.PI / 2], [w / 2 - r, h - r, 0], [-w / 2 + r, h - r, Math.PI / 2], [-w / 2 + r, r, Math.PI]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; };
  const text = (g, str, x, y, px, { weight = 700, color = ink, align = 'center', spacing = 0 } = {}) => {   // x, y in card units (y up)
    g.save(); g.scale(1 / U, -1 / U); g.font = `${weight} ${px}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
    if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
    g.fillText(str, x * U, -y * U); g.restore();
  };
  const widthOf = (str, px, weight = 700, spacing = 0) => { measure.font = `${weight} ${px}px ${font}`; if ('letterSpacing' in measure) measure.letterSpacing = `${spacing}px`; return measure.measureText(str).width / U; };

  function add({ t0, t1, text: line, who = null, tab = '#5f7890', sub = null, size = 46, x = 0, tilt = 0, minW = 3.2 }) {
    const padX = 0.36 * S, lineH = size / U, sp = size * 0.04;
    const rows = wrapLine(String(line), (s) => widthOf(s, size, 700, sp), halfW * 2 * 0.86 - padX * 2);
    const w = Math.max(minW * S, Math.max(...rows.map((s) => widthOf(s, size, 700, sp))) + padX * 2);
    const h = lineH * (1 + (rows.length - 1) * 1.32) + (0.52 + (sub ? 0.4 : 0)) * S;
    const body = sub ? h - 0.4 * S : h, mid = body / 2 + 0.01 * S;
    const group = new THREE.Group(), flap = new THREE.Group(); group.add(flap);
    const maxX = Math.max(0, halfW - w / 2 - 0.25 * S);
    group.position.set(Math.max(-maxX, Math.min(maxX, x * S)), -halfH - 0.012 * S + safeBottom * 2 * halfH, 0); group.rotation.z = tilt;
    const card = makeCard(rounded(w, h), { paper, thickness: 0.035 * S, edgeWidth: 0.03 * S, pxPerUnit: 1.25 * U, seed: 900 + items.length * 3, folds: ['bottom'], back: 'kraft', contact: { amount: 0.1, height: 0.12 * S },
      paint: (P) => {
        P.fill(stock); P.felt(0.5);
        P.draw((g) => {
          g.strokeStyle = inkRGBA(0.34); g.lineWidth = 0.012 * S; g.beginPath(); g.roundRect(-w / 2 + 0.08 * S, 0.1 * S, w - 0.16 * S, h - 0.18 * S, 0.045 * S); g.stroke();   // the printed rule of an intertitle
          if (sub) text(g, sub, 0, h - 0.42 * S, 25, { weight: 600, color: inkRGBA(0.78), spacing: 7 });
          rows.forEach((s, i) => text(g, s, sp * 0.5 / U, mid - 0.36 * lineH + ((rows.length - 1) / 2 - i) * lineH * 1.32, size, { spacing: sp }));
        });
        P.innerShade('#6a4a2a', { alpha: 0.16, blurPx: 12 });
      } });
    flap.add(card);
    if (who) {                                    // the index tab: its own card a layer behind, its foot hidden by the card
      const tw = widthOf(who, 27, 700, 4) + 0.34 * S, th = 0.52 * S;
      const tabCard = makeCard(rounded(tw, th, 0.07 * S), { paper, thickness: 0.035 * S, edgeWidth: 0.03 * S, pxPerUnit: 1.25 * U, seed: 950 + items.length * 3, folds: [], back: 'kraft', contact: false,
        paint: (P) => { P.fill(tab); P.felt(0.6); P.draw((g) => text(g, who, 0.01 * S, th - 0.235 * S, 27, { color: '#fbf3e0', spacing: 4 })); P.innerShade('#2a1a10', { alpha: 0.22, blurPx: 8 }); } });
      tabCard.position.set(-w / 2 + tw / 2 + 0.22 * S, h - 0.17 * S, -0.05 * S); flap.add(tabCard);
    }
    group.visible = false; scene.add(group);
    items.push({ t0, t1, group, flap, size: Math.min(1, w / S / 9), text: line });
    return items[items.length - 1];
  }

  const FLAT_STYLES = {
    leaves: { colors: ['#6f8a4c', '#557040', '#7c9656', '#4a6238', '#8aa262', '#63804a'], shade: '#2a3a1c' },
    waves: { colors: ['#4f86a0', '#3f7592', '#5a94ac', '#356a88', '#6aa2b6'], shade: '#1a3444', foam: '#efe6d0' },
    plain: { colors: ['#cdb48c'], shade: '#5a4026' },
  };
  function addFlat({ t, kind = 'slide', style = kind === 'flip' ? 'waves' : 'leaves', colors = null, paint = null, lead = 0.62, tail = 0.66 }) {
    const st = FLAT_STYLES[style] || FLAT_STYLES.plain, C = colors || st.colors, rr = rnd(77 + flats.length * 131);
    const group = new THREE.Group(), flap = new THREE.Group(); group.add(flap); group.visible = false; scene.add(group);
    const dabs = (g, w, h, n) => { for (let i = 0; i < n; i++) { const x = (rr() - 0.5) * w, y = rr() * h, r = (0.5 + rr() * 1.1) * S * 0.36; g.fillStyle = C[1 + (i % Math.max(1, C.length - 1))] || C[0]; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(x, y, r * 1.3, r, rr() * 3, 0, 6.3); g.fill(); } g.globalAlpha = 1; };
    if (kind === 'slide') {
      // a little wider than the frame, with a scalloped leading and trailing edge: at t it is centred and covers everything
      const w = halfW * 2.6, h = halfH * 2.3, pts = [], lobes = 9;
      for (let i = 0; i <= lobes * 6; i++) { const u = i / (lobes * 6); pts.push([w / 2 - 1.2 + 1.2 * Math.abs(Math.sin(u * Math.PI * lobes)) + 0.3 * rr(), u * h]); }
      for (let i = lobes * 6; i >= 0; i--) { const u = i / (lobes * 6); pts.push([-w / 2 + 1.2 - 1.2 * Math.abs(Math.sin(u * Math.PI * lobes + 0.7)) - 0.3 * rr(), u * h]); }
      const card = makeCard(pts, { paper, thickness: 0.05 * S, edgeWidth: 0.05 * S, pxPerUnit: 0.6 * U, seed: 77 + flats.length, folds: [], back: 'kraft', contact: false,
        paint: (P) => { if (paint) return paint(P, { w, h, S }); P.fill(C[0]); P.felt(0.8); if (style !== 'plain') P.draw((g) => dabs(g, w, h, 520)); P.innerShade(st.shade, { alpha: 0.3, blurPx: 30 }); } });
      card.position.y = -h / 2; flap.add(card);
      flats.push({ t, kind, group, flap, travel: halfW + w / 2 + 0.5, lead, tail });
    } else {
      const w = halfW * 2.3, h = halfH * 2.34, pts = [[w / 2, 0]], n = 44;
      for (let i = 0; i <= n; i++) { const u = i / n; pts.push([w / 2 - u * w, h - 0.5 * S * Math.abs(Math.sin(u * Math.PI * 11))]); }
      pts.push([-w / 2, 0]);
      const card = makeCard(pts, { paper, thickness: 0.05 * S, edgeWidth: 0.05 * S, pxPerUnit: 0.6 * U, seed: 99 + flats.length, folds: ['bottom'], back: 'kraft', contact: false,
        paint: (P) => {
          if (paint) return paint(P, { w, h, S });
          P.fill(C[0]); P.felt(0.7);
          if (style === 'waves') P.draw((g) => {
            const rows = 9;
            for (let k = 0; k < rows; k++) {
              const y0 = h * (1 - (k + 0.3) / rows), top = (i) => y0 + 0.36 * S * Math.abs(Math.sin((i / 80) * Math.PI * (9 + (k % 3)) + k));
              g.fillStyle = C[1 + (k % Math.max(1, C.length - 1))] || C[0];
              g.beginPath(); g.moveTo(-w / 2, y0 - h); for (let i = 0; i <= 80; i++) g.lineTo(-w / 2 + (w * i) / 80, top(i)); g.lineTo(w / 2, y0 - h); g.closePath(); g.fill();
              g.strokeStyle = st.foam || '#efe6d0'; g.lineWidth = 0.035 * S; g.beginPath(); for (let i = 0; i <= 80; i++) { const x = -w / 2 + (w * i) / 80; if (i) g.lineTo(x, top(i)); else g.moveTo(x, top(i)); } g.stroke();
            }
          });
          else if (style === 'leaves') P.draw((g) => dabs(g, w, h, 520));
          P.innerShade(st.shade, { alpha: 0.28, blurPx: 30 });
        } });
      flap.add(card); group.position.set(0, -halfH - 0.02 * S, 0);
      flats.push({ t, kind, group, flap, lead, tail });
    }
    return flats[flats.length - 1];
  }
  const flatAt = (f, t) => {
    const d = t - f.t; f.group.visible = d > -f.lead && d < f.tail; if (!f.group.visible) return;
    if (f.kind === 'slide') f.group.position.x = f.travel * (d / f.lead);
    else f.flap.rotation.x = d < 0 ? 1.62 * (1 - smooth(-f.lead + 0.02, -0.06, d)) : 1.62 * Math.pow(smooth(0.08, f.tail - 0.02, d), 1.6);
  };

  // the flap: up in ~0.4 s with a little overshoot and a quiver that dies away; down in 0.3 s, no bounce (it leaves the frame)
  const RISE = 0.4, FALL = 0.3, CLOSED = 1.62, OPEN = -0.07;
  const angleAt = (it, t) => {
    if (t < it.t0 || t > it.t1 + FALL) return null;
    if (t > it.t1) { const u = (t - it.t1) / FALL; return OPEN + (CLOSED - OPEN) * u * u; }
    return CLOSED + (OPEN - CLOSED) * springUp(t - it.t0, RISE, 0.03);
  };
  return {
    add, addFlat, flats, items, scene, camera: cam, key, sky,
    /** when a card starts up and starts down: for the sound track */
    events: () => items.flatMap((it) => [{ t: it.t0, up: true, size: 0.3 + it.size * 0.25 }, { t: it.t1, up: false, size: 0.3 + it.size * 0.25 }]),
    /** when each flat starts across */
    flatEvents: () => flats.map((f) => ({ t: f.t - f.lead + 0.02, kind: f.kind })),
    update(t) { for (const it of items) { const a = angleAt(it, t); it.group.visible = a !== null; if (a !== null) it.flap.rotation.x = a; } for (const f of flats) flatAt(f, t); },
    /** the cards' own light: follow the scene (warm by a fire, dim at night) so the card belongs to the picture */
    setLight(color, k = 1) { key.color.set(color); key.intensity = 3.1 * k; fill.intensity = 0.9 * k; sky.intensity = 1.3 * k; },
    render() {
      if (!items.some((it) => it.group.visible) && !flats.some((f) => f.group.visible)) return;
      const ac = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.clearDepth(); renderer.render(scene, cam); renderer.autoClear = ac;
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 6. a two-sided jointed part, for puppets seen in profile
// ---------------------------------------------------------------------------------------------------------------
/**
 * jointPart(H, name, { w, h, pivot: [px, py], res, seed, thickness }, draw): one part of a puppet built like a shadow
 * puppet or a jumping-jack: its own printed card, pinned at a joint, turning only about that pin (rotation.z).
 * draw(g, ink) is authored facing +x with (0, 0) AT THE JOINT (ink(c) = a cut layer, ink(c, 'print') = flat detail;
 * every cut layer must touch another). { w, h } is the cut's box and pivot the joint's place in it (x from the
 * centre, y from the base). Both faces are printed (the back mirrored), so the puppet can turn round (rotation.y = PI)
 * and still be itself, and a different drawing on the back of a piece is a second identity (what a character imagines).
 * Returns the joint (a Group at the pin): add child joints to it at their own pins, a few card thicknesses apart in z.
 * A flat puppet reads only from the side: keep the camera within ~60 deg of its face, and top-down only for a figure
 * lying flat on the ground (references/film.md).
 */
export function jointPart(H, name, { w, h, pivot = [0, 0], res = 60, seed = 1, thickness = 0.06, edgeWidth = 0.05 }, draw) {
  const THREE = H.THREE, P2 = H.P2;
  const at = (flip) => (g, ink) => { g.save(); if (flip) g.scale(-1, 1); g.translate(pivot[0], pivot[1]); draw(g, ink); g.restore(); };
  const f = P2.drawnPiece(at(false), { w, h, name }), b = P2.drawnPiece(at(true), { w, h, name: name + ' (back)' });
  const mesh = H.makeCard(f[0], { paper: H.paper, thickness, edgeWidth, pxPerUnit: res, seed, folds: [], paint: f[1], back: b[1], backRes: 1, contact: false });
  mesh.position.set(-pivot[0], -pivot[1], 0); mesh.name = name;
  const joint = new THREE.Group(); joint.name = name; joint.add(mesh);
  return joint;
}

// ---------------------------------------------------------------------------------------------------------------
// 7. putting a sheet on the film's clock
// ---------------------------------------------------------------------------------------------------------------
const inRanges = (t, ranges, pad = 0) => ranges.some(([a, b]) => t >= a - pad && t < b + pad);

/**
 * createFilm(H, { plan, sheet, lines, flats, gain, camera, score, captions, href, extra }) AFTER H.start().
 *   plan      filmPlan(...): the same object on every sheet
 *   sheet     which sheet this page is
 *   lines     every card of the film [{ t0, t1, text, who, tab, sub, size, x, tilt }] (this sheet builds the ones in its ranges)
 *   flats     [{ t, kind, style }] paper flats that cover the frame at t (put the cut there)
 *   gain      gainTrack([...]) or t => k: white-outs and dips, multiplied into the lens exposure after the mood
 *   camera    the createCinema(...) of this sheet (or anything with cuts / checkContinuity / checkSightlines), for the checks
 *   score     a paper-music score for the whole film: rendered offline by the FIRST sheet only (music.wav)
 *   captions  options for createCaptions (stock, ink, font, safeBottom), or a caption layer you made
 *   href      (sheet, at, params) => URL of that sheet's page (default: this page with ?sheet=NAME&at=SECONDS)
 * It draws the cards after the lens, gives every card and flat its paper sound, plays the film live from ?at= and hands
 * over to the next sheet's page when its range ends, and installs window.__film for capture:
 *   __film.shot(t, name) / shots([[t, name], ...])     review stills at film times  -> POST /__shot
 *   __film.strip(t0, t1, n, name)                      n stills across a move (judge motion from a strip, not one frame)
 *   __film.render({ from, to })                        every frame of this sheet's ranges, named f%05d by its place in the film -> POST /__frame
 *   __film.audio()                                     this sheet's paper stem (+ the score on the first sheet) and its cue list -> POST /__file
 *   __film.check()                                     { ok, issues }: plan, bar grid, cards, camera continuity, sightlines
 * ?render (with scripts/film_server.mjs serving the project): the page renders its frames and stems, then opens the next
 * sheet with ?render, to the end of the film: one navigation renders everything (?render=clear empties the folders first).
 * URL: ?sheet= ?at= ?capture (no live play; the hooks drive the clock) ?size=1920x1080 ?render.
 */
export function createFilm(H, { plan, sheet, lines = [], flats = [], gain = null, camera = null, score = null, captions = null, href = null, extra = {} } = {}) {
  const pc = window.__papercraft, Q = new URLSearchParams(location.search);
  if (!pc || !pc.post) throw new Error('papercraft createFilm: call it after H.start()');
  const ranges = plan.rangesOf(sheet);
  if (!ranges.length) throw new Error(`papercraft createFilm: the plan has no act on sheet "${sheet}"`);
  const first = plan.sheets[0] === sheet, FPS = plan.fps, DUR = plan.duration;
  const cap = captions && typeof captions.add === 'function' ? captions : createCaptions(H, captions || {});
  for (const L of lines) if (inRanges(L.t0, ranges)) cap.add(L);
  for (const F of flats) if (inRanges(F.t, ranges, 1.5)) cap.addFlat(F);
  // sounds: a card is a small flap, a flat a large one
  for (const e of cap.events()) if (inRanges(e.t, ranges)) H.cue(e.t, () => H.recordFlap({ size: e.size, up: e.up, pan: 0, distance: 0 }));
  for (const e of cap.flatEvents()) if (inRanges(e.t, ranges, 1.5)) H.cue(Math.max(0, e.t), () => H.recordFlap({ size: 1, up: true, pan: 0, distance: 0 }));
  // the cards and the light of a transition go over the finished picture, after the lens
  const gainAt = typeof gain === 'function' ? gain : null;
  {
    const post = pc.post, render = post.render.bind(post); let last = 1;
    post.render = (time) => {
      const g = gainAt ? gainAt(time) : 1;
      if (g !== 1 || last !== 1) { const e = post.o.exposure; post.o.exposure = e * g; post.apply(); post.o.exposure = e; last = g; }
      render(time); cap.update(time); cap.render();
    };
  }
  if (score && first) H.setMusicRenderer((sec, sr, from) => renderScoreOffline(score, sec, { sampleRate: sr, from }));

  const urlOf = href || ((s, at, params = {}) => { const u = new URL(location.href); u.searchParams.set('sheet', s); u.searchParams.set('at', String(at)); u.searchParams.delete('render'); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v); return u.href; });
  const send = (path, name, data) => fetch(`${path}?name=${encodeURIComponent(name)}`, { method: 'POST', body: data });
  const cv = H.renderer.domElement;

  function auditDofAt(t = null, dofOpts = {}) {
    if (!camera?.auditFrameDof) return { ok: true, issues: [], entities: [], slab: null, skipped: 'no-cinema' };
    if (t != null) {
      pc.restart();
      if (t > 0) pc.step(t, 20);
      return camera.auditFrameDof(t, dofOpts);
    }
    return camera.auditFrameDof(pc.time ?? 0, dofOpts);
  }

  function checkDof(dofOpts = {}) {
    if (!camera?.checkDof) return { ok: true, issues: [], shotReports: [], skipped: 'no-cinema' };
    const prevT = pc.time ?? 0;
    pc.restart();
    let cur = 0;
    const res = camera.checkDof({
      ranges,
      stepTo(t) {
        if (t < cur - 1e-5) { pc.restart(); cur = 0; }
        if (t > cur + 1e-5) { pc.step(t - cur, 18); cur = t; }
      },
      ...dofOpts,
    });
    pc.restart();
    if (prevT > 0) pc.step(prevT, 20);
    return res;
  }

  function check({ dof = false, dofSamplesPerShot = 3, ...dofOpts } = {}) {
    const issues = [...plan.issues];
    issues.push(...checkCaptions(lines, { plan }).filter((i) => inRanges(i.t, ranges)));
    const cuts = (camera?.cuts || []).filter((c) => inRanges(c, ranges));
    if (plan.grid) for (const c of cuts) if (!plan.grid.onGrid(c)) issues.push({ kind: 'grid', t: c, msg: `a cut at ${c} s is off the bar grid (${plan.grid.bar} s bars)` });
    for (const F of flats) if (inRanges(F.t, ranges, 1.5) && !cuts.some((c) => Math.abs(c - F.t) < 1e-3) && !plan.acts.some((a) => Math.abs(a.t0 - F.t) < 1e-3)) issues.push({ kind: 'flat', t: F.t, msg: `the flat at ${F.t} s covers the frame but nothing cuts under it` });
    if (camera?.checkContinuity) { const c = camera.checkContinuity({ fps: 60 }); for (const i of c.issues || []) if (inRanges(i.t, ranges)) issues.push({ ...i, kind: 'camera:' + (i.kind || i.field || 'jump') }); }
    if (camera?.checkSightlines) { const s = camera.checkSightlines({ samplesPerShot: 5 }); for (const b of s.blocked || []) if (inRanges(b.t, ranges)) issues.push({ kind: 'sightline', t: b.t, msg: `shot ${b.shotId}: something stands between the lens and its subject at ${b.hitDist} of ${b.focusDist}` }); }
    let dofReport = null;
    if (dof) {
      dofReport = checkDof({ samplesPerShot: dofSamplesPerShot, ...dofOpts });
      issues.push(...(dofReport.issues || []));
    }
    return { ok: issues.length === 0, issues, ...(dofReport ? { dof: dofReport } : {}) };
  }

  const film = {
    plan, sheet, ranges, captions: cap, camera, progress: 0, done: false, ...extra,
    check,
    checkDof,
    auditDofAt,
    async shot(t, name = `t${String(t).replace('.', '_')}`, q = 0.9) { pc.restart(); pc.step(Math.max(0.0001, t), 30); await send('/__shot', name, cv.toDataURL('image/jpeg', q)); return name; },
    /** stills at these times of the film: [[t, name], ...] (one pass over the clock) */
    async shots(list, q = 0.88) { pc.restart(); let at = 0; for (const [t, name] of [...list].sort((a, b) => a[0] - b[0])) { pc.step(Math.max(0.0001, t - at), 30); at = t; await send('/__shot', name, cv.toDataURL('image/jpeg', q)); } return list.length; },
    /** n stills evenly across [t0, t1], named name_01...: tile them (film_encode.py sheet) to read a move, a walk, a fall */
    async strip(t0, t1, n = 8, name = 'strip') { return film.shots(Array.from({ length: n }, (_, i) => [t0 + ((t1 - t0) * i) / Math.max(1, n - 1), `${name}_${String(i + 1).padStart(2, '0')}`])); },
    /** every frame of this sheet's ranges (or of [from, to]), named by its place in the whole film */
    async render({ from = null, to = null, q = 0.93 } = {}) {
      // frame k shows the film at (k + 0.5) / fps: the middle of its own interval, so no frame is ever sampled ON a cut or
      // on the seam between two sheets (the frame before a cut is wholly the old shot, the frame after wholly the new)
      const todo = from === null ? ranges : [[from, to]]; let done = 0, at = 0; pc.restart(); film.progress = 0;
      for (const [a, b] of todo) {
        const n = Math.round((b - a) * FPS), i0 = Math.round(a * FPS), t0 = a + 0.5 / FPS;
        pc.step(t0 - at, 30); at = t0;
        for (let i = 0; i < n; i++) {
          if (i) { pc.step(1 / FPS, FPS * 2); at += 1 / FPS; }
          await send('/__frame', 'f' + String(i0 + i).padStart(5, '0'), cv.toDataURL('image/jpeg', q)); film.progress = ++done;
        }
      }
      return done;
    },
    /** this sheet's paper sounds over the whole film's length, its cue list, and (first sheet) the score */
    async audio() {
      const a = await pc.renderAudio(DUR), b64 = (s) => btoa(unescape(encodeURIComponent(s)));
      if (a.paperWavB64) await send('/__file', `paper_${sheet}.wav`, a.paperWavB64);
      if (a.musicWavB64 && first) await send('/__file', 'music.wav', a.musicWavB64);
      const cues = { sheet, ranges, fps: FPS, duration: DUR, acts: plan.acts.map((x) => ({ id: x.id, sheet: x.sheet, t0: x.t0, t1: x.t1 })), cuts: (camera?.cuts || []).filter((c) => inRanges(c, ranges)),
        cards: cap.items.map((it) => ({ t0: it.t0, t1: it.t1, text: it.text })), flats: cap.flats.map((f) => ({ t: f.t, kind: f.kind })),
        flaps: (pc.flapEvents || []).map((e) => ({ t: +e.t.toFixed(3), kind: e.kind, size: +(e.size ?? 0).toFixed(2), up: e.up })) };
      await send('/__file', `cues_${sheet}.json`, b64(JSON.stringify(cues)));
      return { flaps: a.flapCount, duration: a.duration };
    },
  };
  window.__film = film;

  const c = check();
  if (!c.ok) console.warn(`papercraft film, sheet "${sheet}": ${c.issues.length} issue(s)`, c.issues);

  if (Q.has('render')) {
    // one navigation renders the whole film: this sheet's frames and stems, then on to the next sheet's page
    (async () => {
      const hud = document.createElement('div'); hud.style.cssText = 'position:fixed;left:12px;top:10px;z-index:9;font:600 13px ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:6px'; document.body.appendChild(hud);
      const tick = setInterval(() => { hud.textContent = `rendering ${sheet}: ${film.progress} frames`; }, 250);
      try {
        if (Q.get('render') === 'clear') for (const what of ['frames', 'audio']) await fetch(`/__clear?what=${what}`, { method: 'POST' });
        await film.render(); await film.audio();
        const next = plan.sheets[plan.sheets.indexOf(sheet) + 1];
        clearInterval(tick);
        if (next) location.href = urlOf(next, plan.rangesOf(next)[0][0], { render: '1' });
        else { film.done = true; hud.textContent = 'film rendered: python scripts/film_encode.py <project>'; document.title = 'film rendered'; }
      } catch (e) { clearInterval(tick); hud.textContent = 'render failed: ' + (e && e.message); console.error(e); }
    })();
  } else if (!Q.has('capture')) {
    // live: play this sheet's part of the film from ?at= (or its first second), then hand over to the sheet that has the next
    const at = Math.max(ranges[0][0], +(Q.get('at') || 0));
    pc.restart(); if (at > 0) pc.step(at, 30); pc.resume();
    let gone = false;
    H.onStep((t) => {
      if (gone) return;
      const r = ranges.find(([a, b]) => t >= a - 0.01 && t < b + 0.02);
      if (r && t < r[1]) return;
      gone = true;
      const end = ranges.map(([, b]) => b).filter((b) => b <= t + 0.5).pop() ?? DUR, nx = end >= DUR - 1e-6 ? { sheet: plan.sheets[0], at: 0 } : { sheet: plan.sheetAt(end + 1e-6), at: end };
      setTimeout(() => { location.href = urlOf(nx.sheet, nx.at); }, 0);
    });
  }
  return film;
}
