# CHƠI ĐÊ — Chơi game đê (17.5.1)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build), hỗ trợ **Ghép trận ngẫu nhiên P2P**, **1–4 người chơi**, **đấu AI** và **tạo phòng mã 6 ký tự kèm Chat & Gọi thoại**.

## Điểm mới ở 17.5.1
- **Ghép trận ngẫu nhiên P2P (Serverless — chạy thẳng trên GitHub Pages):**
  - Bấm vào thẻ game (hoặc mục *Vừa chơi gần đây*) sẽ vào ngay hàng chờ ghép đối thủ trực tuyến cho trò đó (3 nút **Đấu máy / 1 máy / 2 máy** trên thẻ vẫn giữ nguyên để chọn trực tiếp).
  - Bấm **🎲 Chơi Ngẫu Nhiên** ở trang chủ cũng vào hàng chờ ghép trận và **tự động ghép chéo** với người đang chờ một trò chơi cụ thể (hoặc ghép với người Chơi Ngẫu Nhiên khác rồi bốc 1 trong 46 game).
  - **Nhắc sau 30 giây:** Hết 30 giây chưa thấy đối thủ sẽ hiện hộp thoại hỏi **Chơi với AI ngay** (hoặc 1 máy cho Lửa & Nước) hay **Tiếp tục chờ ghép trận**.
- **Hoàn thiện tối ưu Mobile cho đủ 46/46 game:**
  - Bổ sung đầy đủ cụm phím cảm ứng 2 người ở chế độ **1 máy** cho **Đấu Tăng**, **Rắn Ánh Sáng (Tron)**, **Đấu Sumo** và **Xếp Gạch Đối Kháng**.
  - Sửa bóng mờ xếp tàu cảm ứng trên **Hải Chiến** và khóa `touch-action: none` trên toàn bộ phím cảm ứng.

## Nâng cấp Đường Truyền P2P & Chống Mất Phòng (17.5.1)
- **Không còn mất phòng khi ra ngoài gửi link trên iPhone/Android:** Tự động nối lại WebSocket tín hiệu (`peer.reconnect()`) và tự giành lại **đúng mã phòng 6 ký tự cũ** ngay khi quay lại tab; lưu phòng chờ vào `sessionStorage` phòng trường hợp iOS Safari tải lại trang; giữ sáng màn hình bằng Wake Lock khi đang chờ phòng hoặc trong trận.
- **Nút 📤 Gửi link cho bạn bè (Native Share Sheet):** Gửi trực tiếp sang Zalo/Messenger ngay trong Safari mà không bị đóng kết nối nền.
- **Khắc phục lỗi bạn bè không vào được phòng (4G/5G ↔ Wi-Fi):** Bổ sung đầy đủ máy chủ **TURN Relay (UDP/TCP/TLS cổng 80 & 443)** song song STUN để xuyên NAT nhà mạng; phía Khách tự động thử kết nối lại tới **10 lần trong 30 giây** (nếu chủ phòng chưa kịp quay lại từ Zalo là tự khớp ngay khi chủ phòng mở lại tab) và tự thay kết nối mới nếu ICE bị treo.
- **Ổn định xuyên suốt trận đấu:** Heartbeat `__ping`/`__pong` mỗi 3.5 giây, tự động nối lại trong 10 giây nếu mạng chập chờn giữa ván, báo rời phòng tức thì khi đối thủ chủ động thoát và dự phòng 3 CDN cho thư viện PeerJS.

## Tối ưu Tốc độ Kết nối & Ghép trận (v17.5.1)
- **Tải PeerJS siêu nhanh tại Việt Nam:** Thêm `preconnect` tới `0.peerjs.com` và đua song song có trễ 1,6 giây giữa `jsDelivr` → `cdnjs` → `unpkg`.
- **Progressive ICE (STUN trước · TURN sau):** Lượt tạo phòng và lượt vào phòng đầu dùng STUN gọn nhẹ (`iceCandidatePoolSize: 2`) để kết nối dưới 1 giây; tự động nâng cấp sang TURN Relay khi phát hiện mạng 4G/5G chặn P2P trực tiếp.
- **Loại bỏ thời gian chờ chết khi ghép trận:** Bắt trực tiếp `peer-unavailable` trên từng ô chờ để kết thúc bước dò chỉ sau ~200–350ms thay vì đợi hết 3,6 giây, rút gọn hàng chờ và tăng tốc chu kỳ bắt tay lên 300ms.

## Bản vá Kết Nối Xuyên Mạng / Ở Xa (v17.5.1)
- **Trickle ICE song song STUN + TURN trên cả 2 đầu (`iceCandidatePoolSize: 0`):** Kết nối nội bộ vẫn dưới 300ms, đồng thời Chủ phòng và Khách ở xa khác mạng (Wi-Fi ↔ 4G/5G CGNAT) có sẵn luồng TURN ngay từ lượt đầu.
- **Ép xuyên NAT tự động (`iceTransportPolicy: 'relay'`):** Nếu lượt đầu bị mạng chặn UDP/P2P trực tiếp, lượt sau tự chuyển sang chế độ chỉ dùng máy chủ trung chuyển TURN (TCP/TLS cổng 80/443).
- **Chấm dứt lỗi tự cắt kết nối giữa lúc bắt tay ở xa:** Tăng ngưỡng chờ bắt tay xuyên mạng từ `3,2s` lên `8,5s` (`11s` cho relay), tự động reset bộ đếm ngay khi kênh mở (`conn.on('open')`), theo dõi trực tiếp `iceConnectionState === 'failed'` và cho Chủ phòng nhận cả `__hello` lẫn `__rejoin` nếu Khách nối lại.

## Bản vá Mobile iOS WebKit Toàn Diện (v17.5.1)
- **Vá dứt điểm lỗi bàn Hải Chiến bị co còn nửa chiều rộng trên iPhone:** Thay `aspect-ratio: 1` bên cạnh cột tọa độ bằng khung vuông tuyệt đối (`width: 100%; height: 0; padding-bottom: 100%`) và kéo đủ 100% chiều cao cho cột `1–10`, khớp thẳng hàng từng pixel với `A–J`.
- **Gia cố đồng loạt 12 bàn cờ lưới khác trên iOS Safari/WebKit:** Bổ sung `width: 100%; min-width: 0; min-height: 0` cho toàn bộ ô `<button>` của Caro, Cờ Vua, Cờ Đam, Othello, Cờ Bốn Hàng, Dò Mìn, Caro Siêu Cấp, Lật Thẻ, Đập Mục Tiêu, Phản Ứng Dây Chuyền, Cờ Thú và Đấu Trường 2048; bung `max-width: 100%` trên màn hình dọc.
- **Xóa sạch lỗi Topbar che đè thanh trạng thái game:** Bỏ `position: sticky` cho `body.in-game .topbar` trên điện thoại (`≤ 820px`) để giải phóng toàn bộ khung màn hình chơi game, đồng thời đổi nền Topbar cả 8 thế giới sang màu đặc không xuyên chữ; cập nhật hướng dẫn Hải Chiến thân thiện cảm ứng.
