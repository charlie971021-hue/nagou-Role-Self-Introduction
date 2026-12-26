#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
node ensemble/package.mjs
python3 ensemble/verify.py
cd ensemble/out
ffmpeg -hide_banner -i EightLights.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | tail -14
ffmpeg -loglevel error -y -ss 00:04:04 -i EightLights.mp4 -frames:v 1 -q:v 2 EightLights.jpg
sha256sum EightLights.mp4 EightLights.srt EightLights.jpg Pickups.csv > SHA256SUMS
