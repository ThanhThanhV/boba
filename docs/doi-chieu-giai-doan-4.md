# Đối chiếu giữ chân người chơi · barista56

> **Cập nhật barista57** · Cả 5 tình huống dưới đây đã được sửa và kiểm thử lại. Xem [kết quả hồi quy barista57](kiem-thu-barista57.md). Phần còn lại ghi nhận hiện trạng trước sửa.

Đối chiếu [phân tích barista52](thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md) với [giai đoạn 4](giai-doan-4.md). Bản này giải quyết phần lớn tình trạng kẹt bưu thiếp và bổ sung mục tiêu sau hạng S. Còn 5 trường hợp biên tái hiện được. Chưa đủ căn cứ kết luận tỷ lệ quay lại tăng.

## Kết quả theo vấn đề

| Mục tiêu | Kết quả | Khoảng trống |
|---|---|---|
| Bưu thiếp | Thêm món hợp gu Gấu, ưu tiên khách thiếu thư sau 3 ca đủ điều kiện và mời khách | Mời tiếp có thể mất xu. Ưu tiên đơn không đảm bảo đủ kho hoặc đạt 3 sao |
| Sau hạng S | Có cấp Barista 1–50, thiết bị 4–5, 30 thử thách và Studio | Gợi ý bỏ qua tình bạn và phần lớn cấp sau 12. Sau hiệu ứng cấp 30, phần thưởng mới thưa |
| Tình bạn | 5 cấp, truyện, quà, 6 món riêng, linh vật và thưởng boa | Chưa thấy chuỗi nhiệm vụ cá nhân và đơn riêng theo tiến độ như đề xuất |
| Lý do quay lại | Điểm danh 7 ngày, 3 nhiệm vụ ngày thực, đổi tem 2 lần/ngày | Có lỗi đổi ngày và tính nhiệm vụ. Sự kiện 7 ca vẫn lặp, chưa thấy sự kiện theo mùa |
| Chi tiêu | Thêm 22.200 xu thiết bị và 32.650 xu Studio. Tổng mua một lần 68.815 xu cộng 54 tem | Tài liệu giai đoạn 4 ghi khoảng 38.000 xu Studio. Đạt 90 sao thử thách nhận 36 tem, còn 18 nếu xuất phát từ 0 và không có thu nhập tem khác |
| Chi nhánh và nghiên cứu | Sân Vườn có ưu đãi bánh và thời tiết, Rooftop có Giờ Vàng và 3 món 3 tầng | Vẫn 3 chi nhánh. 6 món riêng và 3 món 3 tầng mở ngoài R&D, bàn nghiên cứu vẫn dừng ở 6 Signature |
| Đo hành vi | Có ngày hoạt động, thời gian, các mốc và xuất JSON cục bộ | playSec chỉ cộng khi đang phục vụ Sự nghiệp, không tương đương toàn phiên. Chưa có thống kê theo nhóm người chơi D1/D7 hay điểm thoát trên toàn bộ phiên |

## Thời gian mô phỏng, tính bằng phút tích lũy

| Mốc | Trung vị cũ | Trung vị mới | Phân vị 10–90 mới |
|---|---:|---:|---:|
| Rooftop | 15 | 15 | 13–17 |
| Hạng S | 17 | 17 | 16–19 |
| 6 thư | 120 | 23 | 12–34 |
| Mua hết nhóm cơ bản | 32 | 31 | 29–34 |
| Cấp 12 | — | 36 | 34–40 |
| 5 thiết bị cấp 5 | — | 60 | 56–64 |
| Thắng 4 tuần | 71 | 63 | 59–76 |
| Hết món mua bằng xu | — | 97 | 92–103 |
| 6 khách đạt 50 tim | — | 158 | 145–175 |
| Cấp 50 | — | 855 | 840–869 |

500 hồ sơ mô phỏng, 50 hồ sơ đầu theo dõi dài tới cấp 50. Đến ngày 30, đủ thư ở 500/500 lượt so với 192/500 cũ. Không dùng thiệp mời. Kết quả này đo khả năng xuất hiện và phục vụ đơn theo giả định, không bảo đảm cho từng người chơi.

Mô phỏng trong bộ nhớ theo nhóm bình thường của báo cáo trước. Mỗi đơn mất 10 giây thao tác giới hạn bởi thời gian chờ, cộng 2,345 giây giao, 30 giây quản lý mỗi ca. Gán 65% đơn 3 sao, 10% bỏ đi, một PERFECT mỗi ly 3 sao. Giả định đủ hàng, 10 xu nhập mỗi khách từ ngày 2, bảo trì sau ca, mở công thức đúng lần đầu, dự phòng 100 xu. Mua cơ bản trước, sau đó thiết bị bậc thầy rồi Studio bằng xu. Không khai thác thưởng bộ, quà tình bạn, điểm danh, quảng bá, Đua hay Thử thách. Các phân vị phản ánh ngẫu nhiên trong một kiểu chơi cố định. Không suy rộng thành thời gian thực tế hay thời gian mở đủ 36 món. Mô phỏng được chạy riêng, không nằm trong bộ kiểm tra hồi quy.

**Khoảng trống mới** · Hết đồ mua bằng xu ở khoảng 1 giờ 37 phút và đủ Tri kỷ khoảng 2 giờ 38 phút, trong khi cấp 50 cần khoảng 14 giờ 15 phút trong kịch bản này. Nên ưu tiên mục tiêu có thưởng ở giữa các mốc, đo việc tiếp tục chơi sau cấp 12/30 và sau khi mua hết đồ. Tránh kéo dài bằng cách tăng giá đồng loạt.

## Năm trường hợp chưa đạt

| Ưu tiên | Cách tái hiện và ảnh hưởng | Điều kiện nghiệm thu |
|---|---|---|
| P0 | Có 200 xu, chưa có thư, mời Gấu rồi Mèo trước ca mới. Bản lưu còn 60 xu và chỉ giữ Mèo. Xem [canInvite](../js/journal.js#L84) và [xử lý mua](../js/game.js#L6182) | Khi đang chờ một khách, chặn giao dịch khác hoặc có cơ chế đổi không thu trùng. Kiểm tra sau tải lại |
| P0 | Có 3.000 xu, đổi lần đầu ngày 31/12, để bảng mở sang 1/1 rồi đổi. Còn 1.200 xu và bộ đếm mới bằng 0. [Nút đổi tem](../js/game.js#L369) dùng ngày lúc mở bảng | Xác nhận lại ngày và báo giá khi bấm. Nếu thực hiện ở giá đầu ngày mới, còn 1.800 xu và đã dùng 1 lượt |
| P1 | [Nhiệm vụ ngày](../js/daily-meta.js#L23) ghi nhận Sig trong mô tả nhưng [điều kiện](../js/game.js#L130) bỏ qua cả 6 Signature nguyên bản | Đơn Signature đạt từ 2 sao phải được tính đúng một lần, kể cả có tùy chỉnh. Giữ riêng luật nhiệm vụ ca nếu cần |
| P1 | [Full Shop](../js/journal.js#L118) ghi nhận khi thiết bị mới cấp 3 và chưa sở hữu món Studio nào | Giữ mốc cũ dưới tên Shop cơ bản và thêm mốc Bậc thầy, Studio, không ghi đè lịch sử |
| P1 | Hoàn thành mục tiêu cũ, 90 sao, đủ Studio, cấp 19 và 20 tim mỗi khách. [Bộ gợi ý](../js/goals.js#L245) trả complete và chỉ gợi ý Đua | Gợi ý món riêng ở 25 tim, Tri kỷ 50 tim và mốc cấp tiếp theo trước khi kết luận hết mục tiêu |

## Kiểm thử và cách chạy lại

Chạy từ thư mục gốc với Node 22, Chrome và PowerShell. Bộ kiểm tra biên chủ động trả mã lỗi khi tái hiện vấn đề.

```powershell
node --test docs/save-test.cjs docs/progression-test.cjs docs/journal-test.cjs docs/daily-meta-test.cjs docs/challenges-test.cjs
node docs/audit.cjs
node docs/economy.cjs
$env:PROBE_RETENTION='0'
foreach ($size in '390,844','320,568','1366,768') {
  $env:VIEWPORT=$size
  node docs/browser-test.cjs
}
$env:PROBE_RETENTION='1'
node docs/browser-test.cjs
$env:PROBE_RETENTION='0'
```

- 28/28 test Node đạt, gồm chuyển bản lưu, XP hồi tố một lần, dữ liệu mới qua lưu cục bộ, cloud giả lập và BP3. Thử đủ 30 màn với trượt, qua một phần, đổ ly, nâng sao và nhận thưởng sau tải lại.
- Audit đạt 60.000 ngày, 355.018 đơn, 2.400 tổ hợp chi nhánh/thời tiết/quảng bá, 960 ngân sách dự báo và 21 trường hợp thưởng Đua.
- Chrome đạt 202 kiểm tra mỗi kích thước. Test dùng bản sao tạm, tắt vòng hoạt ảnh tự động và gán ly đúng công thức để chạy hết 30 màn. Bộ kiểm tra biên riêng phát hiện 5 vấn đề trên.
- Chưa kiểm chứng thao tác cảm ứng trên thiết bị thật, dịch vụ cloud thật, tốc độ hoàn thành của người thật hoặc D1/D7. Không dùng dữ liệu người chơi thật.
