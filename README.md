# CHƠI ĐÊ — Bản PC Desktop v1.0.0 (56 Trò Chơi)

Cổng **56 trò chơi** tối ưu dành riêng cho trình duyệt **PC màn hình rộng** (HTML/CSS/JavaScript thuần, không cần build hay cài đặt). Hỗ trợ **Chơi với AI**, **Chung 1 máy (2–4P)** và **Online 2–4 người** (MQTT WSS + WebRTC P2P UDP, kèm Chat chung và Phòng Mic mở có tắt tiếng/chat riêng cục bộ).

## Cách chạy nhanh
1. Giải nén toàn bộ thư mục.
2. Mở trực tiếp `index.html` bằng Chrome, Edge hoặc Firefox (hoặc chạy qua local server như VS Code Live Server / `python -m http.server`).

## Phím tắt chung trên PC
| Phím | Chức năng |
| :--- | :--- |
| `Esc` | Đóng hộp thoại / Mở menu Tạm dừng |
| `P` | Tạm dừng / Tiếp tục trò chơi |
| `/` | Nhảy nhanh vào ô tìm kiếm ở Trang chủ |
| `M` | Bật / Tắt âm thanh |
| `F` | Toàn màn hình |
| `T` | Mở Phòng Cúp & Thành Tựu |

*(Đã bỏ hoàn toàn phím tắt `R` để tránh bấm nhầm reset ván khi thao tác quanh cụm `WASD` hoặc xếp tàu Hải Chiến.)*

## Tóm tắt tối ưu & bản vá trong v1.0.0
* **Hệ thống & Online (`core.js`, `app.js`):**
  * Vá gán nhầm `seatIndex = 0` cho Khách khi ghép trận ngẫu nhiên (`findMatch`), tránh tranh quyền điều khiển ở 12 game 2–4P.
  * Tối ưu khung thành viên Voice Chat: cập nhật trạng thái nói trực tiếp lên phần tử DOM thay vì dựng lại `innerHTML` liên tục theo từng gói âm thanh PCM (giảm CPU và hết lỗi bấm trượt nút Mute), đồng thời dọn `speakTimers` khi rời phòng.
  * Escape HTML tên thành viên trong phòng chờ chống XSS; đảm bảo gói `__sys_leave` kịp gửi khi Chủ phòng đóng phòng chờ 4P; đặt lại bộ đếm lượt chơi khi xóa dữ liệu lưu.
* **Tối ưu & vá lỗi gameplay từng nhóm game:**
  * **Arcade (`arcade.js`):** Bake nền Đấu Tăng vào offscreen canvas, ngăn đạn tự hủy khi bắn sát tường, giữ xe Khách không lún tường; chuyển giảm chấn lưới Bóng Chuyền về fixed-step 60Hz; chống rớt tiếng chạm puck Air Hockey Online; gắn `roundId` cho gói điều khiển Tron.
  * **Hải Chiến (`battleship.js`):** Kiểm tra phase & kích thước dữ liệu `bs_ready`; hiển thị hướng dẫn chuột phải để xoay tàu.
  * **Giải đố & Bàn cờ (`casual.js`, `board.js`, `progames.js`):** Sửa kẹt hàng đợi `pendingNetFlips` trong Lật Thẻ Online, đổi bộ nhớ AI Lật Thẻ sang `Map` chuẩn FIFO, chặn cận trên Nối Ô Vuông; sửa chấm điểm sát mép cho AI Caro `vn_block`; khóa chồng `aiTimer` trong Đoán Mã Bí Mật; thêm kiểm tra `fromNet` cho Quoridor & Cờ Thú.
  * **Hành động & Phiêu lưu (`firewater.js`, `supergames.js`, `kitchenparty.js`, `race3d.js`):** Sửa lỗi đóng băng Khách khi dự đoán chết hụt ở Lửa & Nước và thêm tách hộp–hộp; sửa cộng thưởng 2 lần trên Khách ở Đào Vàng Online; sửa Trùm Đặt Bom ngừng thả bom khi P1 hết mạng; bật âm thanh bước chân định hướng cho Khách ở Bà Ngoại 3D và bỏ vòng lặp hạt bụi thừa; đồng bộ đầy đủ `perks`, `spareCounter` và chi phí/lợi nhuận cho Quán Trà Sữa Online; tăng tốc AI Cờ Tướng bằng cắt tỉa alpha-beta; sửa tên lửa Online đuổi ngược ở Đua Xe 3D và chuyển dùng vật phẩm sang bấm một nhịp.
  * **Party & Master (`mastergames.js`, `partygames.js`, `extragames.js`, `moregames.js`, `tabletop.js`):** Chặn giữ phím lặp 2 nhịp ở Phi Tiêu 301; reset rơi mềm Tetris; xử lý hòa điểm dẫn đầu Xì Dách Nhà Cái; kiểm tra biên vận tốc Carrom Online; bật tiếng tích tắc Chuyền Bom cho Khách; chặn gửi đúp khi lag trên Khách ở UNO, Cò Quay Nga và Quán Rượu Nói Dối; thêm phím `1–5` cho Sút Luân Lưu và `1–4` cho Tính Nhẩm / Đấu Trí Màu Sắc; sửa Flappy vẫn chạy hoạt ảnh khi Tạm dừng.
