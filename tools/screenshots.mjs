// Retakes the pictures in docs/. node tools/screenshots.mjs [name ...]
import { start } from '../test/browser.mjs';
const only = process.argv.slice(2), boot = async o => { const s = await start(o.page ?? 'index.html', { keep: 1, ...o }); await s.p.waitForFunction('window.__app&&!document.getElementById("load")&&["ok","fail"].includes(__app.bank)', null, { timeout: 120000 });
  await s.p.evaluate(big => { const a = __app; a.tour.end(); a.halt = true; a.S.setQuality(big); window.$ = q => document.querySelector(q); window.shoot = (n = 60) => { for (let i = 0; i < n; i++) a.frame(.05); a.S.renderer.shadowMap.needsUpdate = true; a.S.render(); }; }, !o.ctx); return s; };
const take = async (s, name, js, n = 60) => { if (only.length && !only.includes(name)) return; await s.p.evaluate(js); await s.p.waitForTimeout(500); await s.p.evaluate(n => shoot(n), n); await s.p.evaluate("document.querySelectorAll('.toast,#toast').forEach(e=>e.style.visibility='hidden')"); await s.p.screenshot({ path: new URL(`../docs/${name}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 86 }); console.log(name); };
const tab = m => `$('#tabs [data-mode=${m}]').click();`, view = v => `__app.view('${v}');`;
const d = await boot({ vp: { width: 1440, height: 900 } });
await take(d, 'workshop', view('room'));
await take(d, 'apart', tab('explore') + view('explode') + `const r=$('[data-k=explode]');r.value=1;r.dispatchEvent(new Event('input',{bubbles:true}));`);
await take(d, 'meter', `__app.openJob('short');for(let k=0;k<2;k++){shoot(20);$('#body .steps .main')?.click();}shoot(20);__app.view('guard',1);`);
await take(d, 'strings', `__app.setAB('restored');` + tab('strings') + view('whole'));
await take(d, 'pickups', tab('parts') + view('pickups'));
await take(d, 'rig', `__app.chain(['wah','drive','dist']);` + tab('rig') + view('pedals'));
await take(d, 'amp', `__app.startRecipe('twinblues');`);
if (!only.length || only.includes('hint')) await d.p.evaluate(`(async()=>{const a=__app,w=ms=>new Promise(r=>setTimeout(r,ms));a.play.stop();a.setAB('now');a.audio.start();await w(1500);a.shop.S.fault={ground:1};a.shop.changed('fix');a.setMode('rig');a.chain(['drive','dist']);a.view('twin');a.hints.reset();await w(900);for(let i=0;i<400&&!a.hints.now;i++){a.frame(.05);delete $('#toast').dataset.on;await w(5);}})()`);
await take(d, 'hint', '0', 10);
await d.close();
const m = await boot({ page: 'index.html?lite', vp: { width: 390, height: 844 }, dpr: 2, ctx: { hasTouch: true, isMobile: true } });
await take(m, 'phone', tab('repair') + view('whole')); await m.close();
