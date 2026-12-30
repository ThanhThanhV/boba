# Boba Paws Barista · Giai đoạn 3

Bản tài nguyên barista52. Mở **Sổ quán** ở màn hình đầu, trong Nhiệm vụ hoặc báo cáo cuối ngày. Trong Shop → Trang trí có đường dẫn tới bộ chủ đề. Trong Sổ công thức → Khách quen có đường dẫn tới album.

## Quy tắc đã triển khai

- **Tuần trong game** bắt đầu ở ngày đầu tiên chốt ca từ khi cập nhật. Mỗi tuần có 7 ngày bán hàng. Nghỉ ngoài đời không làm trôi thời gian. Hoàn thành mục tiêu nhận 40 xu tự động khi chốt ca, tối đa một lần mỗi tuần. Tuần chưa đạt không mất tiền.
- **12 huy hiệu** dựa trên ca hoàn tất, số ly, chất lượng, số ca không mất khách, bưu thiếp, sự kiện, kỷ lục Đua, Signature và chi nhánh. Huy hiệu tự mở, không cần bấm nhận. Những mốc suy ra được từ hồ sơ cũ như kỷ lục và chi nhánh được công nhận ngay.
- **6 bưu thiếp** dùng sở thích từng khách. Phiếu có biểu tượng 💌 báo món đúng gu nếu đơn không ẩn. Giao ly đúng gu đạt 3 sao trong quán cộng 4 xu vào tiền boa và mở lá thư khi đạt lần đầu. Món của Gấu Bơ phải có kem, bánh yêu thích của Capybara phải đúng món khách đặt nếu xét theo bánh. Không thay đổi cách sinh đơn hay thang điểm.
- **Thống kê** lưu tối đa 30 bản tổng kết gần nhất. Có thể xem 7, 14 hoặc 30 ca, chạm từng ngày để mở chi tiết. Lãi tính theo báo cáo cuối ngày gồm bán hàng, boa, nhiệm vụ, mèo thần tài, thưởng tuần, trừ nhập kho, quảng bá, thuê quán, lương và khoản hao hụt đã ghi. Các khoản ngoài ca như nâng cấp, quảng cáo nhận xu và Đua không thuộc báo cáo. Trung bình sao tính trên số ly đã bán.
- **Trang trí** có thể đổi miễn phí hoặc trở về Gỗ mật ong. Các chủ đề chỉ đổi họa tiết và màu tường quầy pha. Không chiếm chỗ của đồ đã mua, không tác động tiền boa hay số khách.
- Luyện pha và Đua không ghi doanh số, tiến độ tuần, thư hoặc thưởng đúng gu. Kỷ lục Đua vẫn được xét cho huy hiệu Tia chớp.

| Tuần luân phiên | Điều kiện |
|---|---|
| Hẹn nhau ở quán | 12 ly đạt từ 2 sao |
| Bàn tay vàng | 8 ly đạt 3 sao |
| Một ngày thư thả | 3 ca có phục vụ và không khách bỏ đi |
| Khách quý ghé thăm | 4 đơn VIP đạt từ 2 sao |

| Chủ đề | Điều kiện |
|---|---|
| Hiên hoa đào | 1 ca hoàn tất |
| Vịnh vỏ sò | 2 bưu thiếp |
| Đêm sao băng | 1 sự kiện tuần hoàn thành |
| Vườn cam nắng | 50 ly đã bán |

## Lưu dữ liệu

Giữ schema v9, khóa boba_paws_barista_save_v3 và mã BP3. Trường journal là phần mở rộng tùy chọn. Khi đọc bản local v9 chưa có Sổ quán, game giữ một bản gốc ở khóa có hậu tố _pre_journal trước khi ghi mới. Tiếp tục dùng _pre_v9 cho bản cũ hơn. Thống kê chi tiết không được dựng lại cho các ngày chưa từng ghi. Tổng số ca, ly, ly 3 sao, ca không mất khách và số tuần thắng được giữ khi các báo cáo quá 30 ca rời khỏi danh sách.

Khi chuyển bản game sang máy chủ, cần đưa lên cùng lúc index.html, style.css và toàn bộ thư mục js gồm journal.js và journal-view.js. Bản game cũ có thể bỏ trường journal khi ghi lại nên tránh chạy đồng thời cả hai phiên bản trên cùng bộ nhớ.

## Kiểm thử

Dùng Node 22 từ thư mục gốc với bản sao trong hồ sơ trình duyệt tạm, không dùng tài khoản người chơi.

| Lệnh | Kết quả |
|---|---|
| `node docs/browser-test.cjs` | 103/103 trên Chrome và 103/103 trên Edge. Có 78 kiểm tra hồi quy và 25 kiểm tra mới |
| `node --test docs/save-test.cjs docs/journal-test.cjs` | 16/16 bài kiểm tra. Có 252 ngày liên tiếp qua 36 tuần, chuẩn hóa lại sau từng ngày, kiểm tra trả thưởng, giới hạn lịch sử, hồ sơ v1/v8/v9, BP3 và cloud giả lập |
| `node docs/audit.cjs` | 60.000 ca, 354.951 đơn, 2.400 ca mở khóa đủ, 960 phương án nhập hàng và 21 trường hợp thưởng Đua |
| `node docs/economy.cjs` | Mô phỏng 5 giây/ly 3 sao, quán từ 537 lên 540 xu/phút sau thưởng đúng gu. Đua giữ 422 xu/phút. Chưa tính chi phí và thưởng cuối ca |

Bộ kiểm tra trình duyệt nhập mã v9 cũ khi đã rót 35% cà phê, đối chiếu ly, kho và danh sách khách, sau đó thử giao, tải lại, nhận thư, chốt ca, mua hàng, đổi chủ đề, reset và khôi phục BP3. Đã xem các màn hình mới trong khung 375 × 760. Chưa thử trên điện thoại vật lý, quảng cáo thật hay đồng bộ tài khoản thật.
