"""Mix the demonstration scene using only the generated WAVs in the harbor pack."""

import argparse
import sys
from pathlib import Path

import numpy as np
from scipy.io.wavfile import write

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/game-sfx/scripts"))

from design import amp, true_peak
from sfx import read_wav
from voices import RATE, edges

# Second, take and trim in dB. Leave space for distinct transients and decays.
EVENTS = [
    (0.40, "pier_01", -1),
    (0.78, "pier_02", -2),
    (1.15, "pier_03", -1),
    (1.53, "pier_04", -2),
    (1.95, "inventory_01", 0),
    (2.35, "cast_01", 0),
    (3.50, "pearl_01", -2),
    (4.28, "shore_01", -1),
    (4.61, "shore_03", -1),
    (4.92, "shore_04", -1),
    (5.42, "cutlass_01", -1),
    (6.04, "cutlass_03", -1),
    (6.91, "pulse_01", 0),
    (7.53, "frost_02", 0),
    (8.85, "cannon_01", 0),
    (10.63, "tide_01", -2),
    (12.69, "chest_01", -2),
]


def reel(folder, output):
    bed = read_wav(folder / "rainy_harbor_01.wav")
    mix = np.tile(bed, (2, 1))[: 15 * RATE] * amp(-10)
    for at, take, gain in EVENTS:
        x = read_wav(folder / (take + ".wav"))
        start = round(at * RATE)
        mix[start : start + len(x)] += x * amp(gain)
    edges(mix, 0.14, 0.95)
    mix *= amp(-2) / true_peak(mix)
    write(output, RATE, np.rint(mix * 32767).astype("<i2"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.exists() or args.output.suffix.lower() != ".wav":
        parser.error("specify a new .wav file")
    reel(args.folder, args.output)
