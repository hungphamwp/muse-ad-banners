#!/usr/bin/env bash
# draw.sh <tên-ảnh> "<mô tả cảnh>"
# Gửi 1 lệnh vẽ cho Muse (trình duyệt đã đăng nhập muse.ai, bật cổng CDP), chờ ảnh mới (tối đa 25 phút),
# bấm mở và tải bản gốc 1600x1600 về $OUT_DIR/<tên-ảnh>.webp
# Biến môi trường: CDP_PORT (mặc định 9222), MUSE_TAB (id tab, tuỳ chọn), OUT_DIR (mặc định ./out),
#                  STYLE_FILE (mặc định ../config/style-prompt.txt: câu mô tả linh vật + phong cách chung)
set -u
cd "$(dirname "$0")"
OUT_DIR="${OUT_DIR:-$PWD/../out}"; mkdir -p "$OUT_DIR"
STYLE="$(cat "${STYLE_FILE:-../config/style-prompt.txt}")"
truoc="$(node last-image.mjs)"
node send.mjs "Create a square image. $STYLE $2" >/dev/null
for i in $(seq 1 150); do
  sleep 10
  moi="$(node last-image.mjs)"
  if [[ -n "$moi" && "$moi" != "$truoc" ]]; then
    sleep 6; node download.mjs "$OUT_DIR/$1.webp" 1 2>&1 | grep -v -e MaxListen -e trace-warn; exit 0
  fi
done
echo "HET_GIO $1 (Muse chưa trả ảnh sau 25 phút, xem tab Muse: có thể nó hỏi lại hoặc gửi lại file cũ)"; exit 1
