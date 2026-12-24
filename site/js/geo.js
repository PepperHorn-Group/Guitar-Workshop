// Small geometry kit. Everything in the guitar and the room is authored in millimetres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Seeded random so the worn guitar is the same worn guitar for everybody.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Project UVs by the dominant normal, in millimetres / tile. grain = the axis that wood grain follows.
export function uvmm(geo, tile = 300, grain = 'y') {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  const gi = { x: 0, y: 1, z: 2 }[grain];
  for (let i = 0; i < p.count; i++) {
    const a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const c = [p.getX(i), p.getY(i), p.getZ(i)];
    // facet normal decides the axis so a triangle never straddles two projections
    let d = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2;
    let u, v;
    if (d === gi) { u = c[(d + 1) % 3]; v = c[(d + 2) % 3]; }
    else { v = c[gi]; u = c[3 - d - gi]; }
    uv[i * 2] = u / tile + d * 0.37; uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

export function box(w, h, d, x = 0, y = 0, z = 0, o = {}) {
  const r = o.r ?? 0;
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, o.seg ?? 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); if (o.rz) g.rotateZ(o.rz);
  g.translate(x, y, z);
  const longest = w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z';
  return uvmm(g, o.tile ?? 300, o.grain ?? longest);
}

// Side profile given as [z, y] points, extruded along x and centred.
export function prof(pts, width, o = {}) {
  const s = new THREE.Shape();
  if (o.spline) { s.moveTo(pts[0][0], pts[0][1]); s.splineThru(pts.slice(1).concat([pts[0]]).map(p => new THREE.Vector2(p[0], p[1]))); }
  else pts.forEach((p, i) => {
    if (i === 0) s.moveTo(p[0], p[1]);
    else if (p.length === 4) s.quadraticCurveTo(p[2], p[3], p[0], p[1]);
    else s.lineTo(p[0], p[1]);
  });
  if (o.hole) for (const h of o.hole) { const q = new THREE.Path(); q.absarc(h[0], h[1], h[2], 0, Math.PI * 2, true); s.holes.push(q); }
  const b = o.bevel ?? 0;
  const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: o.bseg ?? 1, curveSegments: o.curve ?? 8 });
  g.translate(0, 0, -(width - 2 * b) / 2);
  g.rotateY(-Math.PI / 2);
  g.translate(o.x ?? 0, 0, 0);
  return uvmm(g, o.tile ?? 120, o.grain ?? 'y');
}

// Front-view shape [x, y] extruded along z from z0 by depth.
export function slab(pts, depth, z0, o = {}) {
  const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const b = o.bevel ?? 0;
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 2, curveSegments: o.curve ?? 12 });
  g.translate(0, 0, z0 + b);
  return uvmm(g, o.tile ?? 300, o.grain ?? 'y');
}

export function rod(a, b, r, o = {}) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length();
  const g = new THREE.CylinderGeometry(o.r2 ?? r, r, L, o.seg ?? 10, 1, !!o.open);
  g.translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate(A.x, A.y, A.z);
  return g.toNonIndexed();
}

export function ball(x, y, z, r, seg = 12) { const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg * .7 | 0)); g.translate(x, y, z); return g.toNonIndexed(); }

export function tube(pts, r, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), !!o.closed, 'catmullrom', o.tension ?? .5);
  return new THREE.TubeGeometry(c, o.n ?? pts.length * 6, r, o.seg ?? 6, !!o.closed).toNonIndexed();
}

// Straight-segment wire with mitre-free joints: good for bent wires.
export function wire(pts, r, seg = 6) {
  const gs = [];
  for (let i = 0; i < pts.length - 1; i++) gs.push(rod(pts[i], pts[i + 1], r, { seg }));
  for (let i = 1; i < pts.length - 1; i++) gs.push(ball(...pts[i], r, 6));
  return merge(gs);
}

export function lathe(pts, o = {}) { // [radius, y]
  const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg ?? 24);
  if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz);
  g.translate(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  return g.toNonIndexed();
}

export function coil(a, b, r, wireR, turns, o = {}) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(); const pts = [];
  const n = Math.round(turns * (o.per ?? 10));
  for (let i = 0; i <= n; i++) { const t = i / n, th = t * turns * Math.PI * 2; const rr = o.r2 != null ? r + (o.r2 - r) * t : r; pts.push(V(Math.cos(th) * rr, t * L, Math.sin(th) * rr)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wireR, o.seg ?? 5, false);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate(A.x, A.y, A.z);
  return g.toNonIndexed();
}

// Sweep a rectangular section (w along x-ish side, h along z) through points lying in the xy plane.
export function sweepXY(pts, w, z0, z1, o = {}) {
  const pos = [], N = pts.length, L = [], R = [];
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const ww = Array.isArray(w) ? w[0] + (w[1] - w[0]) * i / (N - 1) : w;
    L.push([p[0] - dy * ww / 2, p[1] + dx * ww / 2]); R.push([p[0] + dy * ww / 2, p[1] - dx * ww / 2]);
  }
  const quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  const c = o.chamfer ?? 0;
  for (let i = 0; i < N - 1; i++) {
    const l0 = L[i], l1 = L[i + 1], r0 = R[i], r1 = R[i + 1];
    const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const tl0 = m(l0, r0, c), tl1 = m(l1, r1, c), tr0 = m(r0, l0, c), tr1 = m(r1, l1, c), zc = z1 - (z1 - z0) * c;
    quad([...r0, z0], [...r1, z0], [...r1, zc], [...r0, zc]);
    quad([...l1, z0], [...l0, z0], [...l0, zc], [...l1, zc]);
    if (c) { quad([...r0, zc], [...r1, zc], [...tr1, z1], [...tr0, z1]); quad([...l1, zc], [...l0, zc], [...tl0, z1], [...tl1, z1]); }
    quad([...tr0, z1], [...tr1, z1], [...tl1, z1], [...tl0, z1]);
    quad([...l0, z0], [...l1, z0], [...r1, z0], [...r0, z0]);
  }
  for (const [i, s] of [[0, 1], [N - 1, -1]]) { const a = [...L[i], z0], b = [...R[i], z0], cc = [...R[i], z1], d = [...L[i], z1]; s > 0 ? quad(a, b, cc, d) : quad(b, a, d, cc); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return uvmm(g, o.tile ?? 200, o.grain ?? 'x');
}

export function merge(gs) {
  const list = gs.map(g => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
    if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2));
    return q;
  });
  return mergeGeometries(list, false);
}

export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  if (o.part) m.userData.part = o.part;
  if (o.name) m.name = o.name;
  if (o.p) m.position.set(...o.p);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  return m;
}

// Skin a row of cross-sections. rows: [[x, y, z], ...] with the same count in each; closed joins last to first.
export function loft(rows, o = {}) {
  const pos = [], n = rows[0].length, m = o.closed === false ? n - 1 : n, tri = (a, b, c) => pos.push(...a, ...b, ...c);
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m; j++) { const k = (j + 1) % n, a = rows[i][j], b = rows[i][k], c = rows[i + 1][k], d = rows[i + 1][j]; tri(a, b, c); tri(a, c, d); }
  if (o.caps !== false) for (const [r, f] of [[rows[0], 1], [rows[rows.length - 1], 0]]) { const c = [0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / n); for (let j = 0; j < n; j++) { const a = r[j], b = r[(j + 1) % n]; f ? tri(c, b, a) : tri(c, a, b); } }
  if (o.caps !== false) { let v = 0; for (let i = 0; i < pos.length; i += 9) { const p = pos, a = i, b = i + 3, c = i + 6; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } if (v < 0) for (let i = 0; i < pos.length; i += 9) for (let k = 3; k < 6; k++) [pos[i + k], pos[i + k + 3]] = [pos[i + k + 3], pos[i + k]]; } // faces out, whichever way the rows ran
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
// Smooth closed outline through control points, evenly sampled. Returns [[a, b], ...]
export function outline(pts, step = 6, tension = .5) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], 0, p[1])), true, 'centripetal', tension); const n = Math.round(c.getLength() / step); return c.getSpacedPoints(n).slice(0, n).map(p => [p.x, p.z]); }
// Flat plate in the x-z plane between y0 (low) and y1 (high) from an [x, z] outline and round or polygon holes.
export function plate(pts, y0, y1, o = {}) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); for (const h of o.holes ?? []) { const q = new THREE.Path(); if (typeof h[0] === 'number') q.absarc(h[0], -h[1], h[2], 0, Math.PI * 2, true); else { h.forEach((p, i) => i ? q.lineTo(p[0], -p[1]) : q.moveTo(p[0], -p[1])); q.closePath(); } s.holes.push(q); }
  const b = o.bevel ?? 0, g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: o.bseg ?? 2, curveSegments: o.curve ?? 16 }); g.rotateX(-Math.PI / 2); g.translate(0, y0 + b, 0); return uvmm(g, o.tile ?? 300, o.grain ?? 'x');
}
