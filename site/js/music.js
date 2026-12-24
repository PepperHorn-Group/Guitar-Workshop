// Strings, tunings, chord shapes for any tuning, and the demo phrases.
export const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const noteName = m => NAMES[((m % 12) + 12) % 12], hz = m => 440 * Math.pow(2, (m - 69) / 12);
// unit weights in pounds per inch (D'Addario plain steel and nickel round-wound)
const PL = { 8: 1.418e-5, 9: 1.794e-5, 10: 2.215e-5, 11: 2.68e-5, 12: 3.19e-5, 13: 3.744e-5, 14: 4.342e-5, 15: 4.984e-5, 16: 5.671e-5, 17: 6.402e-5, 18: 7.177e-5, 20: 8.861e-5 }, NW = { 21: 8.293e-5, 24: 1.0857e-4, 26: 1.2671e-4, 28: 1.4666e-4, 30: 1.7236e-4, 32: 1.9347e-4, 36: 2.3964e-4, 38: 2.6471e-4, 42: 3.2279e-4, 46: 3.8216e-4, 49: 4.3014e-4, 52: 4.8109e-4 };
export const SETS = { // low to high, thousandths of an inch
  8: { n: '8 to 38', t: 'Extra super light', g: [38, 30, 21, 15, 10, 8], s: 'Bends with no effort. Thin tone, rattles easily and slips out of tune.' },
  9: { n: '9 to 42', t: 'Super light', g: [42, 32, 24, 16, 11, 9], s: 'What most Strats ship with. Snappy, easy bends.' },
  10: { n: '10 to 46', t: 'Regular light', g: [46, 36, 26, 17, 13, 10], s: 'The all-rounder. More body, still bends well.' },
  105: { n: '10 to 52', t: 'Light top, heavy bottom', g: [52, 42, 30, 17, 13, 10], s: 'Easy leads with firm low strings for dropped tunings.' },
  11: { n: '11 to 49', t: 'Medium', g: [49, 38, 28, 18, 14, 11], s: 'Big, solid blues tone. Suits half a step down.' },
  12: { n: '12 to 52', t: 'Heavy', g: [52, 42, 32, 20, 16, 12], s: 'Thick and loud. Hard work at concert pitch, best tuned low.' },
};
export const MATS = { nickel: ['Nickel-plated', 'Balanced. The usual choice.', 1, 1], pure: ['Pure nickel', 'Warmer and rounder, an older sound.', .74, .94], steel: ['Stainless', 'Brightest and hardest wearing. Tougher on frets.', 1.35, 1.06], flat: ['Flatwound', 'Smooth, dark and short. Surf and jazz.', .4, .92] };
export const TUNINGS = {
  std: { n: 'Standard', m: [40, 45, 50, 55, 59, 64], s: 'E A D G B E. Where nearly everything starts.', st: 'All styles' },
  half: { n: 'Half step down', m: [39, 44, 49, 54, 58, 63], s: 'Everything one fret lower. Slinkier bends and a heavier sound. A favourite of Texas blues and hard rock players.', st: 'Blues, hard rock' },
  dropd: { n: 'Drop D', m: [38, 45, 50, 55, 59, 64], s: 'Only the low E moves, down to D. Power chords become one finger on three strings.', st: 'Heavy rock' },
  dropcs: { n: 'Drop C♯', m: [37, 44, 49, 54, 58, 63], s: 'Drop D, then half a step lower. Wants heavier strings.', st: 'Heavy rock, metal' },
  dstd: { n: 'Whole step down', m: [38, 43, 48, 53, 57, 62], s: 'D standard. Low and thick, with the shapes you know.', st: 'Heavy blues, doom' },
  openg: { n: 'Open G', m: [38, 43, 50, 55, 59, 62], s: 'Strum it open and you have G. Delta slide, and the classic five-string rock rhythm sound.', st: 'Slide blues, rock', open: 1, root: 43 },
  opend: { n: 'Open D', m: [38, 45, 50, 54, 57, 62], s: 'Big droning D chord. Bottleneck slide with a deep bass note.', st: 'Slide blues', open: 1, root: 38 },
  opene: { n: 'Open E', m: [40, 47, 52, 56, 59, 64], s: 'Open D shapes, a tone higher. Tight, bright electric slide. Lots of tension, so go lighter.', st: 'Electric slide, rock', open: 1, root: 40 },
  opena: { n: 'Open A', m: [40, 45, 52, 57, 61, 64], s: 'Open G shapes, a tone higher. Watch the string tension.', st: 'Slide blues', open: 1, root: 45 },
  crossd: { n: 'Cross-note D minor', m: [38, 45, 50, 53, 57, 62], s: 'Open D minor. The eerie sound of the old Bentonia bluesmen.', st: 'Delta blues', open: 1, minor: 1, root: 38 },
  dadgad: { n: 'DADGAD', m: [38, 45, 50, 55, 57, 62], s: 'Neither major nor minor, so everything rings and hangs. Folk by birth, used for epic rock too.', st: 'Rock, folk', root: 38 },
  ddd: { n: 'Double drop D', m: [38, 45, 50, 55, 59, 62], s: 'Both E strings down to D. Droning, ragged country rock.', st: 'Folk rock', root: 38 },
};
export const wound = g => g > 20; export const uw = (g, mat) => (wound(g) ? NW[g] : PL[g]) * (mat === 'flat' && wound(g) ? 1.06 : 1);
export const tension = (g, m, mat = 'nickel', scale = 25.5) => uw(g, mat) * Math.pow(2 * scale * hz(m), 2) / 386.4; // pounds
export const feel = t => t < 11 ? 'floppy' : t < 14 ? 'loose' : t < 19.5 ? 'comfortable' : t < 24 ? 'firm' : 'very tight';

const Q = { maj: [0, 4, 7], min: [0, 3, 7], 7: [0, 4, 7, 10], 5: [0, 7] }; const memo = {};
export function chord(tun, root, q) { // finds a playable shape: [fret or -1] low to high
  const key = tun + root + q; if (memo[key]) return memo[key]; const T = TUNINGS[tun].m, set = Q[q].map(i => (root + i) % 12); let best = null, bs = 1e9;
  for (let p = 0; p <= 9; p++) { const opts = T.map(o => { const l = [-1]; for (const f of [0, p, p + 1, p + 2, p + 3]) if (f <= p + 3 && set.includes((o + f) % 12) && !l.includes(f)) l.push(f); return l; });
    const go = (i, sh) => { if (i === 6) { const on = sh.map((f, k) => f < 0 ? -1 : T[k] + f), pl = on.filter(x => x >= 0); if (pl.length < (q === '5' ? 2 : 4)) return; const lo = sh.findIndex(f => f >= 0); if (on[lo] % 12 !== root) return; let hiS = 5; while (sh[hiS] < 0) hiS--; for (let k = lo; k < (q === '5' ? hiS : 6); k++) if (sh[k] < 0) return; const pcs = new Set(pl.map(x => x % 12)); if (pcs.size < Math.min(set.length, 4)) return; const fr = sh.filter(f => f > 0), mn = Math.min(...fr, 99), mx = Math.max(...fr, 0), bar = fr.filter(f => f === mn).length, noOpenIn = !sh.some((f, k) => f === 0 && k >= lo), fingers = fr.length - (bar > 1 && noOpenIn ? bar - 1 : 0); if (fingers > 4 || (fr.length && mx - mn > 3)) return;
        let dup = 0; for (let k = 1; k < 6; k++) if (sh[k] >= 0 && on[k] === on[k - 1]) dup++; const s = p * 1.3 + fingers * .9 + (mx - mn) * .8 + lo * (q === '5' ? 3.5 : 1.5) + dup * 2 + (bar > 1 && noOpenIn ? 1.5 : 0) + (q === '5' ? pl.length > 3 ? 9 : pl.length < 3 ? 3 : 0 : 0); if (s < bs) { bs = s; best = sh.slice(); } return; }
      for (const f of opts[i]) { sh[i] = f; go(i + 1, sh); } }; go(0, []); }
  return memo[key] = best ?? T.map(() => 0);
}
// lowest comfortable place for a pitch; from: first string allowed
export function find(T, m, { lo = 0, hi = 5, near = 0 } = {}) { let b = null, bs = 1e9; for (let s = lo; s <= hi; s++) { const f = m - T[s]; if (f < 0 || f > 19) continue; const c = Math.abs(f - near) + (f ? 0 : -.5); if (c < bs) { bs = c; b = [s, f]; } } return b; }

export const RIFFS = {
  shuffle: { n: 'Blues shuffle', s: 'Two low strings, 12-bar feel', bpm: 112, len: 16, make(T, k) { const e = []; const bar = (t, r, lo) => { for (let b = 0; b < 4; b++) for (const [o, v] of [[0, .72], [.66, .5]]) { const six = b % 2; for (const m of [r, r + (six ? 9 : 7)]) e.push({ t: t + b + o, m, d: o ? .28 : .5, v, near: r - lo < 3 ? 2 : 0, pm: 0 }); } }; bar(0, k, k); bar(4, k + 5, k); bar(8, k, k); bar(12, k + 7, k); return e; } },
  rock: { n: 'Rock power chords', s: 'Palm mutes and big hits', bpm: 128, len: 16, make(T, k) { const e = [], ch = (t, r, d, v = .85) => [r, r + 7, r + 12].forEach((m, i) => e.push({ t: t + i * .012, m, d, v, near: Math.max(0, r - T[0]) })), pm = (t, v = .6) => { e.push({ t, m: k, d: .4, v, pm: 1 }, { t, m: k + 7, d: .4, v: v * .8, pm: 1, near: 0 }); }; for (const b of [0, 8]) { ch(b, k, .9); pm(b + 1); pm(b + 1.5); pm(b + 2); pm(b + 2.5); ch(b + 3, k + 3, .9); ch(b + 4, k + 5, 1.4); pm(b + 5.5); pm(b + 6); ch(b + 6.5, k + 3, .5); ch(b + 7, b ? k + 10 : k, .95); } return e; } },
  lead: { n: 'Blues lead', s: 'Bends and vibrato up the neck', bpm: 84, len: 16, make(T, k) { const r = k + 24, e = [], n = (t, m, d, v = .75, x = {}) => e.push({ t, m: r + m, d, v, near: 12 + (r - 64), lo: 2, ...x }); n(0, 0, .5); n(.5, 3, .4); n(1, 5, 1.6, .85, { bend: 200 }); n(3, 3, .45); n(3.5, 0, .5); n(4, -2, .45); n(4.5, 0, 2.4, .8, { vib: 1 }); n(8, 7, .45, .9); n(8.5, 5, .45); n(9, 3, .4); n(9.33, 5, .4); n(9.66, 3, .3); n(10, 0, .9); n(11, -2, .9, .8, { bend: 100 }); n(12, -5, .4); n(12.5, -2, .45); n(13, 0, 2.6, .9, { vib: 1 }); return e; } },
  funk: { n: 'Clean funk', s: 'Sixteenths on the top strings', bpm: 100, len: 8, chords: 1, make(T, k, C) { const e = []; const A = C(k + 5, '7'), B = C(k + 7, 'min'); const hit = (t, c, d, v) => c.forEach((f, s) => { if (s > 1 && f >= 0) e.push({ t: t + (s - 2) * .008, s, f, d, v }); }), scr = t => { for (const s of [2, 3, 4]) e.push({ t: t + s * .006, s, f: 7, d: .08, v: .35, dead: 1 }); }; for (const b of [0, 4]) { const c = b ? B : A; hit(b, c, .3, .75); scr(b + .5); scr(b + .75); hit(b + 1.25, c, .2, .65); scr(b + 1.5); hit(b + 1.75, c, .2, .6); scr(b + 2); scr(b + 2.25); hit(b + 2.5, c, .45, .75); scr(b + 3.25); hit(b + 3.5, c, .2, .6); scr(b + 3.75); } return e; } },
  strum: { n: 'Open chords', s: 'Slow strums that ring', bpm: 92, len: 16, chords: 1, make(T, k, C, tn) { const e = [], minor = tn.minor; const seq = minor ? [[0, 'min'], [10, 'maj'], [5, 'min'], [0, 'min']] : [[0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj']]; const key = tn.root ? tn.root % 12 : (k + 3) % 12; seq.forEach(([d, q], b) => { const c = C((key + d) % 12, q); for (const [t, dn, v, D] of [[0, 1, .75, 1.9], [2, 1, .55, .9], [2.5, 0, .45, .45], [3, 1, .6, .9]]) c.forEach((f, s) => f >= 0 && e.push({ t: b * 4 + t + (dn ? s : 5 - s) * .025, s, f, d: D, v })); }); return e; } },
  arp: { n: 'Picked chords', s: 'One string at a time', bpm: 96, len: 16, chords: 1, make(T, k, C, tn) { const e = [], key = tn.root ? tn.root % 12 : k % 12, seq = tn.minor ? [[0, 'min'], [5, 'min'], [10, 'maj'], [0, 'min']] : tn.open || tn.root ? [[0, 'maj'], [5, 'maj'], [7, 'maj'], [0, 'maj']] : [[0, 'min'], [8, 'maj'], [3, 'maj'], [10, 'maj']]; seq.forEach(([d, q], b) => { const c = C((key + d) % 12, q), on = c.map((f, s) => f >= 0 ? s : -1).filter(s => s >= 0), lo = on[0], u = on.slice(-3); [lo, u[0], u[1], u[2], u[1], u[0], u[1], u[2]].forEach((s, i) => e.push({ t: b * 4 + i * .5, s, f: c[s], d: 3.8 - i * .4, v: i ? .5 : .68 })); }); return e; } },
  slide: { n: 'Bottleneck slide', s: 'For open tunings', bpm: 88, len: 16, open: 1, make(T) { const e = [], s3 = (t, f, d, v = .7, from = -1.2) => [3, 4, 5].forEach((s, i) => e.push({ t: t + i * .015, s, f, d, v, slide: from, vib: d > 1 ? 1 : 0 })), b = (t, s = 1) => e.push({ t, s, f: 0, d: .8, v: .6 }); for (const o of [0, 8]) { b(o); s3(o + .5, 12, 1.2); b(o + 2); s3(o + 2.5, o ? 7 : 10, .45); s3(o + 3, o ? 5 : 12, .9); b(o + 4); s3(o + 4.5, 5, .7); s3(o + 5.5, 3, .4, .6); s3(o + 6, 0, 1.6, .7, 0); } return e; } },
};
export function riff(id, tun) { const T = TUNINGS[tun], k = T.m[0]; return RIFFS[id].make(T.m, k, (r, q) => chord(tun, r % 12, q), T).map(e => { if (e.s != null) return e; const p = find(T.m, e.m, { lo: e.lo ?? 0, near: e.near ?? 0 }); return p ? { ...e, s: p[0], f: p[1] } : null; }).filter(Boolean).sort((a, b) => a.t - b.t); }
