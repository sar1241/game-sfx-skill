#!/usr/bin/env python3
"""Create a local game audio pack from a JSON score, or check exported files."""

import argparse
import hashlib
import json
import platform
import shutil
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np
import scipy
from design import RATE, active_level, db, render, rms, rng_for, true_peak, validate
from voices import VOICES


def write_wav(path, x, rng):
    """Quantize with TPDF dither, then pack signed little-endian 24-bit PCM."""
    scaled = x * 8388608 + rng.random(x.shape) - rng.random(x.shape)
    samples = np.rint(scaled).astype("<i4")
    packed = np.ascontiguousarray(samples).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(str(path), "wb") as out:
        out.setparams((x.shape[1], 3, RATE, 0, "NONE", "not compressed"))
        out.writeframes(packed)
    # RIFF chunks are word aligned even with an odd count of mono frames.
    if len(packed) % 2:
        with path.open("r+b") as out:
            size = out.seek(0, 2)
            out.write(b"\0")
            out.seek(4)
            out.write((size - 7).to_bytes(4, "little"))


def read_wav(path):
    with wave.open(str(path), "rb") as wav:
        c, w, hz, n, _, _ = wav.getparams()
        if c not in (1, 2) or w != 3 or hz != RATE or n < 16 or n > RATE * 30:
            raise ValueError(f"expected 48 kHz 24-bit mono or stereo PCM, up to 30 s: {path}")
        data = wav.readframes(n)
    if len(data) != n * c * w:
        raise ValueError(f"incomplete PCM data: {path}")
    buf = np.frombuffer(data, dtype="u1").reshape(-1, 3).astype(np.int32)
    pcm = (buf[:, 0] << 8) | (buf[:, 1] << 16) | (buf[:, 2] << 24)
    return pcm.reshape(n, c) / 2147483648


def digest(path):
    fingerprint = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(65536), b""):
            fingerprint.update(block)
    return fingerprint.hexdigest()


def load_json(path, limit):
    if not path.is_file():
        raise ValueError("expected a regular file")
    with path.open("rb") as stream:
        raw = stream.read(limit + 1)
    if len(raw) > limit:
        raise ValueError("JSON input too large, split the design into smaller batches")
    return json.loads(raw.decode("utf-8-sig"))


def audit(path, loop=False):
    x = read_wav(path)
    peak = true_peak(x, loop)
    dc = float(np.max(np.abs(x.mean(axis=0))))
    boundary = float(np.max(np.abs(x[-1] - x[0])))
    issues = []
    if peak < 0.0001:
        issues.append("near silent")
    if peak > 0.892:
        issues.append("less than 1 dB headroom")
    if dc > 0.005:
        issues.append("DC offset")
    if loop:
        # Compare a wrap to the range of ordinary adjacent-sample changes.
        normal = np.percentile(np.abs(np.diff(x, axis=0)), 99.9)
        if boundary > max(0.001, normal * 1.75):
            issues.append("unusual seam step")
    elif np.max(np.abs(x[[0, -1]])) > 0.00001:
        issues.append("nonzero endpoint")
    return {
        "file": path.name,
        "sha256": digest(path),
        "frames": len(x),
        "channels": x.shape[1],
        "loop": loop,
        "peak_dbtp_est": db(peak),
        "active_rms_dbfs": db(active_level(x)),
        "rms_dbfs": db(rms(x)),
        "dc_max": round(dc, 8),
        "boundary_step": round(boundary, 8),
        "issues": issues,
    }


def save_json(path, data):
    path.write_text(
        json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8"
    )


def check_pack(folder):
    manifest = load_json(folder / "manifest.json", 4 * 1024**2)
    records = {entry["file"]: entry for entry in manifest["files"]}
    paths = sorted(folder.glob("*.wav"))
    if not paths or set(records) != {p.name for p in paths}:
        raise ValueError("WAV list differs from manifest")
    if manifest["design_sha256"] != digest(folder / "design.json"):
        raise ValueError("design changed since render")
    for path in paths:
        expected = records[path.name]
        got = audit(path, expected["loop"])
        if got["sha256"] != expected["sha256"] or got["issues"]:
            raise ValueError(f"{path.name}: {got['issues'] or 'checksum mismatch'}")
    return len(paths)


def write_pack(plan, target, with_player=False):
    validate(plan)
    # The portable player embeds the complete batch as base64 in memory.
    pcm_size = sum(
        round(c["duration"] * RATE) * c.get("channels", 2) * 3 * c.get("variants", 1)
        for c in plan["cues"]
    )
    if pcm_size > (64 if with_player else 1024) * 1024**2:
        raise ValueError("PCM budget exceeded, split the batch or omit --player")
    if target.exists():
        raise ValueError(f"choose a new output directory, {target} already exists")
    target.parent.mkdir(parents=True, exist_ok=True)
    seed = plan.get("seed", 1)
    base = Path(__file__).resolve().parent
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        folder = Path(tmp) / "batch"
        folder.mkdir()
        shutil.copyfile(base.parent / "audio-license.txt", folder / "audio-license.txt")
        save_json(folder / "design.json", plan)
        files = []
        for cue in plan["cues"]:
            name = cue["name"]
            for index in range(1, cue.get("variants", 1) + 1):
                x = render(cue, seed, index)
                path = folder / f"{name}_{index:02}.wav"
                write_wav(path, x, rng_for(seed, name, index, "dither"))
                entry = audit(path, cue.get("loop", False))
                if entry["issues"]:
                    raise ValueError(f"{path.name}: {entry['issues']}")
                files.append(dict(entry, cue=name, variant=index))
        save_json(
            folder / "manifest.json",
            {
                "format": "PCM_S24LE",
                "rate": RATE,
                "seed": seed,
                "origin": "Local procedural synthesis from oscillators and seeded noise",
                "external_audio": [],
                "design_sha256": digest(folder / "design.json"),
                "scripts_sha256": {
                    p: digest(base / p) for p in ["sfx.py", "design.py", "voices.py"]
                },
                "versions": {
                    "python": platform.python_version(),
                    "numpy": np.__version__,
                    "scipy": scipy.__version__,
                },
                "files": files,
            },
        )
        if with_player:
            from player import build

            build(folder, plan, files, read_wav)
        folder.rename(target)
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    subs = parser.add_subparsers(dest="action", required=True)
    subs.add_parser("list", help="list the built-in voices")
    batch = subs.add_parser("render", help="render a design to a new directory")
    batch.add_argument("plan", type=Path)
    batch.add_argument("--out", type=Path, required=True)
    batch.add_argument("--player", action="store_true", help="also build a portable offline player")
    check = subs.add_parser("check", help="audit a rendered directory or individual WAV")
    check.add_argument("path", type=Path)
    check.add_argument("--loop", action="store_true", help="check a single WAV as a loop")
    args = parser.parse_args()
    if args.action == "list":
        print(", ".join(sorted(VOICES)), "\nCustom: tone, noise")
    elif args.action == "render":
        plan = load_json(args.plan, 2 * 1024**2)
        files = write_pack(plan, args.out, args.player)
        print(f"{len(files)} verified WAV files in {args.out}")
    elif args.path.is_dir():
        print(f"{check_pack(args.path)} files OK")
    else:
        result = audit(args.path, args.loop)
        print(json.dumps(result, indent=2))
        return int(bool(result["issues"]))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, KeyError, TypeError, OSError, RecursionError, EOFError, wave.Error) as exc:
        sys.exit(f"game-sfx: {exc}")
