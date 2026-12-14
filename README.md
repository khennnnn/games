# CHƠI ĐÊ v4.0

Thư viện 26 trò chơi HTML, CSS và JavaScript dành cho PC và laptop. Các chế độ chơi tùy thuộc vào từng trò. Phòng online hỗ trợ 2–4 người.

## Chạy game

1. Giải nén toàn bộ ZIP.
2. Trong thư mục chứa `index.html`, chạy `python -m http.server 3000` (hoặc mở thư mục bằng VS Code Live Server).
3. Mở `http://localhost:3000/`. Để đưa game lên hosting, tải lên toàn bộ thư mục đã giải nén, bao gồm cả `js/` và `version.json`.

Chế độ online cần kết nối tới dịch vụ phòng. Trình duyệt lưu yêu thích, thiết lập và tiến trình theo địa chỉ web. Dùng lại cùng địa chỉ khi nâng cấp để tiếp tục dùng dữ liệu đã lưu.

## Điều khiển

- `Esc` đóng hộp thoại hoặc mở menu trận. `P` mở/đóng menu trận. Trận online tiếp tục khi menu mở, riêng SOS tạm dừng đồng hồ cho cả hai.
- `/` chuyển đến ô tìm kiếm ở Trang chủ. Có thể nhập tiếng Việt có dấu hoặc không dấu.
- `M` bật/tắt âm thanh. `T` mở Phòng Cúp và Thành Tựu.
- `F` bật/tắt toàn màn hình. Granny và Bếp Loạn Đôi dùng phím này trong trận.
- Nút **HD / MƯỢT** trên thanh công cụ chuyển chế độ đồ họa. Nút **Hướng dẫn** hiển thị điều khiển riêng của trò đang mở.
- Điện thoại và máy tính bảng có thể duyệt thư viện. Hãy dùng bàn phím và chuột trên PC hoặc laptop để chơi.

## Trạm Không Gian SOS — Space Station Duo

Cần hai người trên hai máy. Ở ảnh bìa SOS, **Chơi ngay** tìm một đồng đội ngẫu nhiên. **Tạo phòng** mở hộp thoại tạo hoặc nhập mã. Sau khi vào phòng riêng, khách bấm Sẵn sàng và chủ phòng bắt đầu. Hai người chọn vai trong màn hình chuẩn bị. Đổi vai hoặc thay đổi thiết lập sẽ hủy xác nhận cũ.

- Chủ phòng chọn một trong năm chương và ba độ khó. Hai người cùng xác nhận để bắt đầu.
- Điều phối viên chọn phòng kề có viền xanh để mở cửa. Chữ nhỏ trên sơ đồ chỉ các phòng nối với nhau. Dẫn kỹ sư đến linh kiện, sau đó đến trạm sửa. Trong phòng thí nghiệm, vườn và trung tâm chỉ huy, báo màu mẫu cho kỹ sư.
- Kỹ sư đi bằng WASD, nhấn E cạnh cửa sáng, linh kiện hoặc máy sửa. Đọc dữ liệu trên bảng bên phải để điều phối viên giải đố. Nhận mã chốt rồi nhấn 1–4 hoặc bấm các nút tương ứng. Cuối chương, đếm ngược và cùng phát xung.
- Mỗi chặng tự tạo chốt trong bộ nhớ của chủ phòng. Hết giờ, chủ phòng có thể thử lại chặng đó với dữ liệu mới. Chơi lại trên thanh công cụ trở về chọn chương. Khi khách mất kết nối, giữ trang chủ phòng mở và nhập lại mã từ cùng thẻ trình duyệt. Đóng trang chủ phòng sẽ kết thúc phiên.
- Mỗi lỗi trừ 4 giây và cộng 4 giây phạt. Thử lại chốt cộng 12 giây phạt. Hoàn thành chương được ít nhất một sao. Điểm xét theo thời gian các chặng hoàn thành cộng phạt, chia cho số chặng. Mỗi máy lưu số sao cao nhất và thời gian hoàn thành nhanh nhất từng chương.

| Độ khó | Giây mỗi chặng | Tối đa giây trung bình cho 2 sao | Cho 3 sao | Khoảng phát xung |
|---|---:|---:|---:|---:|
| Thư thả | 140 | 90 | 60 | 5 giây |
| Tiêu chuẩn | 96 | 75 | 52 | 3 giây |
| Khẩn cấp | 70 | 61 | 46 | 2 giây |

Chặng lưới năng lượng có thêm 25 giây. Hệ thống dành ít nhất 18 giây cho lượt phát xung cuối chương.

## Đội Thợ Tí Hon

Hai người có thể chơi chung máy hoặc online. P1 và mỗi người chơi online dùng WASD để di chuyển, E để tương tác, Q để ném và R để thả đồ. P2 chung máy dùng phím mũi tên và L, K, J tương ứng. Để bắt đồ, hãy đứng trên đường ném với tay trống. Thùng sơn sẽ đổ nếu ném trúng người hoặc tường.

Hoàn thành đúng hạn được một sao. Bảng dưới ghi thời gian tối đa tính từ lúc bắt đầu, theo giây. Trong trận, bảng bên trái hiển thị thời gian còn lại cần giữ để đạt từng mốc.

| Căn hộ | 1 sao | 2 sao | 3 sao |
|---|---:|---:|---:|
| Gác nắng | 120 | 85 | 50 |
| Căn hộ song sinh | 135 | 95 | 60 |
| Nhà quanh sân | 150 | 110 | 70 |
| Hành lang gió | 165 | 120 | 80 |
| Penthouse mây | 210 | 160 | 115 |

Tiến trình chung lưu số sao cao nhất và thời gian nhanh nhất của từng căn hộ. Khi mở thư viện trên cùng trình duyệt và địa chỉ web, game tự nhập sao cũ và giữ kỷ lục tốt hơn.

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

## Phạm vi kiểm tra các bản cũ

- Chromium chạy qua thao tác mở, chơi lại và thoát của 111 tổ hợp AI/chung máy thuộc 56 trò.
- Hai phiên Chromium xác nhận vào phòng Lửa & Nước, đồng bộ chuyển màn và nhận cú nhảy ngắn của khách.
- Kiểm tra thêm tìm tiếng Việt không dấu, thao tác bằng bàn phím, bản đồ 32 màn, nút chạm, chế độ HD/MƯỢT và chuyển lượt kín bài.
