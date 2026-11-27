---
name: muse-ad-banners
description: Làm bộ banner vuông quảng bá dịch vụ (carousel quảng cáo Facebook/Instagram) với hình 3D do Muse (muse.ai) vẽ, có một linh vật xuyên suốt cả bộ, còn chữ tiếng Việt, logo và nút do khuôn HTML đặt lên nên chữ luôn đúng dấu. Kèm bước nhờ Muse viết bài Facebook đăng cùng. Dùng khi người dùng nói "làm bộ banner dịch vụ", "carousel quảng cáo", "cho Muse vẽ hình quảng bá", hoặc gửi mẫu banner của hãng khác và muốn làm bản cho thương hiệu mình.
---

# Banner quảng cáo bằng Muse + khuôn HTML

Ý chính: **AI vẽ hình, máy đặt chữ.** Ảnh AI hay viết sai dấu tiếng Việt và lệch font, nên Muse chỉ vẽ cảnh (linh vật, đồ vật 3D, bầu trời), còn tiêu đề, logo, web và nút do `template/build.py` dựng bằng HTML/CSS rồi chụp ra PNG 1080x1080.

## Chuẩn bị (1 lần)
1. Node 22+, Python 3, `pip install playwright pillow && python3 -m playwright install chromium`.
2. Một trình duyệt nhân Chromium (Chrome, Opera, Edge) dùng hồ sơ riêng, đăng nhập muse.ai, mở kèm cổng điều khiển:
   `"<đường dẫn trình duyệt>" --user-data-dir="<thư mục hồ sơ riêng>" --remote-debugging-port=9222 https://muse.ai/`
   Cổng khác 9222 thì đặt `CDP_PORT=<cổng>`. Nhiều tab Muse thì đặt `MUSE_TAB=<id tab>` (xem id ở `http://127.0.0.1:9222/json`).
3. Điền `config/brand.json` (logo, web, chữ trên nút, 4 màu, font Google Fonts có tiếng Việt) và đặt logo vào `template/assets/`.

## Quy trình
1. **Chốt linh vật:** gửi `config/mascot-first-prompt.txt` cho Muse (sửa mô tả theo thương hiệu), xem ảnh, chưa ưng thì bảo Muse sửa tới khi ưng. Mọi cảnh sau vẽ trong CÙNG cuộc chat để giữ đúng linh vật.
2. **Sửa `config/style-prompt.txt`** cho khớp linh vật đã chốt (câu này được ghép vào đầu mọi cảnh).
3. **Viết cảnh** vào `config/scenes.txt`, mỗi dòng `tên | mô tả cảnh`. Chạy `scripts/draw-all.sh` (hoặc từng cảnh: `scripts/draw.sh 3 "<cảnh>"`). Ảnh gốc 1600x1600 về `out/<tên>.webp`.
4. **Điền chữ** vào `config/banners.json`: kiểu `offer` (chữ nổi 3D cho ưu đãi), `feature` (từ khoá + dòng phụ), `screenshot` (thêm ảnh chụp web thật trong khung trình duyệt, chỉnh vị trí bằng `box`).
5. **Dựng:** `python3 template/build.py` → `out/banner-N.png` + `out/preview.png`. Xem từng tấm: chữ có đè lên chủ thể không, nút có che mất hình không. Hỏng thì sửa `box`/chữ, hoặc vẽ lại cảnh đó với chủ thể to hơn/cao hơn.
6. **Bài đăng:** mở 1 cuộc chat phụ mới trong Muse (nút New side chat), dán `prompts/facebook-post.txt` đã điền. Đọc lại trước khi đăng.

## Kinh nghiệm khi điều khiển Muse
- Muse mất 4–6 phút mỗi cảnh (nó tự thử nhiều bản rồi chọn). Gửi tuần tự, không gửi chồng.
- Đặt bố cục bằng câu "chủ thể ở NỬA DƯỚI, khoảng 40–90% chiều cao, phía trên là bầu trời mở". Đừng bảo "để trống 36% phía trên": Muse sẽ ép ảnh và dán một mảng màu phẳng rất xấu.
- Trang Muse chỉ giữ vài ảnh mới nhất trong trang, nên nhận ảnh mới bằng cách so tên ảnh cuối cùng (`last-image.mjs`), không đếm số ảnh.
- Ảnh trong khung chat chỉ 480px. `download.mjs` bấm chuột thật vào ảnh để mở bản gốc 1600px rồi mới tải.
- Muse có lúc gửi lại file cũ thay vì vẽ mới (khi đề giống đề trước). Đổi câu chữ hoặc nói rõ "vẽ bản mới".
- "Delivery not confirmed" hoặc "Muse is warming up": tải lại trang, chờ 1–2 phút rồi gửi lại. Không để 2 người/2 phiên cùng gửi vào một cuộc chat.

## Nguyên tắc nội dung
- Chỉ ghi số liệu và ưu đãi có thật, ưu đãi phải kèm điều kiện ("tuỳ gói").
- Lấy cảm hứng từ mẫu của hãng khác thì lấy nhịp bố cục, đừng chép dấu nhận diện riêng của họ (hình khối đặc trưng, linh vật, câu chữ).
- Font tiêu đề nên có cá tính hợp với logo. Một font sans đậm dùng khắp nơi trông "kiểu AI".
