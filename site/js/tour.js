// The guided tour: a welcome for new visitors, then a short walk round the screen that lights up one place at a time.
// at: what to light up, a selector or a function; mode: tab to open; view: camera; up: whether a phone's panel is open; t and s: title and words, or functions of x; b: an extra button [words, action]
export const STEPS = [
  { t: 'Welcome to the workshop', s: 'A worn-out Strat is waiting on the bench. Shall I show you round? It takes about a minute.', mode: 'explore', view: 'room', up: 0, next: 'Show me round' },
  { t: 'Look around', s: x => `${x.touch ? 'Drag with one finger to look round, pinch to zoom, and drag with two fingers to move.' : 'Drag to look round and scroll to zoom.'} These buttons take you straight to a place.`, view: 'whole', at: '#quick', up: 0 },
  { t: 'Play it', s: x => `${x.touch ? 'Tap' : 'Click'} any string in the picture, or strum here.${x.silent ? ' You will hear bare strings and nothing from the amp. That is your first fault to find.' : ' Pick a riff and press Play to hear it loop.'}`, view: 'whole', at: '#bar', up: 0, b: ['Strum it', 'strum'] },
  { t: 'Then, now and restored', s: 'Hear the guitar as it arrived, as you have left it, or fully restored. Your own work is always kept.', at: '#cmp', up: 0 },
  { t: 'Repair', s: 'Seventeen guided jobs, from a dead jack to the final setup. Each one shows you where to work and why it matters, and you use the multimeter yourself.', mode: 'repair', view: 'whole', up: 1 },
  { t: 'Strings', s: 'Change the gauge, the metal and the tuning. Listen to how each one changes the sound, and see how hard the strings pull.', mode: 'strings', view: 'whole', up: 1 },
  { t: 'Parts', s: 'Swap pickups, pots, capacitors and hardware. The graph shows what your choice does to the tone.', mode: 'parts', view: 'controls', up: 1 },
  { t: 'Rig', s: 'Link pedals in any order, then plug into the Twin Reverb or the Katana. Pick a guided sound and it walks you through every amp setting.', mode: 'rig', view: 'pedals', up: 1 },
  { t: 'Guides', s: 'Short lessons on how it all works. While you explore, hints will also float up with questions about what you hear.', mode: 'guides', up: 1 },
  { t: 'Over to you', s: x => x.silent ? 'The best place to start is the first repair: find out why there is no sound. You can take this tour again from Explore.' : 'Pick a job, a part or a pedal and see what it does. You can take this tour again from Explore.', mode: 'explore', view: 'whole', up: 0, next: x => x.silent ? 'Start the first repair' : 'Start exploring', last: 1 },
];

export function buildTour(app, { box, ring, setMode, view, sheet, narrow, openJob, keep, saved }) {
  const q = s => box.querySelector(s), me = { on: false, i: 0, seen: !!saved }; let from = null, key = '';
  const facts = () => ({ touch: matchMedia('(pointer: coarse)').matches, silent: !!(app.shop.S.fault.jack || app.shop.S.fault.short) }), say = (v, x) => typeof v === 'function' ? v(x) : v;
  function show(i) {
    const s = STEPS[me.i = i], x = facts(); if (s.mode && app.mode !== s.mode) setMode(s.mode, 1); if (s.mode === 'guides') { app.guide = null; app.render(); } if (s.view) view(s.view); if (narrow()) sheet(!!s.up); document.querySelector('#body').scrollTop = 0;
    q('#tourn').textContent = i ? `${i} of ${STEPS.length - 1}` : ''; q('h2').textContent = s.t; q('#tours').textContent = say(s.s, x); const b = q('[data-tour=do]'); b.hidden = !s.b; b.textContent = s.b?.[0] ?? ''; q('[data-tour=back]').hidden = !i; q('[data-tour=next]').textContent = say(s.next, x) ?? 'Next'; q('[data-tour=end]').textContent = i ? s.last ? 'Close' : 'End tour' : 'No thanks'; key = ''; place(); q('[data-tour=next]').focus({ preventScroll: true });
  }
  // keeps the light on its target and the card in the free space beside it, also while the panel slides or the window changes
  function place() {
    const s = STEPS[me.i], sel = s.at ?? (s.up ? '#panel' : null), t = sel && document.querySelector(sel)?.getBoundingClientRect(), W = innerWidth, H = innerHeight, small = narrow(), k = [W, H, box.offsetHeight, ...(t ? [t.left, t.top, t.width, t.height] : [])].map(Math.round).join(); if (k === key) return; key = k;
    ring.hidden = !t?.width; if (t?.width) Object.assign(ring.style, { left: t.left - 5 + 'px', top: t.top - 5 + 'px', width: t.width + 10 + 'px', height: Math.min(t.height, H - t.top) + 10 + 'px' });
    const w = box.offsetWidth, h = box.offsetHeight, panel = document.querySelector('#panel').getBoundingClientRect(), room = small ? W : panel.left; let l, y;
    if (!t?.width) { l = (room - w) / 2; y = (small ? panel.top : H) / 2 - h / 2; } else if (sel === '#panel') { l = small ? (W - w) / 2 : t.left - w - 22; y = small ? t.top - h - 14 : 70; } else if (t.top + t.height / 2 > H / 2) { l = t.left; y = t.top - h - 16; } else if (small && sel === '#quick') { l = t.left - w - 14; y = t.top; if (l < 6) { l = 6; y = t.bottom + 14; } } else { l = t.left; y = t.bottom + 16; }
    box.style.left = Math.max(6, Math.min(l, W - w - 6)) + 'px'; box.style.top = Math.max(6, Math.min(y, H - h - 6)) + 'px';
  }
  me.start = (i = 1) => { from = document.activeElement; if (app.play.riff) app.play.stop(); me.on = true; box.hidden = false; document.body.toggleAttribute('data-tour', true); show(i); };
  me.end = () => { if (!me.on) return; me.on = false; me.seen = true; box.hidden = ring.hidden = true; document.body.toggleAttribute('data-tour', false); keep(); app.render(); if (from?.isConnected) from.focus?.({ preventScroll: true }); };
  me.welcome = () => { if (!me.seen) me.start(0); };
  me.update = () => { if (!me.on) return; if (app.job || app.rec || app.meter.on) me.end(); else place(); };
  box.addEventListener('click', e => {
    const b = e.target.closest('button')?.dataset.tour; if (!b) return; app.audio.start(); if (b === 'end') me.end(); else if (b === 'back') show(me.i - 1); else if (b === 'do') { if (STEPS[me.i].b[1] === 'strum') app.play.strum(); }
    else if (STEPS[me.i].last) { const go = facts().silent; me.end(); if (go) openJob('jack'); } else show(me.i + 1);
  });
  addEventListener('keydown', e => { if (!me.on || e.target.tagName === 'SELECT' || !['Escape', 'ArrowRight', 'ArrowLeft'].includes(e.key) || e.key !== 'Escape' && !box.contains(e.target)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.key === 'Escape') me.end(); else if (e.key === 'ArrowLeft') me.i && show(me.i - 1); else if (!STEPS[me.i].last) show(me.i + 1); }, true);
  return me;
}
