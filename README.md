# muse-ad-banners

Skill cho Claude Code (cũng đọc được như hướng dẫn thường): làm bộ banner vuông quảng bá dịch vụ, hình 3D do **Muse (muse.ai)** vẽ, chữ tiếng Việt + logo + nút do khuôn HTML đặt lên nên luôn đúng dấu, kèm bài đăng Facebook do Muse viết.

![preview](examples/preview.png)

## Cài
- Claude Code: chép thư mục này vào `~/.claude/skills/muse-ad-banners/`, rồi nói "làm bộ banner dịch vụ bằng Muse".
- Dùng tay: làm theo `SKILL.md`.

## Cấu trúc
```
config/brand.json            logo, web, chữ trên nút, màu, font
config/banners.json          chữ từng tấm (offer | feature | screenshot)
config/scenes.txt            mô tả cảnh cho Muse vẽ
config/style-prompt.txt      mô tả linh vật + phong cách chung (ghép vào mọi cảnh)
config/mascot-first-prompt.txt  câu vẽ linh vật lần đầu
scripts/draw.sh, draw-all.sh gửi lệnh vẽ, chờ, tải ảnh gốc 1600x1600
scripts/*.mjs                điều khiển tab Muse qua Chrome DevTools Protocol
template/build.py, banner.css dựng banner 1080x1080 từ ảnh Muse + cấu hình
prompts/facebook-post.txt    đề mẫu nhờ Muse viết bài đăng
examples/                    5 ảnh Muse mẫu + ảnh xem trước (chạy thử build.py không cần Muse)
```

## Chạy thử không cần Muse
```
mkdir -p out && cp examples/muse-images/*.webp out/
pip install playwright pillow && python3 -m playwright install chromium
python3 template/build.py
```

## Lưu ý
- Script điều khiển trình duyệt của chính bạn qua cổng debug cục bộ (127.0.0.1). Chỉ mở cổng này trên máy của mình, dùng hồ sơ trình duyệt riêng.
- Muse là dịch vụ của bên thứ ba; tuân theo điều khoản sử dụng của họ. Giao diện muse.ai có thể đổi làm script cần sửa bộ chọn (selector).

Giấy phép: MIT.
