// The sound engine: six strings, the guitar's own circuit, pedals, two amplifiers and their speakers.
// makeDSP is one self-contained function so its source can be handed to the audio thread as text.
export function makeDSP() {
  const TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const smooth = (from, to, k) => from + (to - from) * k;

  class Biquad {
    constructor() { this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = 0; this.x = this.y = 0; }
    set(type, f, q, db, fs) { // RBJ cookbook
      const w = TAU * clamp(f, 5, fs * .48) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = Math.pow(10, (db || 0) / 40); let b0, b1, b2, a0, a1, a2;
      if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'pk') { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
      else { const r = 2 * Math.sqrt(A) * al, m = type === 'ls' ? 1 : -1; b0 = A * (A + 1 - m * (A - 1) * c + r); b1 = m * 2 * A * (A - 1 - m * (A + 1) * c); b2 = A * (A + 1 - m * (A - 1) * c - r); a0 = A + 1 + m * (A - 1) * c + r; a1 = -m * 2 * (A - 1 + m * (A + 1) * c); a2 = A + 1 + m * (A - 1) * c - r; }
      this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; return this;
    }
    run(v) { const o = this.b0 * v + this.x; this.x = this.b1 * v - this.a1 * o + this.y; this.y = this.b2 * v - this.a2 * o; return o; }
  }
  class Pole { constructor(f, fs) { this.z = 0; this.set(f, fs); } set(f, fs) { this.k = 1 - Math.exp(-TAU * f / fs); return this; } lp(x) { return this.z += this.k * (x - this.z); } hp(x) { return x - this.lp(x); } }
  // tanh with first-order antiderivative anti-aliasing; b leans the curve to one side for even harmonics
  class Clip {
    constructor(b = 0) { this.b = b; this.o = Math.tanh(b); this.x = b; this.F = this.f(b); }
    f(x) { const a = Math.abs(x); return a > 18 ? a - .6931471805599453 : a + Math.log1p(Math.exp(-2 * a)) - .6931471805599453; }
    run(v) { const x = v + this.b, F = this.f(x), d = x - this.x, y = Math.abs(d) > 1e-4 ? (F - this.F) / d : Math.tanh((x + this.x) / 2); this.x = x; this.F = F; return y - this.o; }
  }
  // half-band all-pass pair, for running the distorting stages at twice the rate
  class Half {
    constructor() { this.c0 = [.07986642623635751, .5453536510711322]; this.c1 = [.28382934487410993, .8344118914807379]; this.u = new Float64Array(16); this.d = new Float64Array(16); this.p = 0; this.t = 0; }
    ap(s, o, c, x) { for (let i = 0; i < 2; i++) { const y = c[i] * (x - s[o + 1]) + s[o]; s[o] = x; s[o + 1] = y; x = y; o += 2; } return x; }
    up(x) { this.t = this.ap(this.u, 8, this.c1, x); return this.ap(this.u, 0, this.c0, x); } // returns the first sample, .t is the second
    down(a, b) { const y = .5 * (this.ap(this.d, 0, this.c0, b) + this.ap(this.d, 8, this.c1, a)); return y; }
  }
  // the passive treble / middle / bass network found in Fender and Marshall amps, after D. T. Yeh
  class ToneStack {
    constructor(v) { this.v = v; this.s = new Float64Array(3); this.B = [1, 0, 0, 0]; this.A = [1, 0, 0, 0]; }
    set(t, m, l, fs) {
      const [R1, R2, R3, R4, C1, C2, C3] = this.v, c = 2 * fs, P = C1 * C2 * C3;
      const b1 = t * C1 * R1 + m * C3 * R3 + l * (C1 + C2) * R2 + (C1 + C2) * R3;
      const b2 = t * (C1 * C2 + C1 * C3) * R1 * R4 - m * m * (C1 + C2) * C3 * R3 * R3 + m * (C1 * C3 * R1 * R3 + (C1 + C2) * C3 * R3 * R3) + l * (C1 * C2 * R1 * R2 + C1 * C2 * R2 * R4 + C1 * C3 * R2 * R4) + l * m * (C1 + C2) * C3 * R2 * R3 + C1 * C2 * R1 * R3 + C1 * C2 * R3 * R4 + C1 * C3 * R3 * R4;
      const b3 = l * m * P * R2 * R3 * (R1 + R4) - m * m * P * R3 * R3 * (R1 + R4) + m * P * R3 * R3 * (R1 + R4) + t * P * R1 * R3 * R4 - t * m * P * R1 * R3 * R4 + t * l * P * R1 * R2 * R4;
      const a1 = C1 * R1 + C1 * R3 + C2 * R3 + C2 * R4 + C3 * R4 + m * C3 * R3 + l * (C1 + C2) * R2;
      const a2 = m * (C1 * C3 * R1 * R3 - C2 * C3 * R3 * R4 + (C1 + C2) * C3 * R3 * R3) + l * m * (C1 + C2) * C3 * R2 * R3 - m * m * (C1 + C2) * C3 * R3 * R3 + l * (C1 * C2 * R2 * R4 + C1 * C2 * R1 * R2 + C1 * C3 * R2 * R4 + C2 * C3 * R2 * R4) + C1 * C2 * R1 * R4 + C1 * C3 * R1 * R4 + C1 * C2 * R3 * R4 + C1 * C2 * R1 * R3 + C1 * C3 * R3 * R4 + C2 * C3 * R3 * R4;
      const a3 = l * m * P * R2 * R3 * (R1 + R4) - m * m * P * R3 * R3 * (R1 + R4) + m * (P * R3 * R3 * (R4 + R1) - P * R1 * R3 * R4) + l * P * R1 * R2 * R4 + P * R1 * R3 * R4;
      const x1 = b1 * c, x2 = b2 * c * c, x3 = b3 * c * c * c, y1 = a1 * c, y2 = a2 * c * c, y3 = a3 * c * c * c, k = 1 + y1 + y2 + y3;
      this.B = [(x1 + x2 + x3) / k, (x1 - x2 - 3 * x3) / k, (-x1 - x2 + 3 * x3) / k, (-x1 + x2 - x3) / k];
      this.A = [1, (3 + y1 - y2 - 3 * y3) / k, (3 - y1 - y2 + 3 * y3) / k, (1 - y1 + y2 - y3) / k]; return this;
    }
    run(x) { const s = this.s, B = this.B, A = this.A, y = B[0] * x + s[0]; s[0] = B[1] * x - A[1] * y + s[1]; s[1] = B[2] * x - A[2] * y + s[2]; s[2] = B[3] * x - A[3] * y; return y; }
  }

  /* ---------- one string: a loop as long as one period, read where each pickup sits ---------- */
  class Loop {
    constructor(fs) { this.fs = fs; this.b = new Float32Array(4096); this.w = 0; this.D = 400; this.a = .3; this.g = 0; this.z = 0; this.c = -.1; this.s = new Float64Array(4); this.hz = 0; }
    design(hz, t0, th, c) { // t0: decay time of the fundamental, th: at 4 kHz
      const fs = this.fs, per = 1 / hz, g0 = Math.pow(10, -3 * per / t0), gh = Math.pow(10, -3 * per / th), w = TAU * 4000 / fs, r = Math.min(.9999, (gh / g0) ** 2), k = 1 - r * Math.cos(w);
      this.a = clamp((k - Math.sqrt(Math.max(0, k * k - (1 - r) ** 2))) / (1 - r), 0, .95); this.g = g0; this.c = c; this.pitch(hz);
    }
    pitch(hz) { this.hz = hz; const w = TAU * hz / this.fs, s = Math.sin(w), c = Math.cos(w), lp = Math.atan2(this.a * s, 1 - this.a * c) / w, k = this.c, ap = 2 * (w + 2 * Math.atan2(k * s, 1 + k * c) * -1) / w; this.D = clamp(this.fs / hz - lp - ap, 4, 4090); }
    tick(e, th, buzz) {
      const D = this.D, i = D | 0, f = D - i, b = this.b, p = this.w - i + 1; // third-order Lagrange read
      const x0 = b[(p + 1) & 4095], x1 = b[p & 4095], x2 = b[(p - 1) & 4095], x3 = b[(p - 2) & 4095], f1 = f - 1, f2 = f - 2, f3 = f + 1;
      let y = -f * f1 * f2 / 6 * x0 + f3 * f1 * f2 / 2 * x1 - f3 * f * f2 / 2 * x2 + f3 * f * f1 / 6 * x3;
      this.z = y = this.g * (1 - this.a) * y + this.a * this.z; const s = this.s, c = this.c; let v = c * (y - s[1]) + s[0]; s[0] = y; s[1] = v; y = v; v = c * (y - s[3]) + s[2]; s[2] = y; s[3] = v; y = v;
      if (y > th) y = th + (y - th) * .55 + (Math.random() - .3) * buzz * (y - th); // the string slaps a fret
      this.w = (this.w + 1) & 4095; b[this.w] = y + e; return y + e;
    }
    at(d) { const i = d | 0, f = d - i, b = this.b, p = this.w - i; return b[p & 4095] * (1 - f) + b[(p - 1) & 4095] * f; }
    clear() { this.b.fill(0); this.s.fill(0); this.z = 0; }
  }
  /* ---------- one string from recordings of a real guitar, played through its bridge pickup ----------
     A pickup hears the string minus an echo of itself, delayed by its distance from the bridge. Undoing that echo gives
     back the string, so the page's own pickups can listen to it anywhere along its length. */
  class Tape {
    constructor(fs) { this.fs = fs; this.x = new Float32Array(4096); this.y = new Float32Array(4096); this.w = 0; this.v = null; this.old = null; this.fade = 0; }
    start(s, hz, amp, o) { if (this.v && this.v.g > 1e-5) { this.old = this.v; this.fade = 1; } const fs = this.fs, T = s.t; // o: bright, sus, hi (treble at the pick), pm, wolf
      this.v = { s, d: s.d, pos: s.at, p2: s.at, base: s.rate / fs / s.f, rate: 1, r2: 1, g: amp / s.g, k: Math.pow(10, -3 / fs * (o.pm ? 1 / .4 : clamp(1 / T * (1 / o.sus - 1), -.03, 2))), lp: 0, hi: o.hi, kh: Math.exp(-Math.max(0, 1 / o.bright - 1) * 2.4 / fs), a: 1 - Math.exp(-TAU * 1200 / fs), wolf: o.wolf, damp: 0, n: 0 };
      this.v.tau0 = s.rate * (49.4 - 1.75 * s.s) / (648 * s.o); this.pitch(hz); }
    pitch(hz) { const v = this.v; if (!v) return; v.rate = hz * v.base; v.r2 = v.rate * Math.pow(2, v.wolf / 1200); v.tau = clamp(v.tau0 / v.rate, 1, 4000); }
    read(v, p) { const d = v.d, i = p | 0, f = p - i, a = d[i - 1] || 0, b = d[i] || 0, c = d[i + 1] || 0, e = d[i + 2] || 0; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a))); }
    one(v) {
      const s = v.s; let y = this.read(v, v.pos); if (v.wolf > 1.5) { y = y * .72 + this.read(v, v.p2) * .5; v.p2 += v.r2; if (s.le && v.p2 >= s.le) v.p2 -= s.le - s.ls; }
      v.pos += v.rate; if (s.le) { if (v.pos >= s.le) { v.pos -= s.le - s.ls; v.g *= s.lg; } } else if (v.pos >= v.d.length - 3) v.g = 0;
      v.g *= v.k; v.hi *= v.kh; if (v.damp) { v.g *= v.damp; v.hi *= v.damp; } y *= v.g / 32768; v.lp += v.a * (y - v.lp); return v.lp + (y - v.lp) * v.hi;
    }
    tick(th, buzz) {
      let y = 0, v = this.v; if (v) { y = this.one(v); if (v.n < 96) y *= ++v.n / 96; if (v.g < 1e-6) this.v = null; } if (this.old) { this.fade -= 1 / 240; if (this.fade <= 0) this.old = null; else y += this.one(this.old) * this.fade; }
      const X = this.x, tau = v ? v.tau : this.t1 || 40, i = tau | 0, f = tau - i, w = this.w; this.t1 = tau; y += .75 * (X[(w - i + 1) & 4095] * (1 - f) + X[(w - i) & 4095] * f); this.w = (w + 1) & 4095; X[this.w] = y;
      const m = Math.abs(y), lim = th * 1.9; if (m > lim && v) { y = (y > 0 ? 1 : -1) * (lim + (m - lim) * .5 + (Math.random() - .3) * buzz * (m - lim)); v.g *= 1 - Math.min(.0012, (m / lim - 1) * .0004); } // the string slaps a fret and loses energy
      this.y[this.w] = y; return y;
    }
    at(d) { const i = d | 0, f = d - i, b = this.y, p = this.w - i; return b[p & 4095] * (1 - f) + b[(p - 1) & 4095] * f; }
    clear() { this.x.fill(0); this.y.fill(0); this.v = this.old = null; }
  }
  // which recording suits a note: near in pitch, same kind of string, same strength of picking
  function choose(bank, hz, i, v) { let best = null, bs = 1e9; for (const z of bank.zones) { const c = Math.abs(12 * Math.log2(hz / z.f)) + .8 * Math.abs(z.s - i) + ((z.s < 3) !== (i < 3) ? 1.5 : 0) + ((v < .32 ? 0 : 1) !== z.l ? 4 : 0); if (c < bs) { bs = c; best = z; } } best.n = (best.n + 1) % best.list.length; return best.list[best.n]; }

  class Str {
    constructor(fs, i) { this.fs = fs; this.i = i; this.A = new Loop(fs); this.B = new Loop(fs); this.open = 82.4 * Math.pow(2, i * 5 / 12); this.lvl = 1; this.bright = 1; this.sus = 1; this.stiff = .1; this.glide = 0; this.clr = 9; this.wolf = 0; this.hz = this.open; this.fret = 0; this.e = 0; this.n = 0; this.N = 1; this.beta = .15; this.amp = 0; this.lp = 0; this.k = .4; this.cents = 0; this.ct = 0; this.cr = 0; this.damp = 1; this.pm = 0; this.on = 1; this.buzzy = 0; this.tape = new Tape(fs); this.rec = false; }
    set(o) { for (const k of ['open', 'lvl', 'bright', 'sus', 'stiff', 'glide', 'clr', 'wolf', 'on']) if (o[k] != null) this[k] = o[k]; if (!this.on) this.clear(); }
    clear() { this.A.clear(); this.B.clear(); this.tape.clear(); }
    pluck(hz, fret, v, pos, pm, clr, bank) {
      if (!this.on) return; this.hz = hz; this.fret = fret; this.pm = pm; this.cents = this.ct = 0; this.clrN = clr ?? this.clr;
      if (!!bank !== this.rec) { this.rec = !!bank; this.clear(); this.n = 0; }
      if (bank) { const s = choose(bank, hz, this.i, v), ref = s.l ? .75 : .06; this.tape.start(s, hz, v * .245, { pm, wolf: this.wolf, bright: this.bright, sus: clamp(this.sus, .25, 1.4), hi: clamp(Math.pow(this.bright, .95) * Math.pow(v / ref, .7) * clamp(1.26 - 1.5 * pos, .5, 1.2) * (pm ? .4 : 1), .08, s.l ? 1.9 : 3.5) }); this.e = Math.max(this.e, .02); return; }
      const t0 = (pm ? .35 : 11 * Math.pow(110 / hz, .5) * this.sus), th = Math.min(t0 * .9, pm ? .12 : 1.25 * this.bright * Math.pow(220 / hz, .25));
      this.A.design(hz, t0, th, -this.stiff); this.B.design(hz * Math.pow(2, (.5 + this.wolf) / 1200), t0 * .75, th * .8, -this.stiff);
      this.N = Math.max(8, this.fs / hz | 0); this.n = this.N; this.beta = clamp(pos, .04, .5); this.amp = v; const f = (900 + 7500 * v * v + 2600 * this.bright) * (pm ? .55 : 1); this.k = 1 - Math.exp(-TAU * f / this.fs); this.damp = .12;
    }
    bend(c, ms) { this.ct = c; this.cr = Math.exp(-1 / (ms / 1000 * this.fs / 32 / 2.5)); }
    block(trem) { // every 32 samples
      if (this.cents !== this.ct) this.cents = this.ct + (this.cents - this.ct) * this.cr;
      if (this.rec) { this.tape.pitch(this.hz * Math.pow(2, (this.cents + trem) / 1200) * (1 + Math.max(0, this.glide - .0055) * Math.min(1, this.e * this.e * 6))); this.e *= .985; if (this.e < 1e-5) { this.e = 0; this.tape.clear(); } return; }
      const g = 1 + this.glide * Math.min(1, this.e * this.e * 6), h = this.hz * Math.pow(2, (this.cents + trem) / 1200) * g; this.A.pitch(h); this.B.pitch(h * Math.pow(2, (.5 + this.wolf * (1 + this.e)) / 1200));
      this.e *= .985; if (this.e < 1e-5) this.e = 0;
    }
    tick() {
      if (this.rec) { const y = this.tape.tick(this.clrN, this.buzzy), m = Math.abs(y); if (m > this.e) this.e = m; return y; }
      let x = 0; if (this.n > 0) { const j = this.N - this.n--, d = this.beta * this.N; x = j < d ? 1 : -this.beta / (1 - this.beta); x *= this.amp * .5 + (Math.random() - .5) * .10 * this.amp; if (this.damp < 1 && this.n === 0) this.damp = 1; }
      this.lp += this.k * (x - this.lp); const e = this.lp;
      const th = this.clrN, a = this.A.tick(e, th, this.buzzy), b = this.B.tick(e * .28, 9, 0);
      if (this.damp < 1) { this.A.b[this.A.w] = (a - e) * this.damp + e; this.B.b[this.B.w] = (b - e * .28) * this.damp + e * .28; }
      const y = a + b, m = Math.abs(y); if (m > this.e) this.e = m; return y;
    }
    at(tau) { if (this.rec) return this.tape.at(0) - this.tape.at(tau); return this.A.at(0) + this.B.at(0) - this.A.at(tau) - this.B.at(tau); }
    mute() { if (this.rec) { const v = this.tape.v; if (v) v.damp = Math.pow(10, -3 / (this.fs * .16)); return; } this.A.g *= .96; this.B.g *= .96; this.A.a = Math.max(this.A.a, .35); this.B.a = this.A.a; }
  }

  /* ---------- the guitar's wiring: coil, volume, tone, cable, solved as a circuit ---------- */
  class Wiring {
    constructor(fs) { this.fs = fs; this.x = new Float64Array(4); this.u = 0; this.P = null; this.Q = new Float64Array(4); this.set({ L: 2.3, R: 6000, Cc: 1.2e-10, Rv: 25e4, vol: 1, Rt: 25e4, Ct: 4.7e-8, Cb: 0, Ccab: 6e-10, Rin: 1e6 }); }
    set(p) {
      const { L, R, Cc, Rv, vol, Rt, Ct, Cb, Ccab, Rin } = p, Ra = Rv * (1 - vol) + 60, Rb = Rv * vol + 1, h = 1 / this.fs, gt = Rt ? 1 / Rt : 0;
      const M = [[L, 0, 0, 0], [0, Cc + Cb, 0, -Cb], [0, 0, Ct, 0], [0, -Cb, 0, Ccab + Cb]];
      const A = [[-R, -1, 0, 0], [1, -1 / Ra - gt - 1.2e-6, gt, 1 / Ra], [0, gt, -gt - 1e-10, 0], [0, 1 / Ra, 0, -1 / Ra - 1 / Rb - 1 / Rin]];
      const l = [], r = []; for (let i = 0; i < 4; i++) { l.push([]); r.push([]); for (let j = 0; j < 4; j++) { l[i][j] = M[i][j] - h / 2 * A[i][j]; r[i][j] = M[i][j] + h / 2 * A[i][j]; } r[i][4] = i ? 0 : h / 2; }
      for (let i = 0; i < 4; i++) { let p = i; for (let k = i + 1; k < 4; k++) if (Math.abs(l[k][i]) > Math.abs(l[p][i])) p = k; [l[i], l[p]] = [l[p], l[i]]; [r[i], r[p]] = [r[p], r[i]]; const d = l[i][i]; for (let j = 0; j < 4; j++) l[i][j] /= d; for (let j = 0; j < 5; j++) r[i][j] /= d; for (let k = 0; k < 4; k++) if (k !== i) { const f = l[k][i]; if (f) { for (let j = 0; j < 4; j++) l[k][j] -= f * l[i][j]; for (let j = 0; j < 5; j++) r[k][j] -= f * r[i][j]; } } }
      this.P = r;
    }
    run(u) { const x = this.x, P = this.P, s = u + this.u, a = x[0], b = x[1], c = x[2], d = x[3]; this.u = u; for (let i = 0; i < 4; i++) { const p = P[i]; x[i] = p[0] * a + p[1] * b + p[2] * c + p[3] * d + p[4] * s; } return x[3]; }
  }

  /* ---------- pedals (all run at twice the sample rate) ---------- */
  const PEDALS = {
    drive: fs => { const h = new Pole(720, fs), lo = new Pole(5600, fs), c = new Clip(.12), dc = new Pole(12, fs), t = new Biquad(); let g = 1, l = 1; return { set([d, tn, lv]) { g = 12 * Math.pow(9.8, d); l = lv * lv * 2.1; t.set('hs', 1500, .6, -15 + 22 * tn, fs); }, run(x) { const y = x + c.run(h.hp(x) * g * 2.6) * .34; return dc.hp(t.run(lo.lp(y))) * l; } }; },
    dist: fs => { const h1 = new Pole(110, fs), h2 = new Pole(160, fs), c1 = new Clip(.3), c2 = new Clip(), l = new Pole(234, fs), hi = new Pole(1063, fs), top = new Pole(6800, fs); let g = 1, k = .5, v = 1; return { set([d, tn, lv]) { g = 2.2 * Math.pow(38, d); k = tn; v = lv * lv * 1.0; }, run(x) { const a = c1.run(h1.hp(x) * 9), b = c2.run(h2.hp(a) * g * 1.5); return top.lp((1 - k) * l.lp(b) * 1.8 + k * hi.hp(b)) * v; } }; },
    fuzz: fs => { const h = new Pole(60, fs), c1 = new Clip(.55), c2 = new Clip(-.25), d1 = new Pole(20, fs), t = new Pole(4200, fs); let g = 1, v = 1; return { set([f, tn, lv]) { g = 6 * Math.pow(26, f); v = lv * lv * .95; t.set(1400 + 6500 * tn * tn, fs); }, run(x) { return t.lp(d1.hp(c2.run(c1.run(h.hp(x) * g * 2.4) * 2.6))) * v * .8; } }; },
    wah: fs => { let ic1 = 0, ic2 = 0, pos = .4, z = .4, au = 0, ph = 0, n = 0, g = .05, k = .2, a1 = 1, a2 = 0, a3 = 0; return { set([p, a]) { pos = p; au = a; }, get pos() { return z; }, run(x) { if ((n++ & 15) === 0) { let p = pos; if (au > 0) { ph += 16 / fs * au; if (ph > 1) ph -= 1; p = .5 - .5 * Math.cos(TAU * ph); } z += (p - z) * .02; g = Math.tan(Math.PI * 430 * Math.pow(5, z) / fs); k = 1 / (3.6 + 3.4 * (1 - z)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
      const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; return v1 * 1.25 + v2 * .12; } }; },
    tuner: () => ({ set() {}, run: x => x }),
  };

  /* ---------- reverbs ---------- */
  class Spring { // two springs: chains of all-passes inside delay loops give the drip
    constructor(fs) { this.s = [[.0367, 4], [.0451, 5]].map(([t, K]) => ({ d: new Float32Array(8192), w: 0, n: t * fs | 0, K, ap: Array.from({ length: 44 }, () => ({ b: new Float32Array(8), i: 0 })), lp: new Pole(3600, fs), l2: new Pole(3000, fs), f: 0 })); this.h = new Pole(180, fs); }
    run(x) { x = this.h.hp(x); let o = 0; for (const s of this.s) { let y = x + s.f * -.72; for (const a of s.ap) { const z = a.b[a.i], v = y - .62 * z; a.b[a.i] = v; a.i = (a.i + 1) % s.K; y = z + .62 * v; } y = s.lp.lp(y); s.w = (s.w + 1) & 8191; s.d[s.w] = y; s.f = s.l2.lp(s.d[(s.w - s.n) & 8191]); o += s.f; } return o * .6; }
  }
  class Plate {
    constructor(fs) { this.n = [1423, 1777, 2137, 2521].map(n => n * fs / 48000 | 0); this.b = this.n.map(() => new Float32Array(8192)); this.w = 0; this.l = this.n.map(() => new Pole(4200, fs)); this.pre = new Float32Array(4096); this.pn = fs * .018 | 0; this.o = [0, 0, 0, 0]; }
    run(x) { const w = this.w = (this.w + 1) & 8191; this.pre[w & 4095] = x; const i = this.pre[(w - this.pn) & 4095], o = this.o; for (let k = 0; k < 4; k++) o[k] = this.l[k].lp(this.b[k][(w - this.n[k]) & 8191]); const [a, b, c, d] = o, g = .44; this.b[0][w] = i + g * (a + b + c + d); this.b[1][w] = i + g * (a - b + c - d); this.b[2][w] = i * .7 + g * (a + b - c - d); this.b[3][w] = i * .7 + g * (a - b - c + d); return (a - b + c - d) * .5; }
  }

  /* ---------- amplifiers ---------- */
  const aud = k => k <= 0 ? 0 : Math.pow(k, 2.3); // how a volume pot is really tapered
  class Twin {
    constructor(fs) { this.fs = fs; this.ts = new ToneStack([25e4, 25e4, 1e4, 1e5, 2.5e-10, 1e-7, 4.7e-8]); this.c0 = new Clip(.18); this.c1 = new Clip(.12); this.pw = new Clip(0); this.br = new Pole(2600, fs); this.h1 = new Pole(24, fs); this.h2 = new Pole(45, fs); this.top = new Pole(8500, fs); this.sp = new Spring(fs / 2); this.ph = 0; this.sag = 0; this.r = 0; this.odd = 0; this.acc = 0; this.v = 0; this.hot = 0; }
    set(p) { const vib = p.ch !== 'normal', q = vib ? p : { vol: p.nvol, treble: p.ntreble, middle: p.nmiddle, bass: p.nbass, bright: p.nbright }; this.ts.set(aud(q.treble) * .85 + q.treble * .15, q.middle, aud(q.bass), this.fs); this.vt = aud(q.vol); this.bright = q.bright ? (1 - q.vol) * .55 * Math.sqrt(this.vt) : 0; this.pad = p.lo ? .5 : 1; this.rv = vib ? p.reverb ** 1.4 * 1.5 : 0; this.sp0 = (2.2 + p.speed * 7) / this.fs; this.dep = vib ? p.intensity : 0; const nom = Math.tanh(125 * this.vt * .02); this.play = this.vt > 0 ? Math.pow(nom + .012, -.5) * .34 : 0; }
    run(x) {
      let y = this.c0.run(x * this.pad * .8) * 1.25; y = this.ts.run(y); this.v += (this.vt - this.v) * .0008; const hi = this.br.hp(y); y = y * this.v + hi * this.bright; y = this.c1.run(this.h1.hp(y) * 23) * 1.15;
      if (this.rv > 0) { this.acc += y; if (this.odd ^= 1) { this.r = this.sp.run(this.acc * .5); this.acc = 0; } y += this.r * this.rv; }
      if (this.dep > 0) { this.ph += this.sp0; if (this.ph > 1) this.ph -= 1; const s = .5 - .5 * Math.cos(TAU * this.ph); y *= 1 - this.dep * .88 * s * s * (3 - 2 * s); }
      const d = this.h2.hp(y) * 5.6 * (1 - this.sag * .22), a = Math.abs(d); this.sag += (Math.min(1, a) - this.sag) * (a > this.sag ? .0004 : .00006); if (a > this.hot) this.hot = a; else this.hot *= .99995; return this.top.lp(this.pw.run(d));
    }
  }
  const KAT = { // pre high-pass, gain floor, gain range, bias, second stage, top end, mid push, level, tone network
    acoustic: [90, .9, 2, 0, 0, 9500, -4, 1.35, 0], clean: [60, 1.2, 8, .1, 0, 7600, 0, 1.05, 0], crunch: [95, 3, 30, .22, 1.5, 6800, 3, .55, 1], lead: [150, 14, 26, .3, 3.2, 5600, 4, .3, 1], brown: [120, 18, 34, .18, 4.2, 6200, 5, .26, 1],
  };
  class Katana {
    constructor(fs) { this.fs = fs; this.t0 = new ToneStack([25e4, 25e4, 1e4, 1e5, 2.5e-10, 1e-7, 4.7e-8]); this.t1 = new ToneStack([22e4, 1e6, 25e3, 33e3, 4.7e-10, 2.2e-8, 2.2e-8]); this.h = new Pole(90, fs); this.h2 = new Pole(30, fs); this.bh = new Pole(500, fs); this.c1 = new Clip(.1); this.c2 = new Clip(-.15); this.c3 = new Clip(.08); this.pw = new Clip(); this.m = new Biquad(); this.top = new Pole(7000, fs); this.pl = new Plate(fs / 2); this.dl = new Float32Array(1 << 17); this.ch = new Float32Array(8192); this.w = 0; this.ph = this.ph2 = 0; this.rr = 0; this.odd = 0; this.acc = 0; this.v = 0; this.hot = 0; this.dlp = new Pole(3200, fs); this.env = 0; }
    set(p) { const K = KAT[p.type], vr = p.vari; this.h.set(K[0] * (vr ? .7 : 1), this.fs); this.g = K[1] * (vr ? 1.7 : 1) + K[2] * (vr ? 1.35 : 1) * Math.pow(p.gain, 1.7); if (p.gain <= 0) this.g *= .25; this.c1.b = K[3]; this.c1.o = Math.tanh(K[3]); this.g2 = K[4] * (vr ? 1.25 : 1); this.top.set(K[5] * (vr ? 1.15 : 1), this.fs); this.m.set('pk', vr ? 900 : 650, .7, K[6], this.fs); this.lv = K[7]; this.ts = K[8] ? this.t1 : this.t0; this.mk = K[8] ? 1.6 : 4.4; this.ts.set(p.treble, p.middle, aud(p.bass) * .7 + p.bass * .3, this.fs); this.vt = aud(p.vol) * 13; this.ms = aud(p.master); this.pwr = { standby: 0, w05: .1, w25: .707, w50: 1 }[p.power]; this.bo = p.booster; this.mo = p.mod; this.fx = p.fx; this.de = p.delay; this.dn = (p.time ?? .38) * this.fs | 0; this.re = p.reverb; const nom = Math.tanh(this.ms * this.vt * this.lv * .9) * this.pwr; this.play = nom > 0 ? Math.pow(nom + .008, -.55) * .36 : 0; this.play *= { crunch: .72, lead: .48, brown: .45 }[p.type] ?? 1; }
    run(x) {
      const w = this.w = (this.w + 1) & 131071; if (this.bo > 0) { const b = this.bh.hp(x); x = x * (1 - this.bo * .3) + b * this.bo * 3.2; }
      let y = this.c1.run(this.h.hp(x) * this.g); if (this.g2) { const e = Math.abs(x); this.env += (e - this.env) * (e > this.env ? .02 : .0001); y = this.c2.run(y * this.g2); y = this.c3.run(this.h2.hp(y) * this.g2 * .6); y *= this.env < .0035 ? this.env / .0035 : 1; } // quiet hiss is gated on the hot voices
      y = this.top.lp(this.m.run(y)); y = this.ts.run(y) * this.mk * this.lv; this.v += (this.vt - this.v) * .0008; y *= this.v;
      if (this.mo > 0) { this.ch[w & 8191] = y; this.ph += .8 / this.fs; if (this.ph > 1) this.ph -= 1; const d = this.fs * (.009 + .0032 * Math.sin(TAU * this.ph)), i = d | 0, f = d - i, c = this.ch[(w - i) & 8191] * (1 - f) + this.ch[(w - i - 1) & 8191] * f; y = y * (1 - this.mo * .3) + c * this.mo * .75; }
      if (this.fx > 0) { this.ph2 += (3 + this.fx * 4) / this.fs; if (this.ph2 > 1) this.ph2 -= 1; y *= 1 - this.fx * .8 * (.5 + .5 * Math.sin(TAU * this.ph2)); }
      if (this.de > 0) { const e = this.dl[(w - this.dn) & 131071]; this.dl[w] = this.dlp.lp(y + e * (.2 + .35 * this.de)); y += e * this.de * .8; } else this.dl[w] = y;
      if (this.re > 0) { this.acc += y; if (this.odd ^= 1) { this.rr = this.pl.run(this.acc * .5); this.acc = 0; } y += this.rr * this.re * .55; }
      const d = y * this.ms * 2.2, a = Math.abs(d); if (a > this.hot) this.hot = a; else this.hot *= .99995; return this.pw.run(d) * this.pwr;
    }
  }
  const cab = (fs, list) => { const q = list.map(a => new Biquad().set(a[0], a[1], a[2], a[3], fs)); return x => { for (const b of q) x = b.run(x); return x; }; };

  return class GuitarDSP {
    constructor(sr) {
      this.fs = sr; this.now = 0; this.S = Array.from({ length: 6 }, (_, i) => new Str(sr, i)); this.W = new Wiring(sr); this.H = new Half(); this.q = [];
      this.pu = [0, 1, 2].map(() => ({ w: 0, d: [[100, 100, 100, 100, 100, 100]], lvl: 1, bite: 0, tau: null })); this.phase = [1, 1, 1]; this.scale = 648;
      this.el = { hum: 0, gate: 1, crackle: 0, open: 0, dust: 0 }; this.hp = 0; this.gz = 1; this.trem = this.tt = 0; this.acou = .12; this.aHp = new Pole(260, sr); this.aLp = new Pole(5200, sr);
      this.ped = []; this.amp = 'twin'; this.twin = new Twin(sr * 2); this.kat = new Katana(sr * 2); this.dly = this.scr = 0;
      this.mkT = () => cab(sr, [['hp', 72, .9], ['pk', 105, 1.2, 4], ['pk', 420, .9, -4], ['pk', 1500, 1, 1], ['pk', 2700, 1.1, 5], ['pk', 4000, 2.2, 3], ['lp', 5200, .75], ['lp', 6800, .7]]); this.mkK = () => cab(sr, [['hp', 85, .8], ['pk', 125, 1.1, 3], ['pk', 480, .9, -3], ['pk', 1300, .9, 1.5], ['pk', 2900, 1.2, 4], ['lp', 4700, .8], ['lp', 6000, .7]]);
      this.m = { g: 0, p: 0, spl: 0, b: [0, 0, 0, 0, 0] }; this.bands = [new Pole(180, sr), new Pole(500, sr), new Pole(1400, sr), new Pole(3000, sr)]; this.cT = this.mkT(); this.cK = this.mkK(); this.mute = 1; this.fadeAmp = 1; this.mon = 1; this.tapE = 0; this.tapP = -1; this.ntap = 0; this.bank = null; this.useRec = true; this.taps(); this.fresh();
    }
    fresh() { // clean amplifiers and wiring, set to something sensible until the page sends its own settings
      const f = this.fs; this.W = new Wiring(f); this.H = new Half(); this.twin = new Twin(f * 2); this.kat = new Katana(f * 2); this.W.set(this.pC ?? { L: 2.3, R: 6000, Cc: 1e-10, Rv: 25e4, vol: 1, Rt: 0, Ct: 4.7e-8, Cb: 0, Ccab: 6.6e-10, Rin: 1e6 });
      this.twin.set(this.pT ?? { ch: 'vibrato', vol: .3, treble: .5, middle: .5, bass: .4, bright: 0, reverb: 0, speed: .3, intensity: 0 }); this.kat.set(this.pK ?? { type: 'clean', vari: 0, gain: .3, vol: .5, bass: .5, middle: .5, treble: .5, booster: 0, mod: 0, fx: 0, delay: 0, reverb: 0, master: .3, power: 'w25', time: .38 });
    }
    taps() { for (const p of this.pu) p.tau = p.d.map(c => c.map((d, s) => this.fs * d / (this.scale * this.S[s].open))); }
    // b: { rate, notes: [{ m, s: string, l: layer, f: Hz, o: open Hz, t: decay s, ls, le, lg: tail loop, g: level, at: first sample, d: Int16Array }] }
    setBank(b) { const z = {}; for (const s of b.notes) { s.rate = b.rate; const k = s.m + '.' + s.l; (z[k] ??= { f: s.f, s: s.s, l: s.l, n: -1, list: [] }).list.push(s); } this.bank = { zones: Object.values(z) }; }
    message(d) {
      if (d.at > this.now) { let i = this.q.length; while (i && this.q[i - 1].at > d.at) i--; this.q.splice(i, 0, d); return; }
      switch (d.t) {
        case 'pluck': this.S[d.i].pluck(d.hz, d.f, d.v, d.pos ?? .2, d.pm, d.clr, this.useRec ? this.bank : null); this.S[d.i].buzzy = d.bz ?? .5; break;
        case 'bank': this.setBank(d.b); break;
        case 'source': this.useRec = !!d.rec; break;
        case 'damp': (d.i == null ? this.S : [this.S[d.i]]).forEach(s => s.mute()); break;
        case 'bend': this.S[d.i].bend(d.c, d.ms ?? 120); break;
        case 'trem': this.tt = d.c; break;
        case 'string': this.S[d.i].set(d); this.taps(); break;
        case 'pick': d.p.forEach((p, i) => Object.assign(this.pu[i], p)); this.taps(); break;
        case 'elec': this.pC = d.c; this.W.set(d.c); Object.assign(this.el, d.e); break;
        case 'dust': this.el.dust = Math.max(this.el.dust, d.v); break;
        case 'tap': this.tapP = d.i; this.ntap = 0; this.tapE = 1; break;
        case 'chain': { const old = this.ped; this.ped = d.p.map(p => { const o = old.find(q => q.k === p.k) ?? { k: p.k, fx: PEDALS[p.k](this.fs * 2) }; o.on = p.on; o.v = p.v; o.fx.set(p.v); return o; }); this.silent = d.p.some(p => p.k === 'tuner' && p.on); this.linked = d.linked; break; }
        case 'twin': this.pT = d.p; this.twin.set(d.p); break;
        case 'kat': this.pK = d.p; this.kat.set(d.p); break;
        case 'amp': this.amp = d.a; this.fadeAmp = 0; break;
        case 'cancel': this.q.length = 0; break;
        case 'quiet': this.S.forEach(s => { s.clear(); s.n = 0; }); break;
      }
    }
    render(L, R) {
      const N = L.length, S = this.S, E = this.el, tw = this.amp === 'twin', A = tw ? this.twin : this.kat, C = tw ? this.cT : this.cK, act = this.pu.map((p, i) => p.w || this.tapE > 0 ? i : -1).filter(i => i >= 0 && this.pu[i].w !== 0); const m = this.m;
      for (let n = 0; n < N; n++) {
        if ((n & 31) === 0) { while (this.q.length && this.q[0].at <= this.now + n / this.fs) { const d = this.q.shift(); d.at = 0; this.message(d); } this.trem += (this.tt - this.trem) * .02; for (const s of S) s.block(this.trem); E.dust *= .995; }
        let ac = 0; for (let i = 0; i < 6; i++) { const s = S[i]; if (s.e || s.n) ac += s.tick() * s.lvl; }
        let u = 0; for (const i of act) { const p = this.pu[i]; let v = 0; for (let s = 0; s < 6; s++) { const o = S[s]; if (!o.e && !o.n) continue; let y = 0; for (const t of p.tau) y += o.at(t[s]); v += y * o.lvl; } v *= p.lvl * .16; v += p.bite * v * v; if (this.tapE > 0 && this.tapP === i) v += Math.exp(-this.ntap / this.fs * 60) * Math.sin(this.ntap / this.fs * TAU * 90) * .5; u += v * p.w; }
        if (this.tapE > 0 && ++this.ntap > this.fs * .12) this.tapE = 0;
        this.hp += 50 / this.fs; if (this.hp >= 1) this.hp -= 1; const h = this.hp, hum = (Math.sin(TAU * h) * .5 + Math.sin(TAU * h * 3) * .45 + Math.sin(TAU * h * 5) * .3 + (h < .06 ? .8 : 0) * (1 - h / .06)) * E.hum;
        if (E.crackle > 0 && Math.random() < 9 / this.fs) this.gz = Math.random() < E.crackle ? 0 : 1; else if (E.crackle <= 0) this.gz = 1; const jz = this.jz = (this.jz ?? 1) + (this.gz - (this.jz ?? 1)) * .06;
        let g = this.W.run(u) * E.gate * jz + (E.crackle > 0 && Math.abs(this.gz - jz) > .02 ? (Math.random() - .5) * .05 : 0); g += hum * (.25 + .75 * E.gate) + (Math.random() - .5) * .00006; if (E.dust > .002) { if (Math.random() < E.dust * 90 / this.fs) this.dz = (Math.random() - .5) * .9; this.dz = (this.dz ?? 0) * .97; g += this.dz * Math.min(1, E.dust); g *= 1 - Math.min(.9, Math.abs(this.dz)); }
        const ag = Math.abs(g); if (ag > m.g) m.g = ag;
        let a = this.H.up(g), b = this.H.t; for (const p of this.ped) if (p.on) { a = p.fx.run(a); b = p.fx.run(b); } const ap = Math.abs(a); if (ap > m.p) m.p = ap;
        if (this.silent || !this.linked) a = b = 0; a = A.run(a); b = A.run(b); let y = C(this.H.down(a, b)); m.spl += y * y; // the level the amp would really make
        { const B = this.bands, l0 = B[0].lp(y), l1 = B[1].lp(y), l2 = B[2].lp(y), l3 = B[3].lp(y), k = m.b; k[0] += l0 * l0; k[1] += (l1 - l0) ** 2; k[2] += (l2 - l1) ** 2; k[3] += (l3 - l2) ** 2; k[4] += (y - l3) ** 2; }
        if (!(y < 1e6 && y > -1e6)) { this.fresh(); this.ped.forEach(p => { const v = p.v; p.fx = PEDALS[p.k](this.fs * 2); p.fx.set(v); }); y = a = b = 0; m.spl = 0; m.b.fill(0); for (const q of this.bands) q.z = 0; this.cT = this.mkT(); this.cK = this.mkK(); break; } this.fadeAmp += (1 - this.fadeAmp) * .0006; y *= A.play * this.fadeAmp; const dry = this.aLp.lp(this.aHp.hp(ac)) * this.acou; L[n] = y + dry; R[n] = y + dry;
      }
    }
    stats(frames) { const m = this.m, r = { e: this.S.map(s => s.e), hz: this.S.map(s => s.hz * Math.pow(2, (s.cents + this.trem) / 1200)), g: m.g, p: m.p, rms: Math.sqrt(m.spl / frames), bands: m.b.map(v => Math.sqrt(v / frames)), hot: this.amp === 'twin' ? this.twin.hot : this.kat.hot, wah: this.ped.find(p => p.k === 'wah')?.fx.pos }; m.g = m.p = m.spl = 0; m.b.fill(0); return r; }
  };
}
