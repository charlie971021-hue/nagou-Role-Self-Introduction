#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/out"
python3 - <<'CHECK'
import json
from pathlib import Path
count = json.loads(Path('cut.json').read_text())['frames']
for index in range(count):
    name = Path('frames') / f'{index:05}.jpg'
    if not name.is_file() or name.stat().st_size < 1000:
        raise SystemExit(f'Missing frame {name}. Finish rendering before encoding.')
CHECK
ffmpeg -v error -stats_period 10 -progress web.log -y -threads 2 -filter_threads 2 \
  -framerate 60 -i 'frames/%05d.jpg' -i mix.wav -i chapters.txt \
  -map 0:v -map 1:a -map_metadata 2 -map_chapters 2 \
  -vf 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p' \
  -c:v libx264 -threads 4 -preset veryfast -crf 17 -maxrate 2920k -bufsize 5400k -g 180 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 224k -metadata:s:a:0 language=zho -movflags +faststart EightLights-Web.mp4
