# Chuyện sau Tri kỷ · barista59

Trong **Sổ quán → Tri kỷ**, chọn một khách có 50 tim. Cũng có thể vào từ Khách quen hoặc báo cáo cuối ca. Người đã đạt Tri kỷ có thể bắt đầu ngay khi tải bản cũ. Không cộng các ca trước khi nhận chương.

| Chương | Điều kiện | Kết thúc | Thay đổi trên quầy |
| --- | --- | --- | --- |
| 1 | 50 tim | Chọn một trong hai phong cách rồi đạt mục tiêu | Huy hiệu |
| 2 | Xong chương 1 và Lv.25 | Đạt mục tiêu rồi pha đơn riêng cho chủ truyện từ 2 sao | Ly mẫu |
| 3 | Xong chương 2 và Lv.32 | Chọn một khách khác đã mở, đạt mục tiêu rồi pha cho khách đó từ 2 sao | Khăn, ảnh ghép từ chân dung hai khách và thư trong sổ |

Mốc 25 và 32 là lựa chọn cân bằng ban đầu. Mỗi chương cần ít nhất 3 ca có phục vụ và một mục tiêu cộng dồn tùy tuyến gồm 16 ly, 8 ly từ 2 sao hoặc 8 ly 3 sao. Nếu chưa đủ, tiến độ tiếp tục sau ca thứ 5. Một tuyến cần tối thiểu 9 ca, đủ 6 tuyến cần ít nhất 54 ca và 12 đơn riêng. Ca vẫn có thể tính cho Hành trình 5A. Ghim truyện chỉ đổi nội dung hiển thị.

Chỉ theo một tuyến tại một thời điểm. Đổi tuyến giữ tiến độ từng khách. Nếu ca đã có đánh giá, tuyến vừa nhận bắt đầu tính từ ca sau. Mỗi ngày chỉ được tính một lần. Có thể đọc lại và thay đổi kỷ vật trưng bày mà không nhận lại thưởng.

## Bản lưu và chuyển chế độ

- Giữ khóa lưu cũ và mã BP3. Trường `tales` chứa tiến độ từng khách, tuyến đang theo, trạng thái ghim, kỷ vật và ngày đã tính. Thiếu trường này thì khởi tạo tủ truyện trống. Nếu mất thông tin khách đi cùng, có thể chọn lại.
- Đơn riêng có xem trước công thức, không tính thời gian chờ, không trừ kho, không thưởng tiền, tim hay XP. Có thể thử lại miễn phí. Thời gian người chơi mở phiên vẫn chạy.
- Khi thoát đơn riêng, trò chơi trả về ca chính hoặc báo cáo cuối ca. Nếu tải lại khi đang pha đơn riêng, mở truyện để pha lại từ đầu. Ly đang pha của ca chính, thứ tự khách và lời mời đã lưu được giữ lại.

## Kiểm thử trên dữ liệu giả lập

- Kiểm tra cú pháp JavaScript và chạy 7 tệp Node bằng `node --test` trong thư mục gốc, 47/47 đạt. Riêng [kiểm thử truyện](tales-test.cjs) duyệt 60 tổ hợp từ 6 khách, 2 phong cách và 5 bạn đồng hành. Có kiểm tra ngưỡng tim, cấp, đổi tuyến, dữ liệu hỏng, ca trùng và giao đơn lặp.
- [Chrome headless](browser-test.cjs) dùng bản sao tạm và hồ sơ mới. Mỗi kích thước yêu cầu 320×568, 390×844 và 1366×768 đều đạt 448 kiểm tra chính và 165 kiểm tra biên. Hai bộ có phần trùng nhau. Đặt VIEWPORT theo dạng 390,844 và chạy `node docs/browser-test.cjs` lần lượt với PROBE_RETENTION bằng 0 và 1.
- Kiểm thử truyện trên Chrome tạo kết quả ca giả lập, thử rót trực tiếp và dựng lớp nguyên liệu cho ly đạt chuẩn. Kiểm tra cả pha trượt, thử lại, bỏ đơn, tải lại giữa đơn, trở về ly chính đã rót 35%, giữ lời mời, xuất nhập BP3, ghim và gỡ kỷ vật.
- `node docs/audit.cjs` đạt 60.000 ngày, 355.018 đơn và 2.400 trường hợp chi nhánh, thời tiết, tiếp thị. Đã chạy `node docs/economy.cjs` và `node docs/journey-balance.cjs`. Mô phỏng 20 cặp của 5A vẫn cho mức tăng XP 7,24%.

## Giới hạn đánh giá

Đã kiểm tra logic Gấu Bơ và Corgi trước khi mở cả 6 tuyến trong bản cục bộ. Chưa chạy thử giới hạn hai tuyến với người chơi thật như [đề xuất](giai-doan-5-de-xuat.md). Chưa kiểm tra cảm ứng trên thiết bị thật. Cần đo tỷ lệ bắt đầu, số ca mỗi chương, tỷ lệ bỏ đơn riêng và quay lại sau khi hoàn thành một tuyến để đánh giá hiệu quả giữ chân.
