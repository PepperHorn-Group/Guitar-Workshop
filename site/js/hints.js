// Floating hints: short leading questions, asked when the learner can hear or see the thing they are about.
// Each has q: the question, b: the button, go: where it leads (same words as the guides' buttons), on(x): when it fits.
// x: V, F: the guitar as heard and its faults; ok: signal reaches the amp; own: not the Restored guitar; ago: seconds since the last note;
// near: a note was heard moments ago; hum: dB from the amp with the strings still; f: last fret; gain: a dirty pedal is on
const DIRTY = ['drive', 'dist', 'fuzz'];
export const HINTS = [
  { id: 'start', q: 'It looks finished, but does it make any sound?', b: 'Strum it', go: 'do:strum', on: x => x.own && x.F.jack && !x.played && x.up > 9 && x.app.mode === 'explore' },
  { id: 'jack', q: 'You can hear the strings, but nothing from the amp. Where does the signal stop?', b: 'Trace it', go: 'job:jack', on: x => x.own && x.F.jack && x.near },
  { id: 'jackhum', q: 'The amp buzzes even with the strings still. Is anything from the guitar getting through?', b: 'Check the jack', go: 'job:jack', on: x => x.own && x.F.jack && x.gain && x.hum > 66 },
  { id: 'short', q: 'The jack is wired now, so why is the amp still silent?', b: 'Look for a short', go: 'job:short', on: x => x.own && !x.F.jack && x.F.short && x.near },
  { id: 'ground', q: 'Hear that hum? Maybe there is a loose ground to investigate.', b: 'Find the loose ground', go: 'job:ground', on: x => x.ok && x.F.ground && x.hum > 66 },
  { id: 'dead', q: 'Position 1 is silent. Do the other positions work?', b: 'Test the bridge pickup', go: 'job:pickup', on: x => x.wired && x.F.deadPu && x.V.sw === 1 && x.near },
  { id: 'switch', q: 'Did you hear it crackle and cut out? What could be dirty in there?', b: 'Check the switch', go: 'job:switch', on: x => x.ok && x.F.switchDirty && x.near },
  { id: 'pot', q: 'Did that knob crackle as you turned it?', b: 'Clean the volume pot', go: 'job:pot', on: x => x.ok && x.F.scratchy && x.turned === 'vol' },
  { id: 'cap', q: 'You turned the tone down. Did anything change?', b: 'Test the tone capacitor', go: 'job:cap', on: x => x.ok && x.F.cap && /^t/.test(x.turned) && x.near },
  { id: 'strings', q: 'Dull, isn’t it? What would fresh strings do?', b: 'Fit new strings', go: 'job:restring', on: x => x.ok && x.V.job.strings && x.near },
  { id: 'slip', q: 'The G string keeps going flat. Is something loose on the headstock?', b: 'Look at the tuner', go: 'job:tuner', on: x => x.ok && x.F.tuner && !x.V.job.strings && x.V.cents[3] < -4 && x.near },
  { id: 'tune', q: 'Does that sound sour? Which strings are out of tune?', b: 'Check the tuning', go: 'mode:strings', on: x => x.ok && !x.V.job.strings && !x.F.tuner && x.V.cents.some(c => Math.abs(c) > 9) && x.near && x.app.mode !== 'strings' },
  { id: 'fret', q: 'That note choked. Is one fret standing taller than its neighbours?', b: 'Rock the frets', go: 'job:frets', on: x => x.ok && x.F.highFret && x.f >= 5 && x.f <= 8 && x.near },
  { id: 'inton', q: 'Fine at the nut, sour up here. Why would that be?', b: 'Check the intonation', go: 'job:inton', on: x => x.ok && !x.V.job.strings && x.f >= 9 && Math.abs(x.off) > 6 && x.near },
  { id: 'action', q: 'Is it hard work playing up here? How high are the strings?', b: 'Measure the action', go: 'job:action', on: x => x.ok && x.f >= 9 && x.V.action[0] > 2.2 && x.near },
  { id: 'float', q: 'The arm goes down easily. Can you pull it up as far?', b: 'Look at the springs', go: 'job:float', on: x => x.ok && x.V.float > 4.5 && x.trem },
  { id: 'hum2', q: 'Still a little hum? Listen to what switch position 2 does to it.', b: 'Try position 2', go: 'do:sw2', on: x => x.ok && !x.F.ground && !x.F.deadPu && x.hum > 66 && x.V.sw % 2 === 1 },
  { id: 'hush', q: 'Quieter? The middle pickup is wound the other way round, so together the two cancel hum. What else could keep it out?', b: 'Shielding and quiet pickups', go: 'mode:parts', on: x => x.ok && x.app.triedSw2 && x.V.sw === 2 && x.app.mode !== 'parts' },
  { id: 'order', q: 'Overdrive after distortion. What changes if you swap them?', b: 'About pedal order', go: 'guide:order', on: x => { const c = x.chain; return x.near && c.includes('dist') && c.indexOf('drive') > c.indexOf('dist'); } },
  { id: 'boom', q: 'A bit boomy? Which amp control would you reach for first?', b: 'Check my sound', go: 'do:check', on: x => x.ok && x.near && x.low > .5 && x.loud > 80 },
  { id: 'neck', q: 'Same strings, three pickups. How different can they sound?', b: 'Compare bridge and neck', go: 'cmp:sw', on: x => x.ok && !x.F.deadPu && x.notes > 40 && x.ago > 4 },
  { id: 'gauge', q: 'Would lighter strings sound thinner on this guitar?', b: 'Hear 9s, then 12s', go: 'cmp:g', on: x => x.ok && !x.V.job.strings && x.app.mode === 'strings' && x.notes > 20 && x.ago > 5 },
  { id: 'pedal', q: 'What would an overdrive do to that riff?', b: 'See the pedals', go: 'mode:rig', on: x => x.ok && !x.chain.length && x.notes > 90 && x.app.mode !== 'rig' && x.near },
  { id: 'guard', q: 'What is hiding under the pickguard?', b: 'Turn it over', go: 'view:guard', on: x => x.app.mode === 'explore' && x.up > 45 && x.ago > 12 && !x.open.guard && !x.open.explode },
];

export function buildHints(app, { box, go, act, saved = {}, keep }) {
  const me = { off: !!saved.off, seen: saved.seen ?? {}, now: null }, { shop, play, rig, audio, guitar } = app; let wait = 3, held = 0, last = null, shown = 0, up = 0, t = 0;
  me.save = () => ({ off: me.off, seen: me.seen });
  const hide = () => { if (me.now) { me.now = null; wait = 18; delete box.dataset.on; box.inert = true; } };
  const done = id => { me.seen[id] = 9; hide(); keep(); };
  me.set = on => { me.off = !on; me.seen = on ? {} : me.seen; wait = 3; hide(); keep(); }; me.reset = () => { me.seen = {}; app.triedSw2 = 0; app.heard = null; up = 0; hide(); };
  function facts() {
    const V = shop.V, F = V.fault, h = app.heard, now = performance.now(), ago = h ? (now - h.t) / 1000 : 1e9, still = Math.max(...audio.st.e) < .004 && !play.riff, b = app.lv.bands, sum = b.reduce((x, y) => x + y, 0) || 1, on = rig.chain.filter(k => rig.ped.find(p => p.k === k).on), wired = !F.jack && !F.short && !rig.off;
    return { app, V, F, open: guitar.open, own: shop.ab !== 'restored', wired, ok: wired && !(F.deadPu && V.sw === 1), up, ago, played: !!h, near: !!play.riff || ago < 14 && ago > .8, notes: h?.n ?? 0, f: h?.f ?? 0, off: h ? app.intonation(V, h.i) : 0, chain: on, gain: on.some(k => DIRTY.includes(k)), hum: still && audio.st.rms > 1e-6 ? 112 + 20 * Math.log10(audio.st.rms / .707) : 0, turned: app.turned && now - app.turned.t < 9000 ? app.turned.k : '', trem: app.tremAt && now - app.tremAt < 6000, low: b[0] / sum, loud: app.lv.top ?? 0 };
  }
  me.pick = () => { const x = facts(); return HINTS.find(h => (me.seen[h.id] ?? 0) < 2 && h.on(x)); };
  me.update = dt => { // a hint waits until what it asks about has lasted a moment, and stays out of the way of jobs, recipes and messages
    up += dt; if ((t += dt) < .5) return; const d = t; t = 0; const busy = app.job || app.rec || app.meter.on || app.checking || app.mode === 'guides' || document.querySelector('#toast').dataset.on;
    if (me.off || app.tour?.on || app.job || app.rec || app.meter.on || app.mode === 'guides') { hide(); return; } if (me.now) { shown += d; if (shown > 25) hide(); return; } if (busy) { held = 0; return; } if ((wait -= d) > 0) return;
    const h = me.pick(); if (h !== last) { last = h; held = 0; } if (!h || (held += d) < 1.5) return; show(h);
  };
  function show(h) { me.now = h; shown = 0; held = 0; me.seen[h.id] = (me.seen[h.id] ?? 0) + 1; keep(); box.querySelector('p').textContent = h.q; box.querySelector('[data-hint=go]').textContent = h.b; box.inert = false; box.dataset.on = 1; }
  box.addEventListener('click', e => { const b = e.target.closest('button'), h = me.now; if (!b || !h) return; audio.start(); done(h.id); if (b.dataset.hint !== 'go') return; const [k, v] = h.go.split(':'); k === 'do' ? act[v]() : go(h.go); });
  box.addEventListener('pointerenter', () => { shown = -20; }); return me;
}
