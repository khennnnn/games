# CHƠI ĐÊ — Bản PC Desktop v2.2.0 (56 Trò Chơi)

Cổng **56 trò chơi** tối ưu cho trình duyệt **PC màn hình rộng** (HTML/CSS/JavaScript thuần, không cần cài đặt). Hỗ trợ **Chơi với AI**, **Chung 1 máy (2–4P)** và **Online 2–4 người** (MQTT WSS + WebRTC P2P UDP, kèm Chat chung & Phòng Mic mở).


## Nâng cấp & Bản vá trong v2.2.0
* **Âm thanh (`js/core.js`):** chuyển BGM sang bộ lập lịch look-ahead theo `AudioContext.currentTime` để giảm lệch nhịp khi trình duyệt tải nặng; dùng `latencyHint: interactive` có fallback; cân chỉnh compressor và bổ sung foley riêng cho móc câu, đá nặng, kho báu/tiền vàng. Các thanh âm lượng SFX/BGM và cài đặt mute hiện có vẫn được giữ nguyên.
* **Liar’s Bar & Cò Quay Nga (`styles.css`):** nâng cấp bố cục quán rượu/bàn nỉ, ghế người chơi, khu bài trên tay, HUD và nút hành động; tối ưu bố cục theo kích thước màn hình và tôn trọng `prefers-reduced-motion`. Logic ván chơi và đồng bộ phòng hiện có được giữ lại.
* **Đào Vàng (`js/supergames.js`, `styles.css`):** giao diện hầm mỏ phong cách miền Tây, HUD/điểm số, nút thả móc và ném mìn rõ ràng trên desktop. Giữ cơ chế móc xoay, kéo vật, kho báu, vật cản, dynamite, nâng cấp, chế độ cổ điển/chiến dịch và đồng bộ online sẵn có.
* **Phòng 3–4 người (`js/core.js`):** kiểm tra backpressure theo từng kênh P2P của host-star thay vì chỉ kiểm tra một kênh; định tuyến input/mua vật phẩm Đào Vàng thẳng về host để tránh phát tán gói hành động qua MQTT tới mọi người chơi. Giữ nguyên schema và tên message hiện tại.
* **Bảo toàn mã nguồn:** không xóa game/module gốc; các thay đổi giao diện được thêm theo selector riêng, các hàm SFX mới được thêm mà không đổi tên API SFX cũ.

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
| `F` | Toàn màn hình (tự bỏ qua ở *Granny* & *Bếp Loạn Đôi* để tránh trùng phím trong trận) |
| `T` | Bật / Tắt Phòng Cúp & Thành Tựu |

## Nâng cấp & Bản vá trong v2.1.0
* **Engine & Đồ họa (`js/core.js`):**
  * Bổ sung `DuoArena.setupHiDPI` & `DuoArena.createOffscreen` chuẩn Retina/HiDPI sắc nét.
  * Nâng cấp bộ đệm **LRU (`Map`)** cho Emoji (`2–3×` DPR, 280 mục) và Glow (`2×` DPR, 140 mục), loại bỏ tình trạng xóa trắng cache đột ngột.
  * Sửa 4 lỗi nét `stroke()` cắt ngang hình trong `DuoArena.Sprites` (mũ đầu bếp, miệng thú, kính phi công Bomber, ria mép Thợ đào vàng), thay emoji `💢` bằng `DuoArena.drawEmoji`, và cache toàn bộ gradient tĩnh theo `WeakMap`.
  * Vá rò rỉ micro trong `VoiceRoom` khi đóng phòng lúc hộp thoại cấp quyền còn mở; vá lỗi gói tin coalesced ghi đè gói ưu tiên hoặc mất trường delta trong `DuoArena.Net.send`; vá vòng đời & timeout trong `createTurnIntro`.
* **Giao diện, Khởi động & Phím tắt (`index.html`, `js/app.js`, `styles.css`, `js/art.js`):**
  * Loại bỏ độ trễ khởi động 2 giây: tải trực tiếp `core.js`, `art.js`, `app.js` ngay lập tức và kiểm tra `version.json` bất đồng bộ ở nền.
  * Vá xung đột phím `Ctrl/Cmd/Alt + F/P/T/M` và phím `F` trong trận.
  * Tối ưu `renderHub()` với bộ đệm DOM thẻ (`hubCardCache`): bấm Yêu thích (♥) hoặc Xem thêm không còn dựng lại toàn bộ 56 ảnh bìa SVG.
  * Chuẩn hóa toàn bộ trọng số chữ `900` → `800` khớp Google Fonts, tối ưu độ tương phản cho 2 thế giới sáng (`paper`, `pop`) và phân tầng rõ ràng `z-index` giữa Lobby, Chat Dock và các hộp thoại Tạm dừng/Cài đặt/Hướng dẫn/Phòng Cúp.
* **Tối ưu 60fps & Dọn dẹp tài nguyên trên 14 module game (56 trò chơi):**
  * Đồng bộ `{ alpha: false }` cho toàn bộ Canvas chính không trong suốt (`extragames.js`, `kitchenparty.js`, `mastergames.js`, `progames.js`) và nâng cấp HiDPI Retina cho 2 khung Tetris (`#tt-c1`, `#tt-c2`).
  * Chuyển các lệnh `fillText` vẽ emoji trực tiếp trong vòng lặp render (`supergames.js`, `kitchenparty.js`, `race3d.js`, `tabletop.js`) sang bộ đệm sprite `DuoArena.drawEmoji`.
  * Cache hóa các `CanvasGradient` tĩnh thay vì tạo mới mỗi khung hình ở *Bóng Chuyền*, *Sút Luân Lưu*, *Bếp Loạn Đôi*, *Cờ Tướng*, *Carrom*, *Phi Tiêu*, *Sumo*, *Bắn Pháo*, *Đua Xe 3D*, *Đào Vàng*, *Đặt Bom*, *Granny*, *Bắn Bóng* và *Cò Quay Nga*.
  * Dọn dẹp triệt để mọi `setTimeout` khi khởi động lại hoặc thoát trò chơi (`battleship.js`, `board.js`, `casual.js`, `extragames.js`, `kitchenparty.js`, `mastergames.js`, `moregames.js`, `partygames.js`, `progames.js`, `tabletop.js`).
