# CHƠI ĐÊ — Chơi game đê (v19.2.1)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend, không phụ thuộc CDN ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại 2 lớp**.

## Điểm mới nổi bật ở bản v19.2.1
- **Hoàn thiện đồng bộ Online không khe hở:**
  - Gỡ `tr_st` khỏi `COALESCE_TYPES`, đồng bộ nhịp gửi 42ms và chỉ tăng chỉ số `sentLen` khi gửi thành công — đảm bảo gói delta **Rắn Ánh Sáng** không bị gộp mất hay gây lặp `tr_full_req`.
  - Bổ sung hàng đợi `pendingNet` cho **Cờ Cá Ngựa** (`ld_roll`, `ld_move`) và **Xí Ngầu Tham Lam** (`gr_roll`, `gr_hold` kèm cờ `waitingNextTurn`) để không rơi gói khi đối thủ thao tác nhanh trong lúc xúc xắc đang quay.
  - Sửa nhánh `ar_sync_req` ở **Bắn Pháo Tọa Độ** chỉ gửi lại `currentSeed` và `wind` hiện tại thay vì khởi động lại ván của Chủ phòng.
  - Gọi lại `placeStrikerForTurn()` và reset bộ đếm vật lý khi máy Khách nhận `cm_settle` ở **Bắn Bi Carrom** để bi cái luôn vào đúng vạch xuất phát lượt mới.
- **Chặn chuông gọi đến trễ:** Bọc thêm điều kiện `lastRejectedAt` (1,8 giây) cho cả nhánh `__sys_call_ring`, ngăn chuông và thanh cuộc gọi nháy bật lại thoáng qua sau khi người dùng vừa bấm Từ chối/Tắt.
