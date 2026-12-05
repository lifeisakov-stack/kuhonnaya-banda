#!/bin/bash
# Render the vertical 3D short fast on CPU (SwiftShader): N independent browser processes, each concurrency=1
# (concurrency>1 inside one browser corrupts frames into tiles), rendered straight at 720p (--scale), audio separately.
#   bash scripts/render3d.sh [N=3]  -> out/short_720.mp4
set -e
N=${1:-3}
mkdir -p out/chunks
rm -f out/chunks/*
B=/opt/pw-browsers/chromium
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error >/dev/null
TOTAL=$(npx remotion compositions out/bundle 2>/dev/null | awk '$1=="Short"{print $4}')
echo "frames: $TOTAL"
STEP=$(( (TOTAL + N - 1) / N ))
for i in $(seq 0 $((N-1))); do
  A=$((i*STEP)); Z=$(( (i+1)*STEP - 1 )); [ $Z -ge $TOTAL ] && Z=$((TOTAL-1))
  npx remotion render out/bundle Short out/chunks/c$i.mp4 --frames=$A-$Z --scale=0.6667 --concurrency=1 --muted \
    --gl=swangle --browser-executable=$B --timeout=240000 --crf=16 --log=error > out/chunks/c$i.log 2>&1 &
done
npx remotion render out/bundle Short out/chunks/audio.wav --codec=wav --log=error > out/chunks/audio.log 2>&1 &
wait
for i in $(seq 0 $((N-1))); do echo "file 'c$i.mp4'" ; done > out/chunks/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -i out/chunks/audio.wav -map 0:v -map 1:a \
  -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest out/short_720.mp4
ls -la out/short_720.mp4; echo RENDER_OK
