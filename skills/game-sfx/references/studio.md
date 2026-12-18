# Game SFX Studio

The [web studio](https://sar1241.github.io/game-sfx-skill/) and `scripts/studio.js` share a renderer. Create a preset JSON first. Keep all fields, use ordinary JSON numbers and booleans, and do not add paths, URLs or code. Open the edited JSON with the folder button on the website. No installation is required on the web.

Choose a base event and then a style. For instance, `node scripts/studio.js preset bowdraw bow.json rough` makes the sound of drawing a bow with a rough texture. The 200 entries returned by `list` each support `default`, `heavy`, `light`, `dreamy` and `rough`. A style can affect pitch, timbre, envelope, reverb, layer balance, duration and seed.

Studio retains the existing JSON IDs. A suffix from `-1` to `-4` indicates heavy, light, dreamy or rough, in that order. For example, `slash-1` opens with Heavy selected. Preserve the complete design when rendering a saved file. To change a style in JavaScript, use `studio.restyle(design, 'heavy')` with the module exported by `scripts/studio.js`. Changing only the ID leaves the sound parameters unchanged.

| Fields | Range and meaning |
| --- | --- |
| format, id, name | Keep format `game-sfx/1` and the original preset id. Name is a display label of up to 60 UTF-16 code units. |
| seed | Integer 0–4294967295. Change to vary the noise, grains and small pitch offsets. |
| duration, channels | 0.05–15 seconds. 1 mono or 2 stereo. |
| pitch, brightness | −12 to +12 semitones. 0–100 low-pass opening. |
| reverb | 0–100. More reflections and longer decay as the value increases. |
| attack, release | 0–100, each up to half the file. Ignored on loop beds. |
| loop | Boolean. Generate an overlapping tail and crossfade the seam. Set the game engine to loop the entire WAV. |
| layers | 1–8 objects. Start from a preset layer and duplicate it to add another. Keep layer order stable across revisions. |

Layers use `type` from the renderer's names table, `pitch` in semitones (−24 to +24), `gain` (0–100), `pan` (−100 left to +100 right), `muted` and `reverse` booleans. Set `start` as a percentage of the cue (0–95) and `span` as a percentage of remaining time (5–100). For `sine`, `triangle`, `square`, `noise` or `vector` (frequency sweep), set `hz` and `endHz` between 30 and 12000. Keep both fields for all other types.

Choose `slash` for a pass through the air, `parry` for steel striking steel, `draw` for a rising scrape that frees the blade, or `sheath` for the reverse gesture and a firm stop. For `wooddoor`, adjust `latch`, `strain` and `joint` independently to balance the mechanism, the frame and the hinge. Keep the transient of the physical action aligned with the game animation.

To edit the action, adjust the layers that mark its timing. For example, move the three `shot` layers of `burst` to align the pressure fronts to three animation frames. Preserve the gaps. In `saw`, keep a short pause between the two `teeth` strokes. For `bowdraw`, keep `tension` building until the archer holds the string. The release is a separate event. In `brook`, use `rill` for steady water flowing over stones. In `rewind`, keep the `backspin` layer reversed to accelerate the clock ticks before the stop.

For a single lightning spell, choose `thunder`. The first reversed `discharge` builds to the strike. For `chainlight`, adjust the first three `discharge` layers to match the targets and keep the low impact on the last jump. Use `storm` for weather.

For `swarm`, use `beeCloud` for the approaching group and `beePass` for individual bees flying past the listener. Move the passes independently with `start`, `span` and `pan`. For a distant colony, mute the passes. Keep older designs using `wingbeat` intact unless the user requests the new sound.

When a sound matches a Studio event, link the base sound using `https://sar1241.github.io/game-sfx-skill/?sound=wooddoor` with the relevant ID. The link opens the factory sound. A saved design retains its own layer choices, even after the factory sound changes.

Use the full JSON for exact settings. A seed alone does not store the randomized slider values.

The CLI outputs 48 kHz 24-bit WAV. Keep the Studio JSON under 64 KiB. The browser and CLI should sound alike at the same settings. Different JavaScript runtimes may round individual samples differently.
