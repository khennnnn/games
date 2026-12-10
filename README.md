# CHƠI ĐÊ — Chơi game đê (v18.0.1)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend, không phụ thuộc CDN ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại trực tiếp**.

## Kiến trúc Đường Truyền Mới (v18.0.1 — Cloud WebSocket Relay)
- **Thay thế hoàn toàn WebRTC DataChannel / PeerJS bằng Cloud WSS Relay (MQTT 3.1.1 over WebSocket TLS):**
  - Chạy qua kết nối WebSocket mã hóa tiêu chuẩn giống Zalo/Messenger — **xuyên qua 100% mạng 4G/5G CGNAT (Viettel, VinaPhone, MobiFone) và mọi nhà mạng Wi-Fi (FPT, VNPT, Viettel)** ở bất kỳ khoảng cách nào.
  - **Dự phòng 3 máy chủ toàn cầu tự động** (`broker.emqx.io` → `broker.hivemq.com` → `test.mosquitto.org`), tự mã hóa máy chủ vào ký tự đầu tiên của mã phòng 6 ký tự nên chỉ cần nhập mã là hai máy tự khớp đúng máy chủ.
  - **Không còn mất phòng khi ra ngoài gửi link trên iPhone:** Quay lại Safari là tự đăng ký lại đúng kênh phòng cũ trong ~200ms, không bị lỗi trùng ID phòng.
  - **Ghép trận ngẫu nhiên tức thì (< 0,6 giây)** hỗ trợ ghép chéo người chọn game riêng với người bấm Chơi Ngẫu Nhiên, kèm nhắc đấu AI sau 30 giây.
  - **Không cần tải thư viện PeerJS từ CDN ngoài:** Giảm độ trễ khởi động và giữ nguyên gọi thoại WebRTC thông qua báo hiệu trực tiếp trên kênh WSS.
