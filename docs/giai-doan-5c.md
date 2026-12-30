# Ca theo chủ đề · barista61

Triển khai đủ **5/5 chủ đề** trong [kế hoạch 5C](giai-doan-5-de-xuat.md). Vào từ **Sổ quán → Chủ đề** hoặc nút nhanh trên Báo cáo cuối ngày (`#dayWorkshop`). Mốc mở căn cứ vào cấp đang có, kể cả hồ sơ đã đạt Lv.50.

| Chủ đề | Cấp | Cách vượt 4 ca | Kỷ vật |
|---|---|---|---|
| 🌿 Tiệc trà Sân Vườn | 25 | Đọc gợi ý, chọn một trong ba cặp, pha đúng món và thêm đúng bánh vào khay | Khay bánh trên quầy |
| 🌙 Đêm ba tầng | 30 | Chọn thứ tự từ đáy lên, rót đúng 3 tầng, mỗi tầng lệch tối đa 5 điểm phần trăm dung tích ly | Viền ly phát sáng |
| 🧪 Bàn thử vị | 35 | Chọn biến thể khớp 2 tiêu chí (đế + topping/lắc), pha đạt từ 2 sao và đúng cả 2 tiêu chí | 📜 Trang công thức ký tên |
| 🎉 Lễ hội bạn bè | 40 | Chọn món & bánh chiều lòng cặp khách quen theo gợi ý, pha chuẩn từ 2 sao kèm đúng bánh | 🎪 Bảng hiệu Lễ hội & Ảnh nhóm |
| 👑 Tuần lễ Barista | 45 | Phối hợp 3 kỹ năng (3 tầng ±5 điểm % + bánh kèm), tự chọn đường **🌿 Thư giãn** hoặc **⚡ Tốc độ (24s)** | 🎓 Bộ vật phẩm Tốt nghiệp |

## Luật và ảnh hưởng

- Một ca là một đơn riêng. Cần đạt tối thiểu 2 sao theo bộ chấm điểm luyện pha và đúng điều kiện chủ đề. Câu trả lời sai được chọn lại. Pha hỏng được thử lại miễn phí. Không giới hạn theo ngày hay giờ.
- Mỗi chủ đề tiến theo số ca đạt. Người chơi có thể xen kẽ các chủ đề và nghỉ sau bất kỳ ca nào. Sổ ưu tiên đưa chủ đề chưa hoàn thành lên trước. Đạt ca thứ tư tự trưng phần thưởng. Có thể gỡ và trưng lại từng món độc lập.
- Trong Đêm ba tầng, muỗng phân tầng tự giữ màu khi trình tự đang rót khớp công thức. Các nguyên liệu gốc không có bộ ba nào đủ chênh lệch khối lượng riêng để giữ cả ba tầng theo quy tắc thường. Không sửa hệ số vật lý chung hay thêm biến thể vào thực đơn sinh ngẫu nhiên.
- Mượn nguyên liệu và bánh cho từng đơn. Không trừ kho, không tính xu, XP, tim, điểm Đua, tiến độ ca Sự nghiệp, 5A hoặc 5B. Thời gian hiện diện trong phiên vẫn tăng. Chi phí cơ hội là thời gian người chơi dành cho 20 đơn chủ đề (5 chủ đề × 4 ca) thay vì tích XP.
- Không có tiến độ theo ngày thực. Thoát hoặc tải lại khi đang pha thì cần làm lại đơn chủ đề dở. Các ca đã đạt vẫn được giữ. Khi quay lại Sự nghiệp, dùng cơ chế khôi phục ly và hàng khách hiện có.

## Bản lưu

Trường `workshop` trong v9 chứa danh sách mã ca đã đạt theo thứ tự và cờ trưng bày mỗi chủ đề. Chỉ nhận chuỗi mã hợp lệ từ đầu đến trước mã sai đầu tiên, tối đa bốn mã mỗi chủ đề. Không ghi bản sao công thức. Kiểm tra lại mã ca hiện tại khi giao để tránh ghi trùng. Giữ khóa cũ và BP3.

Hồ sơ chưa có trường này bắt đầu với 0/4 mỗi chủ đề. Bản cũ hơn barista60 có thể lọc mất trường mới khi lưu lại. Nếu cần hạ phiên bản, giữ một bản BP3 xuất từ barista60 để khôi phục riêng. Chưa thử hạ bản trên môi trường phát hành.

## Kiểm thử trên hồ sơ tạm

- Kiểm tra cú pháp toàn bộ JS/CJS và chạy 8 tệp Node, đạt 53/53. [Luật chủ đề](workshop-test.cjs) bao gồm biên cấp, mọi lựa chọn, sai thứ tự, thiếu và thừa tầng, sai số 5 và 5,1 điểm phần trăm, thử lại, giao trùng và mã hỏng.
- [Bản lưu](save-test.cjs) kiểm tra v9 trước 5C, BP3, lưu cục bộ, cloud giả lập, lỗi ghi, đồng bộ và trạng thái đồng thời với Tri kỷ, Hành trình, lời mời và tiền nhập hàng.
- Ở mỗi kích thước 320×568, 390×844 và 1366×768, đạt 588 kiểm tra chính và 165 kiểm tra biên. Hai bộ có phần chung.
- [Chrome](browser-test.cjs) sử dụng bản sao game và hồ sơ mới. Kiểm tra rót bằng sự kiện con trỏ với bước thời gian điều khiển, chọn bánh, lắc, đổ ly, thử lại, nhận và gỡ thưởng, khôi phục ly 35%, vào từ tiêu đề, quay lại báo cáo cuối ngày và chặn vào từ Đua. So sánh hồ sơ trước và sau, loại trường chủ đề, thời điểm ghi và thời gian hiện diện.
- Mô phỏng 60.000 ngày với 355.018 đơn, 2.400 tổ hợp chi nhánh, thời tiết, tiếp thị, 960 dự báo và 21 phần thưởng Đua. Mô phỏng 20 cặp của 5A vẫn cho mức tăng XP 7,24%. Đây là kết quả của 5A, không phải ước lượng mức giữ chân của 5C.

## Chạy lại bằng PowerShell từ thư mục gốc

```powershell
node --test docs/workshop-test.cjs docs/tales-test.cjs docs/journey-test.cjs docs/save-test.cjs docs/progression-test.cjs docs/journal-test.cjs docs/daily-meta-test.cjs docs/challenges-test.cjs
node docs/audit.cjs
node docs/economy.cjs
node docs/journey-balance.cjs
foreach ($probe in '0','1') {
  $env:PROBE_RETENTION=$probe
  foreach ($size in '390,844','320,568','1366,768') {
    $env:VIEWPORT=$size
    node docs/browser-test.cjs
    if ($LASTEXITCODE) { throw "Chrome $probe $size" }
  }
}
```

Chưa đo trên thiết bị cảm ứng thật, cloud thật hoặc người chơi thật. Cần đo cho cả 5 chủ đề: số người bắt đầu, số ca đạt, số lần thử lại, thời gian mỗi ca và tỷ lệ quay lại Sự nghiệp.

## Cập nhật đợt tính năng GĐ5 (2026-12-30)
- **Bàn thử vị:** mỗi đề có đúng hai tiêu chí thật so với món gốc: một topping món gốc chưa có, cộng một thay đổi về lắc hoặc số muỗng đá. Ba lựa chọn gồm đáp án đúng, một phương án sai topping và một phương án sai thay đổi thứ hai. Giữ nguyên mã vòng nên hồ sơ cũ không mất tiến độ.
- **Trang công thức ký tên:** xong 4/4 Bàn thử vị thì Sổ hiện 4 biến thể đã duyệt và chữ ký của người chơi (mặc định "Chủ quán Boba Paws", tối đa 20 ký tự, lưu ở `workshop.labSign`, chỉ là chữ thường, bỏ ký tự điều khiển và `<>"&`).
- **Lễ hội bạn bè:** mỗi đề dùng cả cặp khách. Bạn thứ nhất chọn món, bạn thứ hai chọn bánh, gợi ý ghi rõ từng người muốn gì. Bạn thứ hai đứng cạnh quầy trong lúc pha.
- **Phần thưởng Lễ hội:** xong 4/4 thì Sổ có ảnh nhóm 6 khách quen, và quán treo dây cờ lễ hội (bật/tắt cùng kỷ vật 🎪).
- Thanh mục tiêu đưa ca chủ đề đã mở mà chưa xong lên trước việc cày Thử thách, Studio và huy hiệu.
