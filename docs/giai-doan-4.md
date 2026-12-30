# Boba Paws Barista · Giai đoạn 4 (Đợt A → Đợt D)

Phiên bản tài nguyên `barista57`. Giữ nguyên schema v9, khóa lưu `boba_paws_barista_save_v3` và mã sao lưu `BP3.`, tương thích ngược hoàn toàn với các bản lưu cũ.

## 1. Đợt A (P0) — Gỡ kẹt RNG Bưu thiếp, Next Goal & Telemetry
- **Thiệp Mời Khách Quen (`70 🪙`):** Gửi thiệp ngay trong *Sổ Quán → Bưu thiếp* (`pendingInviteCustId` được lưu bền qua reload & nhập kho), đảm bảo khách được mời ghé ca kế tiếp với đúng món ruột (không bị ẩn ý).
- **Bảo hiểm RNG ẩn (Pity) & Gấu Bơ:** Mở rộng gu Gấu Bơ nhận cả `matcha_cream` & `matcha_latte` có kem (và không random bỏ kem). Sau 3 ca liên tiếp chưa nhận thư mới dù còn khách đủ điều kiện, ca mới tự ưu tiên khách thiếu thư.
- **Next Goal Director (`js/goals.js`):** Tự động điều hướng thanh mục tiêu HUD và thêm nút **Mục tiêu kế tiếp** trong Báo cáo cuối ngày.
- **Local Telemetry (`js/journal.js`, `js/journal-view.js`):** Ghi nhận thời gian chơi thực (`playSec`), ngày thực hoạt động (`YYYY-MM-DD`), số ca đứng 5/6 thư và 5 mốc tiến độ kèm nút sao chép JSON.

## 2. Đợt B (P1) — Tình Bạn 5 Cấp, Barista Lv.1–50 & Bậc Thầy Lv.4–5
- **Tình Bạn 5 Cấp (`js/friendship.js`):** `0` Người lạ → `3` Khách quen (`+10🪙`) → `10` Bạn bè (câu chuyện & tặng quà `+2❤️` bằng `80🪙` hoặc 1 bánh sẵn trong kho, tối đa 1 lần/khách/ngày) → `25` Bạn thân (mở **6 Món Độc Quyền** trong `CHARACTER_RECIPES`, giá `78–94 🪙`) → `50` Tri kỷ (trưng **Linh vật Tri Kỷ** trên quầy + `+3%` boa toàn quán/khách).
- **Cấp Barista `Lv.1–50` (`js/barista-xp.js`):** Tích XP từ pha chế, PERFECT, VIP/Phê bình, Nhiệm vụ, Tặng quà, Sự kiện tuần & Thử thách; mở **hiệu ứng tia rót** trên Canvas (`Lv.6` Ánh Vàng, `Lv.15` Sao Đêm, `Lv.30` Cầu Vồng).
- **Nâng Cấp Bậc Thầy `Lv.4–5`:** Mở từ Barista `Lv.12` cho cả 5 thiết bị (`+22.200 🪙` đầu ra mới), gồm Tủ lạnh tới 8 ngày / 30 ly (giữ 3 topping & 1 bánh qua đêm) và Mèo Phụ Bếp Lv.4+ tự thêm cả Kem tươi.

## 3. Đợt C (P1–P2) — Tiền Tệ Kép (`🪙/🎟️`), Nhiệm Vụ Ngày Thực & Studio Trang Trí
- **Tiền Tệ Kép & Quay Lại Ngày Hôm Sau (`js/daily-meta.js`):** Tab `📅 Hôm nay (🎟️)` trong modal Nhiệm vụ gồm **Điểm danh 7 ngày** (nghỉ không mất chuỗi), **3 Nhiệm vụ ngày thực** (`YYYY-MM-DD`), và **Quầy đổi Xu → Tem** (tối đa 2 lần/ngày: `600 / 1.200 🪙`).
- **Studio Phối Tự Do 6 Bộ × 6 Slot (`js/decor-studio.js`):** 36 món rời (*Sakura, Ocean, Forest, Galaxy, Candy, Luxury* × *Tường, Cửa sổ, Đèn treo, Quầy gỗ, Kệ đồ, Linh vật*). 4 slot cấu trúc mua bằng Xu (`32.650 🪙`), 2 slot điểm nhấn mua bằng `🎟️ Tem` (`54 🎟️`). Đủ 4/6 món cùng bộ kích hoạt Set Bonus `+8%` Barista XP.

## 4. Đợt D (P2–P3) — 30 Màn Thử Thách & Bản Sắc Chi Nhánh
- **30 Màn Thử Thách Độc Lập (`js/challenges.js`):** 6 kiểu câu đố (*Chuẩn Xác, Tốc Độ, Tự Lực, Suy Luận, Liên Hoàn VIP, Không Đổ Bỏ*), hoàn toàn tách biệt khỏi kho & ca Sự nghiệp; thưởng lần đầu Xu, XP và `🎟️ Tem` ở mốc 3⭐ (tổng `90 ⭐`).
- **Bản Sắc Chi Nhánh:**
  - *Sân Vườn (CN2):* `+5%` thưởng món hợp thời tiết, `+10%` tỉ lệ gọi bánh và `+15%` giá bán bánh ngọt.
  - *Rooftop Đêm (CN3):* Mở **3 Món 3 Tầng Thượng Hạng** (`TRIPLE_LAYER_RECIPES`, `+12 XP` khi đạt 3⭐) và **🌙 Giờ Vàng** (`+20%` tiền boa cho 2 khách cuối ca).
