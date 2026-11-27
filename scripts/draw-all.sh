#!/usr/bin/env bash
# draw-all.sh [file-cảnh] : vẽ lần lượt mọi cảnh trong config/scenes.txt (tuần tự, không gửi chồng)
cd "$(dirname "$0")"
F="${1:-../config/scenes.txt}"
grep -v '^\s*#' "$F" | grep '|' | while IFS='|' read -r ten canh; do
  ten="$(echo $ten)"; [[ -f "${OUT_DIR:-../out}/$ten.webp" ]] && { echo "bỏ qua $ten (đã có)"; continue; }
  echo "== vẽ $ten"; ./draw.sh "$ten" "$canh" < /dev/null
done
