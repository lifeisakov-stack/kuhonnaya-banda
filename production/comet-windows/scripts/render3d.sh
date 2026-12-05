#!/bin/bash
# Render the vertical 3D short fast on CPU (SwiftShader): N independent browser processes, each concurrency=1
# (concurrency>1 inside one browser corrupts frames into tiles), rendered straight at 720p (--scale), audio separately.
#   bash scripts/render3d.sh [N=3]  -> out/short_720.mp4   (KEEP=1: reuse finished chunks out/chunks/c*.mp4)
set -e
N=${1:-3}
mkdir -p out/chunks
[ "$KEEP" = 1 ] || rm -f out/chunks/*
B=/opt/pw-browsers/chromium
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error >/dev/null
TOTAL=$(npx remotion compositions out/bundle 2>/dev/null | awk '$1=="Short"{print $4}')
echo "frames: $TOTAL"
STEP=$(( (TOTAL + N - 1) / N ))
for i in $(seq 0 $((N-1))); do
  A=$((i*STEP)); Z=$(( (i+1)*STEP - 1 )); [ $Z -ge $TOTAL ] && Z=$((TOTAL-1))
  [ "$KEEP" = 1 ] && [ -s out/chunks/c$i.mp4 ] && continue
  npx remotion render out/bundle Short out/chunks/c$i.mp4 --frames=$A-$Z --scale=0.6667 --concurrency=1 --muted \
    --gl=swangle --browser-executable=$B --timeout=240000 --crf=16 --log=error > out/chunks/c$i.log 2>&1 &
done
# audio via ffmpeg: remotion --codec=wav would render every 3D frame just to collect sound
python3 scripts/mix_audio.py
wait
for i in $(seq 0 $((N-1))); do [ -s out/chunks/c$i.mp4 ] || { echo "RENDER_FAIL chunk $i"; tail -3 out/chunks/c$i.log; exit 1; }; done
for i in $(seq 0 $((N-1))); do echo "file 'c$i.mp4'" ; done > out/chunks/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -i out/chunks/audio.wav -map 0:v -map 1:a \
  -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest out/short_720.mp4
ls -la out/short_720.mp4; echo RENDER_OK
