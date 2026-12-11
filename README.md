# CHƠI ĐÊ — Chơi game đê (v33.0.0)

Cổng **54 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend riêng; giao diện dùng Google Fonts và chế độ Online dùng hạ tầng MQTT WSS / WebRTC STUN-TURN bên ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **WebRTC P2P trực tiếp**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại 2 lớp**.

## Điểm mới nổi bật ở bản v33.0.0 — Đại Tu Đồ Họa Nhân Vật, Ảnh Bìa & Tối Ưu Khung Chat
- **Bộ vẽ nhân vật 2.5D có khớp & cel-shading (`DuoArena.Sprites` — `js/core.js`):**
  - Loại bỏ hoàn toàn kiểu nhân vật hình tròn phẳng trên 9 trò chơi: **Bếp Loạn Đôi** (đầu bếp áo trắng 2 hàng cúc, khăn cổ, mũ bếp, tay chân cử động), **Quán Trà Sữa** (barista tạp dề mũ nồi + khách thú cưng có vai áo, mõm, tai vẫy & vương miện VIP), **Đặt Bom Kinh Điển** (Bomber giáp + thắt lưng + 4 mũ đặc trưng; 4 quái *Slime thạch, Ma áo choàng, Kỵ sĩ giáp kiếm khiên, Trùm Rồng Lửa vỗ cánh*), **Lửa & Nước** (thân áo, tay chân chạy nhảy, tóc ngọn lửa 3 chỏm & đuôi ngựa dòng nước), **Thoát Khỏi Bà Ngoại** (Bà Ngoại 3D/2.5D váy rách, búi tóc bạc, gậy đinh; người chơi hoodie + tia đèn pin), **Đào Vàng Đua** (ông lão yếm xanh, râu trắng xù, đèn pha mũ), **Đua Xe 3D Turbo** (xe Kart khí động học F1 đèn gầm neon + tay đua quàng khăn), **Đấu Sumo** (võ sĩ *rikishi* tay đẩy, đai *mawashi*, búi tóc *chonmage*) và **Bóng Chuyền Arcade** (VĐV áo số, băng đô, tóc & tay đập bóng).
- **Đại tu ảnh bìa 54 game (`js/art.js`, `styles.css`):**
  - Vẽ mới 17 poster minh họa studio độ chi tiết cao (*Sumo, Cyber Pong, Phi Tiêu 301, Chuyển Bom, Cờ Vua, UNO, Xì Dách, Carrom, Caro, Đấu Trí Màu Sắc, Cờ Thú, Tetris, Othello, Cờ Đam, Phản Xạ, Tính Nhẩm, Cờ Cá Ngựa*) và nâng cấp ánh sáng/gradient chiều sâu cho toàn bộ ảnh bìa nền phẳng còn lại, kèm lớp bóng kính & zoom mượt khi rê chuột trên thẻ game.
- **Tối ưu Chat Online (`index.html`, `js/core.js`, `js/app.js`, `styles.css`):**
  - Thông báo tin nhắn đến khi thu nhỏ khung chat nay chỉ hiển thị **1 dòng duy nhất mới nhất** (`replaceId: 'chat-latest'`, `white-space: nowrap; text-overflow: ellipsis`), tự ghi đè tin cũ, tự ẩn khi mở chat và cho phép chạm trực tiếp để mở khung chat.
  - Chỉnh lại biểu tượng nút **Gửi tin nhắn (`#btn-chat-send`)** có chiều mũi tên hướng chuẩn sang phải (`→`).

---

## Điểm mới nổi bật ở bản v32.1.0 — Phủ Kín Tạm Dừng 100% Game Thời Gian Thực & 54/54 Bảng Luật
- **Tạm dừng đóng băng thật cho 25/25 game thời gian thực:**
  - Tích hợp `DuoArena.Pause.isPaused()` (đóng băng vòng lặp, bộ đếm thời gian, vật lý và chống nhảy `dt` khi tiếp tục) cho toàn bộ **17 game thời gian thực còn lại** trên 6 mô-đun (`js/arcade.js`, `js/extragames.js`, `js/mastergames.js`, `js/moregames.js`, `js/partygames.js`, `js/progames.js`): *Air Hockey Neon, Đấu Tăng Chiến Thuật, Rắn Ánh Sáng, Bóng Chuyền Arcade, Rắn Săn Mồi Đấu Trường, Sút Luân Lưu, Bay Vượt Cột Song Đấu, Xếp Gạch Đối Kháng (Tetris), Carrom Mini, Ném Phi Tiêu 301, Đấu Sumo Võ Đài, Cyber Pong 2D, Kéo Co Tranh Tài, Đập Mục Tiêu Nhanh, Chuyển Bom Hẹn Giờ, Bắn Pháo Tọa Độ, Đấu Trường 2048* — nâng tổng số game đóng băng chuẩn lên **25/25** (100% game có vòng lặp `requestAnimationFrame`).
  - Các game đánh theo lượt không có đồng hồ nền tiếp tục hiển thị minh bạch **Menu nhanh**.
- **Hoàn phủ 54/54 thẻ Hướng dẫn luật & điều khiển (`DuoArena.GAME_GUIDES`):**
  - Bổ sung đầy đủ 30 thẻ luật còn lại để **toàn bộ 54/54 trò chơi** khi bấm nút **`?`** đều hiển thị đúng mục tiêu, luật thắng/thua (nêu rõ biến thể đang áp dụng), phím P1/P2, điều khiển cảm ứng và mẹo chơi.

---

## Điểm mới nổi bật ở bản v32.0.0 — Chuẩn Hóa Luật Chơi & Xác Thực Online (Nhóm 46 Game Còn Lại)
- **Bài UNO (`js/partygames.js` — Chuẩn Mattel):**
  - Rút 1 lá hợp lệ được quyền **đánh ngay lá vừa rút** hoặc bấm **⏭️ Giữ lá & Qua lượt**.
  - Bổ sung cơ chế **Thách đấu bắt lỗi Wild +4 (`🔍 Bắt lỗi +4`)**: nếu người đánh +4 vẫn còn lá cùng màu hiện tại, họ bị phạt rút 4 lá và nạn nhân giữ lượt; nếu đánh hợp lệ, người thách đấu sai bị phạt rút 6 lá.
  - Bổ sung nút **🔥 HÔ UNO!** khi còn 2 lá (hoặc vừa xuống 1 lá) và nút **🚨 Bắt quên UNO! (+2 lá)** để đối thủ bắt phạt người quên hô UNO.
- **Cờ Vua 8×8 (`js/mastergames.js` — Chuẩn FIDE):**
  - Bổ sung hộp chọn **4 quân phong cấp** (`♕ Hậu`, `♖ Xe`, `♗ Tượng`, `♘ Mã`) khi Tốt lên hàng cuối (đồng bộ qua Online).
  - Bổ sung **luật hòa lặp lại thế cờ 3 lần** (xét cả bàn cờ, quyền nhập thành, bắt tốt qua đường và lượt đi) và hoàn thiện **hòa thiếu lực lượng** (gồm cả `K+B vs K+B` cùng màu ô).
  - Xác thực chặt chẽ mọi nước đi nhận qua mạng (`fromNet`) so với danh sách nước đi hợp lệ hiện tại.
- **Carrom Mini (`js/mastergames.js` — Luật Cover Nữ Hoàng):**
  - Triển khai **luật Cover Nữ Hoàng**: ăn Bi Đỏ Nữ Hoàng chưa cộng +3 điểm ngay mà phải bắn rơi thêm 1 bi nhà ở cùng cú đánh hoặc lượt ngay sau đó để giữ +3 điểm; nếu bắn trượt hoặc rơi bi Cái, Bi Đỏ tự động trả về tâm bàn.
- **Cờ Caro 15×15 (`js/board.js`) & Cờ Đam 8×8 (`js/board.js`):**
  - Cờ Caro nâng cấp thành **3 chế độ luật rõ ràng** (đồng bộ AI & Online): *Luật Việt (Đúng 5 · Chặn 2 đầu)*, *Gomoku Chuẩn (Đúng 5, 6+ không tính)* và *Gomoku Tự Do (≥5 quân)* — chấm dứt lỗi chuỗi 6+ vượt qua luật chặn 2 đầu.
  - Cờ Đam bổ sung **hòa lặp thế cờ 3 lần** và xác thực chặt mọi nước đi nhận từ mạng (`fromNet`, bao gồm ăn bắt buộc và chuỗi ăn liên hoàn).
- **Cờ Tướng 9×10 (`js/kitchenparty.js`):**
  - Bổ sung xử lý **luật Trường Chiếu** (bên chiếu lặp cùng thế cờ 3 lần liên tiếp không ăn quân bị xử thua theo luật Liên đoàn Cờ Tướng châu Á), **hòa lặp thế cờ 3 lần**, **hòa 60 nước không ăn quân** và xác thực nước đi Online.
- **Xì Dách 21 (`js/mastergames.js`):**
  - Bổ sung **Chế độ Nhà Cái truyền thống (`👑 Nhà Cái`)** song song với **So Bài Tự Do**: Nhà Con rút/dằn trước (≥16đ), Nhà Cái đi sau cùng (dằn từ ≥15đ) và so bài 1-1 với từng nhà con (xoay vòng Nhà Cái mỗi ván ở Local/Online).
- **Minh bạch tên game & Hướng dẫn luật chi tiết (`js/core.js`):**
  - Đổi tên chính xác các game biến thể/arcade: **Air Hockey Neon**, **Cyber Pong 2D**, **Bóng Chuyền Arcade**, **Dò Mìn Song Đấu (Duel)**, **Carrom Mini (Cover Nữ Hoàng)**, **Cờ Đam 8×8 (Vua Ngắn)**.
  - Bổ sung **17 thẻ Hướng dẫn luật (`DuoArena.GAME_GUIDES`)** cho nhóm cờ bàn, bài & biến thể (UNO, Cờ Vua, Carrom, Cờ Tướng, Caro, Cờ Đam, Xì Dách, Hải Chiến, Cờ Cá Ngựa, Ô Ăn Quan, Kalah, Phi Tiêu 301, Bắn Bóng, Air Hockey, Cyber Pong, Bóng Chuyền Arcade, Dò Mìn Duel).

---

## Điểm mới ở bản vá v31.3.1
- **Sửa triệt để Lửa & Nước (`js/firewater.js`):**
  - Bịt kín toàn bộ **46 cổng trượt dọc** trên 32 màn bằng khung tường đá nối sát trần (cổng trượt gọn vào trong hốc tường khi mở), loại bỏ hoàn toàn lỗi nhảy vượt tường/cổng mà không cần kích hoạt công tắc.
  - Bịt kín **12 màn chắn nguyên tố** tầng trên lên sát trần (`y = 40, h = 280`).
  - Hiệu chỉnh lực nhảy về `vy = -600` (độ cao tối đa ~118px — vẫn vượt mượt bậc thang 80px và hồ 120px, không còn nhảy quá cao bất thường).
  - Rà soát và sửa thêm bố cục **Màn 3** (dời cổng `g1` vào hành lang có trần), **Màn 4** (tách bệ nâng khỏi bậc thang tĩnh), **Màn 6 & 14** (đảo vị trí cửa Lửa/Nước để bắt buộc giải cơ chế khóa), **Màn 15** (mở rộng quạt gió đỡ hộp không rớt khe) và nới thời gian công tắc hẹn giờ **Màn 22/31/32**.
- **Sửa triệt để lỗi kẹt sau khi đặt bom ở Đặt Bom Kinh Điển (`js/supergames.js`):**
  - Thay điều kiện xóa quyền đi xuyên bom từ kiểm tra tâm ô sang kiểm tra toàn bộ **hitbox 4 góc (`playerOverlapsTile`)**, chấm dứt hoàn toàn tình trạng đặt bom xong vừa bước nửa người ra mép ô thì bị khóa cứng không di chuyển được (áp dụng cho cả chơi Offline, AI, 1 máy, Bom đá trượt và máy Khách Online).
- **Gỡ nhãn "Chủ lực" trên toàn bộ danh sách game (`index.html`, `js/app.js`, `js/core.js`):**
  - Bỏ dòng chữ/huy hiệu `⭐ Chủ lực` trên thẻ game và nút lọc `Chủ lực` trên thanh lọc Trang chủ.
- **Minh bạch hóa Tạm dừng (`js/core.js`, `js/app.js`):**
  - Chỉ hiển thị trạng thái đóng băng & bật tự tạm dừng khi đổi tab ở 8 game đã tích hợp pause guard trong vòng lặp; các game còn lại hiển thị rõ là **Menu nhanh**.

---

## Điểm mới nổi bật ở bản v31.3.0 — Giai đoạn 3 (P3: Thoát Khỏi Bà Ngoại 3D · Đua Xe 3D Turbo)
- **6. Thoát Khỏi Bà Ngoại 3D (`granny` — `js/supergames.js`):**
  - **Căn nhà 3 tầng liên thông rõ ràng qua cầu thang:** **Tầng Hầm** (bê tông hầm, Két Tầng Hầm), **Tầng Trệt & Gara** (Sảnh Cửa Chính, Nhà Bếp, Gara Xe Hơi) và **Tầng 2 · Gác Mái** (tường ván gỗ cũ, Rương Gác Mái) với 6 vân tường/chất liệu riêng biệt và minimap theo tầng.
  - **2 Lối thoát & Chuỗi câu đố kết hợp vật phẩm:** Tìm **Tua Vít (`🪛`)** mở khóa **Rương Gác Mái** (lộ *Chìa Chính 🔑*) hoặc **Két Tầng Hầm** (lộ *Chìa Xe 🚘*) để lựa chọn thoát qua **Cửa Chính** (4 khóa: Búa, Kìm, Chìa Ổ Khóa, Chìa Chính) hoặc **Xe Hơi Gara** (Bugi + Ắc quy + Chìa Xe).
  - **AI Bà Ngoại 6 trạng thái thực thụ:** `patrol → alert → investigate → search → chase → return` (+ `stunned` khi trúng Nỏ Thuốc Mê `🏹`), tự di chuyển qua cầu thang giữa 3 tầng, kiểm tra tầm nhìn `hasFineLOS` không xuyên tường và không truy đuổi vô hạn.
  - **Không khí, Âm thanh định hướng & Tùy chọn linh hoạt:** Tiếng bước chân Bà Ngoại định hướng **Stereo trái/phải** theo khoảng cách & tầng (`StereoPannerNode`), đèn pin chập chờn theo mức nguy hiểm, **Practice Mode** (không có Bà Ngoại) + **3 độ khó (Dễ / Thường / Ác mộng)**, thanh chỉnh **độ nhạy xoay 3D**, nút **💡 Manh mối** có hồi chiêu và màn tổng kết thời gian thoát + 1–3★ lưu vào `DuoArena.Progress`.
- **7. Đua Xe 3D Turbo (`neonkart` — `js/race3d.js`):**
  - **Kart Racing Arcade 4 tay đua:** Chạy 4 xe đồng thời (Đấu máy: `1P + 3 AI`; 1 máy: `2P chia đôi màn hình + 2 AI`; Online: `2P đối kháng`).
  - **4 Mẫu Xe Kart chỉ số thực & Mở khóa:** *Blaze Striker* (cân bằng), *Volt Drift* (siêu ôm cua), *Titan Nitro* (mở khóa khi thắng 1 chặng), *Cyber Apex* (mở khóa khi vô địch Grand Prix).
  - **4 Cung đường chủ đề đặc trưng:** *Hoàng Hôn Ven Biển*, *Thành Phố Neon*, *Đèo Tuyết Rực Rỡ* (độ bám băng trơn nhẹ) và *Đại Lộ Cầu Vồng* — tích hợp **khán đài 3D**, **cổng xuất phát/đích**, **làn đường tắt (`shortcut`)** và minimap trực tiếp hiển thị toàn bộ 4 tay đua.
  - **5 Vật phẩm Tấn công & Phòng thủ (`E`/`Q`):** ⚡ *Nấm Turbo*, 🛡️ *Khiên 8s*, 🍌 *Bẫy Dầu thả sau*, 🚀 *Tên Lửa Truy Đuổi 3D*, ⛈️ *Sét Làm Chậm* với cơ chế cân bằng hộp vật phẩm theo thứ hạng.
  - **3 Chế độ chơi & Cảm giác lái:** **Đua Nhanh**, **Grand Prix 4 Chặng** (tích điểm 10/6/4/2 & trao cúp), **Time Trial** (đua 3 vòng với **Ghost** kỷ lục & lưu Best Lap), kèm **Rocket Start**, **Drift 3 cấp Ultra-Turbo**, va chạm nảy giữa xe, camera FOV động, thông báo vượt mặt và tiếng động cơ biến thiên mượt theo tốc độ.

---

## Điểm mới nổi bật ở bản v31.2.0 — Giai đoạn 2 (P2: Bếp Loạn Đôi · Quán Trà Sữa)
- **4. Bếp Loạn Đôi (`overcooked` — `js/kitchenparty.js`):**
  - **Chiến dịch 3 Thế giới × 3 Màn (9 màn · 1–3★):** *Thế giới 1: Phố Ẩm Thực*, *Thế giới 2: Sushi Băng Giá*, *Thế giới 3: Lò Pizza Vũ Trụ* với bản đồ chọn màn, tiến độ tổng sao `★/27` và thành tựu lưu vào `DuoArena.Progress`.
  - **13 công thức với chuỗi chế biến khác biệt:** Bổ sung **Súp Cà Chua / Súp Nấm** (cắt → ninh bếp), **Sashimi & Sushi Cá Hồi / Rau Củ** (nấu cơm + cắt cá + rong biển) và **Pizza Phô Mai / Nấm / Thịt Bò** (ghép bột + sốt + phô mai lên đĩa → nướng chín vàng tại **Lò Pizza `O`**).
  - **Bếp động đa cơ chế:** **Băng chuyền (`>`/`<`)** tự đẩy nguyên liệu/đĩa, **Sàn băng trượt (`I`)** có quán tính, **Cổng chuyển đồ (`1`↔`2` `🌀`)** truyền vật thể xuyên phòng tách biệt và **Cầu di chuyển (`V`)** đóng/mở theo nhịp kèm cảnh báo sớm.
  - **Hỗ trợ thực sự 2–4 Đầu bếp (`chefs[]`):** Chọn 2 hoặc 4 đầu bếp (Đấu máy: 1P + 1–3 AI phân vai thông minh; 1 máy: hỗ trợ cả `2P + 2 AI` hoặc `4P chung bàn phím`; Online: 2P đồng bộ mượt), màn kết quả thống kê Doanh thu, Món hoàn thành, Đơn lỗi/trễ, Combo tối đa & số sao.
- **5. Quán Trà Sữa (`feedcups` — `js/kitchenparty.js`):**
  - **Công thức pha chế có chiều sâu:** Mở rộng lên **5 nền đồ uống** (*Trà Đen, Trà Trái Cây, Matcha, Cà Phê, Đá Xay*), **Size ly M / L**, **Mức đường 50% / 100%**, **4 Topping** (*Trân Châu, Đá Viên, Kem Cheese, Thạch Đào*) và **Máy Ép Nắp & Lắc (`🥫`)**.
  - **Vòng lặp Quản lý Quán & Roguelite theo ngày:** Chiến dịch **5 Ngày kinh doanh + chế độ Vô tận** với **sự kiện ngày riêng** (Khai trương, Cao điểm trưa, Phố Đá Xay & VIP, Nhà Phê Bình Ẩm Thực, Lễ Hội Trà Sữa).
  - **Tồn kho thực, Tài chính & Độ bền máy móc:** Mỗi ly pha tiêu hao kho thực (`Ly`, `Trà/Nền`, `Topping`) kèm **Tủ Kho (`🧊`)** nhập gấp trong ca; máy pha và máy ép nắp bị hao mòn theo lượt dùng và có thể hỏng (`⚡`) cần đứng sửa (`🔧`); cuối ngày hiển thị **Báo cáo Tài chính** (Doanh thu + Tip − Nhập hàng − Phạt = **Lợi nhuận ròng**), quầy nhập sỉ nguyên liệu, bảo trì máy và chọn **1 trong 3 thẻ nâng cấp Roguelite** (8 thẻ độc đáo).
  - **Hỗ trợ thực sự 2–4 Nhân viên (`staff[]`):** Phân vai tự động cho AI (nhập kho, sửa máy, lau sàn, pha máy, topping & ép nắp, giao khách) và hỗ trợ Local 2P/4P, Online 2P.

---

## Điểm mới nổi bật ở bản v31.1.0 — Giai đoạn 1 (P1: Đào Vàng Đua · Đặt Bom Kinh Điển · Lửa & Nước)
- **1. Đào Vàng Đua (`goldminer` — `js/supergames.js`):**
  - **Tách rõ 3 chế độ chơi:** **Chiến dịch 6 khu mỏ 2.5D** (*Hẻm Núi Hoàng Hôn, Hang Đá Quý Lam Ngọc, Lõi Nham Thạch Vàng Ròng, Động Băng Tinh Pha Lê, Cổ Tự Ngọc Bích, Mỏ Thiên Thạch Vũ Trụ*), **Cổ điển 60s vô tận** và **Đua 2P (AI / 1 máy / Online)**.
  - **Vật thể & Vật lý móc mới:** Thêm **Rương Kho Báu Cổ** ($480 + tăng chuỗi streak) và **Vàng Thiên Thạch** ($900 rủi ro cao), bổ sung rung dây đàn hồi + âm thanh `heavyPull` khi kéo vật nặng, bụi đá văng và phản hồi `"Hụt rồi!"` khi móc trượt.
  - **Cửa hàng chiến thuật xoay vòng 8 món:** Bổ sung **⏳ Đồng Hồ Cát (+15s)** và **🧲 Nam Châm Vàng (+40% tầm bắt)**; mỗi vòng xoay 5 vật phẩm kèm 1 món **🔥 Giảm giá 25%** và hiển thị rõ trạng thái Đủ tiền / Thiếu tiền / Đã có.
  - **Tiến trình & Kết quả:** Màn kết quả chuẩn 1–3 sao, lưu màn đã vượt, kỷ lục tổng tiền và thành tựu vào `DuoArena.Progress`.
- **2. Đặt Bom Kinh Điển (`bomberman` — `js/supergames.js`):**
  - **Tách biệt hoàn toàn Battle Mode & Adventure Mode:**
    - **Battle Mode (BO3 · 2–4P Local/AI · 2P Online):** Bổ sung **3 cấp độ AI (Dễ / Vừa / Khó)**, chọn **4 ngoại hình Bomber** (*Phi công, Mũ băng, Pháp sư, Ninja*), đặc tính đấu trường riêng (**Đấu Trường Băng** có sàn trượt quán tính & tuyết rơi; **Pháo Đài Nham Thạch** có tàn lửa bay) và thống kê thắng/thua lưu vào `DuoArena.Progress`.
    - **Adventure Mode (6 màn chiến dịch · 1P hoặc 2P Co-op):** 3 loại quái (*Slime, Ma xuyên bom, Kỵ sĩ truy đuổi*), gạch ẩn **🚪 Cửa Thoát** (mở khóa khi diệt sạch quái), 3 mạng sống, giữ vật phẩm qua màn và **Màn 6 Trùm Rồng Bom** (6 HP + thả loạt bom hẹn giờ) kèm chấm 1–3 sao từng màn & bảng chọn màn Adventure.
  - **Mở rộng 7 vật phẩm cân bằng:** Thêm **📡 Bom Điều Khiển Từ Xa** (bấm `Q` / `Shift` hoặc nút `📡 Kích nổ` để nổ ngay; tối đa 2 bom chờ, tự nổ sau 5.5s), mảnh gạch vỡ có trọng lực, tiếng `bombTick` và `brickBreak`.
- **3. Lửa & Nước (`firewater` — `js/firewater.js`):**
  - **Mở rộng từ 16 lên 32 màn chiến dịch** chia đều 4 khu đền (8 màn/đền), gồm **4 màn Thử Thách Đá Quý** (`💎`), đã kiểm chứng toàn bộ hình học & khả năng giải.
  - **Cơ chế giải đố mới:** **Công tắc hẹn giờ (`timedButtons`)** có vòng đếm ngược trực tiếp trên công tắc và **Cửa liên động 2 nút đồng thời (`andGate`)** có đèn báo trạng thái `0/2 → 2/2`, cùng hộp đẩy xuyên cổng dịch chuyển.
  - **Đồ họa, Hoạt ảnh & Bản đồ hành trình:** Nền đền thờ nhiều lớp (trụ đá, vòm đền, đèn đuốc/tuyết rơi), hoạt ảnh nhân vật chạy nghiêng + vung chân + kéo giãn khi nhảy + nén nảy & bụi khi tiếp đất, bộ đếm số lần ngã (`💀`), **Bản đồ hành trình 32 màn** theo 4 khu đền (tổng sao `★/96`) và chấm **1–3 sao** chuẩn lưu vào `DuoArena.Progress`.

---

## Điểm mới nổi bật ở bản v31.0.0 — Giai đoạn 0 (Chuẩn hóa Nền tảng 7 Game Chủ Lực)
- **Âm thanh 2 kênh độc lập & Nhạc nền theo từng game (`js/core.js` — `DuoArena.SFX`, `DuoArena.BGM`):**
  - Tách riêng kênh **Hiệu ứng (SFX)** và **Nhạc nền (BGM)** đi qua `DynamicsCompressor` chống clipping/rè, có thanh trượt âm lượng riêng và bật/tắt độc lập.
  - Bổ sung bộ phát nhạc nền WebAudio không phụ thuộc tệp ngoài cho **7 game chủ lực** (*Đào Vàng Đua, Đặt Bom Kinh Điển, Lửa & Nước, Bếp Loạn Đôi, Quán Trà Sữa, Thoát Khỏi Bà Ngoại, Đua Xe 3D Turbo*), tự động dừng sạch khi đổi game/thoát trận và giảm âm khi tạm dừng (tuyệt đối không phát chồng).
  - Bổ sung 14 hiệu ứng Foley mới (`clawHit`, `heavyPull`, `buy`, `bombTick`, `brickBreak`, `doorOpen`, `pour`, `shake`, `lidSnap`, `machineBreak`, `creak`, `trapSnap`, `countdown`, `starEarn`).
- **Hệ thống Tạm dừng chuẩn & Cài đặt nhanh (`index.html`, `styles.css`, `js/app.js`, `js/core.js`):**
  - Thêm nút **Tạm dừng (`⏸`, phím `P` / `Esc`)** trong trận và **tự tạm dừng khi chuyển tab** ở chế độ Đấu máy / 1 máy, đóng băng mượt vòng lặp `requestAnimationFrame` & giải phóng phím giữ (không dính phím, không nhảy `dt` khi tiếp tục) trên cả 7 game chủ lực.
  - Thêm hộp thoại **Cài đặt nhanh (`⚙️`)**: chỉnh âm lượng SFX/BGM, bật/tắt nhạc nền, **Giảm rung màn hình**, **Siêu mượt 60fps (Low-FX)**, tự tạm dừng khi đổi tab và đặt lại dữ liệu lưu an toàn (2 bước xác nhận).
- **Hướng dẫn động theo từng game & Tiến trình thống nhất (`DuoArena.GAME_GUIDES`, `DuoArena.Progress`, `DuoArena.UI`):**
  - Nút **Hướng dẫn (`?`)** tự động hiển thị mục tiêu, luật thắng/thua, phím P1/P2, điều khiển cảm ứng và mẹo nhanh cho đúng trò đang chơi.
  - Bổ sung kho lưu tiến trình chuẩn **`DuoArena.Progress`** (`duoarena_progress_v31`) hỗ trợ sao từng màn, kỷ lục, mở khóa, thành tựu, tự động chuyển đổi dữ liệu cũ từ `duoarena_fw_done` và hiển thị huy hiệu sao/màn trên thẻ game ở Trang chủ.
  - Bổ sung bộ dựng giao diện dùng chung **`DuoArena.UI`** (`renderResultPanel`, `starsHTML`, `formatClock`) sẵn sàng cho Giai đoạn 1–3.
- **An toàn Online & Minh bạch công bố (`js/core.js`):**
  - Bổ sung kiểm tra định dạng gói tin, giới hạn kích thước (64KB) và giới hạn tần suất nhận gói (`rate limit`) trên cả WebRTC DataChannel lẫn MQTT Relay, cùng tiện ích `DuoArena.Net.guardNum` / `createRateLimiter`.
  - Cập nhật bộ lọc **⭐ Chủ lực** về đúng **7 game chủ lực** theo kế hoạch và hiển thị chính xác nhãn số người chơi (`1–2P` cho Bếp Loạn Đôi & Quán Trà Sữa ở phiên bản hiện tại, `1–4P` cho Đặt Bom Kinh Điển).

---

## Điểm mới nổi bật ở bản v30.0.0 (Đại Tu Toàn Diện 54 Game · Đồ Họa Chủ Lực Sát Game Gốc · Lõi Engine Hoàn Hảo)
- **Chuẩn hóa 100% Lõi Engine, Phím Unikey/Chat & Chống Dính Cảm Ứng (`js/core.js` + toàn bộ 54 game):**
  - Bổ sung bộ công cụ lõi **`DuoArena.createTimerBag()`** (thu dọn sạch 100% `setTimeout`/`setInterval` khi thoát game), **`DuoArena.bindHoldButton()`** (chống dính nút cảm ứng qua `pointercancel` + `lostpointercapture` + `blur` trên toàn bộ game hành động), **`DuoArena.FX`** (`drawSparkle`, `createShaker`) và thêm 4 hiệu ứng Studio Foley (`combo`, `warning`, `splash`, `heartbeat`).
  - Thay thế dứt điểm **5 bộ lắng nghe `keydown` thô cuối cùng** (*Đào Vàng, Rắn Săn Mồi, Flappy, Phản Xạ, Kéo Co*) sang `DuoArena.createKeyInput` — **100% 54/54 game** tuyệt đối an toàn với khung Chat và bộ gõ Unikey/Telex.
  - Bổ sung đồng bộ **yêu cầu Chơi lại từ máy Khách Online** cho *Lửa & Nước*, *Chuyền Bom Hẹn Giờ* và *Đập Mục Tiêu Nhanh*; sửa đồng nhất nhãn thời gian động (`60s` Đập Mục Tiêu, `150s` Đấu Trường 2048, `90s` Rắn Săn Mồi).
- **Đại tu Đồ họa & Cơ chế Sát Game Gốc cho nhóm Game Chủ Lực:**
  - **Đua Xe 3D Turbo (`js/race3d.js`):** Nâng cấp **Drift 3 cấp Ultra-Turbo** (Xanh → Cam → Tím Ultra) kèm vệt lốp cháy đen, **Hộp Vật Phẩm `?`** (Khiên Bảo Vệ 8s / Full Nitro Surge), nghiêng thân xe theo lực cua & đèn phanh phát sáng, mây trôi parallax, biển quảng cáo 3D hai bên đường, **đồng hồ vòng tua RPM cung tròn**, thanh tiến độ vòng đua và biểu ngữ **🏁 VÒNG CUỐI CÙNG!**.
  - **Đào Vàng Classic Deluxe (`js/supergames.js`):** Thêm thanh tiến độ mục tiêu thưởng `$250` tích hợp ngay trong bảng gỗ cổ điển, kim cương lấp lánh 4 tia và chuyển sang điều khiển `createKeyInput` chuẩn.
  - **Bomberman 2.5D Deluxe (`js/supergames.js`):** Nâng cấp **ngọn lửa chữ thập 3 tầng nối liền mượt chuẩn bản gốc**, vệt gió khi đá bom trượt và **bản đồ nguy hiểm nổ dây chuyền** giúp AI Bot né chuỗi bom thông minh hơn.
  - **Thoát Khỏi Bà Ngoại 3D (`js/supergames.js`):** Tích hợp **âm thanh nhịp tim sinh tồn** đập nhanh dần khi Bà Ngoại áp sát và **la bàn định hướng Cửa Chính** ngay trên HUD 3D.
  - **Overcooked! 2 & Feed the Cups (`js/kitchenparty.js`):** Thêm **đường ngắm parabol nét đứt khi chuẩn bị ném nguyên liệu (`Q`)**, viền đỏ cảnh báo sớm bếp sắp cháy, âm thanh combo leo thang, biểu cảm cảm xúc khách hàng (`💢` / ánh sao VIP) và sóng loang phản quang dễ nhận diện vết nước tràn.
  - **Bắn Bóng 3D (`js/supergames.js`):** Chuẩn hóa chuyển động chữ nổi theo `dt` thực (chuẩn mượt 120Hz/144Hz), thêm chuỗi **Combo Streak (`🔥x2/x3/...`)** và phản quang thủy tinh 2 lớp.
  - **Lửa & Nước (`js/firewater.js`), Đấu Tăng & Bóng Chuyền (`js/arcade.js`), Rắn Săn Mồi & Flappy (`js/extragames.js`):** Vương miện lửa bập bùng & sóng nước trên nhân vật, mặt hồ dung nham/nước gợn sóng động, giật nòng + tia lửa nòng xe tăng, rung đàn hồi cột lưới bóng chuyền, thân rắn nối liền mượt mà và mây parallax trong Flappy.
- **Trải nghiệm Web & Sảnh Hub thế hệ mới (`index.html`, `styles.css`, `js/app.js`):**
  - Thêm bộ lọc **⭐ Chủ lực (8 game)** & huy hiệu vàng nổi bật trên thẻ game chủ lực.
  - Thêm phím tắt **`/`** nhảy nhanh vào ô tìm kiếm, bộ đếm **số trận đã chơi**, **đồng hồ FPS thực tế** trong trận và tối ưu `viewport` thân thiện thiết bị di động.

## Điểm mới nổi bật ở bản v29.0.0 (Âm Thanh Foley Studio · 0% shadowBlur · Dây Đào Vàng Full Màn Hình · Đại Tu 54 Game)
- **Động cơ âm thanh Web Audio Foley Studio (`js/core.js` — `DuoArena.SFX`):**
  - Tích hợp **DynamicsCompressorNode + Master Gain Bus** chống rè/clipping khi nhiều hiệu ứng nổ cùng lúc, hỗ trợ **lưu mức âm lượng & chuột phải đổi mức âm lượng** (88% / 50% / 22%).
  - Bổ sung bộ đệm **Nhiễu trắng lọc băng tần (`noise()`) + Hòa âm đa tầng**, tạo mới và nâng cấp **26 hiệu ứng Foley sống động**: `explode` (siêu trầm + tiếng gầm + mảnh vỡ), `gold` (tiếng ka-ching kho báu), `chop` (tiếng dao chặt thớt gỗ), `sizzle` (tiếng bọt bình chữa cháy / rót nước), `boost` (động cơ Nitro tăng tốc), `dash` (tiếng lướt gió), `puck` (tiếng bóng bàn/hockey giòn), `move` (tiếng gõ quân cờ gỗ), `tick` (đếm ngược 5 giây cuối), `goal` & `win` (hòa âm chiến thắng).
- **Vá dứt điểm dây móc Đào Vàng & nâng cấp Laser (`js/supergames.js`):**
  - Tăng chiều dài dây móc từ `560px` lên **`1080px`** (dài hơn cả đường chéo mỏ vàng), giúp móc luôn vươn tới mọi ngóc ngách góc dưới đối diện cho đến khi chạm biên hoặc gắp kho báu; đồng bộ tốc độ phóng dây máy Khách lên `610px/s` khớp Chủ phòng.
  - Nâng cấp **Kính Ngắm Laser** tính giao điểm chuẩn biên mỏ và **tự động vẽ vòng vàng khóa mục tiêu** lên vật phẩm đang ngắm trúng.
- **Dọn sạch 100% `ctx.shadowBlur` trên toàn bộ 54 game + Offscreen Cache toàn diện:**
  - Thay thế toàn bộ 25 lệnh `shadowBlur` cuối cùng còn sót lại trong `arcade.js`, `moregames.js`, `firewater.js`, `extragames.js`, `mastergames.js`, `progames.js` bằng **`DuoArena.drawGlow` + bóng đổ tiếp xúc (Contact Shadow)**.
  - Bổ sung **Offscreen Cache** cho mặt sân băng *Air Hockey*, lưới neon *Tron* và bàn bóng bàn *Pong*; thêm **chống kẹt puck trong góc** (*Air Hockey*), **bóng đổ định vị điểm rơi** (*Bóng Chuyền Slime*), và sửa dính nút cảm ứng (`pointercancel`) ở *Bomberman, Granny 3D, Overcooked, Feed the Cups*.
- **Trải nghiệm Web mượt mà (`index.html`, `styles.css`, `js/app.js`):** Thêm nút **▲ Lên đầu trang** nổi khi duyệt 54 game, hiệu ứng chuyển cảnh mượt vào bàn chơi và tối ưu giao diện hộp thoại.

## Điểm mới nổi bật ở bản v28.0.0 (Bộ 3 Siêu Phẩm Sát Game Gốc: Đào Vàng · Overcooked! 2 · Feed the Cups)
- **Đào Vàng Classic Deluxe (`goldminer` — `js/supergames.js`):**
  - **Giao diện & không khí chuẩn bản gốc:** Bảng điểm gỗ cổ điển ngay trong khung hình, màn chuyển cảnh giới thiệu từng mỏ (`MỎ 1/2/3 + MỤC TIÊU`), dãy que mìn đỏ xếp cạnh xe mỏ và đống vàng đầy dần trong xe theo số tiền kiếm được.
  - **3 Mỏ địa chất riêng biệt (Offscreen Cache 60fps):** *Hẻm Núi Hoàng Hôn*, *Hang Đá Quý Lam Ngọc* và *Lõi Nham Thạch Vàng Ròng*; thêm đầu lâu (`skull`), xương, chuột chũi ôm kim cương, hoạt ảnh **ném que mìn trượt dọc dây xích** và **thợ mỏ đỏ mặt vã mồ hôi** khi kéo vàng đại/đá tảng.
  - **Tiệm Tạp Hóa Ông Chủ đồng bộ Online:** Cả 2 máy Online giờ đều vào mua nâng cấp giữa các màn (*Nước Tăng Lực, Đánh Bóng Kim Cương, Kính Laser, Cỏ 4 Lá, Sách Đá, Mìn Phá Đá*) ngay trong giao diện Ông Chủ Mỏ có lời thoại gợi ý.
- **Overcooked! 2 Deluxe (`overcooked` — `js/kitchenparty.js`):**
  - **Cơ chế sát *Overcooked! 2* gốc:** **Ném nguyên liệu sống (`Q` / `Ctrl`)** bay vòng cung qua đảo bếp hoặc ném thẳng vào tay đồng đội; **Cháy bếp thật & Bình chữa cháy `🧯`** dập lửa bằng bọt trắng; **Đĩa bẩn & Bồn rửa chén `🚰`** rửa sủi bọt xà phòng sau khi giao món; bổ sung món thứ 5 **Burger Đặc Biệt**.
  - **Đồ họa & UI chuẩn bản gốc:** Thanh phiếu đơn có từng thẻ nguyên liệu kèm ký hiệu sơ chế (`🔪` thái, `🔥` nướng), đồng hồ tròn góc dưới phải & bảng tiền/combo lửa góc dưới trái, đầu bếp Chibi **Cáo Cam & Mèo Xanh** đội mũ cao, gợi ý thao tác nổi trực quan trên quầy chọn và sàn bếp Offscreen Cache 60fps.
- **Feed the Cups Deluxe (`feedcups` — `js/kitchenparty.js`):**
  - **Chuẩn không gian quán Pastel *Feed the Cups*:** **3 chủ đề quán** (*Trà Sữa Trân Châu*, *Tiệm Cà Phê Ấm*, *Sinh Tố Mùa Hè*) với mái hiên kẻ sọc, tia nắng xiên, chậu cây xanh (lưu đệm Offscreen 60fps).
  - **Khách hàng thú cưng & Khách VIP 👑:** 4 nhân vật hoạt hình (*Mèo, Gấu, Thỏ, Cún*) có biểu cảm khuôn mặt theo độ kiên nhẫn, **Khách VIP đội vương miện thưởng x2 tiền**, bong bóng thoại hiển thị **ly mẫu thu nhỏ từng lớp**; thêm **Lướt nhanh (`Shift`)**, dòng nước rót chảy thực làm mực nước trong ly dâng lên theo tiến độ, bọt xà phòng khi lau sàn và khung gợi ý nút hành động thông minh.

## Điểm mới nổi bật ở bản v27.0.0 (Vá Sạch Lỗi Bomberman · Đua Xe 3D Siêu Rõ Nét · Nâng Cấp Đồ Họa & 100% Unikey/Chat Safe)
- **Đua Xe 3D Turbo (`js/race3d.js`) — Tái thiết động cơ Pseudo-3D siêu rõ nét:** Sửa triệt để lỗi giật ngang/dọc theo đốt (`basePct` interpolation), áp dụng **render 2 lượt chuẩn OutRun** có cắt dốc thật (`maxY` hill clipping — hết sạch lỗ đen/vỡ đường), nâng độ tương phản 3 đường đua (*Hoàng Hôn Ven Biển*, *Thành Phố Neon*, *Đèo Tuyết Rực Rỡ*), thêm **Cổng Xuất Phát/Về Đích 3D**, **vạch đích ca-rô**, **biển báo cua gắt `<<< / >>>`**, **chóp nón cảnh báo nổi 3D**, **mũi tên gắn khoảng cách đối thủ**, **vạch tốc độ Nitro** và đồng hồ **km/h** sắc nét.
- **Bomberman 2.5D Deluxe (`js/supergames.js`) — Vá toàn bộ 8 lỗi nghiêm trọng:**
  1. Hết kẹt cứng trên bom của chính mình ở máy Khách (đồng bộ `pass` mask & tự mở khóa ô đang đứng).
  2. Chuyển hiệp Online mượt chuẩn 100% (thêm mã hiệp `rd`, reset tọa độ cũ mỗi hiệp, tiếp tục gửi trạng thái khi nghỉ hiệp, tự snap khi sang hiệp mới).
  3. Chống sập/crash khi nổ chuỗi nhiều bom cùng lúc (`_detonated` guard).
  4. Đồng bộ đầy đủ tốc độ (`speed`) & trạng thái bất tử (`invuln`) sang máy Khách.
  5. Bổ sung đủ tiếng nổ, rung màn hình, sóng xung kích, mảnh gỗ bay và thông báo nâng cấp cho máy Khách.
  6. Nâng cấp **AI Bot kiểm tra đường thoát BFS** trước khi đặt bom (hết tự sát trong ngõ cụt).
  7. Thêm **vạch cảnh báo phạm vi nổ trên sàn** khi bom sắp nổ (`fuse < 0.75s`), nhãn nhận diện `BẠN / ĐỐI THỦ / BOT` trên đầu và thay `shadowBlur` bằng `DuoArena.drawGlow`.
- **Hoàn thiện các tựa game khác & 100% an toàn Chat/Unikey:**
  - **Bắn Bóng (`bubbleshooter`):** Vá lỗi gửi hàng phạt Online (`bb_atk`), sửa lỗi lệch hàng chẵn/lẻ khi hạ trần, bổ sung **vòng tròn dự đoán điểm rơi chính xác** & chữ nổi điểm/combo.
  - **Cờ Tướng (`xiangqi`):** Bổ sung nút **↩ Đi lại (Undo)** khi chơi AI/1 máy & vòng đỏ cảnh báo **CHIẾU TƯỚNG!** quanh Tướng.
  - **Rắn Săn Mồi & Flappy (`js/extragames.js`):** Nền cache Offscreen 60fps, rắn nối thân mượt có lưỡi đỏ, táo bóng 3D & kim cương tán sắc; Flappy thêm thành phố & đồi parallax, thảm cỏ cuộn, cánh chim vỗ theo vận tốc và ống nước 3D.
  - **100% 54/54 trò chơi** nay đều dùng `DuoArena.createKeyInput` / `DuoArena.resolveKey` (không xung đột khung Chat và gõ tiếng Việt Unikey/Telex không bị lỗi phím WASD).

## Điểm mới nổi bật ở bản v26.0.0 (Đại Cải Cách Hiệu Năng, Netcode 0ms Máy Khách & Gameplay Sát Game Gốc)
- **Vá triệt để Race Condition WebRTC P2P (`js/core.js`):** Máy Khách gửi `__dc_ready` ngay khi vào phòng để Chủ phòng tạo SDP Offer đúng nhịp, bảo toàn toàn bộ ICE candidate đến sớm (`_dcPendingIce`), ưu tiên **STUN trực tiếp 5–25ms** (`P2P_DIRECT_ICE`) và tự động kích hoạt dự phòng **TURN** sau 3.8s nếu gặp mạng 4G/NAT nghiêm ngặt.
- **Đầu vào máy Khách 0ms & Kiến trúc Client-Owned 60fps:** Gỡ toàn bộ gói điều khiển (`*_in`, `fw_input`) khỏi bộ gộp trễ `COALESCE_TYPES`; áp dụng mô phỏng cục bộ Client-Owned 60fps không giật lùi cho **Lửa & Nước, Bomberman, Overcooked, Quán Trà Sữa, Granny 3D, Đấu Tăng, Bóng Chuyền, Sumo, Flappy & Đào Vàng**; đính kèm tọa độ thực trong mọi lệnh hành động (`bm_bomb`, `oc_act`, `fc_act`, `gr_act`) giúp máy Khách đặt bom/nhặt đồ/mở khóa chuẩn 100%.
- **Nén Delta giảm ~85% băng thông (`DuoArena.createDeltaTracker`):** Chỉ gửi lại các mảng lớn (`counters`, `orders`, `customers`, `machines`, `spills`, `items`, `traps`, `doorLocks`, `grid`, `levers`, `gems`) khi thực sự có thay đổi, chấm dứt hoàn toàn hiện tượng tràn bộ đệm & drop khung hình.
- **Nâng cấp Gameplay & Đồ họa:** **Đua Xe 3D Turbo** bổ sung **3 đường đua** (*Thành Phố Neon*, *Hoàng Hôn Ven Biển*, *Đèo Tuyết Đêm*), **Drift nạp Mini-Turbo 2 cấp** (tia lửa xanh → cam) và **Minimap trực tiếp**; **Bomberman** tăng lực bo góc tự động (Corner-Sliding) mượt sát game gốc; **Lửa & Nước** thêm hạt nguyên tố khi chạy/nhảy.
- **Live Net HUD & Chế độ Siêu Mượt Low-FX (`index.html`, `styles.css`, `js/app.js`):** Hiển thị trực tiếp chỉ báo `⚡ P2P 12ms` / `☁️ Relay` trên thanh công cụ (bấm 1 chạm để tối ưu lại P2P), nút chuyển đổi **⚡ HD / Siêu mượt** (tự tối ưu DPR, giảm tia Raycast 3D, tắt `backdrop-filter` & `shadowBlur` thay bằng `DuoArena.drawGlow`), cùng `content-visibility: auto` tăng tốc cuộn Hub 54 game.

## Điểm mới nổi bật ở bản v25.0.0 (Netcode P2P WebRTC Trực Tiếp — Hết Giật Lag Máy Khách)
- **Tự động nâng cấp WebRTC P2P DataChannel 2 kênh (`js/core.js`):** Ngay khi Chủ phòng & Khách kết nối qua MQTT, hệ thống tự đàm phán 2 kênh P2P trực tiếp (`cd_fast` UDP không chặn gói `maxRetransmits: 0` chạy 60Hz cho trạng thái game + `cd_rel` tin cậy cho nút bấm/sự kiện), giảm độ trễ từ ~200–450ms (relay nước ngoài) xuống ~5–25ms; tự động giữ MQTT dự phòng 100% không gián đoạn nếu mạng chặn WebRTC.
- **Chống giật lùi & dự đoán 60fps toàn diện (`DuoArena.reconcile`):** Bổ sung cơ chế hòa giải có vùng chết (*deadzone*) chống kéo lùi khi máy Khách đang di chuyển; nén 80% gói `bm_st` (Bomberman); đồng bộ góc thả móc chuẩn của máy Khách (Đào Vàng); nâng cấp dự đoán & nội suy 60fps cho toàn bộ game thời gian thực (*Lửa & Nước, Bóng Chuyền, Pong, Khúc Côn Cầu, Sumo, Flappy, Đấu Tăng, Bomberman, Overcooked, Quán Trà Sữa, Granny 3D, Đua Xe 3D*).

## Điểm mới nổi bật ở bản v24.0.0 (Đại Cách Mạng Đồ Hoạ, Cân Bằng & Netcode 60fps)
- **Vá 100% biểu tượng game bị trống:** Bổ sung đủ 8 biểu tượng SVG sắc nét cho các game mới (`neonkart`, `goldminer`, `overcooked`, `bomberman`, `granny`, `feedcups`, `bubbleshooter`, `xiangqi`) kèm icon dự phòng an toàn trong `app.js` (0 thẻ bị trống).
- **Bomberman 2.5D Deluxe (`bomberman`):** Đại tu toàn diện với **3 đấu trường chuyển đổi** (*Công Viên Xanh*, *Đấu Trường Băng*, *Pháo Đài Nham Thạch*), **6 vật phẩm** gồm 👟 **Đá Bom trượt** và 🟣 **Bom Xuyên Gạch**, **Rương Vàng** chắc chắn rơi vật phẩm, vòng sóng xung kích, thể thức **Bo3** & bo tường tử thần ở giây 80.
- **Ảnh bìa đồ hoạ Studio (`js/art.js`):** Nâng cấp toàn bộ 8 ảnh bìa chủ lực với ánh sáng chiều sâu, bóng đổ, vân gỗ/địa tầng và gradient ID tách biệt hoàn toàn.
- **Cân bằng thời gian & tốc độ hợp lý toàn bộ:** Đào Vàng 75s + móc xoay chuẩn nhịp; Overcooked 180s + cháy chậm dễ thở; Quán Trà Sữa 160s + 5 mức áp lực; Granny 3D chỉnh góc xoay & tầm nhìn hợp lý kèm Nỏ Gây Mê 15s & mô hình tay cầm 3D; Đua Xe 3D Turbo mượt dễ lái; Bắn Bóng 8 phát/lần hạ trần + đổi bóng; 2048 150s; Đập Chuột 60s; Rắn Săn Mồi 90s; Pong & Flappy nhịp tốc độ cân đối.
- **Netcode 60fps cho máy Khách + Game thứ 54 (`neonkart`):** Ra mắt **Đua Xe 3D Turbo** (OutRun Pseudo-3D, chia đôi màn hình 2P & Online 60fps); bổ sung nội suy mượt `DuoArena.smooth`, dự đoán cục bộ cho máy Khách & `createInputSender` (giảm ~85% gói MQTT).

## Điểm mới nổi bật ở bản v21.0.0 (Đại nâng cấp 3D/2.5D, Giao diện & Vá lỗi)
- **Thoát Khỏi Bà Ngoại 3D (`granny`):**
  - Tích hợp **động cơ 3D Góc nhìn thứ nhất (Raycasting)** thuần Canvas: tường giấy dán cổ điển có chân gỗ, đèn pin chiếu sáng, sương mù kinh dị, sprite 3D Bà Ngoại cầm gậy & mắt đỏ, vật phẩm phát sáng, màn chuyển ngày kinh điển, nhịp tim cảnh báo và minimap radar.
  - Chuyển đổi tức thì giữa **🎥 3D Góc nhìn 1** và **🗺️ 2.5D Toàn cảnh** bằng phím `V` hoặc nút trên thanh công cụ.
  - **Vá lỗi trọng yếu:** Thêm thuật toán tìm đường **BFS** cho Bà Ngoại và Đồng đội AI (hết kẹt tường), kiểm tra tầm nhìn tia mịn (Fine LOS) và khóa chống nhảy đúp 2 ngày trong 1 khung hình.
- **Đào Vàng Đua 2.5D (`goldminer`):**
  - Đại tu đồ họa tiệm cận game gốc: xe mỏ, thợ mỏ đội mũ đèn pin, ròng rọc xoay, dây xích, móng vuốt mở/khép, vàng cắt khối lấp lánh, kim cương tán sắc, thùng TNT có ngòi cháy, chuột chũi chạy và nền địa chất lưu đệm (offscreen cache).
  - Bổ sung **Cửa hàng nâng cấp giữa các màn (Shop):** Thuốc tăng lực, Cỏ 4 lá may mắn, Đánh bóng kim cương, Sách đá quý, Mìn phá đá và hiệu ứng rung màn hình (screen shake).
- **Bếp Loạn Đôi 2.5D — Overcooked (`overcooked`):**
  - Đồ họa bếp nổi khối 2.5D, viền sáng nhận diện quầy đang chọn, món ăn phân tầng thực tế (đĩa sứ, bánh mì vừng, thịt nướng, phô mai, rau, cà chua), kích hoạt hệ thống hạt khói/lửa/gia vị.
  - Bổ sung kỹ năng **Lướt nhanh (Dash - Shift)**, **3 bản đồ bếp** và **tìm đường BFS** cho Đầu bếp AI (hết kẹt đảo bếp), đồng bộ đầy đủ hướng nhìn `fx, fy` trên máy Khách.
- **Bomberman 2.5D, Quán Trà Sữa 2.5D, Bắn Bóng 3D Orbs & Cờ Tướng 3D:**
  - Nâng cấp khối đùn 2.5D đổ bóng, ly trà sữa trong suốt nhìn rõ trân châu/đá/kem cheese, bi cầu thủy tinh 3D kèm đường ngắm nảy tường chuẩn xác, bàn Cờ Tướng gỗ hương khắc hoa thị + quân cờ tiện 3D + tối ưu cache nước đi.
- **Giao diện Sảnh thế hệ mới:** Bổ sung chủ đề **✨ Arcade 3D**, thẻ game nâng nổi mượt mà có ánh sáng góc, khung canvas nổi khối và tối ưu bộ nhớ đệm tĩnh (offscreen canvas).

---


Cổng **53 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend, không phụ thuộc CDN ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại 2 lớp**.

## Điểm mới nổi bật ở bản v20.0.0 (53 trò chơi)
- **Thêm 7 trò chơi mới chuẩn luật gốc (hỗ trợ Đấu AI, 1 máy & 2 máy Online):**
  - **Đào Vàng Đua (`goldminer`):** Đua 3 mỏ vàng 2 người với móc xoay vật lý theo trọng lượng, vàng nhỏ/vừa/lớn, kim cương, chuột chũi, túi bí ẩn, thùng TNT nổ dây chuyền và mìn phá đá.
  - **Bếp Loạn Đôi — Overcooked (`overcooked`):** Phối hợp 2 đầu bếp lấy nguyên liệu, thái trên thớt, nướng thịt canh lửa chống cháy, bày đĩa và giao đơn ăn combo tip x4.
  - **Đặt Bom Kinh Điển — Bomberman (`bomberman`):** Đấu trường 2–4 người, phá gạch nhặt vật phẩm (+Bom, +Tầm nổ, +Tốc độ, Khiên), nổ dây chuyền và bo tường tử thần sau 60 giây.
  - **Thoát Khỏi Bà Ngoại — Granny 2P (`granny`):** Sinh tồn lén lút 5 ngày, đi êm tránh sàn kêu, trốn tủ đồ, đánh lạc hướng Bà Ngoại, vượt bẫy gấu và tìm đủ 4 dụng cụ (Búa, Kìm, Chìa Ổ Khóa, Chìa Chính) mở Cửa Chính.
  - **Quán Trà Sữa — Feed the Cups (`feedcups`):** Pha chế trà sữa tốc độ 2 người với 4 máy pha (Trà Đen, Matcha, Cà Phê, Dâu), 3 loại topping (Trân châu, Đá, Kem Cheese), lau nước tràn và quản lý áp lực quán.
  - **Bắn Bóng Cổ Điển — Puzzle Bobble (`bubbleshooter`):** Đấu trường 2 khung lục giác, ngắm nảy tường nổ cụm 3+ bóng, đánh rơi chùm bóng treo để ép trần đối thủ.
  - **Cờ Tướng 9×10 (`xiangqi`):** Bàn cờ Sở Hà – Hán Giới chuẩn luật (Cản Mã, Mắt Tượng, Pháo ăn qua ngòi, cấm lộ mặt Tướng, hết nước đi thua) kèm AI 2-ply.
- **Vá lỗi & chuẩn hóa luật ở bản cũ:**
  - **Xì Dách 21 (`js/mastergames.js`):** Khóa chống bấm đúp khi đã chốt/quắc/21 điểm trong nhịp chuyển lượt 520ms; sửa nút *Chia ván tiếp* trên máy Khách gửi `bj_req_next` tới Chủ phòng thay vì tự chia lệch bộ bài.
  - **Cờ Vua 8×8 (`js/mastergames.js`):** Bổ sung luật hòa 50 nước không ăn quân/đi Tốt và bảo vệ `destroyed` cho timer AI khi thoát trận.
  - **Cờ Cá Ngựa (`js/partygames.js`):** Bổ sung luật chuẩn ra 6 ba lần liên tiếp sẽ mất lượt.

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
