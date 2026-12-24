// Words: what each part and tool is, the amp recipes, and the guides.

// part: [name, what it does, job to open, or 'parts' / 'strings']
export const PARTS = {
  body: ['Body', 'Alder, 44 mm thick, with the forearm and tummy contours that made the design famous. A solid body adds little to the sound compared with strings and pickups, but it sets the weight and feel.', 'strip'],
  cavity: ['Routed cavities', 'Pockets cut in the alder for the pickups, controls and springs. Copper tape in here keeps buzz out.', 'parts'],
  pickguard: ['Pickguard', 'Three-ply plastic held by 11 screws. All the electrics hang from it, so the whole circuit lifts out in one piece.', 'parts'],
  shield: ['Shield', 'Foil under the pickguard, joined to ground. It catches interference before the pickups do.', 'parts'],
  guardscrews: ['Pickguard screws', 'Eleven of them. Do not overtighten: the holes in the body strip easily.'],
  pickup: ['Single-coil pickup', 'Six magnets wrapped in about 8,000 turns of hair-thin wire. The moving string disturbs the magnetic field and makes a tiny voltage.', 'puh'],
  pickupcoil: ['Pickup coil', 'Copper wire about 0.06 mm thick. More turns means louder and darker.', 'pickup'],
  volpot: ['Volume pot', 'A variable resistor, 250 kΩ. Its metal case is the main ground point.', 'pot'],
  tonepot: ['Tone pot', 'Bleeds treble to ground through the capacitor. One works on the neck pickup, the other on the middle.', 'cap'],
  potlug: ['Pot lugs', 'Three solder tabs: in, out (the wiper) and ground.', 'pot'],
  ground: ['Ground joint', 'All the black wires meet on the back of the volume pot.', 'short'],
  switch: ['Five-way switch', 'Picks one pickup, or a neighbouring pair for the hollow, quacky sounds.', 'switch'],
  switchlug: ['Switch contacts', 'One for each pickup, plus a common lug that carries the chosen sound out.', 'switch'],
  switchscrews: ['Switch screws', 'Two screws hold the switch to the pickguard.'],
  blade: ['Switch tip', 'Click it to change pickups. Positions 2 and 4 mix two pickups, and also cancel hum.', 'switch'],
  cap: ['Tone capacitor', 'Lets treble through to ground and holds back the rest. Its value decides how dark the tone knob goes.', 'cap'],
  wire: ['Hot wires', 'Carry the signal from each pickup to the switch and on to the volume pot.', 'jack'],
  groundwire: ['Ground wires', 'The return path. A broken ground gives hum or silence.', 'ground'],
  strand: ['Loose strand', 'A whisker of braid touching the pot case. It shorts the whole guitar to ground.', 'short'],
  jackwire: ['Wire to the jack', 'The last link in the chain. It takes a tug every time someone steps on the lead.', 'jack'],
  bridgeground: ['Bridge ground wire', 'Joins the strings to ground through the springs, so your hands help to block hum.', 'ground'],
  jackplate: ['Jack plate', 'The angled boat-shaped plate. A tight nut stops the jack from twisting its wires off.', 'jack'],
  jack: ['Output jack', 'A spring contact grips the tip of the plug. If it is loose or dirty, the sound crackles.', 'jack'],
  jacklug: ['Jack lugs', 'Tip carries the signal, sleeve is ground.', 'jack'],
  knob: ['Control knob', 'Drag up or down to turn it. Rolling the volume back also cleans up a driven amp.', 'pot'],
  neck: ['Neck', 'Maple with a steel truss rod inside. Scale length is 648 mm (25.5 in).', 'relief'],
  headstock: ['Headstock', 'Six tuners in a line, so every string runs almost straight through the nut.', 'tuner'],
  fretboard: ['Fingerboard', 'Rosewood, 21 frets, curved to a 9.5 inch radius. Click a string at any fret to play that note.', 'strip'],
  inlay: ['Position markers', 'Pearl dots at 3, 5, 7, 9, 12 and onwards, so you know where you are.'],
  fret: ['Fret', 'Nickel silver wire. Each one shortens the string by the same musical step.', 'frets'],
  nut: ['Nut', 'Spaces the strings and sets their height at the first fret. Badly cut slots are the usual cause of tuning trouble.', 'nut'],
  trussrod: ['Truss rod', 'A steel rod that pulls against the strings. Tighten it to flatten the neck, loosen it for more bow.', 'relief'],
  neckplate: ['Neck plate', 'Spreads the load of the four neck screws.'],
  neckscrews: ['Neck screws', 'The whole neck is bolted on. In a factory, or on a workbench, it comes off in a minute.'],
  tuner: ['Tuner', 'A worm gear with about 15 turns of the button to one turn of the post.', 'tuner'],
  stringtree: ['String tree', 'Presses the thin strings down so they stay seated in the nut.'],
  strapbutton: ['Strap button', 'Check the screw is tight. A dropped guitar starts here.'],
  string: ['String', 'Click or drag across to play. Thickness, metal and pitch all change its pull and its sound.', 'strings'],
  bridgeplate: ['Tremolo bridge', 'Pivots on six screws. Push the arm and the whole plate tips, letting every string go slack together.', 'float'],
  pivotscrews: ['Pivot screws', 'The bridge plate rocks against these like a knife edge.', 'float'],
  saddle: ['Saddle', 'Sets each string’s height and exact length. Two small screws lift it, one long screw slides it.', 'inton'],
  block: ['Tremolo block', 'The heavy lump under the bridge. The strings are anchored in it and the springs hook on to it.', 'parts'],
  arm: ['Tremolo arm', 'Drag it up and down to bend all the strings at once.', 'float'],
  claw: ['Spring claw', 'Two long screws set how hard the springs pull against the strings.', 'float'],
  clawground: ['Ground joint on the claw', 'Joins strings, bridge and springs to the rest of the ground.', 'ground'],
  springs: ['Tremolo springs', 'They balance the pull of the strings. Three is standard, five for heavy sets.', 'float'],
  backplate: ['Back plate', 'Covers the springs. Many players leave it off to change strings faster.', 'float'],
};
export const ITEMS = {
  bench: ['Workbench', 'Solid beech, at a height that saves your back.'], mat: ['Bench mat', 'Soft and grippy, so the finish stays safe.'], neckrest: ['Neck rest', 'Holds the headstock clear of the bench.'],
  case: ['Guitar cases', 'Customers’ guitars waiting their turn.'], drivers: ['Screwdrivers', 'The right size matters. A driver that slips chews the screw and scratches the finish.'], iron: ['Soldering station', 'Set to about 370 °C. Heat the joint, then feed the solder in.', 'job:jack'], solder: ['Solder', 'Rosin core, 60/40. Never the acid core sold for plumbing.', 'job:jack'],
  cleaner: ['Contact cleaner', 'Cures most crackling pots and switches.', 'job:pot'], oil: ['Lemon oil', 'For dry rosewood. A few drops a year.', 'job:strip'], strings: ['String sets', 'Every gauge from 8s to 12s.', 'mode:strings'], bins: ['Parts drawers', 'Pots, capacitors, saddles, screws.', 'mode:parts'],
  caliper: ['Caliper', 'Measures string gauges, nut slots and action.', 'job:action'], feeler: ['Feeler gauges', 'Thin steel leaves for measuring neck relief.', 'job:relief'], winder: ['String winder', 'Turns a five-minute job into one.', 'job:restring'], snips: ['Flush cutters', 'For string ends and stray wires.', 'job:short'], files: ['Nut and fret files', 'One file for each string gauge.', 'job:nut'], capo: ['Capo', 'Holds the first fret down while you check relief.', 'job:relief'],
  lamp: ['Bench lamp', 'Click for evening light.', 'lamp'], mug: ['Tea', 'Keep it well away from the guitar.'], wall: ['Pegboard', 'Everything has a place.'], spare: ['Old practice amps', 'Next in the queue.'], stool: ['Stool', 'Take a seat.'], plant: ['Plant', 'Likes the light. Also helps keep the air from getting too dry for the necks.'], sofa: ['Sofa', 'Where customers wait and try things out.'], riser: ['Amp stand', 'Lifts the speaker toward your ears, so you do not turn up too loud.'],
};
export const RACK = { strat: ['Double-cutaway, three single coils', 'The same family as the one on the bench.'], tele: ['Single-cutaway plank', 'Two single coils and a bridge like an ashtray. Country, soul and rock.'], lp: ['Carved single-cut', 'Mahogany with two humbuckers. Thick and singing.'], sg: ['Thin double-cut', 'Light, fast and sharp-horned.'], off: ['Offset', 'Built for surf, adopted by indie bands.'], semi: ['Semi-hollow', 'Thin and airy, with a solid block down the middle. Blues, jazz and rock.'], vee: ['V shape', 'Hard to play sitting down.'], bass: ['Bass', 'Four strings, an octave lower.'] };

export const VIEWS = [['room', 'Whole room'], ['whole', 'The guitar'], ['controls', 'Pickups and controls'], ['bridge', 'Bridge'], ['head', 'Headstock'], ['back', 'Back and springs'], ['guard', 'Wiring'], ['explode', 'Pulled apart'], ['pedals', 'Pedals'], ['twin', 'Twin Reverb'], ['kat', 'Katana'], ['meter', 'Multimeter'], ['racks', 'Guitar racks']];

// labels for the exploded view: [group, words, part]
export const LABELS = [['strings', 'Strings', 'string'], ['guardIn', 'Pickguard', 'pickguard'], ['pu0', 'Neck pickup', 'pickup'], ['pu2', 'Bridge pickup', 'pickup'], ['body', 'Body', 'body'], ['bridge', 'Bridge', 'bridgeplate'], ['neck', 'Neck', 'neck'], ['switch', 'Five-way switch', 'switch'], ['pot0', 'Volume pot', 'volpot'], ['cap', 'Tone capacitor', 'cap'], ['block', 'Tremolo block', 'block'], ['spring2', 'Springs', 'springs'], ['jackplate', 'Jack', 'jack'], ['board', 'Fingerboard', 'fretboard'], ['tuner2', 'Tuners', 'tuner'], ['nut', 'Nut', 'nut'], ['truss', 'Truss rod', 'trussrod'], ['neckplate', 'Neck plate', 'neckplate'], ['backplate', 'Back plate', 'backplate'], ['claw', 'Spring claw', 'claw'], ['pu1', 'Middle pickup', 'pickup'], ['frets', 'Frets', 'fret'], ['saddle3', 'Saddles', 'saddle'], ['knob0', 'Knobs', 'knob'], ['arm', 'Tremolo arm', 'arm'], ['wires', 'Wiring', 'wire']];

/* ---------- guided amp sounds ---------- */
// set: what is put in place first. steps: [control, low, high, why]. Controls run 0 to 1.
export const RECIPES = [
  { id: 'twinclean', amp: 'twin', n: 'Sparkling clean', s: 'The sound the Twin is famous for. Funk, country, soul.', riff: 'funk', sw: 2, chain: [], base: { ch: 'vibrato', lo: 0, bright: 1, vol: .08, treble: .8, middle: .3, bass: .8, reverb: 0, intensity: 0 }, steps: [
    ['twin.vol', .28, .4, 'Set the volume first, because it changes everything after it. An 85 watt Twin stays clean up to about 4, and that is already loud. Stop before the peaks turn furry.'],
    ['twin.bass', .25, .45, 'Two 12 inch speakers make plenty of low end. Turn the bass down until the low strings are tight, not boomy.'],
    ['twin.treble', .5, .68, 'The bright switch already adds sparkle. Bring treble back until the pick attack is clear but not sharp.'],
    ['twin.middle', .45, .7, 'Fender amps are scooped in the middle. Without some mids you vanish when a band joins in.'],
    ['twin.reverb', .15, .32, 'Between 2 and 3 gives space. More than 4 washes out fast rhythm parts.']] },
  { id: 'twinblues', amp: 'twin', n: 'Edge of breakup blues', s: 'Clean when you play softly, growling when you dig in.', riff: 'lead', sw: 5, chain: ['drive'], ped: { drive: [.1, .5, .3] }, base: { ch: 'vibrato', lo: 0, bright: 0, vol: .15, treble: .5, middle: .4, bass: .6, reverb: 0, intensity: 0 }, steps: [
    ['twin.vol', .38, .5, 'Push the amp a little harder, so your loudest notes just start to bite.'],
    ['twin.middle', .6, .85, 'Mids are where a blues lead sings.'],
    ['twin.bass', .2, .42, 'An overdriven amp turns extra bass into mud. Keep it low.'],
    ['ped.drive.0', .15, .4, 'Keep the overdrive low. The pedal should nudge the amp, not replace it.'],
    ['ped.drive.2', .6, .85, 'Raise the level instead. A louder signal pushes the amp into breaking up by itself.'],
    ['twin.reverb', .2, .38, 'A little more reverb helps long bends hang in the air.']] },
  { id: 'twinsurf', amp: 'twin', n: 'Dripping surf', s: 'Spring reverb and tremolo, right up front.', riff: 'arp', sw: 1, chain: [], base: { ch: 'vibrato', lo: 0, bright: 1, vol: .1, treble: .5, middle: .5, bass: .4, reverb: .1, speed: .3, intensity: 0 }, steps: [
    ['twin.vol', .22, .34, 'Clean, with enough level to shake the springs.'], ['twin.treble', .62, .82, 'Bright, glassy and close to the bridge.'], ['twin.reverb', .5, .75, 'This time the reverb is the point. Listen for the drip on short notes.'], ['twin.speed', .45, .7, 'Set the tremolo speed to pulse with the song.'], ['twin.intensity', .3, .6, 'Then bring in the depth.']] },
  { id: 'twinjazz', amp: 'twin', n: 'Warm jazz', s: 'Round and dark, from the neck pickup.', riff: 'strum', sw: 5, tone: 5, chain: [], base: { ch: 'normal', lo: 1, nbright: 0, nvol: .1, ntreble: .8, nmiddle: .4, nbass: .7 }, steps: [
    ['twin.nvol', .28, .42, 'The Normal channel has no reverb. It is plain and direct.'], ['twin.ntreble', .2, .4, 'Take the top off. The guitar’s tone knob is already at 5.'], ['twin.nmiddle', .6, .85, 'Mids give chords their body.'], ['twin.nbass', .35, .55, 'Warm, but each chord note should stay clear.']] },
  { id: 'katclean', amp: 'kat', n: 'Studio clean', s: 'Tidy modern clean with a touch of chorus.', riff: 'arp', sw: 4, chain: [], base: { type: 'clean', vari: 0, gain: .8, vol: .3, bass: .7, middle: .3, treble: .4, booster: 0, mod: 0, fx: 0, delay: 0, reverb: 0, master: .1, power: 'w25' }, steps: [
    ['kat.gain', .2, .4, 'Gain sets how hard you hit the preamp. For clean, keep it low.'], ['kat.vol', .5, .72, 'Volume makes up the level after the gain stage without adding dirt.'], ['kat.master', .25, .45, 'Master is how loud the room gets. Set it last, and move it freely: the tone barely changes.'], ['kat.bass', .4, .56, 'Start tone knobs at noon and move them a little at a time.'], ['kat.treble', .5, .68, 'Add sparkle by ear.'], ['kat.mod', .15, .4, 'A little chorus widens picked chords.'], ['kat.reverb', .15, .35, 'Just enough to notice when you turn it off.']] },
  { id: 'katcrunch', amp: 'kat', n: 'Classic rock crunch', s: 'Open chords that bark. Roll the guitar volume back and it cleans up.', riff: 'rock', sw: 1, chain: [], base: { type: 'crunch', vari: 0, gain: .1, vol: .5, bass: .7, middle: .2, treble: .5, booster: 0, mod: 0, fx: 0, delay: 0, reverb: 0, master: .1, power: 'w25' }, steps: [
    ['kat.gain', .45, .65, 'Bring gain up until chords growl but you can still hear each string.'], ['kat.middle', .55, .78, 'Rock guitar lives in the middle. Resist the urge to scoop it.'], ['kat.bass', .3, .5, 'Leave the deep lows to the bass player.'], ['kat.treble', .45, .65, 'Enough edge to cut, not enough to hurt.'], ['kat.master', .3, .5, 'Now set how loud it is.'], ['kat.reverb', .08, .25, 'Keep it drier than you think. Reverb blurs fast riffs.']] },
  { id: 'katlead', amp: 'kat', n: 'Singing lead', s: 'Long sustain, with delay behind the notes.', riff: 'lead', sw: 5, chain: [], base: { type: 'lead', vari: 0, gain: .2, vol: .5, bass: .32, middle: .4, treble: .7, booster: 0, mod: 0, fx: 0, delay: 0, reverb: .1, master: .12, power: 'w25' }, steps: [
    ['kat.gain', .4, .62, 'Enough for notes to hang on. Past this, you add noise, not sustain.'], ['kat.middle', .6, .85, 'A strong middle puts the solo in front of the band.'], ['kat.treble', .35, .52, 'Take the fizz off the top.'], ['kat.delay', .2, .42, 'Echo fills the gaps between phrases. It should sit under the notes, not on top.'], ['kat.master', .32, .5, 'Solos want to be a little louder than rhythm.']] },
  { id: 'katmetal', amp: 'kat', n: 'Tight heavy rhythm', s: 'High gain that still punches. Try it in drop D.', riff: 'rock', tun: 'dropd', sw: 1, chain: ['drive'], ped: { drive: [.6, .5, .4] }, base: { type: 'brown', vari: 1, gain: 1, vol: .5, bass: .9, middle: .1, treble: .8, booster: 0, mod: 0, fx: 0, delay: 0, reverb: .4, master: .12, power: 'w25' }, steps: [
    ['kat.gain', .42, .62, 'Turn it down. Heavy records use less gain than you think, and palm mutes need the punch.'], ['kat.bass', .35, .55, 'Boomy at home becomes mud on stage.'], ['kat.middle', .4, .62, 'Scooped mids sound huge alone and vanish in a band.'], ['kat.treble', .45, .65, 'Bite, not hiss.'], ['ped.drive.0', 0, .15, 'An overdrive in front, with its drive near zero, trims flabby bass before the amp.'], ['ped.drive.2', .65, .9, 'And its level high, to push the front end.'], ['kat.reverb', 0, .12, 'Almost none.'], ['kat.master', .3, .5, 'Now make it loud.']] },
];

/* ---------- guides ---------- */
// each page: [title, words, button text, action]
export const GUIDES = [
  { id: 'how', n: 'How a Strat makes its sound', s: 'From fingers to speaker in five steps', p: [
    ['The string', 'Pluck a string and it swings from side to side. Where you pluck matters: near the bridge is thin and bright, near the neck is round and soft. Try both.', 'Show me the strings', 'view:controls'],
    ['The pickup', 'Under the strings sit magnets wrapped in wire. The steel string disturbs their field and makes a small voltage, a tenth of a volt or so. The bridge pickup hears a bright slice of the string, the neck pickup a mellow one.', 'Compare neck and bridge', 'cmp:sw'],
    ['The controls', 'The switch picks a pickup, then the volume and tone pots shape it. Even at 10 they load the pickup slightly, which is part of the sound.', 'Look at the wiring', 'view:guard'],
    ['The cable', 'A long cable behaves like a small capacitor and dulls the treble. Players used to choose curly leads for that reason.', 'Swap parts', 'mode:parts'],
    ['The amp', 'The amp does far more than make it loud. Its tone controls, its speakers and the way it distorts are half of the sound.', 'Go to the amps', 'mode:rig']] },
  { id: 'meter', n: 'Use a multimeter', s: 'Three settings find almost any fault', p: [
    ['Resistance, Ω', 'Measures how hard it is for current to pass. A Strat pickup reads 5.5 to 7 kΩ. OL means open line, so there is no path at all.', 'Pick up the meter', 'meter:ohm'],
    ['Continuity, the beep', 'Beeps when two points are joined. Use it to check wires and solder joints, and to hunt for shorts between hot and ground.', 'Set it to beep', 'meter:cont'],
    ['Capacitance, nF', 'Checks the tone capacitor. The reading should be within about 10% of the printed value.', 'Set it to capacitance', 'meter:cap'],
    ['Work from the outside in', 'Measure at the jack first. If that reads right, the whole chain behind it is fine. If not, move back one joint at a time until the reading changes. The fault is there.', 'Start the first repair', 'job:jack'],
    ['Two golden rules', 'Unplug the guitar from the amp before you measure or solder. And never poke around inside a valve amp: it stores hundreds of volts even when it is switched off.', null, null]] },
  { id: 'gauge', n: 'Choose strings', s: 'What gauge really changes', p: [
    ['Tension', 'A heavier string needs more pull to reach the same note. A set of 9s pulls with about 85 pounds, 10s about 104, 11s about 118. You feel that in every bend.', 'Compare gauges', 'mode:strings'],
    ['Sound', 'Heavier strings move more metal over the magnets, so they are louder, with firmer lows. Lighter strings are snappier, and drift sharp when you hit them hard.', 'Hear 9s, then 12s', 'cmp:gauge'],
    ['Match the tuning', 'Tune lower and the strings go slack. Go up one gauge for each whole step you drop, and the feel stays about the same.', 'Try a low tuning', 'mode:strings'],
    ['After you change', 'A new gauge pulls differently on the neck and the tremolo springs. Check relief, float, height and intonation again, in that order.', 'See the setup jobs', 'mode:repair']] },
  { id: 'tune', n: 'Tunings for rock and blues', s: 'New sounds without a new guitar', p: [
    ['Half a step down', 'Same shapes, a semitone lower. The strings relax, bends come easily and singers thank you.', 'Tune to it', 'tun:half'],
    ['Drop D', 'Only the low E changes. One finger across three strings plays a power chord.', 'Tune to it', 'tun:dropd'],
    ['Open G', 'Strum with no fingers for a G chord. The home of slide blues, and of a lot of famous rock rhythm parts.', 'Tune to it', 'tun:openg'],
    ['Open D and open E', 'The same shapes, a tone apart. Big ringing major chords for bottleneck.', 'Tune to it', 'tun:opend'],
    ['Cross-note', 'Open D with a flat third. Dark and lonesome, from the Mississippi hill towns.', 'Tune to it', 'tun:crossd'],
    ['Back home', 'Return to standard, and always tune up to a note, never down to it. That way the gears hold.', 'Standard tuning', 'tun:std']] },
  { id: 'order', n: 'Pedal order', s: 'Why it matters what goes first', p: [
    ['Tuner first', 'It wants the cleanest signal it can get, and it mutes everything after it.', 'See the pedals', 'view:pedals'],
    ['Then wah and fuzz', 'Wah before distortion sounds vocal. Wah after it sounds like a wild filter sweep. Many old fuzz circuits only behave when plugged straight into the guitar.', 'Wah into distortion', 'chain:wah,dist'],
    ['Overdrive and distortion', 'Low gain into high gain. The first pushes the second harder, for more sustain without more knobs.', 'Overdrive into distortion', 'chain:drive,dist'],
    ['Swap them and listen', 'There are no rules, only habits. Put the wah last and hear how different it is.', 'Distortion into wah', 'chain:dist,wah'],
    ['Reverb and delay last', 'Echoes of a distorted note are clear. A distorted echo is a mess. That is why amps put reverb after the gain.', 'Go to the rig', 'mode:rig']] },
  { id: 'gain', n: 'Set amp levels', s: 'Gain, volume and the room', p: [
    ['Every stage has a level', 'Guitar, pedals, preamp, power amp, speaker. Each one can stay clean or be pushed. A good sound means choosing which one does the work.', 'Open the rig', 'mode:rig'],
    ['Gain is not loudness', 'On the Katana, gain drives the preamp and master sets how loud it is. The Twin has no master, so one volume knob does both.', 'Set up the Katana', 'recipe:katcrunch'],
    ['Start flat', 'Put the tone knobs at noon. Cut what bothers you before you boost what you like.', 'Set up the Twin', 'recipe:twinclean'],
    ['Watch your ears', 'About 75 dB is a comfortable level at home. A band rehearses at around 95 dB, and at 100 dB hearing damage starts within about 15 minutes. Wear plugs.', null, null],
    ['Check in context', 'A tone that sounds perfect alone is often too bassy, too bright and too wet in a band. When in doubt: less bass, less reverb, more middle.', 'Try the check', 'mode:rig']] },
  { id: 'setup', n: 'The setup, in order', s: 'Each step changes the next', p: [
    ['1. New strings, tuned', 'Set up with the strings and the tuning you will really use.', 'Fit new strings', 'job:restring'], ['2. Neck relief', 'A slight forward bow gives the strings room to swing.', 'Set the relief', 'job:relief'], ['3. Tremolo float', 'Balance the springs against the strings.', 'Set the float', 'job:float'], ['4. String height', 'Low enough to be easy, high enough to ring.', 'Set the action', 'job:action'], ['5. Pickup height', 'Even out the volume between the pickups.', 'Set the pickups', 'job:puh'], ['6. Intonation', 'Last of all, because everything above moves it.', 'Set the intonation', 'job:inton']] },
];
