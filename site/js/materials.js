// Procedural materials: every surface is painted on a canvas at start-up, so the page loads no images.
import * as THREE from 'three';
import { rng } from './geo.js';

let SIZE = 512;
const hash = new Uint8Array(512); { const r = rng(77); for (let i = 0; i < 256; i++) hash[i] = hash[i + 256] = r() * 256; }
// Tiling value noise with period p.
function vn(x, y, px, py) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const h = (a, b) => hash[hash[a & 255] + (b & 255)] / 255;
  const a = h(x0, y0), b = h(x1, y0), c = h(x0, y1), d = h(x1, y1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, px, py, o = 4) { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y, px, py); t += a; a *= .5; x *= 2; y *= 2; px *= 2; py *= 2; } return s / t; }
function worley(x, y, px, py = px) { // returns F2 - F1, for crackle
  const xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const cx = ((xi + i) % px + px) % px, cy = ((yi + j) % py + py) % py, h = hash[hash[cx & 255] + (cy & 255)], k = hash[h + 1];
    const dx = xi + i + h / 255 - x, dy = yi + j + k / 255 - y, d = Math.hypot(dx, dy);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return b - a;
}
const lerp = (a, b, t) => a + (b - a) * t;
const hex = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

// fn(u,v) -> [r,g,b,height] ; height drives bump, optional rough
export function paint(fn, { size = SIZE, repeat = 1, rough = false, w = size, h = size } = {}) {
  const c = document.createElement('canvas'), b = document.createElement('canvas');
  c.width = b.width = w; c.height = b.height = h;
  const cx = c.getContext('2d'), bx = b.getContext('2d'), ci = cx.createImageData(w, h), bi = bx.createImageData(w, h);
  let ri, r, rx; if (rough) { r = document.createElement('canvas'); r.width = w; r.height = h; rx = r.getContext('2d'); ri = rx.createImageData(w, h); }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const q = fn(x / w, y / h);
    ci.data[i] = q[0]; ci.data[i + 1] = q[1]; ci.data[i + 2] = q[2]; ci.data[i + 3] = 255;
    const hh = clamp(q[3]) * 255; bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = hh; bi.data[i + 3] = 255;
    if (rough) { const rr = clamp(q[4]) * 255; ri.data[i] = 0; ri.data[i + 1] = rr; ri.data[i + 2] = 0; ri.data[i + 3] = 255; }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0); if (rough) rx.putImageData(ri, 0, 0);
  const T = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: T(c, true), bump: T(b), rough: rough ? T(r) : null };
}
export const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

function wood(dark, light, { rings = 7, warp = .5, pore = .5, streak = .5, fig = 0, worn = 0, size = SIZE } = {}) {
  const D = hex(dark), L = hex(light);
  return paint((u, v) => {
    const w = fbm(u * 4, v * 2, 4, 2, 3) * warp;
    let g = .5 + .5 * Math.sin((u * rings + w * 2.2) * Math.PI * 2);
    g = Math.pow(g, 1.6);
    const fine = fbm(u * 90, v * 4, 90, 4, 2), broad = fbm(u * 6, v * 2, 6, 2, 2);
    let t = .25 + .4 * g + streak * (fine - .5) * .9 + (broad - .5) * .32;
    if (fig) t += fig * (fbm(u * 5, v * 16, 5, 16, 2) - .5);
    const po = clamp((vn(u * 230, v * 26, 230, 26) - .72) * 5) * pore;
    t = clamp(t - po * .3);
    let r = lerp(D[0], L[0], t), gg = lerp(D[1], L[1], t), b = lerp(D[2], L[2], t), h = .6 - po * .22 + fine * .1, ro = .32 + po * .3 + (1 - g) * .06;
    if (worn) {
      const cr = clamp(1 - worley(u * 64 + w, v * 40, 1024, 40) / .07) * clamp((fbm(u * 3 + 5, v * 3, 3, 3, 3) - .36) * 4);
      const sc = fbm(u * 5 + 9, v * 5, 5, 5, 4), rub = clamp((sc - .58) * 5);
      r = lerp(r, r * .55 + 22, cr * .4 * worn); gg = lerp(gg, gg * .55 + 16, cr * .4 * worn); b = lerp(b, b * .55 + 10, cr * .4 * worn);
      r = lerp(r, r * 1.18 + 16, rub * worn * .6); gg = lerp(gg, gg * 1.1 + 12, rub * worn * .6); b = lerp(b, b + 8, rub * worn * .6);
      h -= cr * .28 * worn; ro = .42 + rub * .35 + cr * .3 + sc * .16;
    }
    return [r, gg, b, h, ro];
  }, { rough: true, size });
}
function felt(col, vary = .16, fibre = 1) {
  const C = hex(col);
  return paint((u, v) => {
    const a = fbm(u * 60, v * 60, 60, 60, 3), b = vn(u * 150, v * 22, 150, 22), c = vn(u * 24, v * 160, 24, 160), l = fbm(u * 5, v * 5, 5, 5, 2);
    const t = 1 + (a - .5) * vary * 2.2 + ((b + c) / 2 - .5) * vary * 1.4 * fibre + (l - .5) * vary;
    return [clamp(C[0] * t, 0, 255), clamp(C[1] * t, 0, 255), clamp(C[2] * t, 0, 255), a * .6 + (b + c) * .2];
  }, { size: 256 });
}
function leather(col) {
  const C = hex(col);
  return paint((u, v) => { const w = worley(u * 34, v * 34, 34), a = fbm(u * 8, v * 8, 8, 8, 3), k = clamp(w * 3.2); const t = .62 + .3 * k + (a - .5) * .4; return [C[0] * t, C[1] * t, C[2] * t, k * .8 + a * .2, .75 - .2 * k]; }, { size: 256, rough: true });
}
function metalScratch(col, rust = 0) {
  const C = hex(col);
  return paint((u, v) => {
    const s = fbm(u * 4, v * 120, 4, 120, 2), r = clamp((fbm(u * 9, v * 9, 9, 9, 4) - .62 + rust * .3) * 6) * (rust > 0 ? 1 : 0), t = .85 + s * .3;
    return [lerp(C[0] * t, 118, r), lerp(C[1] * t, 66, r), lerp(C[2] * t, 34, r), .5 + s * .1 + r * .3, .25 + s * .18 + r * .6];
  }, { size: 256, rough: true });
}


export function makeMaterials(lite) {
  SIZE = lite ? 256 : 512;
  const M = {}, P = o => new THREE.MeshPhysicalMaterial(o), S = o => new THREE.MeshStandardMaterial(o);
  const W = (t, o = {}) => (o.cc && !lite ? P : S)({ map: t.map, bumpMap: t.bump, bumpScale: o.bump ?? .6, roughnessMap: t.rough, roughness: o.rough ?? 1, metalness: 0, color: o.color ?? 0xffffff, ...(o.cc && !lite ? { clearcoat: o.cc, clearcoatRoughness: o.ccr ?? .2 } : {}) });
  // painted cinder block: 400 x 200 mm faces, two courses of running bond per tile
  const block = paint((u, v) => { const row = v < .5 ? 0 : 1, x = ((u * 2 + row * .5) % 1), y = (v * 2) % 1, dx = Math.min(x, 1 - x) * 400, dy = Math.min(y, 1 - y) * 200, e = Math.min(dx, dy), j = clamp((e - 4) / 5), pit = clamp((vn(u * 110, v * 55, 110, 55) - .7) * 4) * j, n = fbm(u * 60, v * 30, 60, 30, 3), l = fbm(u * 4, v * 2, 4, 2, 3), id = hash[(Math.floor(u * 2 + row * .5) % 2) * 7 + row * 31 + 9] / 255; const t = .955 + (l - .5) * .07 + (n - .5) * .05 + (id - .5) * .035 - pit * .07 - (1 - j) * .10; return [240 * t, 238 * t, 231 * t, j * .7 + n * .22 - pit * .3, .82]; }, { size: SIZE * 2, w: SIZE * 2, h: SIZE, rough: true });
  const T = M.tex = { block,
    floor: wood(0x7a5230, 0xb98a56, { rings: 6, warp: .7, pore: .8, streak: .55 }), bench: wood(0x9a6a3b, 0xd2a066, { rings: 7, warp: .4, pore: .5, streak: .5 }),
    maple: wood(0xc99a5c, 0xe9c48a, { rings: 5, warp: .5, pore: .12, streak: .3 }), rosewood: wood(0x26140d, 0x5a3320, { rings: 12, warp: .5, pore: .9, streak: .7 }), rosewoodDry: wood(0x4a342a, 0x7d6250, { rings: 12, warp: .5, pore: 1, streak: .7 }), alder: wood(0xb98452, 0xdcae7a, { rings: 5, warp: .8, pore: .25, streak: .4 }), ebony: wood(0x0f0d0d, 0x2b2623, { rings: 9, pore: .3 }), ply: wood(0x8a6a44, 0xb08d5e, { rings: 3, warp: 1.2, pore: .3 }), oak: wood(0x5c4027, 0x99714a, { rings: 8, warp: .5, pore: 1 }),
    steel: metalScratch(0xb9bec2), rust: metalScratch(0x8d857c, .8), brass: metalScratch(0xc79d4c), chromeOld: metalScratch(0xb5b3ac, .28), leather: leather(0x7a4a2a), blackLeather: leather(0x55524e), tweed: paint((u, v) => { const k = ((u * 64 + v * 64) % 1), q = ((u * 64 - v * 64 + 64) % 1), n = fbm(u * 8, v * 8, 8, 8, 2), t = (k < .5 ? .82 : 1) * (q < .3 ? .86 : 1) * (.9 + n * .2); return [196 * t, 158 * t, 98 * t, k < .5 ? .3 : .7]; }, { size: 256 }),
    tolex: paint((u, v) => { const w = worley(u * 40, v * 40, 40), k = clamp(w * 3), n = fbm(u * 12, v * 12, 12, 12, 2), t = 20 + k * 16 + n * 8; return [t, t, t * 1.02, k, .62 + (1 - k) * .2]; }, { size: 256, rough: true }),
    grille: paint((u, v) => { const a = Math.sin(v * Math.PI * 44) * .5 + .5, b = Math.sin(u * Math.PI * 60) * .5 + .5, s = (v * 22 % 1) < .22 ? 1 : 0, bl = (u * 10 % 1) < .08; let t = .62 + .3 * a * b; return bl ? [86, 104, 118, a * .4] : s ? [225 * t + 26, 226 * t + 26, 224 * t + 22, .9] : [176 * t, 178 * t, 176 * t, a * b]; }, { size: 256 }),
    grilleDark: paint((u, v) => { const a = (Math.sin(u * 256 * Math.PI) * Math.sin(v * 256 * Math.PI)) * .5 + .5, t = 24 + a * 26; return [t, t, t * 1.04, a]; }, { size: 256 }),
    felt: felt(0x6e7b82, .2), feltRed: felt(0x9b2c22, .2), rubber: felt(0x55666c, .1, .3), copper: paint((u, v) => { const k = Math.abs(Math.sin(v * Math.PI * 16)); return [lerp(96, 214, k), lerp(46, 118, k), lerp(26, 70, k), k, .3 + (1 - k) * .3]; }, { size: 64, rough: true }),
    wound: paint((u, v) => { const k = Math.abs(Math.sin(u * Math.PI * 24)); const t = .5 + k * .5; return [214 * t, 212 * t, 206 * t, k, .3]; }, { size: 128, rough: true }), paper: paint((u, v) => { const a = fbm(u * 6, v * 6, 6, 6, 4), t = .95 + (a - .5) * .1; return [242 * t, 236 * t, 220 * t, a]; }, { size: 256 }),
  };
  M.block = S({ map: T.block.map, bumpMap: T.block.bump, bumpScale: 1.5, roughness: .9 }); M.floor = W(T.floor, { bump: .3, rough: 1.05 }); M.bench = W(T.bench, { bump: .4 }); M.oak = W(T.oak); M.ply = W(T.ply);
  M.neck = W(T.maple, { cc: .5, ccr: .25, bump: .15, color: 0xf6d9a4 }); M.rosewood = W(T.rosewood, { bump: .5 }); M.alder = W(T.alder, { bump: .3 }); M.ebony = W(T.ebony); M.maple = W(T.maple, { bump: .2 });
  const Me = (t, o = {}) => S({ map: t.map, bumpMap: t.bump, bumpScale: o.bump ?? .2, roughnessMap: t.rough, roughness: o.rough ?? 1, metalness: o.metal ?? .92, color: o.color ?? 0xffffff });
  M.chrome = S({ color: 0xdfe2e4, metalness: 1, roughness: .16 }); M.chromeOld = Me(T.chromeOld, { metal: .85 }); M.steel = Me(T.steel); M.rust = Me(T.rust, { metal: .6 }); M.brass = Me(T.brass); M.copper = Me(T.copper, { bump: 1 }); M.zinc = Me(T.steel, { color: 0xb8bcc0, rough: 1.4 });
  M.blackPlastic = S({ color: 0x17181a, roughness: .45 }); M.white = S({ color: 0xf1ede2, roughness: .38 }); M.aged = S({ color: 0xe6d9b8, roughness: .5 }); M.bone = S({ color: 0xefe6cf, roughness: .5 }); M.graphite = S({ color: 0x2a2b2d, roughness: .6 }); M.pearl = S({ color: 0xe9e6da, roughness: .3, metalness: .1 }); M.fibre = S({ color: 0x23211f, roughness: .85 }); M.solder = S({ color: 0xc9ced2, roughness: .3, metalness: .9 });
  M.tolex = W(T.tolex, { bump: 1 }); M.grille = S({ map: T.grille.map, bumpMap: T.grille.bump, bumpScale: 1, roughness: .7 }); M.grilleDark = S({ map: T.grilleDark.map, bumpMap: T.grilleDark.bump, roughness: .85 }); M.tweed = S({ map: T.tweed.map, bumpMap: T.tweed.bump, roughness: .8 }); M.leather = S({ map: T.leather.map, bumpMap: T.leather.bump, roughness: .75 }); M.blackLeather = S({ map: T.blackLeather.map, bumpMap: T.blackLeather.bump, roughness: .7 });
  M.mat = S({ map: T.rubber.map, bumpMap: T.rubber.bump, roughness: .9 }); M.felt = S({ map: T.felt.map, bumpMap: T.felt.bump, roughness: 1 }); M.feltRed = S({ map: T.feltRed.map, bumpMap: T.feltRed.bump, roughness: 1 }); M.wound = Me(T.wound, { bump: .8 }); M.paper = S({ map: T.paper.map, roughness: .9 });
  M.blackSteel = S({ color: 0x24262a, roughness: .5, metalness: .55 }); M.dark = S({ color: 0x0c0b0a, roughness: 1 }); M.glass = P({ color: 0xffffff, roughness: .04, transparent: true, opacity: .1, clearcoat: 1 }); M.vert = S({ vertexColors: true, roughness: .42, metalness: .12 }); M.vertMetal = S({ vertexColors: true, roughness: .3, metalness: .75 });
  for (const k in M) if (M[k].isMaterial) M[k].name = k;
  return M;
}
