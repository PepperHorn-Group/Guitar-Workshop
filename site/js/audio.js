// Runs the sound engine on the audio thread (or on the main thread where worklets are refused) plus small workshop noises.
import { makeDSP } from './dsp.js';

// Fetches the recorded strings and decodes them to 16-bit samples. `lite` takes the small set. The single-file copy carries them inside itself.
export async function loadBank(lite, tell = () => {}) {
  const inside = globalThis.STRAT_AUDIO, get = async f => { const r = await fetch('audio/' + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; }, small = lite || !!inside, key = small ? 'q' : 'p', rate = small ? 32000 : 44100;
  const info = inside ? inside.info : await (await get('strat.json')).json(), all = inside ? await (await fetch('data:audio/mpeg;base64,' + inside.data)).arrayBuffer() : await (await get(small ? 'strat-small.mp3' : 'strat.mp3')).arrayBuffer();
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, dec = new C(1, 1, rate), list = info.notes.filter(s => s[key]), extra = Math.max(0, all.byteLength - Math.max(...list.map(s => s[key][0] + s[key][1]))), out = []; let next = 0, done = 0; // extra: some file stores put a tag in front of an MP3
  const one = async s => {
    const [a, n] = s[key], b = await new Promise((ok, no) => { const p = dec.decodeAudioData(all.slice(a + extra, a + extra + n), ok, no); p?.catch?.(no); }), x = b.getChannelData(0), d = new Int16Array(x.length); let pk = 0; for (let i = 0; i < x.length; i++) { const v = Math.max(-1, Math.min(1, x[i])); d[i] = v * 32767; pk = Math.max(pk, Math.abs(v)); }
    let on = 0; while (on < x.length && Math.abs(x[on]) < pk * .06) on++; const at = Math.max(1, on - (rate * .003 | 0)), R = b.sampleRate; // some browsers keep the MP3's silent start, so find the pick itself
    out.push({ m: s.m, s: s.s, l: s.l, f: s.f, o: s.o, t: s.t, g: s.g, at, ls: s.ls ? s.ls * R + at : 0, le: s.le ? s.le * R + at : 0, lg: s.lg ?? 1, d }); tell(++done / list.length);
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (next < list.length) await one(list[next++]); })); return { rate, notes: out };
}

export class Audio {
  constructor() { this.ctx = null; this.ready = false; this.queue = []; this.mode = 'off'; this.onReady = []; this.st = { e: [0, 0, 0, 0, 0, 0], hz: [0, 0, 0, 0, 0, 0], g: 0, p: 0, rms: 0, bands: [0, 0, 0, 0, 0], hot: 0 }; }
  async start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; const ctx = this.ctx = new C({ latencyHint: 'interactive' }); ctx.resume();
    this.out = ctx.createGain(); this.out.gain.value = this.vol ?? .8; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .16; comp.knee.value = 10;
    // the loft: big, hard-walled, softened by timber and guitars
    const len = ctx.sampleRate * 1.1 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const t = i / ctx.sampleRate; lp += Math.max(.12, .7 - t * .8) * ((Math.random() * 2 - 1) * Math.exp(-t * 6.2) - lp); d[i] = t < .007 + c * .003 ? 0 : lp; } for (const [t, g] of [[.009, .5], [.014, -.35], [.023, .3], [.031, -.22]]) d[(t + c * .0021) * ctx.sampleRate | 0] += g; }
    const rv = ctx.createConvolver(); rv.buffer = ir; const wet = this.wet = ctx.createGain(); wet.gain.value = .2; this.bus = ctx.createGain(); this.bus.gain.value = 1.5; this.bus.connect(comp); this.bus.connect(rv); rv.connect(wet); wet.connect(comp); comp.connect(this.out); this.out.connect(ctx.destination); this.an = ctx.createAnalyser(); this.an.fftSize = 2048; this.bus.connect(this.an);
    const src = `const D = (${makeDSP.toString()})();
registerProcessor('strat', class extends AudioWorkletProcessor {
  constructor(){ super(); this.d=new D(sampleRate); this.c=0; this.port.onmessage=e=>{ for(const m of e.data) this.d.message(m); }; }
  process(_, out){ const o=out[0], r=o[1]||new Float32Array(o[0].length); this.d.now=currentTime; this.d.render(o[0], r); for(let i=0;i<o[0].length;i++){ if(!(o[0][i]<6&&o[0][i]>-6)) o[0][i]=0; if(!(r[i]<6&&r[i]>-6)) r[i]=0; }
    if(++this.c%12===0) this.port.postMessage(this.d.stats(12*o[0].length)); return true; } });`;
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), data = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(src); let node = null;
    if (ctx.audioWorklet) for (const u of [url, data]) { try { await ctx.audioWorklet.addModule(u); node = new AudioWorkletNode(ctx, 'strat', { numberOfInputs: 0, outputChannelCount: [2] }); break; } catch { node = null; } }
    if (node) { this.mode = 'worklet'; node.port.onmessage = e => { this.st = e.data; this.fresh = true; }; this.send = (m, tr) => node.port.postMessage(m, tr ?? []); }
    else { this.mode = 'main thread'; const D = makeDSP(), d = new D(ctx.sampleRate), sp = ctx.createScriptProcessor(1024, 0, 2), L = new Float32Array(128), R = new Float32Array(128); this.send = ms => ms.forEach(m => d.message(m)); sp.onaudioprocess = ev => { const a = ev.outputBuffer.getChannelData(0), b = ev.outputBuffer.getChannelData(1); for (let i = 0; i < a.length; i += 128) { d.now = ev.playbackTime + i / ctx.sampleRate; d.render(L, R); a.set(L, i); b.set(R, i); } this.st = d.stats(a.length); this.fresh = true; }; node = sp; }
    node.connect(this.bus); this.node = node; this.ready = true; const now = performance.now(), late = this.queue.filter(([t, m]) => !['pluck', 'bend'].includes(m.t) || now - t < 1500).map(([, m]) => m); this.queue = []; if (late.length) this.send(late); this.onReady.forEach(f => f());
  }
  msg(...m) { if (this.ready) this.send(m); else { const t = performance.now(); for (const x of m) { if (!['pluck', 'bend', 'damp'].includes(x.t)) this.queue = this.queue.filter(([, q]) => !(q.t === x.t && q.i === x.i)); this.queue.push([t, x]); } } }
  bank(b) { const m = [{ t: 'bank', b }], go = () => this.send(m, b.notes.map(n => n.d.buffer)); if (this.ready) go(); else this.onReady.push(go); }
  get now() { return this.ready && this.ctx.state === 'running' ? this.ctx.currentTime : null; }
  wake() { if (this.ctx && this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume()?.catch?.(() => {}); } // phones pause sound for calls, locks and app switches
  volume(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, .02); }
  env(g, pts) { const t = this.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); for (const [dt, v] of pts) g.gain.linearRampToValueAtTime(Math.max(.0001, v), t + dt); }
  noiseBuf() { if (!this.nb) { const b = this.nb = this.ctx.createBuffer(1, this.ctx.sampleRate * 1.5, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return this.nb; }
  burst(f, q, dur, vol, type = 'bandpass') { if (!this.ctx) return; const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); g.connect(this.bus); this.env(g, [[.004, vol], [dur, 0]]); s.start(0, Math.random()); s.stop(c.currentTime + dur + .05); }
  tone(f, dur, vol = .12, type = 'sine') { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(this.out); this.env(g, [[.004, vol], [dur * .8, vol], [dur, 0]]); o.start(); o.stop(c.currentTime + dur + .05); return o; }
  beep(on) { if (!this.ctx) return; if (on && !this.bp) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = 2350; g.gain.value = .018; o.connect(g); g.connect(this.out); o.start(); this.bp = o; } else if (!on && this.bp) { this.bp.stop(); this.bp = null; } }
  work(kind) { if (!this.ctx) return; const rep = (n, ms, f) => { for (let i = 0; i < n; i++) setTimeout(() => f(i), i * ms); }; ({ solder: () => { this.burst(5200, .5, .7, .05); rep(5, 90, () => this.burst(7000, 3, .05, .05)); }, snip: () => { this.burst(3400, 4, .04, .5); setTimeout(() => this.burst(1900, 5, .05, .3), 40); }, spray: () => this.burst(6500, .5, .55, .22, 'highpass'), cloth: () => rep(3, 170, () => this.burst(1700, .5, .15, .14)), file: () => rep(5, 150, () => this.burst(3900, .8, .12, .16)), tick: () => { this.burst(2400, 9, .03, .5); setTimeout(() => this.burst(2100, 9, .03, .35), 90); }, screw: () => rep(7, 70, i => this.burst(900 + i * 60, 10, .03, .25)), wind: () => rep(9, 80, i => this.burst(700 + i * 90, 8, .04, .22)), stretch: () => this.burst(320, 6, .2, .4), plug: () => { this.burst(180, 2, .09, .7); setTimeout(() => this.burst(2600, 6, .03, .3), 50); }, click: () => this.burst(2100, 8, .025, .35), thunk: () => this.burst(140, 2, .14, .5), tuned: () => {} }[kind] ?? (() => {}))(); }
}
