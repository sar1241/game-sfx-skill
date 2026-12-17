"""Procedural sources. Each voice plays in a small stereo scene, in seconds."""

from math import pi

import numpy as np
from scipy import signal

RATE = 48000


def filter_audio(x, hz, kind, order=2):
    sos = signal.butter(order, hz, btype=kind, fs=RATE, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def rms(x):
    return np.sqrt(np.mean(x * x))


def edges(x, attack=0.0008, release=0.009):
    """Smooth boundaries in place, including short, truncated grains."""
    for end, seconds in ((x, attack), (x[::-1], release)):
        size = min(len(x) // 2, max(2, round(RATE * seconds)))
        ramp = np.sin(np.linspace(0, pi / 2, size)) ** 2
        end[:size] *= ramp if x.ndim == 1 else ramp[:, None]
    return x


class Scene:
    def __init__(self, frames, pitch, rng):
        self.x = np.zeros((frames, 2))
        self.d = frames / RATE
        self.p = 2 ** (pitch / 12)
        self.rng = rng
        self.rand = rng.uniform

    def time(self, start, length):
        return (
            np.arange(max(0, min(round(length * RATE), len(self.x) - round(start * RATE)))) / RATE
        )

    def add(self, start, wave, pan, attack=0.0008, release=0.009):
        if len(wave) < 8:
            return
        i = round(start * RATE)
        angle = (np.clip(pan, -1, 1) + 1) * pi / 4
        gains = np.array([np.cos(angle), np.sin(angle)])
        self.x[i : i + len(wave)] += edges(wave, attack, release)[:, None] * gains

    def tone(
        self, at, length, freq, amp, decay, pan=0, bend=0, glide=0.025, attack=0.001, vibrato=0
    ):
        """Phase integral of an exponential pitch glide, plus slow modulation."""
        t = self.time(at, length)
        if self.p * max(freq, freq + bend) > 20000 or not len(t):
            return
        phase = freq * t - bend * glide * np.expm1(-t / glide)
        phase += vibrato * np.sin(2 * pi * self.rand(4, 6) * t)
        x = np.sin(2 * pi * self.p * phase)
        self.add(at, x * amp * np.exp(-t / decay), pan, attack, length * 0.14)

    def noise(self, at, length, lo, hi, amp, decay, pan=0, attack=0.0005):
        t = self.time(at, length)
        if len(t) < 8:
            return
        band = np.clip(np.array([lo, hi]) * self.p, 24, 19800)
        if band[0] >= band[1]:
            return
        x = filter_audio(self.rng.normal(size=len(t) + 512), band, "bandpass")[512:]
        x /= max(rms(x), 1e-9)
        self.add(at, amp * x * np.exp(-t / decay), pan, attack, length * 0.18)

    def ring(self, at, length, root, modes, amp, decay, pan=0, attack=0.001):
        for ratio, gain, sustain in modes:
            self.tone(
                at,
                length,
                root * ratio * self.rand(0.9985, 1.0015),
                amp * gain,
                decay * sustain,
                pan + self.rand(-0.09, 0.09),
                attack=attack,
            )

    def bed(self, lo, hi, amp, speed, pan):
        t = np.arange(len(self.x)) / RATE
        knots = np.arange(0, self.d * speed + 2)
        env = np.interp(t * speed, knots, self.rand(0.38, 1.2, len(knots)))
        band = np.clip(np.array([lo, hi]) * self.p, 24, 19800)
        x = filter_audio(self.rng.normal(size=len(t)), band, "bandpass")
        self.add(0, x * env * amp / max(rms(x), 1e-9), pan, 0.018, 0.025)


# (frequency ratio, amplitude, relative decay) for struck materials
WOOD = [(1, 1, 1), (1.53, 0.51, 0.58), (2.38, 0.36, 0.43), (3.91, 0.2, 0.21)]
STEEL = [
    (1, 0.54, 0.7),
    (1.47, 0.87, 1),
    (1.479, 0.35, 0.91),
    (2.61, 0.48, 0.7),
    (3.82, 0.39, 0.52),
    (5.14, 0.29, 0.26),
    (7.78, 0.22, 0.19),
    (9.4, 0.15, 0.13),
]
GLASS = [(1, 1, 1), (2.018, 0.33, 0.56), (2.67, 0.17, 0.35), (4.15, 0.09, 0.24)]
BELL = [(1, 1, 1), (2, 0.22, 0.78), (3, 0.075, 0.33), (4.03, 0.08, 0.18)]


def click(s):
    d = s.d
    s.noise(0, d * 0.3, 1200, 8600, 0.18, 0.003)
    s.ring(0, d, s.rand(600, 690), WOOD, 0.7, d * 0.12)
    s.tone(0.002, d, 225, 0.65, d * 0.16, bend=260, glide=0.006)
    s.noise(0.19 * d, d * 0.4, 480, 2500, 0.12, d * 0.045, 0.1)


def notes(s, kind):
    seq = {"confirm": [0, 7], "cancel": [0, -5], "reward": [0, 4, 7, 14, 19], "coin": [0, 12]}[kind]
    root = {"confirm": 659.25, "cancel": 493.88, "reward": 523.25, "coin": 987.77}[kind]
    d = s.d
    s.noise(0, 0.1, 900, 6400, 0.085, 0.007)
    s.tone(0, d, root / 2, 0.38, 0.034, bend=210, glide=0.007)
    for i, note in enumerate(seq):
        at = i * d * (0.1 if len(seq) > 2 else 0.21) * s.rand(0.97, 1.03)
        hz = root * 2 ** (note / 12)
        pan = 0.28 * (2 * i / (len(seq) - 1) - 1)
        material = GLASS if kind == "coin" else BELL
        s.ring(
            at, d - at, hz, material, 0.75, d * (0.16 if i == len(seq) - 1 else 0.095), pan, 0.0025
        )
        s.tone(at, d - at, hz * 1.005, 0.17, 0.12 * d, -pan, bend=0.2 * hz, glide=0.002)
        if kind == "reward":
            s.ring(at + 0.16 * d, d, hz * 2, GLASS, 0.12, 0.093 * d, -pan, 0.012)
            s.tone(at, d, hz / 2, 0.27, d * 0.18, 0, attack=0.014)
    if kind == "coin":
        s.ring(0.032 * d, d, 1260, STEEL, 0.17, d * 0.083, 0.08)


def whoosh(s):
    # Staggered, narrowing air bands rise toward the blade's pass then fall away.
    d = s.d
    for start, length, lo, hi, level, pan in [
        (0, 0.92, 105, 480, 0.53, -0.36),
        (0.08, 0.64, 400, 1620, 0.24, -0.21),
        (0.17, 0.46, 900, 4200, 0.19, 0.02),
        (0.26, 0.32, 3100, 11000, 0.13, 0.17),
        (0.32, 0.5, 380, 1600, 0.32, 0.46),
        (0.37, 0.63, 68, 380, 0.46, 0.36),
    ]:
        s.noise(start * d, length * d, lo, hi, level, 0.35 * d, pan, length * d * 0.4)
    s.tone(0.19 * d, 0.63 * d, 115, 0.37, 0.3 * d, bend=535, glide=0.174 * d, attack=0.152 * d)
    s.tone(0.28 * d, 0.41 * d, 440, 0.12, 0.17 * d, 0.32, 882, 0.155 * d, 0.09 * d)


def hit(s):
    d = s.d
    s.noise(0, d, 840, 11200, 0.34, 0.008)
    s.noise(0.002, d, 230, 2260, 0.44, 0.048)
    s.noise(0.006, d, 68, 322, 0.61, d * 0.17, attack=0.004)
    s.tone(0.001, d, 57, 0.94, d * 0.174, bend=187, glide=0.022)
    s.tone(0.003, d, 114, 0.34, d * 0.115, bend=340, glide=0.018)
    s.ring(0.004, d, s.rand(171, 215), WOOD, 0.62, d * 0.087)
    for _ in range(9):
        at = s.rand(0.012 * d, 0.35 * d)
        s.noise(at, 0.09, 910, s.rand(1800, 6900), s.rand(0.04, 0.145), 0.009, s.rand(-0.6, 0.6))


def clang(s):
    d = s.d
    s.noise(0, d, 850, 12300, 0.58, 0.019)
    s.noise(0.003, d, 110, 800, 0.74, 0.07)
    s.tone(0, d, 98, 0.82, 0.065, bend=270, glide=0.021)
    f = s.rand(542, 609)
    s.ring(0.001, d, f, STEEL, 0.71, d * 0.18, -0.16)
    s.ring(0.008, d, f * 1.363, STEEL, 0.42, d * 0.103, 0.19)
    s.noise(0.018, d, 2750, 4550, 0.12, 0.053, 0.28, 0.011)


def laser(s):
    d = s.d
    s.noise(0, 0.045, 1700, 8900, 0.24, 0.007)
    for i, mult in enumerate([1, 1.013, 2.004, 3.015, 0.5]):
        s.tone(
            0,
            d,
            96 * mult,
            [0.78, 0.48, 0.26, 0.13, 0.54][i],
            0.159 * d,
            [-0.27, 0.27, 0.05, 0, 0][i],
            1680 * mult,
            0.088 * d,
        )
    s.noise(0, d, 155, 1400, 0.18, 0.125 * d, attack=0.018)
    for i in [1, 2]:
        s.tone(i * d * 0.19, d, 136, 0.136 / i, 0.122 * d, 0.6 * (-1) ** i, 1020, 0.087 * d)


def blast(s):
    d = s.d
    s.noise(0, d, 910, 10200, 0.38, 0.021)
    s.noise(0.003, d, 260, 2700, 0.4, d * 0.092)
    s.tone(0.002, d, 46, 0.99, d * 0.146, bend=169, glide=0.039)
    for pan in [-0.47, 0.47]:
        s.noise(0.003, d, 35, 159, 0.71, d * 0.23, pan, 0.012)
        s.noise(0.012, d, 130, 610, 0.42, d * 0.164, pan, 0.024)
    for _ in range(42):
        at = d * s.rand(0.07, 0.86) ** 2
        p = s.rand(-0.86, 0.86)
        s.noise(
            at, 0.13, 530, s.rand(1750, 7800), 0.22 * np.exp(-at * 4 / d), s.rand(0.005, 0.026), p
        )
        s.tone(at, 0.18, s.rand(140, 460), 0.19 * np.exp(-at * 4 / d), 0.032, p, 130)


def step(s, kind):
    d = s.d
    for at, amp in [(0, 1), (d * s.rand(0.17, 0.25), 0.65)]:
        s.noise(at, 0.56 * d, 85, 406, 0.51 * amp, d * 0.094, attack=0.003)
        s.tone(at, 0.5 * d, s.rand(67, 85), 0.53 * amp, 0.104 * d, bend=84, glide=0.016)
        s.noise(at, 0.52 * d, 325, 1370, 0.21 * amp, 0.092 * d)
        if kind == "wood":
            s.ring(at, 0.7 * d, s.rand(145, 188), WOOD, 0.64 * amp, 0.129 * d)
            s.ring(at + 0.004, d, s.rand(399, 493), WOOD, 0.28 * amp, 0.057 * d)
            s.noise(at, 0.14, 1200, 4750, 0.18 * amp, 0.011)
    if kind == "wood":
        return
    grass = kind == "grass"
    s.noise(0, d, 1400, 6800, 0.103 if grass else 0.059, d * 0.28, attack=0.027)
    for _ in range(49 if grass else 25):
        at = s.rand(0.02, 0.84) ** 1.55 * d
        p = s.rand(-0.43, 0.43)
        level = s.rand(0.06, 0.25) * np.exp(-at * 2.2 / d)
        f = s.rand(950, 3800) if grass else s.rand(450, 1700)
        s.noise(at, 0.057, f, f * s.rand(1.5, 2.9), level, s.rand(0.004, 0.018), p)
        if not grass:
            s.ring(at, 0.064, f, WOOD, level * 1.4, s.rand(0.005, 0.015), p)


def water(s, kind):
    d = s.d
    big = kind == "splash"
    if big:
        s.noise(0, d, 83, 620, 0.61, 0.134 * d, attack=0.008)
        s.noise(0.007, d, 490, 3700, 0.37, 0.159 * d, attack=0.024)
        s.noise(0.03 * d, 0.93 * d, 2900, 10700, 0.14, 0.194 * d, attack=0.061 * d)
        s.tone(0, d, 219, 0.75, 0.06 * d, bend=-142, glide=0.079 * d)
    else:
        s.tone(0, d, 1020, 0.79, d * 0.126, bend=-763, glide=0.14 * d)
        s.tone(0.002, d, 2040, 0.18, d * 0.072, bend=-1526, glide=0.14 * d)
        s.noise(0, d, 360, 2550, 0.125, 0.038)
    for _ in range(84 if big else 4):
        at = s.rand(0.027, 0.9) * d
        f = s.rand(460, 3300)
        p = s.rand(-0.8, 0.8)
        level = s.rand(0.065, 0.35) * np.exp(-at * 1.68 / d)
        s.tone(at, 0.12, f, level, s.rand(0.005, 0.026), p, -f * s.rand(0.12, 0.53), 0.014)
        s.noise(at, 0.055, f, f * 2.6, level * 0.53, 0.006, p)


def magic(s, kind):
    d = s.d
    ice = kind == "ice"
    s.noise(0, d, 1800, 8300, 0.117, d * 0.19, attack=0.002 if ice else d * 0.16)
    s.noise(0, d, 415, 1800, 0.163, d * 0.164, attack=0.003 if ice else d * 0.12)
    if ice:
        s.noise(0.001, d, 340, 5200, 0.57, 0.024)
        s.tone(0, d, 64, 0.72, 0.14 * d, bend=211, glide=0.051)
        s.ring(0.004, d, 826, STEEL, 0.35, 0.161 * d)
    else:
        for i, f in enumerate([261.63, 392, 523.25, 659.25, 783.99]):
            s.tone(
                0,
                d,
                f,
                0.49 / (i + 1) ** 0.55,
                d * 0.29,
                0.28 * (-1) ** i,
                -f * 0.052,
                0.04 * d,
                0.116 * d,
                0.027,
            )
        s.tone(0, d, 523.25, 0.27, d * 0.154, bend=-370, glide=0.16 * d, attack=0.045 * d)
    for i in range(28 if ice else 18):
        u = s.rand(0.013, 0.79)
        f = (
            s.rand(980, 4850)
            if ice
            else 523.25 * 2 ** ((s.rng.choice([0, 4, 7, 14]) + 12 * int(u * 2.53)) / 12)
        )
        p = s.rand(-0.75, 0.75)
        at = (u * u if ice else u) * d
        level = s.rand(0.12, 0.31) * (1 - u)
        s.ring(at, 0.36 * d, f, GLASS, level, d * s.rand(0.024, 0.075), p, 0.0007 if ice else 0.006)
        if ice:
            s.noise(at, 0.092, 1600, 9500, level * 0.83, 0.012, p)
        else:
            s.tone(at + 0.138 * d, 0.37 * d, f * 0.996, level * 0.34, d * 0.078, -p, attack=0.012)


def atmosphere(s, kind):
    """Independent diffuse beds, moving resonances and discrete micro-events."""
    d = s.d
    for p in [-0.8, 0.8]:
        if kind == "rain":
            s.bed(240, 960, 0.091, 2, p)
            s.bed(1000, 4700, 0.131, 1.4, p)
            s.bed(4700, 12200, 0.074, 3, p)
        elif kind == "surf":
            s.bed(47, 236, 0.26, 0.63, p)
            s.bed(226, 978, 0.142, 0.79, p)
            s.bed(900, 5400, 0.073, 1.52, p)
        elif kind == "wind":
            s.bed(64, 350, 0.37, 0.81, p)
            s.bed(350, 900, 0.11, 0.61, p)
            s.bed(1140, 2400, 0.061, 0.65, p)
            s.bed(3700, 7000, 0.023, 0.92, p)
        else:
            s.bed(64, 239, 0.27, 4.15, p)
            s.bed(244, 745, 0.12, 5.16, p)
            s.bed(1200, 5900, 0.052, 8.6, p)
    if kind == "surf":
        t = np.arange(len(s.x)) / RATE
        swell = 0.5 + 0.5 * np.sin(2 * pi * t / s.rand(3.9, 6.1))
        s.x *= (0.5 + 0.8 * swell)[:, None]
        for p in [-0.6, 0.6]:
            s.noise(0, d, 670, 7500, 0.028, d * 2, p, 0.15)
        foam = filter_audio(s.rng.normal(size=s.x.shape), [1350, 8700], "bandpass")
        s.x += foam * (0.32 * swell**3)[:, None]
        return
    if kind == "wind":
        for _ in range(round(d * 1.7) + 1):
            f = s.rand(320, 730)
            s.noise(s.rand(0, 0.85 * d), 2, f, f * 1.054, 0.17, 1.05, s.rand(-0.7, 0.7), 0.68)
        return
    rain = kind == "rain"
    for _ in range(round(d * (94 if rain else 21))):
        at = s.rand(0, d)
        p = s.rand(-0.96, 0.96)
        f = s.rand(550, 4600)
        amp = 0.048 + s.rand() ** 4 * (0.29 if rain else 0.64)
        s.noise(at, 0.09, f * 0.53, f * 2.4, amp, s.rand(0.002, 0.014), p, 0.0002)
        if rain:
            s.tone(at, 0.057, f, amp * 0.58, 0.006, p, -f * 0.31, 0.005)
        else:
            s.noise(at, 0.18, 177, 2100, amp * 0.77, 0.012, p)
            s.noise(at + 0.005, 0.11, 2300, 9500, amp * 0.29, 0.026, p)


VOICES = {
    "click": click,
    "whoosh": whoosh,
    "hit": hit,
    "clang": clang,
    "laser": laser,
    "blast": blast,
    **{k: notes for k in ("confirm", "cancel", "coin", "reward")},
    **{k: step for k in ("wood", "grass", "gravel")},
    **{k: water for k in ("splash", "bubble")},
    **{k: magic for k in ("ice", "heal")},
    **{k: atmosphere for k in ("rain", "surf", "wind", "fire")},
}


def custom(scene, layer):
    """Breakpoint curves in normalized time. Integrate instantaneous frequency."""
    t = np.linspace(0, 1, len(scene.x))

    def curve(key):
        times, values = zip(*layer[key])
        return np.interp(t, times, values)

    if layer["voice"] == "tone":
        freq = curve("hz") * scene.p
        if np.max(freq) > 20000:
            raise ValueError("tone above 20 kHz after transposition")
        phase = 2 * pi * np.cumsum(freq) / RATE
        x = np.sin(phase)
    else:
        freqs = np.array(layer["band"]) * scene.p
        if freqs[-1] > 21000:
            raise ValueError("noise band above 21 kHz after transposition")
        x = filter_audio(scene.rng.normal(size=len(t)), freqs, "bandpass")
    scene.add(0, x * curve("env"), 0, 0.0003, 0.003)


def voice(layer, frames, rng):
    key = layer["voice"]
    scene = Scene(frames, layer.get("pitch", 0), rng)
    if key in ("tone", "noise"):
        custom(scene, layer)
    elif key in ("click", "whoosh", "hit", "clang", "laser", "blast"):
        VOICES[key](scene)
    else:
        VOICES[key](scene, key)
    return scene.x
