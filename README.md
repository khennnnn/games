# DUO ARENA — Cổng Game 2 Người & Đấu Máy (v5.2.0)

Cổng game web tĩnh thuần HTML/CSS/JavaScript (không cần build), đồ họa sắc nét, quản lý phiên bản tập trung tại **duy nhất 1 tệp `version.json`** cho GitHub Pages.

## 6 Trò Chơi
1. **Lửa & Nước (16 màn)** — Trần cao thoáng đãng (`>= 200px`), 1 máy & 2 máy Online.
2. **Khúc Côn Cầu Neon** — Khung lớn 60FPS, Đấu máy (AI), 1 máy & 2 máy Online.
3. **Đấu Tăng Neon** — 3 bản đồ phản đạn, power-up, Đấu máy (AI), 1 máy & 2 máy Online.
4. **Hải Chiến (Battleship 10×10)** — 5 chiến hạm SVG thật, click trái đặt tàu & chuột phải xoay tàu, Đấu máy (AI), 1 máy & 2 máy Online.
5. **Cờ Caro 15×15** — Bàn lớn quân SVG phát sáng, luật chặn 2 đầu, AI chiến thuật, 1 máy & 2 máy Online.
6. **Cờ Lật Othello (8×8)** — Bàn xanh ngọc cỡ lớn hiển thị số quân lật (`+n`), AI Minimax, 1 máy & 2 máy Online.

## Cách phát hành bản cập nhật mới (Chỉ sửa duy nhất 1 chỗ)
Mỗi khi bạn cập nhật bất kỳ tệp CSS hoặc JS nào lên GitHub:
1. Mở duy nhất tệp **`version.json`** và đổi giá trị `"version"` (ví dụ: `"5.1.0"` → `"5.2.1"`), có thể sửa thêm `"note"` nếu muốn hiện mô tả thay đổi.
2. Không cần sửa `index.html` hay bất kỳ tệp nào khác:
   - Máy mở trang mới sẽ tự đọc `version.json` và tải ngay `styles.css?v=5.2.1` cùng toàn bộ 6 tệp `js/*.js?v=5.2.1`.
   - Máy đang mở sẵn bản cũ sẽ tự hiện thông báo **"Đã có phiên bản mới"** và nút **Cập nhật ngay** để xóa bộ nhớ đệm cũ và tải bản mới.
