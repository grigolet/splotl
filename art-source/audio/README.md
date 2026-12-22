# Sound of Splotl

Everything in `prototype/audio/` is made here. Nobody who built it could hear it: takes were chosen by measuring (`checks/audio.py`), by comparing them with their description (a CLAP model, run locally), and the voices by letting a speech recogniser write down what it heard. **Someone should listen to it once.**

| File | What it does |
|---|---|
| `orders.py` | What was asked for: every prompt, voice, line and length |
| `fal.py`, `get.py`, `again.py` | Buy missing takes. `get.py voice nyra.ult0 +1` buys one more take. Stops at $1.80 in total. `DRY=1` only shows the price |
| `music.py` | Finds and cuts the loops, brings fight and rage to the same speed |
| `build.py` | Chooses takes, trims, equalises, sets the loudness, writes `prototype/audio/`. `build.py fx` leaves the music alone |
| `raw/` | The bought effects and voices as they came. Music originals (22 MB) are not in the project: `~/.local/share/splotl-tools/audio-raw/music` |

Rebuild: `. ~/.local/share/splotl-tools/env.sh`, then `RAW=<folder with fx, voice, music> ~/.local/share/splotl-tools/v/bin/python build.py`, then `checks/audio.py -v`. Python needs numpy, scipy, soundfile, imageio-ffmpeg. The key is read from the file named in `FAL_KEY_FILE` at run time.

## Models
- Effects: `fal-ai/elevenlabs/sound-effects/v2`, prompt influence .5. Asking for "deep sub-bass" gave sounds under 60 Hz that a phone cannot play, so the second round (`AGAIN`, files `.b0` and up) asks for loud, punchy sounds.
- Voices: `fal-ai/elevenlabs/tts/eleven-v3`. Ilvara: Alice. Nyra: Sarah. Lumi: Lily. Rhea: Jessica. Oren: George. Tali: Matilda.
- Music: `fal-ai/minimax-music/v2.6`, instrumental, one take per track.

## Files in the game
- `fx.mp3` and `voice.mp3` are long strips, `index.json` says where each sound is (`[start, length]`, several entries are variations). Both strips begin with a click at .1 s: browsers put different amounts of silence in front of an mp3, `sound.js` finds the click and corrects it.
- Music files carry .25 s of the loop before and after it, so the loop has no gap in any browser. Fight and rage run at the same speed, the change happens on the bar.
- Loudness: each effect has its own target in `build.py` (`USE`): the more often it plays, the quieter. Lows that a phone cannot play are turned down and get overtones.

## Add a sound
Add a line to `FX` in `orders.py`, run `get.py fx <name>`, add takes, loudness and length to `USE` in `build.py`, run `build.py fx` and `checks/audio.py`. Then `sfx('<name>')` works. Settings such as the most at once are in `SFX` in `sound.js`, only needed when they differ from the usual.
