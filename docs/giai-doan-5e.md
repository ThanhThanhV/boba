# Đích Lv.50 & Lễ Tốt Nghiệp · barista63

Triển khai phần **5E** trong [kế hoạch giai đoạn 5](giai-doan-5-de-xuat.md).

## Lộ trình Lv.45 → Lv.50
- **Lv.45:** Mở thẻ **Xem trước Lễ Tốt Nghiệp** đầu tab *Sổ quán → Hành trình* và nút nhanh `#dayGraduation` trên Báo cáo cuối ngày.
- **Lv.46:** Mở **Sổ Tổng Kết Hành Trình** từ số liệu thật của hồ sơ (tổng ca, tổng ly, ly 3⭐, Tri kỷ, bưu thiếp, dấu 5A, sao Thử Thách, dự án 5D, kỷ lục Đua).
- **Lv.47:** Cho chọn **Món Đại Diện Quán** từ thực đơn đã sở hữu.
- **Lv.48:** Cho chọn **Khách Đồng Hành Danh Dự** từ danh sách khách đã mở.
- **Lv.49:** Hiển thị nhắc trước giờ tốt nghiệp.
- **Lv.50:** Tự mở ngay **Bằng Tốt Nghiệp Huyền Thoại** & **🏆 Cúp LV.50 đặt quầy** (`#gradTrophy`, bật/tắt tùy ý), không khóa sau truyện phụ hay dự án 5D. Hồ sơ cũ đã ở Lv.50 được mở ngay một lần khi tải game.

## Chơi lại tùy chọn sau Lv.50
- Giữ nguyên 100% XP, tiền xu, tem và kỷ vật; không ép chơi lại từ đầu.
- Có nút chuyển nhanh sang **Ca chủ đề 5C**, **Dự án 5D**, và **30 Màn Thử Thách**, kèm theo dõi `graduation.postShifts` (số ca chơi tiếp sau khi đạt Lv.50).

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
- `graduation-test.cjs` phủ thẻ ở Lv.46–50, danh sách Món Đại Diện gồm mọi món đã mở (cơ bản, Signature, Bạn thân, 3 tầng), ca tốt nghiệp không tính vào `postShifts`, `clean()` về 0 khi chưa tốt nghiệp và lời chúc mừng chỉ hiện một lần (`celebrated`).
- Trình duyệt kiểm tra Cúp LV.50 ẩn thật ở Lv.1 và bật/tắt được ở Lv.50.

## Quy tắc đếm và chúc mừng
- Ca đang chơi lúc lên Lv.50 là ca tốt nghiệp, không tính vào `postShifts`. Hồ sơ cũ đã ở Lv.50 khi tải hoặc nhập mã thì ca kế tiếp được tính.
- Lời chúc mừng hiện một lần cho mỗi hồ sơ, kể cả hồ sơ cũ ở Lv.50 khi tải game, nhập mã BP3 hoặc vào thẳng màn nhập kho.

## Chưa làm
- Chưa có bảng hiệu Lv.50 riêng; nút "Cúp & Bảng hiệu" chỉ bật/tắt `#gradTrophy`.
- Món Đại Diện và Khách Đồng Hành chỉ hiện trên bằng, chưa xuất hiện trong ca.
