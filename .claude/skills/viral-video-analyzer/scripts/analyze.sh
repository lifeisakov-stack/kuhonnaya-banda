#!/usr/bin/env bash
# Full analysis pipeline for a folder of videos (or a single file).
# Usage: analyze.sh <video_or_dir> <out_dir> [whisper_model=small]
# Produces per video: audio .wav, transcript, hook sheet, full contact sheet,
# dense timestamped sheets (every 3s, for wordless videos), cut stats, loudness.
set -euo pipefail
IN="$1"; OUT="$2"; MODEL="${3:-small}"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"/{audio,tr,frames,dense,stats}

if [ -d "$IN" ]; then mapfile -t FILES < <(find "$IN" -maxdepth 1 -type f \( -iname '*.mp4' -o -iname '*.mov' -o -iname '*.mkv' -o -iname '*.webm' \) | sort)
else FILES=("$IN"); fi

for f in "${FILES[@]}"; do
  b="$(basename "${f%.*}")"
  echo ">> $b"
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  ffmpeg -v error -y -i "$f" -ac 1 -ar 16000 "$OUT/audio/$b.wav"
  mkdir -p "$OUT/frames/$b" "$OUT/dense/$b"
  # Hook: first 30s, 1 frame / 3s
  ffmpeg -v error -y -t 30 -i "$f" -vf "fps=1/3,scale=320:-1,tile=5x2" -frames:v 1 "$OUT/frames/$b/hook.jpg"
  # Whole video overview: 20 tiles
  iv=$(python3 -c "print(max($d/20,0.1))")
  ffmpeg -v error -y -i "$f" -vf "fps=1/$iv,scale=320:-1,tile=5x4" -frames:v 1 "$OUT/frames/$b/sheet.jpg"
  # Dense timestamped sheets: 1 frame / 3s, 12 per sheet (read these for wordless videos)
  ffmpeg -v error -y -i "$f" -vf "fps=1/3,scale=480:-1,drawtext=text='%{pts\:hms}':x=5:y=5:fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=4x3" "$OUT/dense/$b/s%02d.jpg"
  # Cuts (scene changes)
  ffmpeg -hide_banner -nostats -i "$f" -vf "scale=160:-1,select='gt(scene,0.3)',showinfo" -an -f null - 2>&1 \
    | grep showinfo | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$OUT/stats/$b.cuts" || true
  # Loudness (music-only detection helper)
  vol=$(ffmpeg -nostats -i "$f" -af volumedetect -vn -f null /dev/null 2>&1 | grep -o 'mean_volume: [-0-9.]* dB' || echo "n/a")
  python3 - "$OUT/stats/$b.cuts" "$d" "$b" "$vol" >> "$OUT/stats/summary.txt" <<'EOF'
import sys
p,d,b,vol=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4]
t=[float(x) for x in open(p) if x.strip()]
n=len(t)
print(f"{b}\tdur={d:.0f}s\tcuts={n}\tcuts/min={n/d*60:.1f}\tavg_shot={d/max(n,1):.1f}s\tcuts_first30s={sum(1 for x in t if x<30)}\t{vol}")
EOF
done

python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper
python3 -I "$HERE/transcribe.py" "$MODEL" "$OUT/tr" "$OUT"/audio/*.wav
python3 -I "$HERE/text_stats.py" "$OUT/tr" >> "$OUT/stats/summary.txt"
echo "DONE. Summary:"; cat "$OUT/stats/summary.txt"
