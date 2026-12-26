"""Usage: python3 ensemble/verify.py [--audio-only]."""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

out = Path(__file__).resolve().parent / "out"
cut = json.loads((out / "cut.json").read_text())
R = 48000


def read(name):
    rate, y = wavfile.read(out / (name + ".wav"), mmap=True)
    assert rate == R and y.shape == (cut["frames"] * 800, 2)
    return y.astype("f") / 32768


v = read("voices") + read("pickups")
supplied = json.loads((out / "pickups.json").read_text())
assert len(supplied) == 25 and all(row[3] for row in supplied[1:]), (
    "Expected all 24 ensemble takes"
)
mix = read("mix")
assert np.max(np.abs(mix)) < 0.96
gaps = []
for q in cut["cues"]:
    assert not q["text"].endswith(("，", ",", "、"))
    start, end = (round(s * R) for s in (q["start"], q["end"]))
    clip = v[start:end]
    rms = np.mean(clip**2) ** 0.5
    if rms < 0.01:
        gaps.append(q)
assert not gaps, gaps
print("Checked speech activity for", len(cut["cues"]), "spoken captions.")
for r in cut["reels"]:
    a = round(R * r["head"])
    b = round(R * (r["head"] + r["duration"]))
    print(
        r["label"],
        round(r["head"], 2),
        round(r["duration"], 2),
        "peak dBFS",
        round(20 * np.log10(np.max(abs(mix[a:b]))), 2),
    )
if "--audio-only" in sys.argv:
    sys.exit()
movie = out / ("EightLights-Web.mp4" if "--web" in sys.argv else "EightLights.mp4")
m = json.loads(
    subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-of",
            "json",
            "-show_streams",
            "-show_chapters",
            "-show_format",
            str(movie),
        ]
    )
)
video, audio = m["streams"][:2]
assert (
    video["width"] == 1920 and video["height"] == 1080 and video["pix_fmt"] == "yuv420p"
)
assert (
    video["avg_frame_rate"] == "60/1"
    and video["r_frame_rate"] == "60/1"
    and int(video["nb_frames"]) == cut["frames"]
)
assert (
    audio["codec_name"] == "aac"
    and audio["channels"] == 2
    and audio["sample_rate"] == "48000"
)
assert len(m["chapters"]) == 9
for item in [video, audio]:
    assert abs(float(item["duration"]) - cut["frames"] / 60) < 0.022
# Verify A/V by decoding every frame and checking the encoded sound against the master.
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-xerror",
        "-i",
        str(movie),
        "-map",
        "0:v",
        "-map",
        "0:a",
        "-f",
        "null",
        "-",
    ],
    check=True,
)
encoded = np.frombuffer(
    subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(movie), "-map", "0:a", "-f", "f32le", "-"]
    ),
    dtype="f",
).reshape(-1, 2)
assert len(mix) <= len(encoded) <= len(mix) + 1024
for r in cut["reels"]:
    a = round(R * r["head"])
    b = round(R * (r["head"] + r["duration"]))
    assert np.corrcoef(encoded[a:b, 0], mix[a:b, 0])[0, 1] > 0.985
print(
    "Full decode, duration, chapters, stream format and audio waveform alignment passed."
)
