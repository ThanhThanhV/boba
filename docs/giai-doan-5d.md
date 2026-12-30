# Dự án trang trí dài hạn · barista62

Triển khai phần **5D** trong [kế hoạch giai đoạn 5](giai-doan-5-de-xuat.md). Vào từ **Sổ quán → Dự án**.

## Cấu trúc & Cân bằng
- **Điều kiện mở:** Đạt **Barista Lv.30** hoặc mua hết nhóm đồ bằng Xu (Shop cơ bản + Thiết bị Bậc Thầy hoặc 24 món Studio Xu).
- **4 Dự án × 3 bước (`15.000` / `25.000` / `40.000 🪙` = `80.000 🪙`/dự án, tổng `320.000 🪙`):**
  1. `🌅 Sân Thượng Ánh Hoàng Hôn`
  2. `📸 Góc Check-in Kỷ Niệm`
  3. `☕ Góc Rang Xay Thủ Công`
  4. `🏛️ Triển Lãm Kỷ Niệm Quán`
- **Thẩm mỹ & Đầu ra Tem dư:** Mỗi dự án sau Bước 1 có 1 bảng màu mặc định + 2 bảng màu cao cấp (`3 🎟️`/màu), có thể đổi miễn phí sau khi mở và ẩn/trưng độc lập trên quầy (`#projectShowcase`).
- **An toàn giao dịch:** Xác nhận 2 chạm cho mọi khoản chi lớn, chống bấm nút cũ (stale button), lưu quyền sở hữu cùng số dư trong 1 lần ghi; hoàn toàn tách khỏi mốc `Toàn bộ Shop` của `barista57`, không khóa cốt truyện, XP hay đích Lv.50.

## Kiểm thử (rà soát 2026-12-30)
```
node --test docs/*-test.cjs
node docs/audit.cjs
node docs/economy.cjs
node docs/journey-balance.cjs
$env:PROBE_RETENTION='0'
foreach ($size in '390,844','320,568','1366,768') { $env:VIEWPORT=$size; node docs/browser-test.cjs }
$env:PROBE_RETENTION='1'; node docs/browser-test.cjs
```
- 89/89 test Node đạt (đợt tính năng GĐ5, 2026-12-30). Audit đạt 60.000 ngày, 355.018 đơn, 2.400 tổ hợp, 960 ngân sách dự báo và 21 thưởng Đua; `economy` và `journey-balance` không đổi so với trước đợt.
- Chrome đạt 699 kiểm tra ở mỗi kích thước 390×844, 320×568, 1366×768; lượt biên đạt 175 kiểm tra.
- `projects-test.cjs` phủ 4 dự án × 3 bước: điều kiện chơi, giá 15k/25k/40k, thiếu xu không trừ, không mua lặp sau 3/3, mở bằng Lv.30 hoặc đủ đồ Studio Xu, bảng màu 3 🎟️ thiếu tem không trừ. `save-test.cjs` phủ lưu `projects` qua local, cloud giả lập, BP3 và bản v9 cũ.
- Trình duyệt kiểm tra `#projectShowcase` ẩn thật (`display:none`) ở hồ sơ mới và khi gỡ khỏi quầy. Mỗi dự án được trưng là một huy hiệu riêng theo màu đã chọn.

## Hình trên tường quán & Xem trước
- Mỗi dự án là một khung tranh trên tường sau quầy pha (lưới 2×2 ngay trên miệng ly, lớp `#projWallSvg` riêng, không bị bộ lọc màu của chi nhánh hay Studio làm lệch). Bước 1 vẽ hình chính, bước 2 thêm chi tiết, bước 3 thêm nền màu và sao vàng. Màu theo bảng màu đang chọn; gỡ khỏi quầy thì khung cũng biến mất.
- Thẻ dự án có ảnh thu nhỏ và nút **👁️ Xem trước** cho bước kế tiếp và cho từng bảng màu chưa mua. Xem trước hiện cả trên thẻ lẫn trên tường (viền nét đứt), không trừ xu/tem, không lưu; đóng Sổ hoặc đổi tab là tắt. Bấm lại cùng nút cũng tắt.

## Nhịp xây từng bước
- Bước 2 cần chơi thêm **2 ca Sự nghiệp** sau khi xây bước 1, bước 3 cần thêm **3 ca** sau bước 2 (đếm theo `journal.days`, lưu ở `projects.items.<id>.builtAtDays`). Vẫn giữ điều kiện và giá cũ. Bốn dự án tiến song song, không cần chọn dự án.
- Hồ sơ cũ chưa có `builtAtDays` được tính là 0: không mất bước nào đã xây và bước kế tiếp không phải chờ.
- Thanh mục tiêu báo "🏗️ Xây …" ngay khi một bước đủ điều kiện, và sau Lv.50 tiếp tục dẫn tới bước gần nhất còn thiếu.
