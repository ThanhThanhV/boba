# Boba Paws Barista · Giai đoạn 2

Phiên bản tài nguyên barista51. Giữ schema v9, khóa lưu hiện có, mã BP3 và bộ đọc dữ liệu cũ. Không cần chuyển đổi dữ liệu từ giai đoạn 1.

## Dự báo và nhập hàng

Mở **Nhập kho → Dự báo nhu cầu & nhập nhanh**. Kéo giới hạn chi tiêu để xem số lượng, giá từng mặt hàng và số dư trước khi xác nhận. Quay lại nhập thủ công không mất xu.

- Bảng dùng 96 ca mẫu với bộ sinh số riêng, cùng quy tắc tạo đơn, thực đơn đã mở, chi nhánh, trang trí, thời tiết và gói quảng bá. Khoảng khách lấy từ số thấp nhất và cao nhất trong mẫu. Nhu cầu từng nguyên liệu lấy khoảng từ phân vị 25 đến 75. Ngày thật có thể nằm ngoài khoảng này.
- Nếu chưa pha được món nào, hệ thống ưu tiên cà phê để đủ điều kiện mở quán. Sau đó xếp theo mức thiếu trung bình chia cho giá gói và mua tới cận trên của dự báo, có xét sức chứa và ngân sách. Đây là quy tắc đề xuất, không bảo đảm lợi nhuận tối đa. Đá miễn phí và bánh bán kèm không tự mua.
- Khi xác nhận, game đối chiếu tồn kho, ghi nhận chi phí và lưu giao dịch một lần. Nếu tồn kho đã thay đổi, bảng được tính lại để người chơi xem trước.

## Luyện pha và phản hồi

Mở **Luyện pha** trên màn hình đầu hoặc chọn **Luyện** trong sổ công thức lúc đang bán. Chỉ những món đã mở khóa mới xuất hiện. Không đếm giờ, không dùng kho, không hao máy, không tự thêm topping bằng mèo, không nhận thưởng. Có thể pha lại, đổi món hoặc quay về nơi bắt đầu.

Giữ thang chấm 50 điểm nước, 25 điểm đá và 25 điểm topping cùng thao tác lắc. Sau khi giao, phiếu hiện điểm và một góp ý. Trong quán, đánh giá cuối ngày lưu các lỗi chi tiết. Trong luyện tập, bảng kết quả hiện ngay các lỗi và điểm từng phần.

## Đua điểm

| Kết quả | Thưởng |
|---|---|
| 1 sao hoặc hết giờ | Mất một mạng, không nhận xu và sao |
| 2–3 sao | 65% tổng tiền bán và boa, làm tròn, cộng 1 sao vào hồ sơ |
| Ly thứ 5 / 10 | Thêm 15 / 30 xu |
| Ly thứ 20, 30, 40 và các mốc 10 tiếp theo | Thêm 50 xu mỗi mốc |

Giữ ba mạng, tim thân thiết cho ly 3 sao và kho miễn phí. Kỷ lục mới được ghi ngay khi vượt mốc cũ. Thưởng tính theo số ly thành công của lượt hiện tại, không cộng hồi tố.

Mô hình so sánh dùng quán ngày 7, hạng và thiết bị mặc định, không tích lũy tim, pha đúng 3 sao trong 5 giây mỗi ly cộng thời gian chuyển khách. Với 6.008 đơn quán và 20.000 đơn Đua, mức thu trước chi phí ở quán vẫn là 537 xu/phút, Đua từ 586 xuống 422 xu/phút. Mô hình không bao gồm thưởng nhiệm vụ, quảng cáo, chi phí kho, lương, thuê quán hay thời gian nhập kho. Đây là mức thử nghiệm để đối chiếu sau khi có dữ liệu chơi thật.

## Kiểm thử

Chạy từ thư mục dự án bằng Node 22.

| Lệnh | Kết quả |
|---|---|
| `node docs/browser-test.cjs` | Chrome và Edge đều đạt 78/78 kiểm tra, gồm toàn bộ 37 kiểm tra giai đoạn 1 |
| `node --test docs/save-test.cjs` | 7/7 kiểm tra chuyển đổi và đồng bộ dữ liệu |
| `node docs/audit.cjs` | 60.000 ca, 354.951 đơn, thêm 2.400 ca mở khóa đủ, 960 phương án ngân sách và 21 trường hợp thưởng Đua |
| `node docs/economy.cjs` | So sánh xu/phút theo mô hình ở trên |

Thử nghiệm trình duyệt chạy trên bản sao tạm, có điều khiển thời gian, dùng CHROME_PATH để đổi trình duyệt và VIEWPORT để đổi kích thước cửa sổ. Đã kiểm tra bố cục trong khung 375 × 760. Pha hoàn hảo đủ 18 công thức trong luyện tập giữ nguyên chuỗi dữ liệu lưu.

Ở bước thời gian giả lập 60 FPS, rót đầy một ly cà phê trong bài thử gọi lại hàm dựng checklist và gợi ý 7 lần. Đồng hồ chờ và lượng nước được kiểm tra riêng ở tốc độ khung hình thấp. Game ngừng vẽ ly khi mở bảng, ẩn trang hoặc ở tiêu đề. Chưa đo FPS, pin, nhiệt độ trên máy thật hoặc thử dịch vụ quảng cáo và cloud thật.
