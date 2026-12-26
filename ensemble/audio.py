"""48 kHz stereo mix. Individual dialogue stays at its original speed. Chorus timing uses only the supplied takes."""

import itertools
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
from chorus import mix_calls
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.signal import lfilter

home = Path(__file__).resolve().parent
root = home.parent
out = home / "out"
inputs = Path(sys.argv[1]) if len(sys.argv) > 1 else home / "recordings"
edit = json.loads((out / "cut.json").read_text())
R = 48000


def n(s):
    return round(s * R)


N = edit["frames"] * 800
meter = pyln.Meter(R)
music, fx, voice, extra = [np.zeros((N, 2), np.float32) for _ in range(4)]
rng = np.random.default_rng(71)


def load(file):
    pcm = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(file),
            "-ar",
            str(R),
            "-ac",
            "2",
            "-f",
            "f32le",
            "-",
        ]
    )
    return np.frombuffer(pcm, "<f4").reshape(-1, 2).copy()


def norm(x, target):
    db = meter.integrated_loudness(x)
    if not np.isfinite(db):
        raise ValueError("silent source")
    return x * 10 ** ((target - db) / 20)


def fade(x, a, b):
    y = x.copy()
    for length, chunk in [(a, y), (b, y[::-1])]:
        k = min(n(length), len(x))
        chunk[:k] *= np.sin(np.linspace(0, np.pi * 0.5, k))[:, None] ** 2
    return y


def place(track, at, x):
    a = n(at)
    track[a : a + len(x)] += x[: len(track) - a]


def tone(track, at, midi, dur, vol, pan=0, kind="bell"):
    t = np.arange(n(dur)) / R
    w = 2 * np.pi * 440 * 2 ** ((midi - 69) / 12) * t
    if kind == "pad":
        y = (
            (
                np.sin(w)
                + 0.55 * np.sin(1.002 * w)
                + 0.32 * np.sin(2 * w + 0.13 * np.sin(30 * t))
                + 0.14 * np.sin(2.993 * w)
            )
            * np.minimum(1, t * 2.8)
            * np.minimum(1, (dur - t) * 1.3)
        )
    elif kind == "harp":
        y = (
            np.sin(w + 0.7 * np.exp(-12 * t) * np.sin(2 * w))
            + 0.38 * np.sin(2.003 * w)
            + 0.2 * np.sin(3.005 * w)
        ) * np.exp(-4.3 * t)
    elif kind == "bass":
        y = (np.sin(w) + 0.21 * np.sin(w * 2)) * np.exp(-1.82 * t)
    else:
        y = (
            np.sin(w)
            + 0.37 * np.sin(2.004 * w)
            + 0.16 * np.sin(w * 3.879) * np.exp(-8 * t)
        ) * np.exp(-3 * t)
    y *= vol * np.minimum(1, t * 130) * np.minimum(1, 22 * (dur - t))
    place(track, at, y[:, None] * [1 - pan, 1 + pan])


def wind(at):
    t = np.arange(n(1.18)) / R
    a = lfilter([0.058], [1, -0.942], rng.standard_normal(len(t)))
    y = a * np.sin(np.pi * t / 1.18) ** 3
    place(fx, at - 0.59, 0.127 * y[:, None] * np.stack([1.5 - t, t + 0.4], axis=1))


for i, reel in enumerate(edit["reels"]):
    at = reel["head"]
    files = list(inputs.rglob("*T" + reel["id"] + "*.mp3"))
    assert len(files) == 1, (reel["label"], files)
    x = load(files[0])
    assert abs(len(x) / R - reel["len"]) < 0.04
    # Distinct speakers in the first and last recordings get independent fader gains.
    bounds = [
        [12.53, 19.16, 23.22],
        [],
        [],
        [],
        [],
        [],
        [],
        [3.37, 6.26, 8.97, 11.37, 15.59, 18.24, 22.18],
    ][i]
    edges = [0, *bounds, len(x) / R]
    for a, b in itertools.pairwise(edges):
        z = x[n(a) : n(b)]
        print(reel["label"], a, b, round(meter.integrated_loudness(z), 2), "LUFS")
        z[:] = norm(z, -16.5)
    offset = at + reel["lead"]
    start = 0
    for cut, space in [*reel["rests"], [len(x) / R, 0]]:
        place(voice, offset + start, fade(x[n(start) : n(cut)], 0.002, 0.003))
        offset += space
        start = cut
    if i:
        wind(at)
    if i == 7:
        break
    folder = root / ("" if not i else reel["label"].lower()) / "public"
    length = reel["duration"] + 0.68
    m = load(folder / "music.wav")[: n(length)]
    place(music, at, fade(norm(m, -22), 0.03 if i == 0 else 0.71, 1.33))
    # Move the source effects to their matching picture keys without changing pitch.
    events = load(folder / "fx.wav")
    keys = np.array(reel["keys"])
    for marker in [
        [0, 4, 12, 23, 29.53, 34, 41],
        [4, 12, 23, 35],
        [4, 12, 23, 35],
        [0, 8, 18, 22, 26, 32],
        [0, 8, 18, 25.18, 32, 40],
        [0, 8, 18, 24.88, 32],
        [0, 8, 18, 25.1, 32],
    ][i]:
        pos = np.interp(marker, keys[:, 1], keys[:, 0])
        lo = max(0, marker - min(0.56, pos))
        z = events[n(lo) : n(marker + 1.3)]
        if np.max(np.abs(z)) > 0.001:
            place(fx, at + pos - (marker - lo), fade(z, 0.045, 0.32) * 0.54)
# New orchestration for the constellation scene. The closing figures resolve on D.
chords = [
    [38, 57, 62, 66, 76],
    [42, 57, 61, 64, 69],
    [43, 59, 62, 66, 71],
    [45, 57, 62, 64, 73],
    [35, 54, 59, 62, 69],
    [42, 57, 61, 64, 69],
    [40, 55, 59, 62, 66],
    [45, 55, 61, 64, 71],
    [43, 59, 62, 66, 69],
    [38, 57, 62, 66, 73],
    [40, 55, 59, 62, 66],
    [47, 57, 62, 66, 71],
    [43, 55, 59, 62, 69],
    [45, 57, 62, 64, 71],
    [45, 55, 61, 64, 69],
    [43, 59, 62, 66, 73],
    [45, 57, 61, 64, 71],
    [38, 57, 62, 66, 76],
    [43, 59, 62, 66, 69],
    [38, 57, 62, 66, 74],
]
song = np.zeros((n(40.5), 2), np.float32)
motifs = [
    [78, 81, 0, 76, 74, 0, 71, 0],
    [73, 76, 0, 78, 69, 0, 0, 0],
    [71, 74, 78, 0, 81, 0, 83, 78],
    [76, 0, 74, 73, 0, 69, 71, 73],
]
for bar, (low, *ch) in enumerate(chords):
    start = bar * 2
    for j, key in enumerate(ch):
        tone(song, start, key, 2.84, 0.067, (-1) ** j * 0.32, "pad")
    for step in range(8):
        s = start + step / 4
        tone(
            song,
            s,
            ch[[0, 1, 2, 1, 3, 1, 2, 1][step]],
            1.34,
            0.094 if step % 2 == 0 else 0.048,
            0.27 * np.cos(step * 2),
            "harp",
        )
        mel = (
            motifs[bar % 4][step]
            if bar < 17
            else [
                [81, 0, 78, 0, 76, 0, 74, 0],
                [71, 0, 74, 0, 78, 0, 81, 0],
                [86, 0, 0, 0, 0, 0, 0, 0],
            ][bar - 17][step]
        )
        if mel:
            tone(song, s, mel, 1.9, 0.064, 0)
    for off in [0, 1]:
        tone(song, start + off, low, 1.4, 0.208 if off == 0 else 0.111, 0, "bass")
for d, g in [(0.29, 0.144), (0.475, 0.102)]:
    song[n(d) :] += g * song[: -n(d), ::-1]
place(music, at, fade(norm(song, -21.6), 0.56, 1.54))
for i, q in enumerate(edit["cues"][-11:]):
    beat = q["start"]
    for k, v in enumerate([0, 7, 12]):
        tone(
            fx,
            beat + 0.086 * k,
            [74, 69, 71, 73, 74, 76, 78, 81, 74, 78, 74][i] + v,
            1.62,
            0.042 if i < 8 else 0.063,
            (-0.32 + k * 0.32),
        )
wind(at + 30.96)
# Missing voices are optional clean takes with the first syllable at time 0.
reels = list(inputs.rglob("*T15_48_44*.mp3"))
if len(reels) > 1:
    raise ValueError("Expected one eight-take reel")
calls = edit["cues"][-3:]
if reels:
    for cue, clip in zip(calls, mix_calls(load(reels[0]), calls), strict=True):
        place(extra, cue["start"], clip)
slots = []
for slot, time, duration in [("kuro-history", edit["reels"][3]["head"] + 8.04, 3.8)] + [
    (str(j + 1) + "-" + p, q["start"], q["end"] - q["start"] + 0.06)
    for j, q in enumerate(edit["cues"][-3:])
    for p in edit["portraits"]
]:
    path = inputs / "pickups" / (slot + ".wav")
    covered = bool(reels) and slot != "kuro-history"
    slots.append(
        [slot + ".wav", round(time, 3), round(duration, 3), covered or path.exists()]
    )
    if covered:
        continue
    if path.exists():
        x = load(path)
        if len(x) > n(duration):
            raise ValueError(
                f"{slot} is longer than the available slot. Extend the edit."
            )
        place(
            extra,
            time,
            fade(norm(x, -16.5 if slot == "kuro-history" else -27), 0.003, 0.012),
        )
(out / "pickups.json").write_text(json.dumps(slots, indent=2))


def write(file, x):
    wavfile.write(
        out / (file + ".wav"), R, np.round(np.clip(x, -1, 1) * 32767).astype("<i2")
    )


dialogue = voice + extra
env = np.sqrt(np.mean(dialogue.reshape(-1, 480, 2) ** 2, axis=(1, 2)))
duck = gaussian_filter1d(maximum_filter1d(np.clip(env * 92, 0, 1), size=51), sigma=13)
music *= np.repeat(10 ** (-6.5 * duck / 20), 480)[:, None]
fx = norm(fx, -31)
# Keep the chime attacks clear of the comparatively soft first consonants.
if reels:
    for cue in calls:
        a, b = n(cue["start"] - 0.16), n(cue["end"])
        gain = np.interp(
            np.arange(b - a) / R, [0, 0.15, 0.48, 0.83], [0, -4.5, -4.5, 0]
        )
        for track in (music, fx):
            track[a:b] *= (10 ** (gain / 20))[:, None]
write("voices", voice)
write("pickups", extra)
if reels:
    write("EightLights-Chorus", extra[n(calls[0]["start"]) : n(calls[-1]["end"])])
write("instrumental", music + fx)
print(
    "voice/music/FX",
    *[round(meter.integrated_loudness(x), 1) for x in [dialogue, music, fx]],
)
mix = music + fx + dialogue
# Linked stereo look-ahead gain catches occasional summed peaks, no pitch processing.
peak = np.max(np.abs(mix.reshape(-1, 96, 2)), axis=(1, 2))
gain = gaussian_filter1d(np.minimum(1, 0.83 / (maximum_filter1d(peak, 31) + 1e-6)), 4)
mix *= np.repeat(gain, 96)[:, None]
write("mix", mix)
print("Integrated LUFS", meter.integrated_loudness(mix), "max", np.abs(mix).max())
