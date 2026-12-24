// Writes guide.html, sitemap.xml, llms.txt and robots.txt into site/, using the lessons, repairs and amp sounds in the app. Run it after changing those. --check only compares.
import path from 'path'; import { GUIDES, RECIPES } from '../site/js/data.js'; import { JOBS } from '../site/js/shop.js'; import { render, output, steps, table, figure, esc } from './page.mjs';
const g = id => steps(GUIDES.find(x => x.id === id).p.map(([t, x]) => [t.replace(/^\d+\. /, ''), x]));
output(path.resolve(import.meta.dirname, '../site'), render({
  site: 'guitar', name: 'Strat workshop', image: 'img/share.jpg',
  title: 'Electric Guitar Repair, Setup and Tone Guide (Strat)', h1: 'How to repair, set up and get a good sound from a Strat',
  desc: `A plain-language Strat guide: ${JOBS.length} common faults, using a multimeter, setup order, string gauges, rock and blues tunings, pedal order and amp settings.`,
  intro: 'Find out why a guitar has no sound, hums or buzzes, then set it up in the right order and dial in the pedals and amp. Written for beginners, with the figures experienced players look for.',
  cta: 'Try it in the 3D workshop', fonts: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@400;600&display=swap',
  css: '--bg:light-dark(#fbfcfc,#16201f);--ink:light-dark(#14211f,#e9f0ef);--mute:light-dark(#51625f,#a3b4b1);--line:light-dark(#c3cfcd,#3c4c49);--acc:light-dark(#b93420,#ff8a70);--band:#0f4f5c;--onband:#fff;--head:"Barlow Condensed";--text:Barlow',
  sections: [
    { id: 'how', title: 'How an electric guitar makes its sound', html: g('how') },
    { id: 'faults', title: `${JOBS.length} common Strat faults and what causes them`, lead: 'These are the jobs on the worn-out guitar in the workshop, in the order to work through them.', html: table(['Fault', 'What you notice', 'What to know'], JOBS.map(j => [j.title, j.sub, j.learn]), 1) },
    { id: 'meter', title: 'How to test a guitar with a multimeter', lead: 'Three settings find almost any fault: resistance, continuity and capacitance.', html: g('meter') + figure('img/meter.jpg', 960, 600, 'Multimeter probes on the wiring under a Strat pickguard in the 3D workshop', 'Hunting for a short under the pickguard.') },
    { id: 'setup', title: 'The order to set up a guitar', lead: 'Each step changes the next one, so work through them in this order.', html: g('setup') },
    { id: 'strings', title: 'How to choose a string gauge', html: g('gauge') + figure('img/strings.jpg', 960, 600, 'String gauges compared by tension in the 3D workshop', 'Comparing gauges by the pull of each string.') },
    { id: 'tunings', title: 'Guitar tunings for rock and blues', html: g('tune') },
    { id: 'pedals', title: 'What order guitar pedals go in', lead: 'A common starting order is tuner, wah and fuzz, overdrive, distortion, then delay and reverb.', html: g('order') + figure('img/rig.jpg', 960, 600, 'Wah, overdrive and distortion pedals linked on the workshop bench', 'A pedal chain on the bench.') },
    { id: 'levels', title: 'How to set gain and volume on an amp', html: g('gain') },
    { id: 'sounds', title: `${RECIPES.length} amp sounds, step by step`, lead: 'Each one lists the settings in the order to make them, and why.', html: RECIPES.map(r => `<h3>${esc(r.n)}</h3><p>${esc(r.s)} ${r.amp === 'twin' ? 'Made on the Twin Reverb.' : 'Made on the Katana.'}</p><ul>${r.steps.map(s => `<li>${esc(s[3])}</li>`).join('')}</ul>`).join('\n') },
  ],
  faq: [
    ['What is the Strat workshop?', `It is a free 3D simulation of a guitar repair bench. You find faults with a multimeter, solder, restring and set up a worn-out Strat through ${JOBS.length} guided repairs, then plug it into pedals and an amp and hear each change. It runs in a web browser on a computer or phone.`],
    ['Why does my electric guitar make no sound?', 'Start at the output jack and work back. Measure resistance across the jack: a healthy Strat reads roughly the resistance of the selected pickup. If the reading is wrong, move back one joint at a time until it changes. The fault is there.'],
    ['What resistance should a Strat pickup read?', 'A typical Strat pickup reads about 5.5 to 7 kΩ. A reading of OL means open line, so the coil or a connection is broken.'],
    ['Why does my guitar buzz until I touch the strings?', 'Your body picks up mains hum, and the ground wire at the bridge ties the strings to ground. If the hum stops when you touch the strings, that wire is working. If touching them makes no difference, check the bridge ground wire.'],
    ['What order should I set up a guitar in?', 'Fit and tune new strings, then set neck relief, tremolo float, string height, pickup height and, last of all, intonation. Each step changes the ones after it.'],
    ['How much more tension do heavier guitar strings have?', 'In standard tuning, a set of 9s pulls with about 85 pounds in total, 10s about 104 and 11s about 118.'],
    ['Should wah go before or after distortion?', 'Before is the usual choice and sounds vocal. After distortion, a wah sounds like a wild filter sweep. Neither is wrong, so try both.'],
    ['Is this made by Fender or Boss?', 'No. This is an independent project, not connected with Fender, Boss or any other maker named. The amps and pedals are models made for learning, not copies of any maker’s circuit or software.'],
  ],
  facts: ['Free to use in a browser on a computer or phone, with nothing to install', `${JOBS.length} guided repairs, a working multimeter, 6 string gauges, 12 tunings and 8 pickup types`, `Pedal chain and two amps, with ${RECIPES.length} guided sounds`, 'Independent project, not connected with Fender, Boss or any other maker named', 'Code: https://github.com/PepperHorn-Group/Guitar-Workshop (MIT licence)'],
  notes: ['Unplug the guitar before you measure or solder, and never open a valve amp: it stores hundreds of volts even when it is off.', 'This is an independent project, not connected with Fender, Boss or any other maker named.'],
}));
