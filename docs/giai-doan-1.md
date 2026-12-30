# Boba Paws Barista · Kết quả giai đoạn 1

Mã game dùng phiên bản tài nguyên barista50. Báo cáo danh-gia-game.md mô tả hiện trạng trước lần sửa này.

## Tiến trình và tiền thưởng

- Hồ sơ v9 tiếp tục dùng khóa boba_paws_barista_save_v3 và mã BP3. Khi có bản local cũ hợp lệ, game giữ một bản gốc với hậu tố _pre_v9 trước khi chuyển đổi. Bản ghi trước lần nhập mã gần nhất được giữ ở _before_import khi bộ nhớ cho phép.
- Bản v1/v8 chỉ khôi phục các trường đã có. Ca đang chơi từ v9 lưu thứ tự khách, thời gian còn lại, nhiệm vụ, combo, ly, bánh, topping, báo cáo, chi phí và quảng bá. Đua vẫn tính theo từng lượt và giữ kỷ lục. Chuyển sang Đua giữ ca chính.
- Khi giao ly, game ghi tiền, sao và đánh giá cùng nhau. Số đánh giá xác định khách tiếp theo kể cả khi tải lại lúc hiệu ứng đang chạy. Chỉ kết toán ngày một lần. Báo cáo bao gồm cả thưởng nhiệm vụ đã nhận trước đó.
- Khi đang chơi, game lưu sau thao tác, khi ẩn trang và theo chu kỳ khoảng 0,75 giây khi rót hoặc 5 giây khi chờ. Nếu hệ điều hành đóng đột ngột, game có thể quay về lần lưu gần nhất.
- Hủy ghi cloud cũ khi lưu ngay, tuần tự hóa lượt ghi. Khi không đọc được cloud, game tiếp tục cục bộ và chặn ghi cloud trong phiên đó. Nếu bắt đầu mới khi mất kết nối và sau đó tìm thấy bản cloud, game dùng bản cloud và giữ bản local tạm ở _offline_backup khi có chỗ. Không tự gộp tiến trình từ nhiều thiết bị.

## Quy tắc kho và nhiệm vụ

- Mua gần đầy kho chỉ tính tiền phần có thể nhận, làm tròn lên tới xu nguyên. Khi kho không đủ cho một món đã mở khóa, game yêu cầu nhập hàng hoặc nhận tiếp tế nếu không đủ tiền mua bình cà phê.
- Danh sách khách giới hạn bánh theo số lượng đầu ca. Bánh vẫn bị trừ khi đặt vào ly. Người chơi có thể tự làm thiếu bánh nếu đổ ly.
- Chỉ giao nhiệm vụ hai đơn đặc biệt nếu có đủ đơn phù hợp. Mục tiêu doanh thu có trần theo giá đơn cộng 10 xu mỗi khách. Việc hết nguyên liệu hoặc pha sai vẫn có thể khiến nhiệm vụ thất bại.

## Chạy lại từ thư mục gốc bằng Node 22

| Lệnh | Kết quả |
|---|---|
| `node --test docs/save-test.cjs` | 7/7 bài kiểm thử lưu dữ liệu |
| `node docs/audit.cjs` | 60.000 ca, 354.951 đơn, thêm 2.400 ca mở khóa đủ với các chi nhánh, thời tiết và quảng bá |
| `node docs/browser-test.cjs` | 37/37 kiểm tra trên Chrome và 37/37 trên Edge |

Bài kiểm thử trình duyệt dùng bản sao tạm và hồ sơ riêng, điều khiển bước thời gian của vòng game để kiểm tra chính xác lượng rót. Có tải lại trang thật khi giao ly. Mặc định dùng Chrome trên Windows. Đặt CHROME_PATH tới tệp thực thi trình duyệt khác và VIEWPORT thành 1366,768 để chạy như lượt Edge.

Không sử dụng tài khoản hay dữ liệu thật. Bộ thử mô phỏng cloud và quảng cáo. Trước khi phát hành trên nền tảng có SDK, cần thử mất mạng, đổi thiết bị, quảng cáo hủy giữa chừng và khôi phục sau khi hệ điều hành đóng tab trên điện thoại thật.
