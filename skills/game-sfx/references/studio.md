# Game SFX Studio

The [web studio](https://sar1241.github.io/game-sfx-skill/) and `scripts/studio.js` share a renderer. Create a preset JSON first. Keep all fields, use ordinary JSON numbers and booleans, and do not add paths, URLs or code. Upload the edited JSON via the folder button on the website. No installation is required on the web.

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

Layers use `type` from the renderer's names table, `pitch` in semitones (−24 to +24), `gain` (0–100), `pan` (−100 left to +100 right), `muted` and `reverse` booleans. Set `start` as a percentage of the cue (0–95) and `span` as a percentage of remaining time (5–100). For `sine`, `triangle`, `square` or `noise`, set `hz` and `endHz` between 30 and 12000. Keep both fields for all other types.

For example, use the `slash` preset, reduce the steel layer gain for a cloth weapon, or add a `bass` layer at 20% for a heavy blade. Use the full JSON for exact settings. A seed alone does not store the randomized slider values.

The CLI outputs 48 kHz 24-bit WAV. Keep the Studio JSON under 64 KiB. The browser and CLI should sound alike at the same settings. Different JavaScript runtimes may round individual samples differently.
