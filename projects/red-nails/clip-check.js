// projects/red-nails/clip-check.js
// Interpenetration ("穿模") detector for a papercraft film sheet. Every card is a thin flat solid; two cards clip when
// their faces cut through each other. At each sampled film time this intersects the face triangles of every moving
// entity (actors, carried props, anything that moved since the last sample) with every other entity's, measures the
// length of the cut and how far each card passes through the other's plane (so a foot resting ON the floor is not a
// clip, a skirt sunk INTO it is), and keeps only cuts the lens can see: inside the frame and not hidden.
//
//   on a ?sheet=...&capture page:
//     const { installClipCheck } = await import('/clip-check.js'); const clip = installClipCheck();
//     await clip.scan(40, 115, 0.2)   -> [{ a, b, from, to, seconds, maxCut, maxDepth, worstAt, at: [x, y, z] }, ...]
//     clip.at(47.3)                   -> every visible cut at one film time
import * as THREE from 'three';

export function installClipCheck({ minCut = 0.12, minDepth = 0.05, minMix = 0.0004, lensGap = 0.45 } = {}) {
  const pc = window.__papercraft, scene = pc.scene, camera = pc.camera;
  const triCache = new WeakMap(), ray = new THREE.Raycaster(), v = new THREE.Vector3(), box = new THREE.Box3();

  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  /** the thing a mesh belongs to: its actor, else the nearest labelled ancestor, else the scene's own child */
  const entityOf = (m) => {
    let best = null;
    for (let o = m; o && o !== scene; o = o.parent) {
      if (o.userData?.dofRole === 'actor') return o;
      if (!best && o.userData?.dofLabel) best = o;
      if (o.parent === scene) return best || o;
    }
    return best || m;
  };
  const nameOf = (e, m) => {
    if (e.userData?.dofLabel) return e.userData.dofLabel;
    if (e.name) return e.name;
    m.getWorldPosition(v); box.setFromObject(e);
    const s = box.getSize(new THREE.Vector3());
    return `piece@(${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)}) ${s.x.toFixed(1)}x${s.y.toFixed(1)}x${s.z.toFixed(1)}`;
  };

  /** local face triangles of a mesh: a card's front lid only (ExtrudeGeometry group 0), else everything */
  function localTris(mesh) {
    const g = mesh.geometry;
    if (triCache.has(g)) return triCache.get(g);
    const pos = g.attributes.position, idx = g.index;
    let out = null, card = false;
    if (pos && !mesh.isInstancedMesh && !mesh.isPoints && !mesh.isLine) {
      const total = idx ? idx.count : pos.count;
      let start = 0, count = total;
      const front = (g.groups || []).find((gr) => gr.materialIndex === 0), hasLids = (g.groups || []).some((gr) => gr.materialIndex === 2);
      if (front && hasLids) { start = front.start; count = front.count; card = true; }
      if (count / 3 <= 60000) {
        out = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) { const k = idx ? idx.getX(start + i) : start + i; out[i * 3] = pos.getX(k); out[i * 3 + 1] = pos.getY(k); out[i * 3 + 2] = pos.getZ(k); }
        if (!card) { if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()); card = s.z < 0.2 * Math.max(s.x, s.y) && s.z < 0.4; }
      }
    }
    const rec = out ? { tris: out, card } : null;
    triCache.set(g, rec);
    return rec;
  }

  function collect() {
    scene.updateMatrixWorld(true);
    const list = [];
    scene.traverse((m) => {
      if (!m.isMesh || !shown(m) || !m.geometry) return;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!mat || mat.blending === THREE.AdditiveBlending || (mat.transparent && mat.opacity < 0.35) || m.userData?.noClip) return;   // light, glass, glow
      const lt = localTris(m); if (!lt) return;
      const n = lt.tris.length, w = new Float32Array(n), e = m.matrixWorld.elements;
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < n; i += 3) {
        const x = lt.tris[i], y = lt.tris[i + 1], z = lt.tris[i + 2];
        const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
        w[i] = X; w[i + 1] = Y; w[i + 2] = Z;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
      }
      const ent = entityOf(m);
      const nrm = new THREE.Vector3(e[8], e[9], e[10]).normalize();
      list.push({ m, ent, w, bb: [x0, y0, z0, x1, y1, z1], card: lt.card, nrm, p0: [w[0], w[1], w[2]], sig: e[12] + e[13] * 3.1 + e[14] * 7.7 + e[0] * 13 + e[5] * 17 + e[10] * 19 });
    });
    return list;
  }

  // segment where triangle (a) meets triangle (b), or null
  const P = new Float64Array(12);
  function triTri(A, i, B, j) {
    let n = 0;
    const edgeVsTri = (S, s, T, t) => {
      const ax = T[t], ay = T[t + 1], az = T[t + 2], e1x = T[t + 3] - ax, e1y = T[t + 4] - ay, e1z = T[t + 5] - az, e2x = T[t + 6] - ax, e2y = T[t + 7] - ay, e2z = T[t + 8] - az;
      const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, nn = nx * nx + ny * ny + nz * nz;
      if (nn < 1e-14) return;
      for (let k = 0; k < 3 && n < 4; k++) {
        const p = s + k * 3, q = s + ((k + 1) % 3) * 3;
        const d0 = (S[p] - ax) * nx + (S[p + 1] - ay) * ny + (S[p + 2] - az) * nz, d1 = (S[q] - ax) * nx + (S[q + 1] - ay) * ny + (S[q + 2] - az) * nz;
        if ((d0 > 0) === (d1 > 0) || d0 === d1) continue;
        const u = d0 / (d0 - d1), x = S[p] + (S[q] - S[p]) * u, y = S[p + 1] + (S[q + 1] - S[p + 1]) * u, z = S[p + 2] + (S[q + 2] - S[p + 2]) * u;
        const px = x - ax, py = y - ay, pz = z - az;
        const d11 = e1x * e1x + e1y * e1y + e1z * e1z, d12 = e1x * e2x + e1y * e2y + e1z * e2z, d22 = e2x * e2x + e2y * e2y + e2z * e2z, dp1 = px * e1x + py * e1y + pz * e1z, dp2 = px * e2x + py * e2y + pz * e2z;
        const den = d11 * d22 - d12 * d12; if (Math.abs(den) < 1e-18) continue;
        const b1 = (d22 * dp1 - d12 * dp2) / den, b2 = (d11 * dp2 - d12 * dp1) / den;
        if (b1 >= -1e-6 && b2 >= -1e-6 && b1 + b2 <= 1 + 1e-6) { P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z; n++; }
      }
    };
    edgeVsTri(A, i, B, j); edgeVsTri(B, j, A, i);
    if (n < 2) return null;
    let best = 0, bi = 0, bj = 1;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const d = (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2; if (d > best) { best = d; bi = a; bj = b; } }
    return best > 1e-10 ? [Math.sqrt(best), (P[bi * 3] + P[bj * 3]) / 2, (P[bi * 3 + 1] + P[bj * 3 + 1]) / 2, (P[bi * 3 + 2] + P[bj * 3 + 2]) / 2] : null;
  }
  /** how far a body's face reaches on BOTH sides of a card's plane (0 = it only rests against it) */
  function through(body, card) {
    if (!card.card) return Infinity;
    const { nrm, p0 } = card; let lo = 0, hi = 0;
    for (let i = 0; i < body.w.length; i += 3) { const d = (body.w[i] - p0[0]) * nrm.x + (body.w[i + 1] - p0[1]) * nrm.y + (body.w[i + 2] - p0[2]) * nrm.z; if (d < lo) lo = d; if (d > hi) hi = d; }
    return Math.min(-lo, hi);
  }
  const inBox = (T, i, b) => !(Math.max(T[i], T[i + 3], T[i + 6]) < b[0] || Math.min(T[i], T[i + 3], T[i + 6]) > b[3] || Math.max(T[i + 1], T[i + 4], T[i + 7]) < b[1] || Math.min(T[i + 1], T[i + 4], T[i + 7]) > b[4] || Math.max(T[i + 2], T[i + 5], T[i + 8]) < b[2] || Math.min(T[i + 2], T[i + 5], T[i + 8]) > b[5]);

  // ---- layers: two flat puppets that overlap in the picture must be one wholly in front of the other ----
  function screenTris(it) {
    if (it.scr) return it.scr;
    const n = it.w.length / 3, sx = new Float32Array(n * 2); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, ok = true;
    for (let i = 0; i < n; i++) { v.set(it.w[i * 3], it.w[i * 3 + 1], it.w[i * 3 + 2]).project(camera); if (v.z > 1 || v.z < -1) ok = false; sx[i * 2] = v.x; sx[i * 2 + 1] = v.y; if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; }
    return (it.scr = { s: sx, bb: [x0, y0, x1, y1], ok: ok && x1 > -1 && x0 < 1 && y1 > -1 && y0 < 1 });
  }
  const inTri2 = (px, py, S, j) => {
    const ax = S[j], ay = S[j + 1], bx = S[j + 2], by = S[j + 3], cx = S[j + 4], cy = S[j + 5];
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by), d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy), d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  /** screen area (fraction of the frame) where a's parts are in front of b's, behind them, and in the same layer */
  function layerOrder(partsA, partsB, cam) {
    const out = { front: 0, behind: 0, fight: 0, f: new Map(), b: new Map(), z: new Map() };
    for (const a of partsA) {
      const sa = screenTris(a); if (!sa.ok) continue;
      for (const b of partsB) {
        if (!b.card) continue;
        const sb = screenTris(b); if (!sb.ok || sa.bb[0] > sb.bb[2] || sb.bb[0] > sa.bb[2] || sa.bb[1] > sb.bb[3] || sb.bb[1] > sa.bb[3]) continue;
        const nb = b.nrm, pd = (b.p0[0] - cam.x) * nb.x + (b.p0[1] - cam.y) * nb.y + (b.p0[2] - cam.z) * nb.z;
        for (let i = 0; i < a.w.length; i += 9) {
          const k = (i / 3) * 2, S = sa.s;
          const area = Math.abs((S[k + 2] - S[k]) * (S[k + 5] - S[k + 1]) - (S[k + 4] - S[k]) * (S[k + 3] - S[k + 1])) / 8;      // /2, and /4 for the frame
          const gx = (S[k] + S[k + 2] + S[k + 4]) / 3, gy = (S[k + 1] + S[k + 3] + S[k + 5]) / 3;
          const wx = (a.w[i] + a.w[i + 3] + a.w[i + 6]) / 3, wy = (a.w[i + 1] + a.w[i + 4] + a.w[i + 7]) / 3, wz = (a.w[i + 2] + a.w[i + 5] + a.w[i + 8]) / 3;
          for (let q = 0; q < 4; q++) {                                                // the centroid, and a third of the way to each corner
            const u = q === 0 ? 0 : 0.5, c = (q - 1) * 3;
            const px = q ? gx + (S[k + (q - 1) * 2] - gx) * u : gx, py = q ? gy + (S[k + (q - 1) * 2 + 1] - gy) * u : gy;
            if (Math.abs(px) > 1 || Math.abs(py) > 1) continue;
            let hit = false;
            for (let j = 0; j < sb.s.length; j += 6) if (inTri2(px, py, sb.s, j)) { hit = true; break; }
            if (!hit) continue;
            const X = q ? wx + (a.w[i + c] - wx) * u : wx, Y = q ? wy + (a.w[i + c + 1] - wy) * u : wy, Z = q ? wz + (a.w[i + c + 2] - wz) * u : wz;
            const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z, den = dx * nb.x + dy * nb.y + dz * nb.z;
            if (Math.abs(den) < 1e-7) continue;
            const tt = pd / den; if (tt <= 0) continue;
            const delta = (1 - tt) * Math.sqrt(dx * dx + dy * dy + dz * dz), key = `${a.m.name || '?'} | ${b.m.name || '?'}`, ar = area / 4;
            if (delta > 0.03) { out.behind += ar; out.b.set(key, (out.b.get(key) || 0) + ar); }
            else if (delta < -0.03) { out.front += ar; out.f.set(key, (out.f.get(key) || 0) + ar); }
            else { out.fight += ar; out.z.set(key, (out.z.get(key) || 0) + ar); }
          }
        }
      }
    }
    return out;
  }
  const top = (m, n = 3) => [...m].sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, a]) => `${k} ${(a * 100).toFixed(2)}%`).join('; ');

  let prevSig = new Map();
  function frame(t) {
    const list = collect(), hits = [], sigNow = new Map();
    for (const it of list) { sigNow.set(it.m, it.sig); it.dyn = it.ent.userData?.dofRole === 'actor' || it.ent.userData?.dofRole === 'heroProp' || (prevSig.has(it.m) && Math.abs(prevSig.get(it.m) - it.sig) > 1e-5); }
    prevSig = sigNow;
    const meshes = list.map((it) => it.m);
    for (let a = 0; a < list.length; a++) {
      const A = list[a]; if (!A.dyn) continue;
      for (let b = 0; b < list.length; b++) {
        const B = list[b];
        const self = B.ent === A.ent;
        if (self ? (b <= a || !A.card || !B.card || Math.abs(A.nrm.dot(B.nrm)) > 0.995) : (B.dyn && b < a)) continue;   // inside one puppet only cards at an angle to each other can cut
        const ov = [Math.max(A.bb[0], B.bb[0]), Math.max(A.bb[1], B.bb[1]), Math.max(A.bb[2], B.bb[2]), Math.min(A.bb[3], B.bb[3]), Math.min(A.bb[4], B.bb[4]), Math.min(A.bb[5], B.bb[5])];
        if (ov[0] > ov[3] || ov[1] > ov[4] || ov[2] > ov[5]) continue;
        const ta = [], tb = [];
        for (let i = 0; i < A.w.length; i += 9) if (inBox(A.w, i, ov)) ta.push(i);
        for (let j = 0; j < B.w.length; j += 9) if (inBox(B.w, j, ov)) tb.push(j);
        if (!ta.length || !tb.length || ta.length * tb.length > 4e6) continue;
        let cut = 0, cx = 0, cy = 0, cz = 0;
        for (const i of ta) for (const j of tb) { const s = triTri(A.w, i, B.w, j); if (s) { cut += s[0]; cx += s[1] * s[0]; cy += s[2] * s[0]; cz += s[3] * s[0]; } }
        if (cut < (self ? minCut * 2 : minCut)) continue;
        const depth = Math.min(through(A, B), through(B, A));
        if (depth < (self ? minDepth * 3 : minDepth)) continue;
        const at = new THREE.Vector3(cx / cut, cy / cut, cz / cut), ndc = at.clone().project(camera);
        if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1 || ndc.z < -1 || ndc.z > 1) continue;                  // out of frame
        camera.getWorldPosition(v);
        const dir = at.clone().sub(v), dist = dir.length(); ray.set(v, dir.normalize()); ray.far = dist - 0.3;
        const first = ray.intersectObjects(meshes, false).find((h) => { const e = entityOf(h.object); return e !== A.ent && e !== B.ent; });
        if (first) continue;                                                                                  // something stands in front of it
        hits.push({ t, kind: self ? 'self' : 'cut', parts: `${A.m.name || '?'} | ${B.m.name || '?'}`, a: nameOf(A.ent, A.m), b: nameOf(B.ent, B.m), cut: +cut.toFixed(2), depth: +(Number.isFinite(depth) ? depth : 9).toFixed(2), at: [+at.x.toFixed(2), +at.y.toFixed(2), +at.z.toFixed(2)], screen: [+ndc.x.toFixed(2), +ndc.y.toFixed(2)] });
      }
    }
    // the lens itself inside or grazing a card
    camera.getWorldPosition(v); const cx0 = v.x, cy0 = v.y, cz0 = v.z;
    for (const it of list) {
      const b = it.bb; if (cx0 < b[0] - lensGap || cx0 > b[3] + lensGap || cy0 < b[1] - lensGap || cy0 > b[4] + lensGap || cz0 < b[2] - lensGap || cz0 > b[5] + lensGap) continue;
      let best = Infinity;
      for (let i = 0; i < it.w.length; i += 9) {
        // distance from the lens to the triangle's plane, where the foot of the perpendicular lies inside the triangle; else to its corners
        const ax = it.w[i], ay = it.w[i + 1], az = it.w[i + 2], e1x = it.w[i + 3] - ax, e1y = it.w[i + 4] - ay, e1z = it.w[i + 5] - az, e2x = it.w[i + 6] - ax, e2y = it.w[i + 7] - ay, e2z = it.w[i + 8] - az;
        const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, nl = Math.hypot(nx, ny, nz); if (nl < 1e-9) continue;
        const px = cx0 - ax, py = cy0 - ay, pz = cz0 - az, d = (px * nx + py * ny + pz * nz) / nl;
        const qx = px - (d * nx) / nl, qy = py - (d * ny) / nl, qz = pz - (d * nz) / nl;
        const d11 = e1x * e1x + e1y * e1y + e1z * e1z, d12 = e1x * e2x + e1y * e2y + e1z * e2z, d22 = e2x * e2x + e2y * e2y + e2z * e2z, dp1 = qx * e1x + qy * e1y + qz * e1z, dp2 = qx * e2x + qy * e2y + qz * e2z, den = d11 * d22 - d12 * d12;
        const b1 = (d22 * dp1 - d12 * dp2) / den, b2 = (d11 * dp2 - d12 * dp1) / den;
        if (b1 >= 0 && b2 >= 0 && b1 + b2 <= 1) best = Math.min(best, Math.abs(d));
        else for (let k = 0; k < 9; k += 3) best = Math.min(best, Math.hypot(cx0 - it.w[i + k], cy0 - it.w[i + k + 1], cz0 - it.w[i + k + 2]));
      }
      if (best < lensGap) hits.push({ t, kind: 'lens', a: 'the lens', b: nameOf(it.ent, it.m), cut: +(lensGap - best).toFixed(2), depth: 1, note: `${best.toFixed(2)} from ${it.m.name || 'a card'}` });
    }
    // layers
    const byEnt = new Map();
    for (const it of list) { const r = it.ent.userData?.dofRole; if (r === 'actor' || r === 'heroProp') { if (!byEnt.has(it.ent)) byEnt.set(it.ent, []); byEnt.get(it.ent).push(it); } }
    const ents = [...byEnt.keys()]; camera.getWorldPosition(v); const cam = v.clone();
    for (let i = 0; i < ents.length; i++) for (let j = i + 1; j < ents.length; j++) {
      const EA = ents[i], EB = ents[j];
      if (EA.userData.dofRole !== 'actor' && EB.userData.dofRole !== 'actor') continue;
      const o = layerOrder(byEnt.get(EA), byEnt.get(EB), cam), mixd = Math.min(o.front, o.behind);
      const na = nameOf(EA, byEnt.get(EA)[0].m), nb2 = nameOf(EB, byEnt.get(EB)[0].m);
      if (mixd > minMix) hits.push({ t, kind: 'layers', a: na, b: nb2, cut: +(mixd * 100).toFixed(2), depth: 1, note: `${na} in front: ${top(o.f)}  ||  behind: ${top(o.b)}` });
      if (o.fight > minMix) hits.push({ t, kind: 'zfight', a: na, b: nb2, cut: +(o.fight * 100).toFixed(2), depth: 1, note: top(o.z) });
    }
    // a puppet astride one flat piece of scenery: part of it in front of that card, part of it behind
    for (const EA of ents) {
      if (EA.userData.dofRole !== 'actor') continue;
      const partsA = byEnt.get(EA), na = nameOf(EA, partsA[0].m);
      for (const it of list) {
        if (it.ent === EA || !it.card || it.ent.userData?.dofRole === 'actor' || it.ent.userData?.dofRole === 'heroProp') continue;
        if (Math.abs(it.nrm.y) > 0.8) continue;                                   // floors and table tops: the cut test covers those
        const o = layerOrder(partsA, [it], cam), mixd = Math.min(o.front, o.behind);
        if (mixd > minMix) hits.push({ t, kind: 'astride', a: na, b: nameOf(it.ent, it.m), parts: `${it.m.name || 'card'}@${it.p0.map((x) => x.toFixed(1))}`, cut: +(mixd * 100).toFixed(2), depth: 1, note: `in front: ${top(o.f, 2)}  ||  behind: ${top(o.b, 2)}` });
      }
    }
    return hits;
  }

  return {
    /** what the checker sees right now: how many meshes, which entities count as moving */
    stats() { const list = collect(), ents = new Map(); for (const it of list) { const k = nameOf(it.ent, it.m); const r = ents.get(k) || { n: 0, tris: 0, actor: it.ent.userData?.dofRole === 'actor', card: 0 }; r.n++; r.tris += it.w.length / 9; r.card += it.card ? 1 : 0; ents.set(k, r); } return { meshes: list.length, ents: [...ents].map(([k, r]) => `${k}: ${r.n} mesh, ${r.tris} tri, ${r.card} card${r.actor ? ', ACTOR' : ''}`) }; },
    at(t) { pc.restart(); pc.step(Math.max(0.0001, t - 0.2), 30); frame(t - 0.2); pc.step(0.2, 30); return frame(t); },
    /** scan [t0, t1] every dt seconds; returns one row per pair of things that clip, longest-visible first */
    async scan(t0, t1, dt = 0.2) {
      pc.restart(); pc.step(Math.max(0.0001, t0), 30); prevSig = new Map(); frame(t0);
      const rows = new Map();
      for (let t = t0 + dt; t <= t1 + 1e-6; t += dt) {
        pc.step(dt, 30);
        for (const h of frame(+t.toFixed(3))) {
          const key = h.kind + ' ' + h.a + ' × ' + h.b + (h.kind === 'cut' || h.kind === 'self' || h.kind === 'astride' ? ' ' + h.parts : '');
          let r = rows.get(key); if (!r) rows.set(key, r = { kind: h.kind, a: h.a, b: h.b, parts: h.parts, n: 0, worst: 0, worstAt: h.t, spans: [] });
          if (!r.spans.length || h.t - r.spans[r.spans.length - 1][1] > dt * 1.6) r.spans.push([h.t, h.t]); else r.spans[r.spans.length - 1][1] = h.t;
          r.n++; const score = h.cut * Math.min(h.depth, 1);
          if (score > r.worst) { r.worst = score; r.maxCut = h.cut; r.maxDepth = h.depth; r.worstAt = h.t; r.at = h.at; r.note = h.note; }
        }
        if (Math.round(t / dt) % 25 === 0) await new Promise((r) => setTimeout(r, 0));
      }
      return [...rows.values()].map((r) => ({ kind: r.kind, a: r.a, b: r.b, parts: r.parts, seconds: +(r.n * dt).toFixed(1), spans: r.spans.map(([x, y]) => x === y ? `${x}` : `${x}-${y}`).join(' '), worst: r.kind === 'cut' || r.kind === 'self' ? `cut ${r.maxCut} depth ${r.maxDepth}` : r.kind === 'lens' ? `${r.maxCut} inside the gap` : `${r.maxCut}% of frame`, worstAt: r.worstAt, at: r.at, note: r.note })).sort((x, y) => y.seconds - x.seconds);
    },
  };
}
