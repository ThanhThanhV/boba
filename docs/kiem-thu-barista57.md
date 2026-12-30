# Kiểm thử hồi quy barista57

Bản sửa cho [5 tình huống của barista56](doi-chieu-giai-doan-4.md). Mã phiên bản tài nguyên đổi sang barista57. Giữ schema v9, khóa lưu, định dạng BP3 và dữ liệu người chơi.

## Kết quả nghiệm thu

| Trường hợp | Kết quả sau sửa |
|---|---|
| Mời Gấu rồi Mèo với 200 xu | Giữ Gấu, còn 130 xu. Chặn ở giao diện và tại bước kiểm tra trước khi trừ tiền. Mở lại khi lời mời đã được dùng |
| Đổi tem lúc giao năm | Từ 3.000 xu, mua một tem mỗi bên giao năm còn 1.800 xu và dùng 1 lượt ngày mới. Mua lượt hai còn 600 xu. Không trừ thêm khi bấm lại nút cũ hoặc không đủ tiền. Cập nhật cả bảng hết lượt, điểm danh và nhiệm vụ hết hạn |
| Signature | Đủ 6 món nguyên bản đạt từ 2 sao được tính cho nhiệm vụ ngày thực. Đơn có thêm tùy chỉnh chỉ cộng một lần. Nhiệm vụ ca vẫn chỉ nhận Mix và tùy chỉnh. Giao và nhận thưởng lặp không cộng trùng |
| Toàn bộ Shop | Giữ nguyên allShopDay/Min với nhãn Shop cơ bản. Thêm masterShopDay/Min, studioDay/Min và fullShopDay/Min. Mốc cuối cần đủ nhóm cơ bản, mọi nâng cấp Bậc Thầy và mọi món Studio. Kiểm tra cả hai thứ tự mua, tải lại và nhập BP3 |
| Mục tiêu sau hạng S | Khi các mục tiêu ưu tiên cao hơn đã xong, điều hướng đến Khách quen cho mốc 25 và 50 tim, sau đó đến bảng XP cho cấp tiếp theo. Kiểm tra từng cấp 12–49 và trạng thái hoàn tất ở cấp 50 khi đủ mọi điều kiện |

Với bản lưu cũ đã đủ điều kiện, mốc mới ghi ngày trong game và số phút tại lần đầu hệ thống quan sát thấy. Không suy đoán thời điểm mua trước khi cập nhật. Bản sửa không tự thay đổi số dư để bù các giao dịch cũ vì hồ sơ không có lịch sử đủ để xác định khoản thiệt hại.

## Phạm vi

- Cú pháp toàn bộ tệp JS và CJS đạt. 29/29 test Node đạt, gồm hồ sơ cũ, khôi phục ca, cloud giả lập, BP3, huy hiệu, thử thách, nhiệm vụ và tiến độ.
- Audit đạt 60.000 ngày, 355.018 đơn, 2.400 tổ hợp chi nhánh, thời tiết và quảng bá, 960 ngân sách dự báo và 21 trường hợp thưởng Đua.
- Chrome headless tại 390×844, 320×568 và 1366×768 đều đạt 202 kiểm tra chính và 165 kiểm tra trong lượt chạy biên. Hai lượt có phần kiểm tra chung. Đã chạy đủ 30 màn với ly mô phỏng. Thử trên bản sao và hồ sơ tạm, chưa kiểm chứng cảm ứng trên máy thật hay dịch vụ cloud thật.

## Đối chiếu tốc độ chơi

Mô phỏng riêng cùng giả định của barista56 trên 500 hồ sơ, trong đó 50 hồ sơ theo dõi tới cấp 50. Các trung vị không đổi, hạng S 17 phút, đủ thư 23 phút, Shop cơ bản 31 phút, thiết bị cấp 5 sau 60 phút, hết món mua bằng xu 97 phút, đủ Tri kỷ 158 phút và cấp 50 sau 855 phút. Mô hình không nhận thưởng ngày thực. Bộ economy.cjs cũng giữ kết quả 543 xu/phút Sự nghiệp và 422 xu/phút Đua trong kịch bản riêng của nó.

## Chạy lại từ thư mục dự án

Dùng Node 22, Chrome và PowerShell. Có thể đặt CHROME_PATH nếu Chrome ở vị trí khác mặc định.

```powershell
Get-ChildItem js/*.js,docs/*.cjs | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { throw $_.Name } }
node --test docs/save-test.cjs docs/progression-test.cjs docs/journal-test.cjs docs/daily-meta-test.cjs docs/challenges-test.cjs
node docs/audit.cjs
node docs/economy.cjs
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
