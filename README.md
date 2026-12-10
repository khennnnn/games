# CHƠI ĐÊ — Chơi game đê (v15.1.0)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build), thiết kế **sáng tinh tế, bớt neon**, hỗ trợ **1–4 người chơi**, **đấu AI** và **ghép phòng 2 máy Online P2P kèm Chat & Gọi thoại**.

## Điểm nổi bật ở v15.1.0
- **Đồng bộ tên người chơi 100% toàn web (`DuoArena.Players`):**
  - Đấu máy: `Bạn` vs `AI` (hoặc `AI 1`, `AI 2`, `AI 3` ở game 3–4 người).
  - 1 máy: `Người chơi 1`, `Người chơi 2` (đến `Người chơi 4`).
  - 2 máy Online: `Chủ phòng` vs `Khách`, hiển thị rõ `Lượt của bạn` / `Đang chờ đối thủ...`.
  - Khi cần ghi ký hiệu/màu quân luôn theo đúng 1 chuẩn duy nhất: `<Tên chuẩn> (<Ký hiệu>)`.
- **Cơ chế Random lượt đi chuẩn công bằng:**
  - **Ván 1:** Tự động quay Random hồi hộp 50/50 chọn người đi trước.
  - **Từ ván 2 trở đi:** Tự động **luân phiên đổi người đi trước** để công bằng tuyệt đối (không ai bị xui đi sau liên tiếp).
  - **Bấm vào huy hiệu `🎲 Đi trước: ... ↻`:** Quay lại Random 50/50 bất cứ lúc nào (đồng bộ cả 2 máy Online).
- **Thêm 6 siêu phẩm mới (tổng 46 game):**
  1. **Cờ Vua 8×8** — Đủ luật chiếu, chiếu bí, nhập thành, phong Hậu & AI Minimax.
  2. **Xếp Gạch Đối Kháng** — Hai khung song song, ăn combo đẩy hàng rác sang đối thủ.
  3. **Bắn Bi Bàn Gỗ (Carrom)** — Vật lý 2D kéo-thả ngắm lực, săn Bi Nữ Hoàng Đỏ +3 điểm.
  4. **Xì Dách 21 (2–4P)** — Xì Bàn, Xì Dách, Ngũ Linh chuẩn luật Việt trên bàn nỉ xanh.
  5. **Rắn Leo Thang (2–4P)** — Bàn 100 ô tươi sáng có cầu thang leo vọt và rắn trượt lùi.
  6. **Ném Phi Tiêu 301 (2–4P)** — Ngắm 2 nhịp X/Y cực hồi hộp, săn Triple 20 & Bullseye 50.

## Bản vá đường dẫn & Deep-Link (v15.1.0)
- **Vào thẳng game qua link:** Hỗ trợ đầy đủ `#play-<id>`, `#play-<id>/ai`, `#play-<id>/local`, `#play-<id>/online`, `?game=<id>&mode=<mode>`, `#cat-<the-loai>` và link phòng `?room=XXXXXX&game=<id>` / `#room-XXXXXX`.
- **Nút Back thông minh từ link trực tiếp:** Tự đệm tầng Trang chủ bên dưới nên bấm Back khi vừa mở từ link trực tiếp vẫn quay về Trang chủ mượt mà.
- **Nút sao chép link ngay trong game** & tự động đổi tiêu đề tab theo tên trò chơi.
