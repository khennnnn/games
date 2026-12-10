# DUO ARENA — Cổng 30 Game 2 Người & Đấu Máy (v11.0.0)

Cổng game web tĩnh thuần HTML/CSS/JavaScript (không cần build), tối ưu mượt mà cho cả **Điện thoại (iOS/Android)** và **Máy tính**, tích hợp **Chat & Gọi thoại P2P**, **Tự động Random người đi trước hồi hộp**, **Hỗ trợ nút Back trình duyệt/điện thoại** và quản lý phiên bản tập trung tại **`version.json`**.

## 30 Trò Chơi Đa Dạng
- **Hành động (10):** Khúc Côn Cầu Neon, Đấu Tăng Neon, Rắn Ánh Sáng (Tron), Bóng Chuyền Neon, Đấu Sumo Neon, Bóng Bàn Neon, Kéo Co Neon, Rắn Săn Mồi Đấu Trường, Sút Luân Lưu Neon, Bay Vượt Cột Song Đấu.
- **Chiến thuật (11):** Hải Chiến (5 tàu SVG), Cờ Caro 15×15, Cờ Lật Othello, Cờ Đam 8×8, Ô Ăn Quan, Cờ Bốn Hàng, Cờ Gánh Việt Nam, Caro Siêu Cấp, Cờ Lục Giác Hex 9×9, Bốc Đá Chiến Thuật (Nim), Rải Sỏi Kalah (Mancala).
- **Giải đố & Phản xạ (9):** Lửa & Nước (16 màn), Nối Ô Vuông (6×6 – 8×8), Lật Thẻ Song Đấu, Dò Mìn Song Đấu, Phản Xạ Siêu Tốc, Đập Mục Tiêu Neon, Tính Nhẩm Tốc Độ, Đấu Trí Màu Sắc (Stroop), Oẳn Tù Tì 5 Nguyên Tố.

## Nâng cấp ở bản v11.0.0
- **Sửa triệt để lỗi nút Back trình duyệt/điện thoại:** Tích hợp SPA History Router (`pushState` / `replaceState` / `popstate`) hoạt động trên cả `https://` lẫn `file://` — bấm Back khi đang chơi game sẽ quay về Trang chủ, bấm Back khi mở hộp thoại Phòng Online / Hướng dẫn sẽ đóng hộp thoại thay vì thoát khỏi web.
- **Thêm 8 game mới (tổng 30 game):** Đầy đủ ảnh bìa SVG, biểu tượng riêng, đấu AI, 1 máy và 2 máy Online.
- **Tìm kiếm nhanh tiếng Việt không dấu:** Lọc tức thì trong 30 trò chơi ngay trên trang chủ.
- **Vá lỗi & tối ưu:** Đồng bộ điểm tức thì cho Kéo Co Online, reset điểm khi chơi lại giữa trận ở Phản Xạ Online, tự kích hoạt nhận chạm cho Khách ở Đập Mục Tiêu và bảo vệ `setPointerCapture` trên trình duyệt di động.
