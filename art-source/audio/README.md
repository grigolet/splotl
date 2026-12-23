# Sound of Splotl

Everything in `prototype/audio/` is made here. Nobody who built it could hear it: takes were chosen by measuring (`checks/audio.py`), by comparing them with their description (a CLAP model, run locally), and the voices by letting a speech recogniser write down what it heard. **Someone should listen to it once.**

| File | What it does |
|---|---|
| `orders.py` | What was asked for: every prompt, voice, line and length |
| `fal.py`, `get.py`, `again.py` | Buy missing takes. `get.py voice nyra.ult0 +1` buys one more take, `again.py day +2` two more of a later effect. `get.py line` buys the prologue lines. Stops at $9.00 in total (`LIMIT`). `DRY=1` only shows the price |
| `music.py` | Finds the beat and the "one", cuts loops of whole bars, adds the extra drums and edge of `rage` and the anvils and monks of `foundry`, turns the lows down for phones |
| `build.py` | Chooses takes, trims, equalises, tightens the voices, puts `reed`, `facet` and `gohit` together, sets the loudness, writes `prototype/audio/`. Without names it builds everything, with names only these parts: `build.py fx`, `voice`, `lines`, `music`, `music foundry`. `loops` cuts the loops anew |
| `ear.py` | Compares takes: `words` (speech recogniser), `match` (effect against its description), `music`. Runs on this machine with `~/.local/share/splotl-tools/ear/bin/python` |
| `raw/` | The bought effects and voices as they came. Music originals are not in the project: `~/.local/share/splotl-tools/audio-raw/music` (`~/.local/share/splotl-tools/raw14` is a ready `RAW` folder made of links to both) |

Rebuild: `. ~/.local/share/splotl-tools/env.sh`, then `RAW=<folder with fx, voice, line, music, loops> ~/.local/share/splotl-tools/v/bin/python build.py`, then `checks/audio.py -v`. Python needs numpy, scipy, soundfile, imageio-ffmpeg. The key is read from the file named in `FAL_KEY_FILE` at run time.

## Models
- Effects: `fal-ai/elevenlabs/sound-effects/v2`, prompt influence .5. Asking for "deep sub-bass" gave sounds under 60 Hz that a phone cannot play, so the second round (`AGAIN`, files `.b0` and up) asks for loud, punchy sounds.
- Voices: `fal-ai/elevenlabs/tts/eleven-v3`. Announcer: Charlie. Ilvara: Alice. Nyra: Sarah. Lumi: Lily. Rhea: Jessica. Oren: George. Tali: Matilda.
- Music: `fal-ai/lyria3/pro` ($0.08 a take). It keeps the tempo it is asked for exactly: fight and rage 172, stage 145, menu 105 beats per minute. (`minimax-music/v2.6`, used before, missed it by 10.) Every "rage" it made was only as dense as the fight, so `music.harder` puts double-time drums, distortion and treble on top.

## Music by place
`LEVELS[id].music` names the track of a place; without it a stage plays `stage`. A boss in it plays `fight`, `g.track` overrides everything. Each file is fetched when it is needed; two tracks at most stay in memory (menu and the present one, for a fight also `rage`).

| Track | For | Speed | Character | Take |
|---|---|---|---|---|
| `stage` | 1, the usual | 145 | funky breakbeat rock | stage.n1 |
| `causeway` | 2, lantern market | 150 | oud, hurdy-gurdy, hand percussion over the drums | causeway.n2 |
| `foundry` | 3, furnace | 166 | the darkest and heaviest | foundry.n1, slowed from 172 (and so deeper), anvils and a low choir laid over it by `music.forge` |
| `ramparts` | 4, night castle | 162 | fast strings, horns | ramparts.n1 |
| `gate` | 5, before the boss | 140 | half-time, brooding | gate.n1 |
| `blitz` | 60 s, chapter 1 | 180 | hardcore punk and rave breakbeat, climbing synth lead | blitz.n1 |
| `blitz2` | 60 s, chapter 2 | 160 | hard techno with metal guitars | blitz2.n1 |
| `prologue` | first morning | 120 | 20 s sparse with bells and lute, played once (`intro` in index.json), then the loop | prologue.n1 |

The generator misses the asked tempo by up to 6 beats: measure over a wide range before entering a speed in `CUT`.

## Voices
- **`pick`**, a calm line when a hero is opened in the menu (`CALM` in `orders.py`, takes in `PICKED` in `build.py`). Its loudest moment is as loud as the loudest moment of the menu music at the usual sliders (-22 before the sliders), and `heroSpeaks` follows the music slider down. The music does not step back. The fierce lines of round 15 (`PICK`) ended in shouts that sounded acted.
- **`cry`**, a cry of rage without words for the ultimate (`CRY` in `orders.py`, takes in `CRIES`). Made by the model for sound effects: CLAP hears "a furious warrior screaming a battle cry" at .40 to .48, against .04 to .32 for most cries of the speaking voices. `say('ult')` plays a cry two times out of three, else `ult`.
- Words per hero: `enter` 4 (under .8 s), `skill` 3, `ult` 1 (of 4 bought, `DROP`), `fall` 3, `hurt` 3, `dodge` 1, `win` 1.
- **Lines with a name in them:** `skill0` (name of the skill), the same number for every hero. If a name changes, put `'skill0'` or `'rhea.skill0'` into `SKIPLINE` in `sound.js`: nothing has to be built again.
- Announcer: `call.three two one go victory time defeated clear record`, played by `announce(word)`.
- Who may interrupt whom: announcer, then ultimate and fall, victory, entering line, skill, grunts. Every swap speaks. A skill pressed right after a swap waits for the entering line.
- `voice()` in `build.py` shortens pauses, speeds long lines up a little without changing the pitch, and adds edge.

- **Prologue:** `LINES` in `orders.py`, takes in `raw/line`, chosen in `SAID` in `build.py`. Spoken, no edge added. `preloadLines()` fetches `lines.mp3` (also before the first tap), `sayLine('rhea_1')` speaks and returns the seconds, 0 when it cannot. (The name `line` was taken by `menu.js`.) `rhea_4` is the cry of her skill, out of `voice.mp3`. A line silences the heroes, nobody but the announcer interrupts it.

## Files in the game
- `lines.mp3` holds the lines of the prologue, with the same click in front.
- `mob_gallop` is one piece of 1.32 s (`loops` in index.json). Call `sfx('mob_gallop')` every frame while the horse runs: the next one starts when the last is over.
- `fx.mp3` and `voice.mp3` are long strips, `index.json` says where each sound is (`[start, length]`, several entries are variations). Both strips begin with a click at .1 s: browsers put different amounts of silence in front of an mp3, `sound.js` finds the click and corrects it.
- Music files carry .25 s of the loop before and after it, so the loop has no gap in any browser. Fight and rage run at the same speed, the change happens on the bar. Both begin on a "one".
- Loudness: each effect has its own target in `build.py` (`USE`): the more often it plays, the quieter. Lows that a phone cannot play are turned down and get overtones.

## Add a sound
Add a line to `NEW` in `orders.py`, run `again.py <name>`, add takes, loudness and length to `USE` in `build.py`, run `build.py fx` and `checks/audio.py`. Then `sfx('<name>')` works. Settings such as the most at once are in `SFX` in `sound.js`, only needed when they differ from the usual.
