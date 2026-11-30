#!/usr/bin/env bash
# Scaffold a new "What If" stickman episode from the reference project.
# Usage: bash new_episode.sh <slug>   e.g. what-if-you-lived-on-mars
set -euo pipefail
slug="$1"
root="$(git rev-parse --show-toplevel)"
src="$root/production/what-if-1-billion-years-past"
dst="$root/production/$slug"
[ -e "$dst" ] && { echo "exists: $dst"; exit 1; }
mkdir -p "$dst/anim"
cp "$src"/{lines.py,tts.py,build.py,style.md} "$dst/"
(cd "$src/anim" && tar --exclude=node_modules --exclude=out -cf - .) | (cd "$dst/anim" && tar -xf -)
rm -f "$dst/anim/src/timeline_"*.json "$dst"/chapters_*.txt
echo '{"beats":[]}' > "$dst/anim/src/timeline_en.json"; echo '{"beats":[]}' > "$dst/anim/src/timeline_ru.json"
(cd "$dst/anim" && npm i --loglevel=error >/dev/null 2>&1) &
echo "created $dst — edit lines.py (scenes reuse SC keys from anim/src/scenes.tsx), then follow SKILL.md steps 3-8"
wait
