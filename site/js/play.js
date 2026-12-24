// Hands: plucking, strumming, holding chords, and looping the demo phrases against the audio clock.
import { RIFFS, TUNINGS, chord, riff, noteName } from './music.js';

export function buildPlay(app) {
  const { shop, audio, guitar } = app, fret = [0, 0, 0, 0, 0, 0], tok = [0, 0, 0, 0, 0, 0]; let later = [], quietAt = 0;
  const me = { fret, chord: null, hold: null, riff: null, tempo: 1, loops: 0 };
  const rest = i => Math.max(0, me.hold?.[i] ?? 0), at = (t, f) => { if (t == null || audio.now == null) f(); else later.push([t, f]); };
  const show = (i, f, bend = 0) => { fret[i] = f; guitar.finger(i, f, bend); app.poke(); };

  // one note. o: at (audio time), dur (seconds), pm, pos, bend (cents), vib, slide (frets), dead
  function strike(i, f, v = .65, o = {}) {
    audio.start(); const n = shop.note(i, f, v, o);
    if (!n) { if (performance.now() > quietAt) { quietAt = performance.now() + 6000; app.toast(`The ${['low E', 'A', 'D', 'G', 'B', 'high E'][i]} string is missing. Fit a new set under Strings or Repair.`); } return; }
    const t = o.at, id = ++tok[i], ms = [t == null ? n : { ...n, at: t }], send = (dt, m) => ms.push({ ...m, i, at: (t ?? audio.now ?? 0) + dt });
    if (o.slide) { send(.001, { t: 'bend', c: o.slide * 100, ms: 1 }); send(.02, { t: 'bend', c: 0, ms: 130 }); }
    if (o.bend) { send(.09, { t: 'bend', c: o.bend, ms: 130 }); at(t == null ? null : t + .12, () => id === tok[i] && guitar.finger(i, f, -o.bend / 200 * 7)); }
    if (o.vib && o.dur) for (let k = .3, s = 1; k < o.dur - .1; k += .095, s = -s) send(k, { t: 'bend', c: (o.bend ?? 0) + (s > 0 ? 22 : -6), ms: 45 });
    if (o.dead) send(.045, { t: 'damp' }); else if (o.dur) send(o.dur, { t: 'damp' });
    audio.msg(...ms); at(t, () => show(i, f)); if (o.dur && t != null) at(t + o.dur, () => { if (id === tok[i]) show(i, rest(i)); });
    app.heard = { t: performance.now() + (t == null || audio.now == null ? 0 : (t - audio.now) * 1000), i, f, n: (app.heard?.n ?? 0) + 1 }; app.silent?.();
  }
  function strum(shape = me.hold ?? [0, 0, 0, 0, 0, 0], { down = true, v = .68, gap = .02, dur } = {}) {
    audio.start(); const t = audio.now, on = [0, 1, 2, 3, 4, 5].filter(i => shape[i] >= 0); if (!down) on.reverse(); [0, 1, 2, 3, 4, 5].filter(i => shape[i] < 0).forEach(i => audio.msg({ t: 'damp', i }));
    on.forEach((i, k) => strike(i, shape[i], v * (1 - k * .03), { at: t == null ? undefined : t + .01 + k * gap, dur }));
  }
  function setChord(c) { me.chord = c; me.hold = c ? chord(shop.V.tuning, c.root, c.q) : null; for (let i = 0; i < 6; i++) show(i, rest(i)); }
  const chordName = c => c ? noteName(c.root) + { maj: '', min: ' minor', 7: '7', 5: '5' }[c.q] : '';

  /* ---------- phrases ---------- */
  function start(id) {
    if (RIFFS[id].open && !(TUNINGS[shop.V.tuning].open)) { app.toast('Slide needs an open tuning. Try open G or open E under Strings.'); return false; }
    stop(true); audio.start(); me.riff = { id, ev: null, k: 0, t0: null, tun: null }; me.last = id; tick(); app.riffSync?.(); return true;
  }
  function stop(keep) { if (me.riff) { me.riff = null; audio.msg({ t: 'cancel' }); if (!keep) audio.msg({ t: 'damp' }); later = []; for (let i = 0; i < 6; i++) { tok[i]++; show(i, rest(i)); } app.riffSync?.(); } }
  function load(r) { r.tun = shop.V.tuning; r.ev = riff(r.id, r.tun); const L = RIFFS[r.id].len; r.ev.forEach((e, k) => { let g = L; for (let j = 1; j <= r.ev.length; j++) { const q = r.ev[(k + j) % r.ev.length]; if (q.s === e.s) { g = q.t - e.t + (k + j >= r.ev.length ? L : 0); break; } } e.g = Math.min(e.d, g - .03); }); }
  function tick() {
    const r = me.riff, now = audio.now; if (!r || now == null) return; if (r.t0 == null) { r.t0 = now + .12; load(r); }
    const R = RIFFS[r.id], spb = 60 / R.bpm / me.tempo; if (now - r.t0 > (R.len + 4) * spb) { r.t0 = now + .1; r.k = 0; } // came back from sleep
    for (let g = 0; g < 80; g++) {
      if (r.k >= r.ev.length) { r.k = 0; r.t0 += R.len * spb; me.loops++; if (r.tun !== shop.V.tuning) { if (R.open && !TUNINGS[shop.V.tuning].open) { stop(); return; } load(r); } }
      const e = r.ev[r.k], t = r.t0 + e.t * spb; if (t > now + .22) break; r.k++;
      strike(e.s, e.f, e.v, { at: Math.max(now + .005, t + (Math.random() - .5) * .006), dur: Math.max(.05, e.g * spb), pm: e.pm, bend: e.bend, vib: e.vib, slide: e.slide, dead: e.dead, pos: e.pm ? .08 : .15 + Math.random() * .03 });
    }
  }
  setInterval(tick, 40); document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  function update() { const n = audio.now; if (n == null || !later.length) return; const due = later.filter(x => x[0] <= n); if (due.length) { later = later.filter(x => x[0] > n); due.sort((a, b) => a[0] - b[0]).forEach(x => x[1]()); } }
  return Object.assign(me, { strike, strum, setChord, chordName, start, stop, tick, update, rest, damp: () => audio.msg({ t: 'damp' }) });
}
