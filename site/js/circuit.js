// The guitar's wiring as a small network: what the multimeter reads, and what the sound engine hears.
export const CABLES = { short: ['3 m cable', 330e-12], std: ['6 m cable', 660e-12], long: ['9 m curly cable', 1500e-12] };
export const PICKUPS = { // L henries, R ohms, Cc farads, out relative level, d coil offsets mm, bite magnet curve
  vint: { n: 'Vintage 60s', s: 'Alnico 5, 6 kΩ. Glassy, open, plenty of chime.', L: 2.3, R: 6000, C: 110e-12, out: 1, d: [0], bite: .12 },
  fifties: { n: 'Fat 50s', s: 'A few more turns. Rounder lows, softer top.', L: 2.7, R: 6400, C: 120e-12, out: 1.12, d: [0], bite: .16 },
  texas: { n: 'Hot blues', s: 'Overwound, 7 kΩ. Thick mids that push an amp.', L: 3.4, R: 7100, C: 130e-12, out: 1.32, d: [0], bite: .24 },
  noiseless: { n: 'Noiseless stack', s: 'Two coils, one on top of the other. No hum, slightly smoother.', L: 3.3, R: 9800, C: 150e-12, out: 1.05, d: [0], bite: .08, quiet: 1 },
  p90: { n: 'P-90 voice', s: 'A wide coil in a Strat cover. Raw and mid-heavy.', L: 5.2, R: 8200, C: 140e-12, out: 1.6, d: [-3, 3], bite: .3 },
  paf: { n: 'Mini humbucker', s: 'Two slim coils side by side. Warm, clear, no hum.', L: 4.3, R: 8000, C: 160e-12, out: 1.55, d: [-5, 5], bite: .1, quiet: 1, rails: 1 },
  rails: { n: 'Hot rails', s: 'Twin blades, 16 kΩ. Loud, dark and tight for heavy rock.', L: 7.6, R: 16500, C: 180e-12, out: 2.3, d: [-5, 5], bite: .14, quiet: 1, rails: 1 },
  gold: { n: 'Gold foil', s: 'Weak rubber magnets, low turns. Woody and a little wild.', L: 1.9, R: 5200, C: 90e-12, out: .85, d: [-2, 2], bite: .3 },
};
export const POS = [[2], [1, 2], [1], [0, 1], [0]]; // blade positions 1 to 5: 0 neck, 1 middle, 2 bridge
export const POSNAME = ['Bridge', 'Bridge + middle', 'Middle', 'Neck + middle', 'Neck'];
const taper = k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(k, 2.2); // audio taper

// nodes of the network and where each part joins them
export function netlist(S) {
  const r = [], E = (a, b, o) => r.push([a, b, Math.max(.02, o)]), pu = ['N', 'M', 'B'], F = S.fault;
  pu.forEach((k, i) => { if (!(i === 2 && F.deadPu)) E(k + '+', 'G', PICKUPS[S.pups[i]].R * [1.0, 1.01, 1.03][i]); }); // coil from its hot wire to ground
  const on = POS[S.sw - 1]; pu.forEach((k, i) => { if (on.includes(i)) E(k + '+', 'C', F.switchDirty ? (i === 1 ? 2.4e6 : 380) : .2); }); // the blade joins pickups to the common lug
  const K = S.pots * 1000, v = taper(S.vol / 10); E('C', 'V1', .1); E('V1', 'V2', K * (1 - v) + (F.scratchy ? 900 : 25)); E('V2', 'V3', K * v + 25); E('V3', 'G', .1);
  E('V2', 'JT0', .1); if (!F.jack) E('JT0', 'JT', .1); E('JS', 'G', .2); if (!F.ground) E('BR', 'G', .4); if (F.short) E('V2', 'G', .4);
  if (S.bleed) E('V1', 'V2', 15e4); return r;
}
export function ohms(S, a, b) { // solve the resistor network between two probes
  if (a === b) return .1; const net = netlist(S), adj = {}; for (const [p, q, R] of net) { (adj[p] ??= []).push([q, R]); (adj[q] ??= []).push([p, R]); }
  const seen = new Set([a]), st = [a]; while (st.length) for (const [q] of adj[st.pop()] ?? []) if (!seen.has(q)) { seen.add(q); st.push(q); } if (!seen.has(b)) return Infinity;
  const ns = [...seen].filter(n => n !== b), ix = Object.fromEntries(ns.map((n, i) => [n, i])), n = ns.length, A = ns.map(() => new Float64Array(n + 1)); A[ix[a]][n] = 1;
  for (const [p, q, R] of net) { if (!seen.has(p)) continue; const g = 1 / R, i = ix[p], j = ix[q]; if (i != null) A[i][i] += g; if (j != null) A[j][j] += g; if (i != null && j != null) { A[i][j] -= g; A[j][i] -= g; } }
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; if (f) for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
  const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; } return x[ix[a]] + .2; // the leads themselves
}
export function meter(S, mode, a, b) { // returns { v, txt, unit, beep }
  if (!a || !b) return { v: null, txt: mode === 'cap' ? '0.00' : mode === 'volt' ? '0.000' : 'OL', unit: { ohm: 'MΩ', cont: 'Ω', cap: 'nF', volt: 'V' }[mode] };
  if (mode === 'volt') return { v: 0, txt: '0.000', unit: 'V' };
  if (mode === 'cap') { const c = [a, b].sort().join() === 'CT,G' ? (S.fault.cap ? 1.8 : S.cap) : null; return c == null ? { v: Infinity, txt: 'OL', unit: 'nF' } : { v: c, txt: c.toFixed(1), unit: 'nF' }; }
  const r = ohms(S, a, b); if (!(r < 2e7)) return { v: Infinity, txt: 'OL', unit: mode === 'cont' ? 'Ω' : 'MΩ' }; if (mode === 'cont') return r < 600 ? { v: r, txt: r.toFixed(1), unit: 'Ω', beep: r < 40 } : { v: r, txt: 'OL', unit: 'Ω' };
  return r < 1000 ? { v: r, txt: r.toFixed(1), unit: 'Ω' } : r < 1e6 ? { v: r, txt: (r / 1000).toFixed(r < 1e4 ? 2 : 1), unit: 'kΩ' } : { v: r, txt: (r / 1e6).toFixed(2), unit: 'MΩ' };
}
// coil, pots, capacitor and cable values for the sound engine
export function electrics(S, Rin = 1e6) {
  const F = S.fault, on = POS[S.sw - 1].filter(i => !(i === 2 && F.deadPu)), g = on.map(i => PICKUPS[S.pups[i]]), L = g.length ? 1 / g.reduce((s, p) => s + 1 / p.L, 0) : 2, R = g.length ? 1 / g.reduce((s, p) => s + 1 / p.R, 0) : 6000, w = [0, 0, 0];
  on.forEach((i, k) => { w[i] = L / g[k].L * (F.switchDirty ? (i === 1 ? .05 : .8) : 1); });
  const K = S.pots * 1000, t = []; if (POS[S.sw - 1].includes(0)) t.push(S.t1); if (POS[S.sw - 1].includes(1)) t.push(S.t2); if (S.bridgeTone && S.sw === 1) t.push(S.t2); // neck and middle have tone controls, the bridge does not
  const Gt = F.cap ? 0 : t.reduce((s, k) => s + 1 / (K * taper(k / 10) + 200), 0);
  const quiet = g.length && g.every(p => p.quiet), hc = S.sw === 2 || S.sw === 4; // the reversed middle pickup cancels hum in positions 2 and 4
  return { c: { L, R, Cc: Math.max(1e-10, g.reduce((s, p) => s + p.C, 0)), Rv: K, vol: taper(S.vol / 10), Rt: Gt ? 1 / Gt : 0, Ct: S.cap * 1e-9, Cb: S.bleed ? 1e-9 : 0, Ccab: CABLES[S.cable][1], Rin }, w,
    e: { hum: (F.ground ? .02 : quiet ? .00025 : hc && !F.deadPu ? .0005 : .0022) * (S.shield ? .35 : 1) * (F.jack ? 0 : F.short ? .1 : 1) + (F.jack ? .006 : 0), gate: F.short || F.jack ? 0 : 1, crackle: F.switchDirty && !F.jack && !F.short ? .12 : 0 } };
}
export function response(S, f, Rin = 1e6) { // dB of the pickup and wiring at one frequency
  const { c } = electrics({ ...S, fault: { ...S.fault, jack: 0, short: 0 } }, Rin), w = 2 * Math.PI * f, add = (a, b) => [a[0] + b[0], a[1] + b[1]], inv = ([a, b]) => { const m = a * a + b * b || 1e-30; return [a / m, -b / m]; }, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const Ra = c.Rv * (1 - c.vol) + 60, Rb = c.Rv * c.vol + 1, ys = [1 / Ra, w * c.Cb], yo = [1 / Rb + 1 / c.Rin, w * c.Ccab], zt = add(inv(ys), inv(yo)); let yn = add([1.2e-6, w * c.Cc], inv(zt)); if (c.Rt) yn = add(yn, inv([c.Rt, -1 / (w * c.Ct)])); const zn = inv(yn), h = mul(mul(zn, inv(add([c.R, w * c.L], zn))), mul(inv(yo), inv(zt))); return 20 * Math.log10(Math.hypot(h[0], h[1]) + 1e-9);
}
