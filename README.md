# CHƠI ĐÊ — Chơi game đê (v19.3.1)

Cổng **46 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend, không phụ thuộc CDN ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại 2 lớp**.

## Điểm nổi bật ở bản v19.3.1 (Tổng rà soát 46 game)
- **Chuẩn hóa luật chơi & vá lỗi logic trọng yếu:**
  - **Cờ Vua 8×8:** Quân Trắng luôn đi trước đúng luật, bổ sung bắt tốt qua đường (*En Passant*), tự xử hòa khi không đủ lực lượng chiếu bí, cache nước đi hợp lệ theo lượt và xóa vòng lặp thừa.
  - **Xì Dách 21:** Chuẩn luật Át Việt Nam (2–3 lá: 11/10/1; 4–5 lá: 1 điểm), bắt buộc đủ ≥ 16 điểm mới được Dằn bài, đồng bộ thông báo kết quả ván tới máy Khách và xóa đoạn tính điểm thừa.
  - **Ô Ăn Quan:** Cho phép ăn quân xuyên qua ô Quan đã trống theo đúng luật dân gian (cả chơi trực tiếp và AI).
  - **Xếp Gạch Đối Kháng:** Chuyển sang bộ chia khối chuẩn **7-Bag**, sửa lỗi chết oan khi nhận 2–4 hàng rác, tăng tốc rơi mượt theo số hàng và thêm khung xem trước khối tiếp theo.
  - **Bắn Bi Carrom:** Thêm phạt −1 điểm khi rơi bi Cái, cho phép chạm vạch nền để dịch chuyển bi Cái trước khi ngắm và khóa đồng bộ máy Khách chờ kết quả chuẩn từ Chủ phòng.
  - **Cờ Caro / Cờ Lật / Cờ Đam:** AI Caro tôn trọng luật chặn 2 đầu; AI Cờ Lật tính đúng hiệu số quân ở tàn cuộc; Cờ Đam thêm luật hòa 40 nước không ăn quân.
  - **Rắn Ánh Sáng / Đấu Tăng / Bóng Chuyền:** Hòa công bằng khi đâm trực diện cùng nhịp ở Rắn Ánh Sáng; chặn 2 xe tăng đi xuyên nhau; chống kẹt bóng thẳng đứng trên đỉnh lưới Bóng Chuyền.
  - **Đoán Mã Bí Mật / Phản Ứng Dây Chuyền / UNO / Cờ Cá Ngựa / Bắn Pháo / Rắn Săn Mồi / Bay Vượt Cột / Rắn Leo Thang / Phi Tiêu 301:** Giới hạn đúng 10 lượt chế độ AI ở Mastermind; sửa lỗi thắng sớm 3–4P ở Phản Ứng Dây Chuyền; lá mở bàn UNO luôn là lá số & đồng bộ thông báo; thêm hàng đợi mạng chống rơi gói cho Rắn Leo Thang & Phi Tiêu 301; cân bằng AI Bay Vượt Cột & Chuyền Bom; hồi sinh Rắn Săn Mồi vào hàng an toàn và âm thanh co-op đầy đủ cho máy Khách Lửa & Nước.
- **Tối ưu hiệu năng & mã sạch:** Loại bỏ ghi DOM 60 lần/giây ở Xếp Gạch, 2048, Rắn Săn Mồi và Đập Mục Tiêu; bảo vệ toàn bộ bộ đếm timer khi thoát game và gọn hóa khởi tạo ở `app.js`.

## Bổ sung tinh chỉnh v19.3.1
- **Đoán Mã Bí Mật (`js/progames.js`):** Thêm trạng thái `wait_ai` khóa khung nhập trong 380ms lượt cuối của AI (không cho chen lượt thứ 11) và sửa banner Online khi đã dùng hết 10 lượt.
- **Bắn Bi Carrom Online (`js/mastergames.js`):** Tự gửi `cm_sync_req` sau 1,8 giây nếu máy Khách bị rớt gói `cm_settle` khi mạng chập chờn, đảm bảo không bao giờ treo lượt.
- **Cờ Vua 8×8 Online (`js/mastergames.js`):** Tự động hoán đổi màu quân Trắng/Đen giữa Chủ phòng và Khách mỗi khi bấm Đấu ván mới (quân Trắng vẫn luôn đi trước đúng luật).
