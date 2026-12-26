"""Consume frames in presentation order, including while workers are rendering."""

import json
import subprocess
import time
from pathlib import Path

out = Path(__file__).resolve().parent / "out"
count = json.loads((out / "cut.json").read_text())["frames"]
cmd = [
    "ffmpeg",
    "-hide_banner",
    "-v",
    "error",
    "-y",
    "-threads",
    "2",
    "-filter_threads",
    "2",
    "-f",
    "image2pipe",
    "-framerate",
    "60",
    "-c:v",
    "mjpeg",
    "-i",
    "pipe:0",
    "-vf",
    "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
    "-c:v",
    "libx264",
    "-threads",
    "4",
    "-preset",
    "veryfast",
    "-crf",
    "16",
    "-g",
    "120",
    "-colorspace",
    "bt709",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    str(out / "picture.mp4"),
]
with subprocess.Popen(cmd, stdin=subprocess.PIPE) as p:
    for i in range(count):
        path = out / "frames" / f"{i:05}.jpg"
        until = time.monotonic() + 180
        while not path.exists():
            if time.monotonic() > until:
                raise TimeoutError(path)
            time.sleep(0.2)
        p.stdin.write(path.read_bytes())
        if i % 300 == 0:
            print(i, "/", count, flush=True)
    p.stdin.close()
    if p.wait() != 0:
        raise RuntimeError("Video encode failed")
