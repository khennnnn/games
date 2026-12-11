# CHƠI ĐÊ v2.3.0 — bản vá nền tảng
- Giữ nguyên 56 game và 17 module JS.
- Low-FX giới hạn backing canvas về độ phân giải logic, giảm DPR sprite và chất lượng nội suy; HD vẫn giữ chất lượng canvas cao.
- SFX tone/noise giới hạn 32 nguồn đồng thời, ngắt kết nối node khi kết thúc, bỏ qua khi tab ẩn.
- Xóa trạng thái phím khi đổi tab; bỏ qua tổ hợp phím hệ thống và trường nhập liệu.
- FPS không tính khoảng thời gian tab ẩn; đổi nhãn 60fps thành MƯỢT vì không thể bảo đảm FPS.
- Làm mới thẻ game, viền canvas, focus và hiệu ứng Low-FX chung.

## Kiểm thử
17/17 file JS vượt qua node --check. Chromium trong môi trường kiểm thử chặn cả file:// và localhost (ERR_BLOCKED_BY_ADMINISTRATOR). Chưa xác minh gameplay, FPS thực tế, online hoặc âm thanh bằng trình duyệt. Chưa đại tu riêng từng game. README.md gốc được giữ để tham khảo lịch sử.
