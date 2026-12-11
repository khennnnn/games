# CHƠI ĐÊ — Chơi game đê (v30.0.0)

Cổng **54 trò chơi** web tĩnh thuần HTML/CSS/JavaScript (không cần build, không cần backend, không phụ thuộc CDN ngoài), hỗ trợ **Chơi Online xuyên mọi nhà mạng**, **WebRTC P2P trực tiếp 60fps**, **Ghép trận ngẫu nhiên**, **1–4 người chơi**, **đấu AI** và **Chat + Gọi thoại 2 lớp**.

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
