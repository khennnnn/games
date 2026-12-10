# CHƠI ĐÊ — Chơi game đê (v19.0.0)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend, không phụ thuộc CDN ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại 2 lớp**.

## Điểm mới nổi bật ở bản v19.0.0
- **Gọi thoại 2 lớp — Nói là nghe rõ ở bất kỳ khoảng cách nào:**
  - Tự động mở khóa `AudioContext` và `<audio>` ngay trong thao tác chạm nút (khắc phục triệt để lỗi iPhone Safari chặn phát tiếng) và gắn listener chuẩn trước khi phát tín hiệu.
  - Ưu tiên WebRTC HD (đủ STUN + TURN); nếu mạng 4G/5G CGNAT chặn WebRTC sau 3,6 giây, hai máy tự động chuyển sang luồng thoại nén **ITU-T G.711 μ-law 8kHz** đi thẳng qua kênh **Cloud WebSocket Relay** đang chạy game.
- **Chuông gọi đến liên tục & rung báo rõ ràng:** Tự động đổ chuông giai điệu 2 nhịp lặp mỗi 2 giây kèm rung trên điện thoại và nháy sáng thanh cuộc gọi đến khi bấm **Nghe** hoặc **Từ chối**, kèm tiếng đổ chuông chờ nhẹ cho bên gọi.
- **Gọn sạch giao diện trong trận:** Gỡ bỏ hoàn toàn nút quay random đi trước thừa sau khi đã quay lượt đầu ở đủ 18 game đánh theo lượt (vẫn giữ nguyên vòng quay 50/50 ở ván 1 và luân phiên công bằng ở các ván sau).
