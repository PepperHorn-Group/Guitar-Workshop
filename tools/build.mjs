// Makes the single-file copy of the workshop: everything inlined, so it opens from a folder.
import { build } from 'esbuild'; import fs from 'fs'; process.chdir(new URL('..', import.meta.url).pathname);
const r = await build({ entryPoints: ['site/js/main.js'], bundle: true, format: 'iife', minify: true, target: 'es2022', write: false, legalComments: 'inline' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'); let h = fs.readFileSync('site/index.html', 'utf8'); const css = fs.readFileSync('site/style.css', 'utf8');
const pack = { info: JSON.parse(fs.readFileSync('site/audio/strat.json')), data: fs.readFileSync('site/audio/strat-small.mp3').toString('base64') }; // the small set of recordings travels inside the file
const swap = (a, b) => { if (!h.includes(a)) throw new Error('missing ' + a); h = h.replace(a, () => b); };
swap('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`); swap('<script type="module" src="js/main.js"></script>', `<script>globalThis.STRAT_AUDIO=${JSON.stringify(pack)}</script><script>${js}</script>`); h = h.replace(/<script type="importmap">.*?<\/script>\n?/s, '');
h = h.replace(/<link rel="(icon|apple-touch-icon)".*?>\n/g, ''); // those files are not beside the single-file copy
fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/strat-workshop.html', h); console.log((h.length / 1024 | 0) + ' KB');
