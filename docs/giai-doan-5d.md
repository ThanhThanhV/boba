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
- 81/81 test Node đạt. Audit đạt 60.000 ngày, 355.018 đơn, 2.400 tổ hợp, 960 ngân sách dự báo và 21 thưởng Đua.
- Chrome đạt 624 kiểm tra ở mỗi kích thước 390×844, 320×568, 1366×768; lượt biên đạt 166 kiểm tra.
- `projects-test.cjs` phủ 4 dự án × 3 bước: điều kiện chơi, giá 15k/25k/40k, thiếu xu không trừ, không mua lặp sau 3/3, mở bằng Lv.30 hoặc đủ đồ Studio Xu, bảng màu 3 🎟️ thiếu tem không trừ. `save-test.cjs` phủ lưu `projects` qua local, cloud giả lập, BP3 và bản v9 cũ.
- Trình duyệt kiểm tra `#projectShowcase` ẩn thật (`display:none`) ở hồ sơ mới và khi gỡ khỏi quầy. Mỗi dự án được trưng là một huy hiệu riêng theo màu đã chọn.

## Chưa làm
- Chưa có xem trước trước khi chi xu và chưa có hình vẽ khu vực mới trên nền quán; quầy chỉ hiện biểu tượng theo màu.
- Điều kiện các bước dùng số liệu tích lũy, nên hồ sơ nhiều tiền ở Lv.42+ có thể xây cả 12 bước ngay. Đề xuất ban đầu muốn người chơi trải nghiệm từng bước.
