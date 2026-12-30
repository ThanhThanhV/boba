# Giai đoạn 5A · Hành trình Barista · barista58

Triển khai phần 5A trong [kế hoạch giai đoạn 5](giai-doan-5-de-xuat.md). Các tuyến truyện, dự án quán và nội dung 5B–5E chưa nằm trong đợt này.

## Hướng dẫn

Mở ở cấp Barista 20 (10.046 XP) hoặc ngay khi có một khách đạt từ 50 tim. Hồ sơ cũ đủ điều kiện được vào ngay. Chọn một trong ba việc ở báo cáo cuối ca hoặc **Sổ quán → Hành trình**. Chạm dòng ghim dưới mục tiêu chính để xem hoặc đổi. Mục tiêu không hết hạn theo ngày thực.

| Nhóm | Mục tiêu ban đầu | Mục tiêu luân phiên |
|---|---|---|
| Phục vụ | 16 ly đạt 2 sao trở lên | 24 ly bất kỳ đã giao |
| Kỹ năng | 12 tầng PERFECT | 14 ly 3 sao |
| Quản lý | 3 ca lãi ròng dương theo Sổ quán | 4 ca bán ít nhất 4 ly mỗi ca |

- Chỉ tính hành động mới trong Sự nghiệp khi đang ghim. PERFECT dùng bộ đếm theo tầng của từng đơn. Đổi mục tiêu giữ số đã tích lũy, không thu tiền. Nếu đã có đơn kết toán trong ca, mục tiêu theo ca vừa ghim bắt đầu từ ca sau.
- Khi đủ điều kiện thì khóa đổi đến khi chốt ca. Nhận 60 XP cơ bản và 1 dấu trong cùng lượt lưu kết toán, tối đa một lần mỗi ca. Bộ Studio đang kích hoạt +8% nâng phần thưởng lên 65 XP. Không thay đổi tiền, sao hoặc hệ số tính điểm. Chỉ mục tiêu vừa xong luân phiên.
- Cứ 4 dấu mở một nhãn ly. Vào album để dán hoặc gỡ miễn phí. Nhãn vẽ riêng trên ly, giữ nguyên skin, giá bán và tiền boa. Không cần tích lũy nguyên liệu khác.

## Bản lưu và số liệu

Giữ schema v9, khóa lưu và mã BP3. Trường journey lưu ba mục tiêu, việc đang ghim, ngày bắt đầu áp dụng, ngày chốt gần nhất, tổng dấu, nhãn và thống kê. Hồ sơ chưa có trường này khởi tạo rỗng. Không cấp thưởng dựa trên các ca trước cập nhật. Mở màn hình đầu không tự ghi đè hồ sơ. Bản cũ barista57 không hiểu trường mới, nên giữ mã BP3 từ barista58 nếu cần quay về bản trước rồi khôi phục 5A.

Sổ quán → Thống kê hiển thị thời gian game ở tiền cảnh (gồm menu, trừ quảng cáo và tab ẩn) tách biệt thời gian phục vụ. Các số được lưu theo các lần lưu game. Số phiên tính từ lúc tải hồ sơ, nhập mã hoặc bắt đầu hồ sơ mới. Lượt thấy mục tiêu tính tối đa một lần mỗi ngày bán hàng khi báo cáo hoặc album được mở. Lượt ghim gồm cả đổi việc. Tải lại ca đang chơi không tính là mở ca kế tiếp.

Theo dõi thời điểm quan sát lần đầu các cấp 20, 25, 30, 32, 35, 40, 45, 50, đủ 6 Tri kỷ và toàn bộ Shop. Mốc đã có khi nạp hồ sơ ghi nhận riêng. Số liệu nằm trong bản lưu, đi cùng cơ chế đồng bộ sẵn có và nút sao chép JSON. Không bổ sung dịch vụ gửi thống kê hay bảng tổng hợp D1/D7.

## Kết quả kiểm thử

- 37/37 test Node đạt. Có kiểm tra chuyển bản lưu cũ, BP3, cloud giả lập, hỏng dữ liệu mở rộng, đổi việc, 120 lần nhận dấu và tải lại sau chốt ca.
- Trên Chrome 320×568, 390×844, 1366×768, mỗi kích thước đạt 241 kiểm tra chính và 165 kiểm tra của lượt biên, có các bước chung. Bao gồm chuyển chế độ, PERFECT sau tải lại, nhận dấu thứ tư, gắn/gỡ nhãn, thưởng Studio, reset và khôi phục.
- Audit đạt 60.000 ngày, 355.018 đơn, 2.400 tổ hợp chi nhánh/thời tiết/quảng bá, 960 ngân sách dự báo và 21 trường hợp thưởng Đua. Kiểm tra kinh tế vẫn cho 543 và 422 xu/phút theo mô hình riêng của economy.cjs.
- Mô phỏng đối chứng 20 cặp hồ sơ, 330 ca mỗi hồ sơ, cùng chuỗi đơn và kỹ năng. Một bên bỏ qua mục tiêu, bên kia tự luân phiên ba nhóm. Hai bên giữ cùng số dư, số sao và số ly. XP tăng trung bình 7,24%, đạt cấp 50 sau khoảng 795 phút thay vì 853 phút. Mô hình gán 65% đơn 3 sao, 10% khách bỏ đi, không dùng thưởng bộ hoặc nhận thưởng ngày thực. Chưa phải dữ liệu giữ chân người chơi thực tế.
- Các bộ test dùng dữ liệu tạm và giả lập thao tác. Chưa kiểm chứng thiết bị cảm ứng vật lý hoặc cloud thật.

## Chạy lại

Dùng Node 22 và Chrome, từ thư mục gốc trong PowerShell.

```powershell
Get-ChildItem js/*.js,docs/*.cjs | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { throw $_.Name } }
node --test docs/journey-test.cjs docs/save-test.cjs docs/progression-test.cjs docs/journal-test.cjs docs/daily-meta-test.cjs docs/challenges-test.cjs
node docs/audit.cjs
node docs/economy.cjs
node docs/journey-balance.cjs
foreach ($probe in '0','1') {
  $env:PROBE_RETENTION=$probe
  foreach ($size in '390,844','320,568','1366,768') {
    $env:VIEWPORT=$size
    node docs/browser-test.cjs
    if ($LASTEXITCODE) { throw "Chrome $size mode $probe" }
  }
}
$env:PROBE_RETENTION='0'
```
