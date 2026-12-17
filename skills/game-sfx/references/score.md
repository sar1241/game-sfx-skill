# Designing sounds with Game SFX

## Voice palette

Each voice synthesizes a new stereo signal. Durations below are useful starting points in seconds. Durations control envelopes, movement and event spacing. A longer time does not automatically lower pitch.

| Voice | Starting length | Sound and use |
| --- | --- | --- |
| `click` | 0.07–0.15 | Wooden detent, key press, light attack |
| `confirm`, `cancel` | 0.22–0.45 | Two rounded notes, rising fifth or falling fourth |
| `coin`, `reward` | 0.45, 1.4 | Bright octave or five-note ascending flourish |
| `wood`, `grass`, `gravel` | 0.24–0.44 | Heel, toe, then resonant plank, blades or loose grit |
| `whoosh` | 0.18–0.62 | Moving air and a falling whistle, strongest near 40% |
| `hit` | 0.24–0.55 | Crack, downward pitch bend, scattered debris |
| `clang` | 0.4–1.1 | Beating inharmonic metal partials and a scrape |
| `laser`, `blast` | 0.45, 1.6 | Harmonic sweep with echoes, or impact with rumble |
| `bubble`, `splash` | 0.23, 0.7 | Rising air cavity resonances with droplets |
| `ice`, `heal` | 1.1–2.1 | Breaking crystal, or rising chord and scattered chimes |
| `rain`, `surf`, `wind`, `fire` | 6–24 | Diffuse stereo beds with drops, swells, gusts or embers |
| `tone`, `noise` | 0.02–30 | Custom sinusoid or band-limited texture, see curves below |

## Score fields

Write strict JSON. The top level has an optional unsigned 32-bit integer `seed` (default 1) and a `cues` array of 1–128 objects. Extra fields fail validation. See [a working score](../assets/example.json).

| Cue field | Meaning |
| --- | --- |
| `name`, `label` | Required unique file stem matching `[a-z][a-z0-9_]{0,59}`. Optional display label in any language. |
| `duration`, `loop` | Required seconds from 0.04 to 30. Set `loop` to true for loops from 0.5 to 30 s. |
| `layers` | Required array of 1–32 layer objects in stable order. |
| `variants`, `channels` | 1–16 takes (default 1), mono 1 or stereo 2 (default). |
| `space` | 0–1 amount of early reflections and diffuse tail, default dry. Leave room in the cue for decay. |
| `peak_db` | Estimated 4× oversampled peak ceiling from −24 to −1 dB, default −3. |
| `rms_db` | Active RMS target from −42 to −10 dBFS, default −18 (−23 on loops). The ceiling wins. |

| Layer field | Meaning |
| --- | --- |
| `voice` | Required name from the palette. |
| `at`, `duration` | Start in seconds (default 0), length in seconds (default remaining time), minimum 0.02. Fit inside the cue before jitter. |
| `jitter_ms` | Random start shift up to ±100 ms (default 0). Keep it below available margins. |
| `gain_db` | Relative layer level from −60 to +12 dB after individual peak normalization. To adjust the whole sound use cue targets. |
| `pitch` | −12 to +12 semitones, fractional values allowed. |
| `pan`, `reverse` | Stereo balance from −1 to 1, default center. Optional boolean time reversal before filters. |
| `highpass`, `lowpass` | Optional cutoffs in Hz. High-pass from 20 to 18000, low-pass above it and at most 20000. |

## Custom curves

Both custom voices require `env` with 2–128 increasing time/value pairs. Time is a fraction of layer length from 0 to 1 inclusive, values are linear amplitude from 0 to 1. Values between points are interpolated linearly. Each layer's peak is normalized, so use `gain_db` for relative loudness.

- `tone` requires `hz` with the same time rules. Frequency is 20–20000 Hz, at most 20000 Hz after transposition. Stack quieter partials at 2× and 3× for a pitched body, or 1.48× and 2.61× with independent decays for metal.
- `noise` requires `band` as [low, high] in Hz from 20 to 20000. Keep the shifted upper edge at or below 21000 Hz. Offset overlapping bands in time to simulate motion.

A short pneumatic latch with an air leak and a sliding piston can be built entirely from curves.

```json
{"seed":32,"cues":[{"name":"latch","duration":0.32,"channels":1,"layers":[
  {"voice":"noise","band":[1800,7800],"duration":0.26,"env":[[0,0],[0.04,1],[0.48,0.45],[1,0]],"gain_db":-6},
  {"voice":"tone","at":0.045,"hz":[[0,490],[0.22,183],[1,98]],"env":[[0,0],[0.07,1],[0.45,0.18],[1,0]]},
  {"voice":"noise","at":0.146,"duration":0.054,"band":[470,3100],"env":[[0,1],[0.2,0.26],[1,0]]}
]}]}
```

## Review

- Design around the game clock. Contact on frame 9 at 60 fps means 0.15 s. Start a 0.34 s whoosh at 0, a hit at 0.15, a quieter ring at 0.153. Avoid adding leading silence to button presses.
- For small speakers, support bass with an audible 180–700 Hz body. Reduce the deepest layer before raising overall volume. For harsh fatigue in repeated UI, lower the bright layer 3–6 dB or filter it near 5–8 kHz.
- For repetition, change the seed to explore a different set. Keep the cue name, layer order, seed and variant index stable to retain the same random streams during edits. Separate outputs made only of fixed sine curves may differ solely by dither. Use a noise layer or jitter for audible differences.
- Active RMS uses 20 ms blocks within 30 dB of the strongest block. This is a mixing aid. Compare by ear at the actual trigger cadence. Test for masking, clipped tails and phase cancellation in mono.
- A loop renders up to 350 ms extra and folds it onto the start with an equal-power crossfade. Prefer stationary beds with layers reaching the end. Place timed accents away from the seam. The manifest's boundary step compares the last and first sample. The check flags anomalous jumps but cannot judge the rhythm of a repetition.
- Enable full-file looping in the game engine. No loop markers are embedded. Try a runtime shuffle bag for footsteps. Avoid applying spatialization twice. Convert compressed game copies from masters and test loop joins after decoding.


Keep Python scores below 2 MiB and labels at most 256 characters. Split batches above 1 GiB of PCM or 64 MiB when embedding the player.
