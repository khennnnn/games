# Chơi Đê v4.0 — PC Gaming Only

- Chỉ phát triển gameplay cho PC và laptop, với bàn phím và chuột. Không phát triển lại Mobile Gaming. Bỏ qua mọi yêu cầu tối ưu gameplay mobile trong các prompt cũ.
- Ưu tiên đồ họa, animation, âm thanh, gameplay và FPS trên PC. Giữ chế độ máy yếu, fullscreen, đổi kích thước cửa sổ và nhiều độ phân giải desktop.
- Điện thoại và máy tính bảng vẫn vào được trang chủ, tài khoản và thư viện. Khi mở game, hiển thị thông báo dành cho PC. Giữ thành phần dùng chung với desktop.
- Chỉnh sửa trực tiếp source mới nhất trong workspace. Chỉ đọc file liên quan, đặc biệt khi sửa một game. Không sao chép toàn bộ dự án sau mỗi prompt.
- Chỉ chạy build và kiểm thử cần thiết. Với web tĩnh này, kiểm tra cú pháp JS, tài nguyên và chạy thử trên trình duyệt ngay từ source. Tạo Git checkpoint cho thay đổi sau mỗi nhiệm vụ thành công. Báo cáo ngắn gọn.
- Chỉ đóng gói hoặc xuất ZIP khi người dùng yêu cầu rõ ràng. Giữ nguyên các ZIP đã có.

## Chế độ chơi
- Giữ định hướng PC Gaming Only. Đại tu đồ họa phải giữ nguyên các chế độ đang hỗ trợ. Không tự ý xóa multiplayer, phòng riêng hoặc ghép trận.
- Dùng cấu hình chế độ tập trung trong js/core.js. Không mặc định mọi game đều chơi chung máy. Bài, vai trò, thông tin bí mật hoặc góc nhìn riêng yêu cầu phiên riêng cho từng người.
- Chỉ hiển thị chế độ hoạt động thực tế. Không chuyển sang chơi ngoại tuyến khi người dùng chọn online.
- Sau mỗi lần đại tu, kiểm thử lại từng chế độ của game, gồm phòng và ghép ngẫu nhiên trong các phiên trình duyệt độc lập nếu hỗ trợ.
