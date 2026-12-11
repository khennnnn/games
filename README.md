# CHƠI ĐÊ v2.7.0

Bộ 56 trò chơi HTML, CSS và JavaScript. Trang chủ hiển thị các chế độ thực sự có trong từng trò: chơi với AI, chung một máy hoặc vào phòng online. Các trò có phòng hỗ trợ từ hai đến bốn người tùy trò.

## Chạy game

1. Giải nén toàn bộ ZIP.
2. Trong thư mục chứa `index.html`, chạy `python -m http.server 3000` (hoặc mở thư mục bằng VS Code Live Server).
3. Mở `http://localhost:3000/`. Để đưa game lên hosting, tải lên toàn bộ thư mục đã giải nén, bao gồm cả `js/` và `version.json`.

Chế độ online cần kết nối tới dịch vụ phòng. Trình duyệt lưu yêu thích, thiết lập và tiến trình theo địa chỉ web. Dùng lại cùng địa chỉ khi nâng cấp để tiếp tục dùng dữ liệu đã lưu.

## Điều khiển

- `Esc` đóng hộp thoại hoặc mở menu trận. `P` mở/đóng menu trận. Trận online tiếp tục khi menu mở.
- `/` chuyển đến ô tìm kiếm ở Trang chủ. Có thể nhập tiếng Việt có dấu hoặc không dấu.
- `M` bật/tắt âm thanh. `T` mở Phòng Cúp và Thành Tựu.
- `F` bật/tắt toàn màn hình. Granny và Bếp Loạn Đôi dùng phím này trong trận.
- Nút **HD / MƯỢT** trên thanh công cụ chuyển chế độ đồ họa. Nút **Hướng dẫn** hiển thị điều khiển riêng của trò đang mở.
- Lửa & Nước có nút chạm cho hai người. Đua Xe 3D có nút chạm cho người điều khiển xe chính. Đào Vàng có nút thả móc và dùng vật phẩm trên màn hình.

## Thay đổi và kiểm tra v2.7.0

- Tiến trình cập nhật giữa các tab. Khi lưu, game đọc lại dữ liệu mới nhất và giữ kỷ lục của từng màn. Lửa & Nước tiếp tục nhận tiến trình phiên bản cũ. Xóa tiến trình riêng của trò sẽ xóa cả dấu hoàn thành cũ tương ứng.
- Màn tải báo lỗi và cho thử lại nếu mô-đun thiếu hàm khởi tạo, lỗi mạng hoặc quá thời gian chờ. Nút Chơi lại và Tạm dừng xuất hiện khi trò đã mở.
- Cờ Vua chỉ phân biệt thế lặp theo quyền bắt tốt qua đường khi nước bắt đó hợp lệ. AI sao chép riêng các quân di chuyển trong mỗi thế giả lập. Đã thử bắt tốt qua đường, nhập thành, chiếu bí và hòa do lặp ba lần.
- Connect 4 xét thắng từ quân vừa hạ và tái sử dụng các đoạn bốn ô khi đánh giá bàn cờ. Đã thử thắng dọc, thắng chéo, cột đầy và so sánh nước đi cùng điểm đánh giá của AI trên tám thế.
- 2048 đồng bộ hai bảng khi bắt đầu hoặc chơi lại phòng online. Các ô giữ nguyên phần tử giao diện trong suốt ván. Hai phiên Chromium đã thử tải lệch thời điểm, di chuyển và chơi lại.
- Các nút giữ theo dõi đúng ngón đang điều khiển. Đã thử chạm hai ngón, mất tiêu điểm và kiểm tra bố cục của 56 trò ở chiều rộng 390 px.
- Đã kiểm tra tĩnh 17 tệp JavaScript. Kiểm tra khởi động, nhập liệu, chơi lại và thoát trên 111 tổ hợp AI/chung máy theo dõi các lỗi JavaScript, vòng vẽ, bộ hẹn giờ và sự kiện cấp trang. Đã thử thêm hai luật Caro, một ván Othello đến khi kết thúc, và phòng UNO 3–4 người.

## Thay đổi trong v2.6.0

- Trình duyệt phát hiện sớm các tệp khởi động. Mô-đun trò chơi vẫn tải theo nhu cầu và chỉ tải trước khi con trỏ dừng trên thẻ. Tìm kiếm tái sử dụng dữ liệu đã chuẩn hóa. Phím Enter và Space thao tác đúng nút đang được chọn.
- Canvas tôn trọng kích thước vùng chơi. Lửa & Nước và Đào Vàng tái sử dụng nền đã dựng ở các độ phân giải khác nhau. Chế độ Mượt giảm mật độ Canvas và hiệu ứng phụ.
- Lửa & Nước tái sử dụng danh sách va chạm trong suốt màn. Nhấn nhảy rất nhanh vẫn được ghi nhận, kể cả khi nhấn và nhả giữa hai bước vật lý. Khách online gửi thời điểm nhấn qua kênh tin cậy. Đóng bản đồ sau khi thắng khôi phục bảng kết quả.
- Đua Xe 3D tái sử dụng dữ liệu chiếu mặt đường giữa các khung hình và chỉ cập nhật đồng hồ khi số hiển thị đổi.
- Liar’s Bar — Đấu trí che bài khi chuyển lượt chung máy. Cò quay pha lê hiển thị kết quả trên vòng quay điểm. Hai trò hỗ trợ AI, chơi chung máy và tạm dừng; hiệu ứng quay tuân theo cài đặt giảm chuyển động.
- Thanh công cụ tự xuống hàng trên màn hình hẹp. Phím và nút giữ được nhả khi đổi tab hoặc mở menu tạm dừng.

## Phạm vi kiểm tra

- Chromium chạy qua thao tác mở, chơi lại và thoát của 111 tổ hợp AI/chung máy thuộc 56 trò.
- Hai phiên Chromium xác nhận vào phòng Lửa & Nước, đồng bộ chuyển màn và nhận cú nhảy ngắn của khách.
- Kiểm tra thêm tìm tiếng Việt không dấu, thao tác bằng bàn phím, bản đồ 32 màn, nút chạm, chế độ HD/MƯỢT và chuyển lượt kín bài.
