# CHƠI ĐÊ — Bản PC Desktop v2.0.0 (56 Trò Chơi)

Cổng **56 trò chơi** tối ưu cho trình duyệt **PC màn hình rộng** (HTML/CSS/JavaScript thuần, không cần cài đặt). Hỗ trợ **Chơi với AI**, **Chung 1 máy (2–4P)** và **Online 2–4 người** (MQTT WSS + WebRTC P2P UDP, kèm Chat chung & Phòng Mic mở).

## Cách chạy nhanh
1. Giải nén toàn bộ thư mục.
2. Mở trực tiếp `index.html` bằng Chrome, Edge hoặc Firefox (hoặc chạy qua VS Code Live Server / `python -m http.server`).

## Phím tắt chung trên PC
| Phím | Chức năng |
| :--- | :--- |
| `Esc` | Đóng hộp thoại / Mở menu Tạm dừng |
| `P` | Tạm dừng / Tiếp tục trò chơi |
| `/` | Nhảy nhanh vào ô tìm kiếm ở Trang chủ |
| `M` | Bật / Tắt âm thanh |
| `F` | Toàn màn hình |
| `T` | Bật / Tắt Phòng Cúp & Thành Tựu |

## Nâng cấp & Bản vá trong v2.0.0
* **Thanh điều hướng & Giao diện (`styles.css`, `index.html`, `app.js`):**
  * Gom gọn thanh topbar trong trận thành **1 hàng duy nhất** không xuống dòng, đồng bộ chiều cao nút `34px`, lược bỏ nhãn thừa trong trận.
  * Sửa tương phản nút trên nền sáng (`paper` / `pop`), nâng `z-index` khung Chat & Mic nổi trên phòng chờ 2–4P, sửa phím `T` để đóng được Phòng Cúp, vá rò rỉ micro khi đóng phòng lúc đang hiện hộp thoại cấp quyền.
* **Tối ưu hiệu năng 60fps & Tăng độ sắc nét (`core.js`, `styles.css`, `kitchenparty.js`, `arcade.js`, `supergames.js`, `race3d.js`, `firewater.js`, `moregames.js`):**
  * Khớp độ phân giải backing-store Canvas theo đúng kích thước hiển thị × DPR (Retina/HiDPI sắc nét, hết nhòe chữ/sprite).
  * Thêm bộ đệm **Offscreen Emoji Sprite Cache (`DuoArena.drawEmoji`)** và bake sẵn các quầy tĩnh vào offscreen canvas để triệt tiêu nghẽn cổ chai `fillText` emoji trên macOS/Windows; chuyển sang Canvas không trong suốt (`alpha: false`), bỏ `backdrop-filter` & `will-change` dư thừa gây tụt FPS.
* **Quán Trà Sữa & Bếp Loạn Đôi (`kitchenparty.js`):**
  * Sửa lỗi không lấy được đồ tường bên trái (`Size M`, `Size L`, `Đường`, `Bỏ`) ở các góc giao với chuông phục vụ / máy pha.
  * Căn chỉnh lại bong bóng đơn hàng để chữ `100% đường` nằm gọn đẹp bên trong khung.
  * Khóa mua hàng/chọn thẻ cục bộ phía Khách ở màn tổng kết ngày Online, đồng bộ `totalCareerRev`, và đồng bộ nguyên liệu ném bay (`thrownItems`) ở Bếp Loạn Đôi Online.
* **Nâng cấp đồ họa Cò Quay Nga & Quán Rượu Nói Dối (`tabletop.js`, `styles.css`):**
  * **Cò Quay Nga:** Bàn câu lạc bộ ngầm bake offscreen 60fps, bóng Dealer mắt phát sáng có nhịp thở, Shotgun 12-Gauge chi tiết kèm tia laser ngắm & màn hình CRT nhịp tim ECG, mở rộng khóa gửi đúp `bsNetLock` cho vật phẩm.
  * **Quán Rượu Nói Dối:** Nâng cấp bàn rượu baize xanh kèm ổ quay 6 viên SVG xoay trực quan, bộ bài giấy kem viền vàng & Joker ánh kim, ảnh đại diện nhân vật từng ghế và dấu đóng `🚨 NÓI DỐI!`.
* **Đồng bộ Online bổ sung:** Chặn dùng vật phẩm theo giữ phím ở Đua Xe 3D (`race3d.js`); mở rộng `netLock` UNO (`partygames.js`); thêm kiểm tra `fromNet` cho 5 game bàn cờ (`moregames.js`); chặn đẩy hộp lún tường (`firewater.js`); tránh giật vị trí Khách lúc giao bóng Bóng Chuyền (`arcade.js`).
