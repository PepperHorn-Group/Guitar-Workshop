// Drives the real page: every repair by clicking its dots and buttons, then strings, parts, rig, recipes, guides. A line that starts with FAIL makes the run fail.
import { start } from './browser.mjs';
const log = console.log; console.log = (...a) => { if (/^(FAIL|PAGEERR|\[error)/.test(a[0])) process.exitCode = 1; log(...a); };
const part = process.argv[2] ?? 'all', phone = process.argv.includes('phone'), want = k => part === 'all' || part === k;
const { p, close } = await start(phone ? 'index.html?lite' : 'index.html', { keep: 1, vp: phone ? { width: 400, height: 800 } : { width: 1280, height: 800 }, ctx: phone ? { hasTouch: true } : {} });
await p.waitForFunction('window.__app&&!document.getElementById("load")', null, { timeout: 90000 });
await p.evaluate(() => { const a = __app; a.halt = true; a.S.setQuality(false); window.step = (n = 20, dt = .06) => { for (let i = 0; i < n; i++) a.frame(dt); }; window.$ = s => document.querySelector(s); window.wait = ms => new Promise(r => setTimeout(r, ms)); });
const ok = (n, c, x = '') => console.log(c ? 'ok  ' : 'FAIL', n, x), ev = f => p.evaluate(f);

if (want('jobs')) for (const id of await ev(`Object.keys(__app.shop.J)`)) {
  const r = await ev(`(async()=>{ const a=__app,id='${id}',bad=[]; a.openJob(id); step(40); let g=0;
    while(!a.shop.done(id)&&g++<60){ const s=a.cur(),k=a.shop.step(id); step(30);
      if(s.k==='probe'||s.k==='spot'){ const d=[...document.querySelectorAll('.dot')]; if(!d.length){bad.push('no dots at step '+k);break;} for(const b of d){ const r=b.getBoundingClientRect(),x=r.x+22,y=r.y+22; const top=document.elementFromPoint(x,y); if(b.style.visibility==='hidden'||x<0||y<0||x>innerWidth||y>innerHeight||(top!==b&&!top?.classList.contains('dot'))) bad.push('step '+k+' dot covered at '+[x|0,y|0]+' by '+(top?.id||top?.className||top?.tagName)); } document.querySelector('.dot').click(); await wait(s.k==='probe'?60:20); if(s.k==='probe'&&a.shop.step(id)===k) document.querySelector('.dot')?.click(); }
      else if(s.k==='open'||s.k==='do') $('#body .steps .main').click();
      else if(s.k==='pick'){ $('#body [data-pick]').click(); $('[data-act=pickok]').click(); }
      else if(s.k==='slide'||s.k==='saddles'){ const l=[...document.querySelectorAll('#body .steps input')]; for(const r of l){ const lo=+r.min,hi=+r.max; for(let v=lo;v<=hi;v+=+r.step){ r.value=v; r.dispatchEvent(new Event('input',{bubbles:true})); if(s.k==='slide'?s.ok(+r.value):/In tune|[+−][01](\\.\\d)? /.test(r.parentElement.querySelector('output').textContent))break; } } if($('#stepok').disabled){bad.push('step '+k+' cannot be finished');break;} $('#stepok').click(); }
      else if(s.k==='work'){ const r=$('[data-k="g.vol"]'); for(let i=0;i<20&&a.shop.step(id)===k;i++){ r.value=i%2?10:0; r.dispatchEvent(new Event('input',{bubbles:true})); } await wait(560); }
      for(let t=0;t<30&&a.shop.step(id)===k&&!a.spots.size;t++) await wait(20); if(a.shop.step(id)!==k){ a.enter(); } }
    return {done:a.shop.done(id),bad,last:a.shop.last[id]}; })()`);
  ok('job ' + id, r.done && !r.bad.length, r.bad.join('; ') + ' | ' + (r.last ?? ''));
}
if (want('jobs')) { const s = await ev(`JSON.stringify([__app.shop.pct(),__app.shop.S.fault,__app.shop.S.job,__app.rig.off])`); ok('all restored', /^\[1,/.test(s) && !/:1/.test(s), s); }

if (want('sound')) {
  const lev = async (js, ms = 1300) => ev(`(async()=>{ ${js}; const a=__app; a.audio.start(); a.lv.top=0; let m=0,h=0; const t=performance.now(); while(performance.now()-t<${ms}){ await wait(40); step(1); m=Math.max(m,a.audio.st.rms); h=Math.max(h,a.audio.st.hot);} return [+m.toFixed(4),+h.toFixed(2),Math.round(a.lv.top)]; })()`);
  await ev(`__app.audio.start()`); await p.waitForFunction('__app.audio.ready', null, { timeout: 8000 }); console.log('engine', await ev('__app.audio.mode'));
  await p.waitForFunction(`['ok','fail'].includes(__app.bank)`, null, { timeout: 60000 }); ok('recordings load', await ev('__app.bank') === 'ok');
  const a = await lev(`__app.play.strum([0,2,2,1,0,0])`); ok('broken guitar is silent through the amp', a[0] < .01, a);
  const b = await lev(`__app.setAB('restored');__app.play.strum([0,2,2,1,0,0])`); ok('restored guitar sounds', b[0] > .01, b);
  const pk = await ev(`(()=>{const b=new Float32Array(2048);__app.audio.an.getFloatTimeDomainData(b);return Math.max(...b)})()`); ok('audio leaves the page', pk > .002, pk);
  await ev(`(async()=>{ $('#tabs [data-mode=strings]').click(); $('[data-opt="src:0"]').click(); await wait(300); })()`); const c = await lev(`__app.play.strum([0,2,2,1,0,0])`); ok('calculated strings still sound, about as loud', Math.abs(20 * Math.log10(c[0] / b[0])) < 6, c); await ev(`$('[data-opt="src:1"]').click()`); ok('recording credit shows', await ev(`/FreePats/.test($('#strsrc').textContent)`));
  for (const id of await ev(`['twinclean','twinblues','twinsurf','twinjazz','katclean','katcrunch','katlead','katmetal']`)) { const r = await ev(`(async()=>{ const a=__app; a.startRecipe('${id}'); let n=0; while($('#stepok')&&n++<12){ $('[data-act=recdo]').click(); await wait(700); step(1); if($('#stepok').disabled) return 'stuck at '+n; $('#stepok').click(); } a.lv.top=0; const t=performance.now(); while(performance.now()-t<1800){await wait(40);step(1);} const v=a.advise(); return JSON.stringify({n,db:Math.round(a.lv.top),hot:+a.lv.hot.toFixed(2),mix:a.mix?.map(x=>+x.toFixed(2)),bad:v.filter(x=>!x[0]).map(x=>x[1])}); })()`); ok('recipe ' + id, !/stuck/.test(r), r); }
  await ev(`__app.play.stop()`);
}
if (want('panels')) {
  await ev(`__app.setAB('restored')`); for (const m of ['explore', 'repair', 'strings', 'parts', 'rig', 'guides']) { const r = await ev(`(async()=>{ $('#tabs [data-mode=${m}]').click(); step(5); await wait(60); const b=$('#body'); return [b.scrollWidth-b.clientWidth, document.documentElement.scrollWidth-innerWidth, [...b.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().height<34).map(x=>x.textContent).slice(0,4)]; })()`); ok('panel ' + m + ' fits', r[0] <= 0 && r[1] <= 0 && !r[2].length, JSON.stringify(r)); }
  for (const [m, k] of [['strings', 'gauge'], ['strings', 'mat'], ['strings', 'tuning'], ['parts', 'pup'], ['parts', 'pots'], ['parts', 'cable'], ['parts', 'saddle'], ['parts', 'block'], ['parts', 'fin'], ['parts', 'guardCol']]) { const r = await ev(`(async()=>{ $('#tabs [data-mode=${m}]').click(); const n=[...document.querySelectorAll('[data-opt^="${k}:"]')].map(b=>b.dataset.opt); for(const o of n){ $('[data-opt="'+o+'"]').click(); step(2); if($('[data-opt="'+o+'"]').getAttribute('aria-pressed')!=='true') return 'not chosen '+o; } return n.length; })()`); ok('choose every ' + k, r > 1, r); }
  const g = await ev(`(async()=>{ const o=[]; for(const g of __app.GUIDES){ __app.guide={id:g.id,i:0}; __app.setMode('guides'); for(let i=0;i<g.p.length;i++){ __app.guide={id:g.id,i}; if(!$('#body h2')||__app.mode!=='guides'){ __app.setMode('guides'); __app.guide={id:g.id,i}; __app.render(); } __app.render(); const b=$('[data-go]'); if(b){ b.click(); step(3); await wait(10);} } o.push(g.id); } __app.play.stop(); return o.length; })()`); ok('every guide button works', g === 7, g);
  await ev(`__app.setMode('rig'); __app.chain([])`); for (const k of ['wah', 'drive', 'dist']) await ev(`$('[data-ped=${k}]').click()`); ok('pedals link in the order chosen', await ev(`__app.rig.chain.join()`) === 'wah,drive,dist'); await ev(`$('[data-mv="dist:-1"]').click()`); ok('pedals can be moved', await ev(`__app.rig.chain.join()`) === 'wah,dist,drive');
  const box = `(k,g)=>{const o=__app.gear.knobs[k].g; const v=o.getWorldPosition(o.position.clone()).project(__app.S.camera); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];}`; await ev(`__app.rig.amp='twin';__app.view('twinp',1);step(30)`); const v0 = await ev(`__app.rig.twin.treble`), [x, y] = await ev(`(${box})('twin.treble')`); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y - 40, { steps: 4 }); await p.mouse.up(); const v1 = await ev(`__app.rig.twin.treble`); ok('drag an amp knob in 3D', v1 > v0 + .1, [v0, v1, x | 0, y | 0]);
  await ev(`__app.view('whole',1);step(40)`); const q = await ev(`(()=>{const v=__app.guitar.strAt(0,300).project(__app.S.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})()`); await p.mouse.move(...q); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150); await ev('step(2)'); ok('click a string at a fret', await ev(`__app.play.fret[0]`) > 8, await ev(`__app.play.fret.join()`));
}
await close();
