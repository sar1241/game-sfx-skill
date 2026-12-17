"""Validate designs, render layers and master game cues without external audio."""

import hashlib
import re
from math import pi

import numpy as np
from scipy import signal
from voices import RATE, VOICES, edges, filter_audio, rms, voice


def rng_for(*keys):
    # Independent streams keep the first variant unchanged when adding others.
    key = "/".join(map(str, keys)).encode("ascii")
    return np.random.default_rng(int.from_bytes(hashlib.sha256(key).digest()[:16], "big"))


def db(level):
    return round(float(20 * np.log10(max(level, 1e-9))), 3)


def amp(db_value):
    return 10 ** (db_value / 20)


def number(v, lo, hi, key, integer=False):
    if type(v) not in ((int,) if integer else (int, float)) or not lo <= v <= hi:
        raise ValueError(f"{key} must be {'an integer ' if integer else ''}in [{lo}, {hi}]")
    return v


def keys(obj, allowed):
    if not isinstance(obj, dict):
        raise TypeError("expected a JSON object")
    invalid = set(obj).difference(allowed.split())
    if invalid:
        raise ValueError(f"unrecognized fields {sorted(invalid)}")


def check_curve(points, lo, hi, key):
    if not isinstance(points, list) or not 2 <= len(points) <= 128:
        raise ValueError(f"{key} needs 2–128 [time, value] pairs")
    last = -1
    for pair in points:
        if not isinstance(pair, list) or len(pair) != 2:
            raise ValueError(f"invalid {key} pair")
        t = number(pair[0], 0, 1, "time")
        if t <= last:
            raise ValueError(f"{key} times must increase")
        last = t
        number(pair[1], lo, hi, key)
    if points[0][0] != 0 or last != 1:
        raise ValueError(f"{key} must span 0 to 1")


def overlap(cue):
    return min(round(0.35 * RATE), round(cue["duration"] * RATE * 0.24)) if cue.get("loop") else 0


def validate_layer(layer, duration):
    keys(
        layer, "voice at duration gain_db pan pitch reverse lowpass highpass jitter_ms env band hz"
    )
    kind = layer.get("voice")
    if not isinstance(kind, str) or kind not in [*VOICES, "tone", "noise"]:
        raise ValueError(f"unknown voice {kind!r}")
    at = number(layer.get("at", 0), 0, duration - 0.019999, "at")
    number(layer.get("duration", duration - at), 0.019999, duration - at + 1e-8, "layer duration")
    number(layer.get("gain_db", 0), -60, 12, "gain_db")
    number(layer.get("pan", 0), -1, 1, "pan")
    number(layer.get("pitch", 0), -12, 12, "pitch")
    number(layer.get("jitter_ms", 0), 0, 100, "jitter_ms")
    if type(layer.get("reverse", False)) is not bool:
        raise ValueError("reverse must be boolean")
    lo = number(layer.get("highpass", 20), 20, 18000, "highpass")
    number(layer.get("lowpass", 20000), lo + 1, 20000, "lowpass")
    if kind in ("tone", "noise"):
        check_curve(layer.get("env"), 0, 1, "env")
    elif set(layer) & {"env", "hz", "band"}:
        raise ValueError("env, hz and band are for custom tone or noise only")
    if kind == "tone":
        check_curve(layer.get("hz"), 20, 20000, "hz")
        if "band" in layer:
            raise ValueError("band requires noise")
    if kind == "noise":
        band = layer.get("band")
        if "hz" in layer or not isinstance(band, list) or len(band) != 2:
            raise ValueError("noise requires band [low, high] instead of hz")
        number(band[0], 20, 19999, "band low")
        number(band[1], band[0] + 1, 20000, "band high")


def validate(plan):
    keys(plan, "seed cues")
    number(plan.get("seed", 1), 0, 2**32 - 1, "seed", True)
    cues = plan.get("cues")
    if not isinstance(cues, list) or not 1 <= len(cues) <= 128:
        raise ValueError("expected 1–128 cues")
    names = set()
    for cue in cues:
        keys(cue, "name duration variants channels loop space layers peak_db rms_db label")
        name = cue.get("name")
        if (
            not isinstance(name, str)
            or not re.fullmatch("[a-z][a-z0-9_]{0,59}", name)
            or name in names
        ):
            raise ValueError("use unique lower-case cue names, e.g. stone_hit")
        names.add(name)
        if not isinstance(cue.get("label", ""), str):
            raise TypeError("label must be text")
        if len(cue.get("label", "")) > 256:
            raise ValueError("label exceeds 256 characters")
        loop = cue.get("loop", False)
        if type(loop) is not bool:
            raise ValueError("loop must be boolean")
        duration = number(cue.get("duration"), 0.5 if loop else 0.04, 30, "duration")
        number(cue.get("channels", 2), 1, 2, "channels", True)
        number(cue.get("variants", 1), 1, 16, "variants", True)
        number(cue.get("space", 0), 0, 1, "space")
        number(cue.get("peak_db", -3), -24, -1, "peak_db")
        number(cue.get("rms_db", -18), -42, -10, "rms_db")
        layers = cue.get("layers")
        if not isinstance(layers, list) or not 1 <= len(layers) <= 32:
            raise ValueError(f"{name} needs 1–32 layers")
        for i, layer in enumerate(layers):
            try:
                validate_layer(layer, duration)
            except (ValueError, TypeError) as e:
                raise ValueError(f"{name}, layer {i + 1}: {e}") from e


def room(x, amount, rng):
    """Early taps and a short stereo diffuse field with faster HF absorption."""
    t = np.arange(round(RATE * (0.16 + 0.95 * amount))) / RATE
    ir = rng.normal(size=(len(t), 2))
    tail = filter_audio(ir, 4300, "lowpass") * np.exp(-7 * t[:, None] / t[-1])
    tail[t < 0.026] = 0
    tail /= np.sqrt(np.sum(tail**2, axis=0))
    for i, delay in enumerate((0.0113, 0.0177, 0.0259, 0.0371, 0.0413)):
        tail[round(delay * RATE), i % 2] += 0.72 - i * 0.09
    wet = signal.fftconvolve(x, tail, axes=0)[: len(x)]
    return x + wet * (0.58 * amount * rms(x) / max(rms(wet), 1e-10))


def fold(x, n):
    """Crossfade the extra tail onto the head. Preserve the requested frame count."""
    extra = len(x) - n
    ramp = np.linspace(0, pi / 2, extra)[:, None]
    x[:extra] = x[:extra] * np.sin(ramp) + x[n:] * np.cos(ramp)
    return x[:n]


def true_peak(x, loop=False):
    # Fourfold reconstruction estimate. Wrap the filter across loop boundaries.
    pad = 32
    buf = np.pad(x, ((pad, pad), (0, 0)), mode="wrap" if loop else "constant")
    # Work in blocks to bound temporary memory for long stereo loops.
    peak = 0.0
    for i in range(0, len(x), RATE):
        block = signal.resample_poly(buf[i : i + RATE + 2 * pad], 4, 1, axis=0)
        peak = max(peak, np.max(np.abs(block[pad * 4 : -pad * 4])))
    return peak


def active_level(x):
    power = np.mean(x * x, axis=1)
    block = min(len(x), RATE // 50)
    levels = np.add.reduceat(power, np.arange(0, len(x), block)) / block
    if len(x) % block:
        levels[-1] *= block / (len(x) % block)
    return np.sqrt(np.mean(levels[levels >= levels.max() * 0.001]))


def render(cue, seed, variant):
    stream = (seed, cue["name"], variant)
    n = round(RATE * cue["duration"])
    extra = overlap(cue)
    x = np.zeros((n + extra, 2))
    for index, layer in enumerate(cue["layers"]):
        rng = rng_for(*stream, index)
        at = layer.get("at", 0)
        start = round(at * RATE)
        length = round(RATE * layer.get("duration", cue["duration"] - at))
        if extra and abs(start + length - n) <= 1:
            length += extra
        start = max(0, start + round(rng.uniform(-1, 1) * layer.get("jitter_ms", 0) * RATE / 1000))
        if start >= n:
            raise ValueError("jitter moved layer outside cue")
        y = voice(layer, length, rng)
        if layer.get("reverse"):
            y = y[::-1].copy()
        for key in ("highpass", "lowpass"):
            if key in layer:
                y = filter_audio(y, layer[key], key)
        peak = np.max(np.abs(y))
        if not np.isfinite(peak) or peak < 1e-8:
            raise ValueError(f"{cue['name']} layer {index + 1} is silent or invalid")
        angle = (layer.get("pan", 0) + 1) * pi / 4
        y *= np.array([np.cos(angle), np.sin(angle)]) * amp(layer.get("gain_db", 0)) / peak
        count = min(len(y), len(x) - start)
        x[start : start + count] += edges(y[:count], 0.0003, 0.002)
    if cue.get("space"):
        x = room(x, cue["space"], rng_for(*stream, "room"))
    if cue.get("channels", 2) == 1:
        x = x.mean(axis=1, keepdims=True)
    x = filter_audio(x, 27, "highpass")
    x = fold(x, n) if extra else edges(x, 0.0005, min(0.045, cue["duration"] * 0.1))
    peak = np.max(np.abs(x))
    if peak < 1e-8 or not np.isfinite(peak):
        raise ValueError(f"{cue['name']} mix is silent or invalid")
    # Soft saturation takes the edge off the loudest transients before gain staging.
    x = np.tanh(x * (1.28 / peak))
    ceiling = amp(cue.get("peak_db", -3)) / true_peak(x, bool(extra))
    target = amp(cue.get("rms_db", -23 if extra else -18)) / active_level(x)
    return x * min(ceiling, target)
