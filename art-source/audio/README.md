# Sound of Splotl

Everything in `prototype/audio/` is made here. Nobody who built it could hear it: takes were chosen by measuring (`checks/audio.py`), by comparing them with their description (a CLAP model, run locally), and the voices by letting a speech recogniser write down what it heard. **Someone should listen to it once.**

| File | What it does |
|---|---|
| `orders.py` | What was asked for: every prompt, voice, line and length |
| `fal.py`, `get.py`, `again.py` | Buy missing takes. `get.py voice nyra.ult0 +1` buys one more take, `again.py day +2` two more of a later effect. Stops at $4.20 in total (`LIMIT`). `DRY=1` only shows the price |
| `music.py` | Finds the beat and the "one", cuts loops of whole bars, adds the extra drums and edge of `rage`, turns the lows down for phones |
| `build.py` | Chooses takes, trims, equalises, tightens the voices, puts `reed`, `facet` and `gohit` together, sets the loudness, writes `prototype/audio/`. `build.py fx` leaves the music alone |
| `raw/` | The bought effects and voices as they came. Music originals are not in the project: `~/.local/share/splotl-tools/audio-raw/music` |

Rebuild: `. ~/.local/share/splotl-tools/env.sh`, then `RAW=<folder with fx, voice, music> ~/.local/share/splotl-tools/v/bin/python build.py`, then `checks/audio.py -v`. Python needs numpy, scipy, soundfile, imageio-ffmpeg. The key is read from the file named in `FAL_KEY_FILE` at run time.

## Models
- Effects: `fal-ai/elevenlabs/sound-effects/v2`, prompt influence .5. Asking for "deep sub-bass" gave sounds under 60 Hz that a phone cannot play, so the second round (`AGAIN`, files `.b0` and up) asks for loud, punchy sounds.
- Voices: `fal-ai/elevenlabs/tts/eleven-v3`. Announcer: Charlie. Ilvara: Alice. Nyra: Sarah. Lumi: Lily. Rhea: Jessica. Oren: George. Tali: Matilda.
- Music: `fal-ai/lyria3/pro` ($0.08 a take). It keeps the tempo it is asked for exactly: fight and rage 172, stage 145, menu 105 beats per minute. (`minimax-music/v2.6`, used before, missed it by 10.) Every "rage" it made was only as dense as the fight, so `music.harder` puts double-time drums, distortion and treble on top.

## Voices
- Words per hero: `enter` 4 (under .8 s), `skill` 3, `ult` 4, `fall` 3, `hurt` 3, `dodge` 1, `win` 1.
- **Lines with a name in them:** `skill0` (name of the skill), `ult1` and `ult2` (name of the ultimate), the same numbers for every hero. `ult0` is a pure battle cry, `skill1`, `skill2` and `ult3` are other words. If a name changes, put `'ult1'` or `'rhea.ult1'` into `SKIPLINE` in `sound.js`: nothing has to be built again.
- Announcer: `call.three two one go victory time defeated clear record`, played by `announce(word)`.
- Who may interrupt whom: announcer, then ultimate and fall, victory, entering line, skill, grunts. Every swap speaks. A skill pressed right after a swap waits for the entering line.
- `voice()` in `build.py` shortens pauses, speeds long lines up a little without changing the pitch, and adds edge.

## Files in the game
- `fx.mp3` and `voice.mp3` are long strips, `index.json` says where each sound is (`[start, length]`, several entries are variations). Both strips begin with a click at .1 s: browsers put different amounts of silence in front of an mp3, `sound.js` finds the click and corrects it.
- Music files carry .25 s of the loop before and after it, so the loop has no gap in any browser. Fight and rage run at the same speed, the change happens on the bar. Both begin on a "one".
- Loudness: each effect has its own target in `build.py` (`USE`): the more often it plays, the quieter. Lows that a phone cannot play are turned down and get overtones.

## Add a sound
Add a line to `NEW` in `orders.py`, run `again.py <name>`, add takes, loudness and length to `USE` in `build.py`, run `build.py fx` and `checks/audio.py`. Then `sfx('<name>')` works. Settings such as the most at once are in `SFX` in `sound.js`, only needed when they differ from the usual.
