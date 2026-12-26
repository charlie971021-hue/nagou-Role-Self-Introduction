"""Combine the three calls on the supplied eight-take reel, in recording order."""

import subprocess

import numpy as np
import pyloudnorm as pyln

# Seconds from the decoded beginning. Rows are takes, columns are the three calls.
# Boundaries include the voiced tails, before the gaps between takes.
TAKES = [
    [(0.16, 0.86), (1.10, 2.55), (2.99, 4.80)],
    [(5.29, 5.89), (6.18, 7.56), (8.04, 9.80)],
    [(10.29, 10.86), (11.19, 12.49), (13.03, 14.67)],
    [(15.13, 15.67), (15.99, 17.27), (17.75, 19.44)],
    [(19.92, 20.54), (20.96, 22.32), (22.94, 24.87)],
    [(25.34, 25.94), (26.23, 27.60), (28.10, 29.81)],
    [(30.31, 30.90), (31.19, 32.52), (33.03, 34.74)],
    [(35.21, 35.83), (36.34, 37.84), (38.64, 40.85)],
]
# Measured offsets to stressed consonants inside each phrase. Fast or long
# performances need separate correction for each call, especially take eight.
RHYTHM = [
    [1.09, 1.0, 0.96, 0.975, 1.0, 1.0, 0.98, 1.07],
    [1.055, 1.03, 0.96, 0.955, 1.02, 1.0, 0.978, 1.121],
    [1.04, 1.013, 0.936, 0.976, 1.099, 1.0, 0.97, 1.27],
]
R = 48000
METER = pyln.Meter(R)


def level(x, db):
    return x * 10 ** ((db - METER.integrated_loudness(x)) / 20)


def tempo(y, ratio):
    if ratio == 1:
        return y.copy()
    # atempo overlaps matching waveform periods at the source sample rate.
    result = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-f",
            "f32le",
            "-ar",
            str(R),
            "-ac",
            "1",
            "-i",
            "pipe:0",
            "-af",
            f"atempo={ratio}",
            "-f",
            "f32le",
            "pipe:1",
        ],
        input=y.astype("<f4").tobytes(),
    )
    return np.frombuffer(result, "<f4").copy()


def mix_calls(stereo, cues):
    assert abs(len(stereo) / R - 41.25) < 0.08
    recording = stereo.mean(axis=1)
    pan = [-0.08, 0.091, -0.36, 0.22, 0.355, -0.235, -0.153, 0.156]
    offsets = [0.005, -0.003, 0.012, -0.006, 0.003, 0.006, -0.005, 0.008]
    for j, cue in enumerate(cues):
        voices = np.zeros((8, round((cue["end"] - cue["start"]) * R), 2), "f")
        for i, row in enumerate(TAKES):
            a, b = row[j]
            speed = RHYTHM[j][i]
            # Keep 45ms of leading room tone and 90ms of decay.
            segment = recording[round((a - 0.045) * R) : round((b + 0.09) * R)]
            y = tempo(segment, speed)
            y[:640] *= np.linspace(0, 1, 640)
            y[-1440:] *= np.linspace(1, 0, 1440)
            y = level(y, -24)
            k = round((0.109 + offsets[i] - 0.045 / speed) * R)
            voices[i, k : k + len(y)] = y[:, None] * np.sqrt([1 - pan[i], 1 + pan[i]])
        onset = []
        for track in voices:
            assert np.max(abs(track)) > 0.01
            onset.append(np.flatnonzero(abs(track.mean(axis=1)) > 0.018)[0] / R)
        assert max(onset) - min(onset) < 0.08, (j, onset)
        s = level(voices.sum(axis=0), -15.9)
        assert np.max(abs(s)) < 0.97
        print(
            "Call",
            j + 1,
            "voices",
            len(voices),
            "onset spread (ms)",
            round(np.ptp(onset) * 1000),
            "peak",
            round(np.max(abs(s)), 3),
        )
        yield s
