#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
bash ensemble/check.sh
node ensemble/render.mjs
python3 ensemble/audio.py "${1:-ensemble/recordings}"
python3 ensemble/encode.py
bash ensemble/finish.sh
