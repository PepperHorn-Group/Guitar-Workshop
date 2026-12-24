# Guitar-Workshop

Work on a Strat in need of love and learn all about the components that go into your electric guitar.

A worn-out Strat lies on the bench of a bright warehouse loft, and it makes no sound. Find the faults with a multimeter, solder, restring and set it up, then plug it into pedals and an amp and hear what every change does. It runs in a browser, on a computer or a phone, and is meant for beginners and pros alike.

![The loft workshop, with the Strat on the bench and guitars on the walls](docs/workshop.jpg)

## What you can do

New visitors get a one-minute tour of the workshop. You can take it again from **Explore** or **Guides**.

- **Repair it.** There are 17 guided jobs, from a dead jack and a hidden short to high frets, neck relief and intonation.
- **Use the multimeter.** Place the red and black probes on real points in the wiring. It measures resistance and capacitance, and beeps on a short.
- **Pull it apart.** Slide the guitar into its separate parts, turn it over, or open the pickguard to see the wiring.
- **Change the strings.** Compare 6 gauges, 4 string types and 12 rock and blues tunings, with the pull of each string in pounds.
- **Swap parts.** Try 8 pickup types, and different pots, capacitors, cables and hardware, with a graph of what comes out of the jack.
- **Build a rig.** Link a tuner, wah, fuzz, overdrive and distortion in any order, then plug into a Twin Reverb or a Katana. All the amp controls work.
- **Get a good amp sound.** Eight guided sounds explain each setting as you make it, and tell you when something is boomy, harsh or too loud.
- **Follow your ears.** Floating hints ask leading questions about what you just heard, such as a hum or a note that chokes, and take you to the place that answers them. You can turn them off under **Explore**.
- **Compare.** Switch between the guitar as it arrived, as it is now, and fully restored. Your own work is kept.

| | |
|---|---|
| ![The guitar pulled apart, with its parts labelled](docs/apart.jpg) Pulled apart | ![Placing the probes to find a short](docs/meter.jpg) Hunting for a short |
| ![Gauges and string tension](docs/strings.jpg) Strings, gauges and tunings | ![Pickups and the response graph](docs/pickups.jpg) Pickups and what they do to the tone |
| ![Wah, overdrive and distortion linked on the bench](docs/rig.jpg) The pedal chain | ![A guided sound on the Twin Reverb](docs/amp.jpg) Setting up the amp |

| | |
|---|---|
| ![A hint asks: Hear that hum? Maybe there is a loose ground to investigate](docs/hint.jpg) A hint about something you can hear | <img src="docs/phone.jpg" alt="The workshop on a phone" width="260"> On a phone |

## Run it

You need [Node.js](https://nodejs.org) 20.11 or later, and an internet connection for three.js and the fonts.

```sh
npm start
```

Then open <http://localhost:8080>. The page in `site/` needs no build step, so any static web host can serve that folder as it is.

To make one file that you can open without a server (about 3 MB, with a small set of the recordings inside):

```sh
npm install
npm run build     # writes dist/strat-workshop.html
```

Computer keys: `1` to `6` pluck the strings, `A` to `G` hold a chord (with Shift for minor), space strums, `R` plays the riff and `0` mutes.

## How the sound works

Each string plays recordings of a real guitar, taken straight from its bridge pickup with no amp. The page works back from the recording to the string itself, so the pickups you choose can listen to it at their own positions. The signal then runs through a circuit model of the coils, pots, capacitor and cable, and on through the pedals, the amp and its speakers.

Faults are heard too: a broken ground wire hums, a dirty switch crackles, and a high fret chokes the note. Under **Strings** you can switch to calculated strings, which also play if the recordings can't load.

The amps and pedals are models made for learning. They are not copies of any maker's circuit or software.

## Where things are

| Path | What it holds |
|---|---|
| `site/js/main.js` | Start-up, camera, picking, repair steps, multimeter and keyboard |
| `site/js/panels.js`, `data.js` | The panel screens, and the part descriptions, amp sounds and guides |
| `site/js/tour.js` | The guided tour for new visitors |
| `site/js/hints.js` | The floating hints, and when each one fits |
| `site/js/shop.js` | The guitar's state, the 17 repairs, and how they change the sound |
| `site/js/circuit.js` | The wiring that the meter measures, and the pickup response |
| `site/js/dsp.js`, `audio.js`, `play.js` | The sound engine, loading the recordings, and playing |
| `site/js/music.js` | String tension, tunings, chord shapes and riffs |
| `site/js/guitar.js`, `gear.js`, `room.js`, `geo.js`, `materials.js`, `scene.js` | The 3D models, surfaces, lighting and camera |
| `site/audio/` | The recorded strings: a full set, a small set for phones, and their pitch, level and loop points |
| `site/guide.html` | The lessons as a plain page, for reading and for search engines. `npm run pages` makes it, with `sitemap.xml`, `llms.txt` and `robots.txt`, from the lessons and repairs in the app |
| `tools/` | Local server, single-file build, screenshots and preparation of the recordings |
| `test/` | Checks that run offline or in Chrome |

## Tests

```sh
npm install
npm test
```

They need Chrome and ffmpeg. Set `CHROME` if Chrome is not at `/usr/bin/google-chrome`. `node test/app.mjs jobs` runs one part on its own (`jobs`, `sound`, `panels`, `hints` or `tour`), and adding `phone` runs it at phone size. `node tools/screenshots.mjs` retakes the pictures above.

## Credits and licences

The code is under the [MIT licence](LICENSE). The recordings in `site/audio/` are [FSBS Electric Guitar Direct](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html) by FreePats, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Changes: a selection of notes, trimmed, levelled, equalised to take out the original guitar's wiring, looped and converted to MP3.

[three.js](https://threejs.org) is under the MIT licence.

To prepare the recordings again, get [freepats/electric-guitar-FSBS-direct](https://github.com/freepats/electric-guitar-FSBS-direct) and run `python3 tools/recordings/prep.py path/to/samples/bridge`. It needs numpy, scipy, soundfile and ffmpeg.

This is an independent project. It is not connected with Fender, Boss or any other maker named.
