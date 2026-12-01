#!/bin/bash
# NB: concurrency>1 with swangle corrupts frames (tiled garbage) - keep 1.
# Render the vertical 3D short (WebGL via SwiftShader): bash scripts/render3d.sh  -> out/short_1080.mp4, out/short_720.mp4
set -e
mkdir -p out
npx remotion render src/index.ts Short out/short_1080.mp4 --gl=swangle --browser-executable=/opt/pw-browsers/chromium \
  --concurrency=1 --timeout=180000 --crf=20 --log=error
ffmpeg -loglevel error -y -i out/short_1080.mp4 -vf scale=720:1280 -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 160k -movflags +faststart out/short_720.mp4
ls -la out/short_*.mp4; echo RENDER_OK
