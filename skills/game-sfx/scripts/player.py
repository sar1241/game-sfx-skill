"""Bundle WAVs and peak envelopes with an offline Web Audio player."""

import base64
import json
from pathlib import Path

import numpy as np


def build(folder, plan, files, read_wav):

    labels = {c["name"]: c.get("label", c["name"]) for c in plan["cues"]}
    tracks = []
    for record in files:
        name = record["file"]
        wav = folder / name
        x = np.max(np.abs(read_wav(wav)), axis=1)
        peaks = np.maximum.reduceat(x, np.linspace(0, len(x), 76, endpoint=False, dtype=int))
        tracks.append(
            {
                "name": record["cue"],
                "label": labels[record["cue"]],
                "file": name,
                "url": "data:audio/wav;base64," + base64.b64encode(wav.read_bytes()).decode(),
                "wave": np.rint(100 * peaks / x.max()).astype(int).tolist(),
                "channels": record["channels"],
                "seconds": record["frames"] / 48000,
                "loop": record["loop"],
            }
        )
    skill = Path(__file__).resolve().parents[1]
    template = (skill / "assets/player.html").read_text(encoding="utf-8")
    # The player can be shared as a standalone copy of the software.
    license_text = (skill / "LICENSE").read_text(encoding="utf-8")
    data = json.dumps(tracks, ensure_ascii=True, separators=(",", ":")).replace("<", r"\u003c")
    (folder / "listen.html").write_text(
        template.replace("/*TRACKS*/[]", data) + f"\n<!-- Player code\n{license_text}-->\n",
        encoding="utf-8",
    )
