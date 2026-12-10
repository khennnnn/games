# CHƠI ĐÊ — Chơi game đê (v16.3.0)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build), hỗ trợ **1–4 người chơi**, **đấu AI** và **ghép phòng 2 máy Online P2P kèm Chat & Gọi thoại**.

## Nâng cấp Giao Diện Toàn Diện (v16.3.0)
- **Bỏ giao diện trắng chói, tập trung tối ưu sâu 3 giao diện chuẩn:**
  1. **🍵 Matcha Ấm Áp (Mặc định):** Tông giấy kem Nhật & xanh rêu dịu mắt, đồng bộ cả thẻ game, hộp thoại Phòng Online, Hướng dẫn & thông báo (không còn bật khung đen lạc tông).
  2. **🌙 Đêm Dịu Mắt:** Tông xám xanh lì cao cấp, chữ sáng rõ, không chói neon.
  3. **🌅 Hoàng Hôn Ấm:** Tông mận trầm ấm kết hợp hổ phách & san hô đồng bộ toàn bộ thành phần giao diện.
- **Thanh chuyển nhanh 3 giao diện ngay trên trang chủ** (kèm nút đổi nhanh trên thanh Topbar) với chuyển màu mượt mà và tự động lưu lựa chọn.
- **Kiến trúc CSS chuẩn Design Token:** Gọn sạch, thống nhất toàn bộ biến màu, giữ đúng 7 khối `@media` ở cuối file, nạp động 10 mô-đun game, hỗ trợ đầy đủ deep-link `#play-<id>`, nút Back trình duyệt, Unikey Tiếng Việt và đồng bộ tên người chơi toàn web.

## Bản vá Hiển Thị & Chống Nháy (v16.3.0)
- **Xóa sạch lỗi nháy trắng khi rê chuột vào thẻ game:** Bỏ `content-visibility: auto`, bỏ `filter: brightness()` trên SVG cover và bỏ `backdrop-filter` bên trong khung thẻ; khôi phục đầy đủ `transition` mượt cho `transform` của thẻ game.
- **Xóa sạch lỗi giật/nháy ở nút `Đấu máy` / `1 máy` / `2 máy`:** Giảm độ nâng thẻ về `-3px` mượt mà và bỏ dịch chuyển nhảy nút khi rê chuột vào thanh chế độ.
- **Giảm chói & chuẩn hóa độ tương phản toàn bộ 46 game:** Làm mới sân Sút Luân Lưu (trời hoàng hôn + nhãn góc nền tối chữ trắng rõ 100%), sửa nhãn bị chìm trên nền trời ở Bay Vượt Cột, dịu mắt sân băng Khúc Côn Cầu, đồng cỏ Rắn Săn Mồi, nền tối Ném Phi Tiêu, sửa chữ nhạt ở Chuyền Bom & Đấu Trí Màu Sắc, và vá lỗi chữ tối trên nền tối ở Rắn Leo Thang.

## Bản tối ưu Zero-Flash & GPU (v16.3.0)
- **Chuyển giao diện & chuyển màn hình không còn 1 khung hình nháy trắng:** Gỡ `color-scheme` gây reset bề mặt root trên Chrome/Edge, thay bằng scrollbar tùy biến mượt theo theme; áp dụng cơ chế đóng băng chuyển tiếp tức thời (`withInstantPaint` + `html.theme-switching`) khi đổi theme và khi vào/thoát game.
- **Loại bỏ 100% `filter: blur(115px)` và `transition: all`:** Thay bóng mờ nền bằng gradient đa điểm nhẹ GPU, dọn sạch toàn bộ 13 dòng `transition: all` sang thuộc tính tường minh, bỏ dịch chuyển giật mép nút trên Topbar & thanh lọc, đồng bộ màu thanh địa chỉ di động (`meta[name="theme-color"]`).

## Bản tối ưu Tuyệt Đối Không Nháy (v16.3.0)
- **Gỡ bỏ hoàn toàn lớp nền GPU động (`.bg-ambient` / `.orb`) và toàn bộ `backdrop-filter`:** Xóa triệt để nguyên nhân trình duyệt Windows/Chromium dựng lại lớp GPU gây chớp trắng khi rê chuột qua thẻ game, mục Vừa chơi gần đây và thanh lọc thể loại.
- **100% bề mặt màu đặc (solid opaque hex) & không còn màu trắng chói ở Matcha:** Đổi màu hover thẻ ở Matcha từ `#fffdf8` (trắng tinh) sang `#e7edd9` (xanh rêu ấm), màu hover nút sang `#dce6d2`; Đêm và Hoàng hôn dùng 100% màu đặc thay vì bán trong suốt `rgba()`.
- **Gỡ bỏ `cardFadeIn`, `card-play-overlay`, `transform` trên hover & ghi nhớ thanh Vừa chơi gần đây:** Rê chuột và bấm chuyển tab lọc (`Yêu thích`, `Nhóm 2–4P`...) phản hồi tức thì, không nháy, không giật.
