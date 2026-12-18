"""Run from the checkout with python -m unittest discover -s tests -v."""

import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/game-sfx/scripts"))

import design
import sfx
from voices import RATE, VOICES

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/game-sfx"


def cue(kind="hit", **kwargs):
    return dict(name=kind, duration=0.31, layers=[{"voice": kind}], **kwargs)


class TestRenderer(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.directory = Path(tmp.name)
        self.addCleanup(tmp.cleanup)

    def test_all_voices(self):
        for key in VOICES:
            with self.subTest(voice=key):
                spec = cue(key, space=0.15)
                if key in ("rain", "surf", "wind", "fire"):
                    spec.update(duration=0.62, loop=True)
                design.validate({"cues": [spec]})
                x = design.render(spec, 7, 1)
                self.assertEqual(x.shape, (round(spec["duration"] * RATE), 2))
                self.assertTrue(np.all(np.isfinite(x)))
                self.assertGreater(np.std(x), 0.005)
                self.assertLessEqual(design.db(design.true_peak(x, spec.get("loop", False))), -3)
                if spec.get("loop"):
                    self.assertLess(np.max(abs(x[-1] - x[0])), np.max(abs(np.diff(x, axis=0))))
                else:
                    self.assertEqual(0, np.max(abs(x[[0, -1]])))

    def test_independent_streams(self):
        spec = cue("gravel", variants=4)
        first = design.render(spec, 42, 1)
        second = design.render(spec, 42, 2)
        self.assertGreater(np.std(first - second), 0.02)
        self.assertGreater(np.std(first - design.render(spec, 27, 1)), 0.02)
        spec["variants"] = 6
        np.testing.assert_array_equal(first, design.render(spec, 42, 1))

    def test_custom_curves(self):
        spec = cue("tone", channels=1)
        spec["layers"] = [
            {
                "voice": "tone",
                "at": 0.05,
                "hz": [[0, 253], [1, 253]],
                "env": [[0, 0], [0.2, 1], [1, 0]],
            },
            {
                "voice": "noise",
                "at": 0.06,
                "band": [4100, 8600],
                "env": [[0, 1], [1, 0]],
                "gain_db": -34,
            },
        ]
        design.validate({"cues": [spec]})
        x = design.render(spec, 112, 1)
        self.assertEqual(0, np.max(np.abs(x[:2400])))
        self.assertAlmostEqual(np.argmax(abs(np.fft.rfft(x[:, 0]))) * RATE / len(x), 253, delta=3)

    def test_pcm_roundtrip_with_odd_frames(self):
        path = self.directory / "mono.wav"
        raw = np.linspace(-0.89, 0.89, 4801)[:, None]
        sfx.write_wav(path, raw, np.random.default_rng(4))
        rate, pcm = wavfile.read(path)
        self.assertEqual(rate, 48000)
        self.assertEqual(pcm.dtype, np.int32)
        np.testing.assert_allclose(raw[:, 0], pcm / 2147483648, atol=2e-7)
        np.testing.assert_array_equal(pcm / 2147483648, sfx.read_wav(path)[:, 0])
        self.assertEqual(path.stat().st_size % 2, 0)

    def test_license_copies(self):
        code = (ROOT / "LICENSE").read_bytes()
        audio = (ROOT / "docs/audio-license.txt").read_bytes()
        self.assertEqual((SKILL / "LICENSE").read_bytes(), code)
        self.assertEqual((SKILL / "audio-license.txt").read_bytes(), audio)
        with ZipFile(ROOT / "downloads/game-sfx.zip") as skill:
            self.assertEqual(skill.read("game-sfx/LICENSE"), code)
            self.assertEqual(skill.read("game-sfx/audio-license.txt"), audio)
        with ZipFile(ROOT / "downloads/harbor-wav.zip") as sounds:
            self.assertEqual(sounds.read("harbor/audio-license.txt"), audio)
        with ZipFile(ROOT / "downloads/harbor-player.zip") as player:
            self.assertEqual(player.read("LICENSE"), code)
            self.assertEqual(player.read("audio-license.txt"), audio)

    def test_pack_and_player_without_network(self):
        plan = json.loads((SKILL / "assets/example.json").read_text())
        plan["cues"][0]["label"] = "</script><script>alert(1)</script>"
        a, b = self.directory / "a", self.directory / "b"
        with patch("socket.socket", side_effect=AssertionError("network access")):
            files = sfx.write_pack(plan, a, True)
            self.assertEqual(4, sfx.check_pack(a))
            self.assertEqual(files, sfx.write_pack(plan, b))
        html = (a / "listen.html").read_text()
        self.assertEqual(html.count("data:audio/wav;base64,"), 4)
        self.assertEqual(html.count("</script>"), 1)
        self.assertIn((SKILL / "LICENSE").read_text(), html)
        self.assertIn("CC0 1.0", html)
        for folder in (a, b):
            self.assertEqual(
                (folder / "audio-license.txt").read_bytes(),
                (SKILL / "audio-license.txt").read_bytes(),
            )
        self.assertFalse((b / "listen.html").exists())
        for record in files:
            path = a / record["file"]
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), record["sha256"])
        with self.assertRaises(ValueError):
            sfx.write_pack(plan, a)
        path = a / files[0]["file"]
        data = bytearray(path.read_bytes())
        data[310] ^= 1
        path.write_bytes(data)
        with self.assertRaisesRegex(ValueError, "checksum"):
            sfx.check_pack(a)

    def test_detect_broken_audio(self):
        path = self.directory / "error.wav"
        samples = np.zeros((RATE, 1))
        sfx.write_wav(path, samples, np.random.default_rng(4))
        self.assertIn("near silent", sfx.audit(path)["issues"])
        samples[-1] = 0.96
        sfx.write_wav(path, samples, np.random.default_rng(4))
        self.assertIn("unusual seam step", sfx.audit(path, True)["issues"])
        self.assertIn("nonzero endpoint", sfx.audit(path)["issues"])
        self.assertIn("less than 1 dB headroom", sfx.audit(path)["issues"])

    def test_bounds_before_render(self):
        path = self.directory / "plan.json"
        path.write_bytes(b"{}" + b" " * 1000)
        with self.assertRaisesRegex(ValueError, "too large"):
            sfx.load_json(path, 100)
        pack = cue("wind", variants=16, loop=True)
        pack["duration"] = 30
        with self.assertRaisesRegex(ValueError, "budget"):
            sfx.write_pack({"cues": [pack]}, self.directory / "large", True)
        self.assertFalse((self.directory / "large").exists())

    def test_bad_designs(self):
        for bad in [
            {},
            {"duration": 0.01},
            {"name": "../bad"},
            {"channels": 3},
            {"variants": True},
            {"layers": [{"voice": "unknown"}]},
            {"layers": [{"voice": "hit", "file": "x.wav"}]},
            {"layers": [{"voice": "hit", "at": 0.9}]},
            {"rms_db": float("nan")},
            {"layers": [{"voice": "tone", "hz": [[0, 300], [0, 400]], "env": [[0, 1], [1, 0]]}]},
            {"loop": True},
            {"layers": [{"voice": "noise", "band": [900, 100], "env": [[0, 1], [1, 0]]}]},
        ]:
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                design.validate({"cues": [{**cue(), **bad} if bad else {}]})
        with self.assertRaises(ValueError):
            design.validate({"cues": [cue(), cue()]})

    def test_abort_leaves_no_partial_batch(self):
        spec = cue("tone")
        spec["layers"] = [{"voice": "tone", "hz": [[0, 100], [1, 200]], "env": [[0, 0], [1, 0]]}]
        with self.assertRaisesRegex(ValueError, "silent"):
            sfx.write_pack({"cues": [cue(), spec]}, self.directory / "failed")
        self.assertEqual([], list(self.directory.iterdir()))


if __name__ == "__main__":
    unittest.main()
