# Giai đoạn 15 · Đánh giá tổng thể trước khi phát hành Poki

Nguồn: khảo sát lần 12 của Gemini ([agent/research.md](agent/research.md), mục "Khảo sát lần 12"), ảnh chụp ở [agent/ui-shots/](agent/ui-shots/) và kiểm chứng trên code của tech lead. Các chỗ ghi **phán đoán** là nhận định thiết kế, chưa có dữ liệu người chơi thật.

## 1. Kết luận ngắn

| Câu hỏi | Trả lời |
|---|---|
| Đã phù hợp cho người mới chưa? | **Gần đạt, khoảng 6,5/10.** Chỉ cần một lần bấm là được rót ly đầu tiên (1–2 giây), có bàn tay hướng dẫn và mở khóa dần theo ngày. Điểm bị kéo xuống vì ca 1 không có trân châu (dù tên game là Boba), ngay ca 1 khách đã có thể bỏ về, nút quá nhỏ ở màn 320px, báo cáo ngày 1 đã hiện nút quảng cáo, và chữ hướng dẫn sai lịch mở khóa. |
| So với đối thủ? | **Mạnh** về tốc độ vào chơi, cảm giác rót (mô phỏng chất lỏng, âm thanh), độ dài mỗi phiên hợp với web, và hệ thống meta dày hơn phần lớn game quán trên Poki. **Yếu** về độ sâu thao tác (chỉ có rót, chạm topping, lắc), cá tính khách hàng, cốt truyện, cảm giác "quán của riêng mình", bố cục desktop và số chỗ đặt quảng cáo thưởng. |
| Còn thiếu chức năng gì? | Điều đáng lo nhất không phải thiếu tính năng mà là quá nhiều hệ thống chồng lên một lõi thao tác ít thay đổi. Thứ còn thiếu và đáng làm nhất là phần "cảm giác": trân châu ngay từ đầu, khách không bỏ về khi người chơi còn đang học, nút dễ bấm, tải nhẹ, quảng cáo thưởng đúng chuẩn Poki. Các tính năng lớn (tùy biến chủ quán, động tác pha mới, sự kiện theo mùa) để sau khi có dữ liệu. |
| Có thu hút và giữ chân được không? | **30 giây đầu:** tốt về thao tác, yếu về ấn tượng (cà phê đen, 3 khay topping trống, desktop hẹp). **Phiên đầu:** tốt, ngày nào cũng có thứ mới mở. **D1:** có điểm danh và nhiệm vụ ngày, nhưng ai nghỉ sau ca 1 chưa từng thấy điểm danh. Save trong trình duyệt dễ mất. **D7:** nguy cơ nhàm chán quanh Lv.15–25 vì thao tác lặp lại. **Sau Lv.50:** đủ cho số ít người chơi tới đó. Không nên đầu tư thêm lúc này. |

## 2. So sánh đối thủ (rút gọn, chỉ so cơ chế)

| Tiêu chí | Boba Paws | Papa's Freezeria | Good Pizza Great Pizza | Cooking Fever | Game barista/boba trên Poki |
|---|---|---|---|---|---|
| Vào chơi | Mạnh nhất: rót trong 2 giây | Cutscene và đối thoại dài | Có đối thoại dẫn nhập | Nhanh | Nhanh |
| Thao tác | 3 động tác | 4 trạm | Nhiều bước làm bánh | Đa nhiệm | 1–2 động tác |
| Khách / truyện | 6 thú, thẻ truyện ngắn | Nhiều khách có danh tính | Rất mạnh | Yếu | Yếu |
| Tùy biến | Decor Studio, skin ly, chi nhánh | Nhân vật và sảnh | Đặt đồ tự do | Nâng cấp cố định | Ít |
| Meta ngày | Điểm danh, nhiệm vụ thật, Món Hot | Không | Ít | Mạnh (F2P) | Thường không có |
| Mobile | Chơi được, nhưng nút nhỏ và xoay ngang bị vỡ | — | Native | Native | Thường responsive |
| Quảng cáo thưởng | 2 chỗ | — | — | Nhiều | 4–6 chỗ đúng ngữ cảnh |

## 3. Chức năng thiếu: quyết định

| Chức năng | Quyết định | Lý do |
|---|---|---|
| Trân châu trong ca 1 | **Làm (tq-boba)** | Ấn tượng thương hiệu trong 30 giây đầu, công sức nhỏ |
| Ca 1 khách không bỏ về, ẩn quảng cáo ở báo cáo ngày 1 | **Làm (tq-gentle)** | Giảm số người bỏ ngang ngay lần đầu |
| Sửa chữ sai và chuỗi tiếng Anh viết cứng | **Làm (tq-text)** | Lỗi thật, có bằng chứng |
| Hiệu năng: màn tiêu đề ẩn vẫn chạy animation, happyTime gọi ở mọi ly, âm thanh iOS | **Làm (tq-perf)** | Lỗi thật, công sức nhỏ |
| Vùng bấm ở 320×568, bảng hiệu Lv.50 tràn chữ, nhắc xoay dọc | **Làm (tq-touch)** | Mobile là nền tảng chính trên Poki |
| Giảm dung lượng tải bản Poki | **Làm một phần (tq-load)** | Bỏ icon thừa, chỉ preload ảnh đã mở. Chưa gộp/minify vì sandbox không có mạng để tải công cụ |
| Hồi sinh trong Đua bằng quảng cáo thưởng, quảng cáo Shop tăng theo tiến độ | **Làm (tq-ads)** | Doanh thu Poki, không ảnh hưởng người mới |
| Tự động hóa nhập kho ngày 2–3 | **Chỉ sửa nút quá nhỏ** | Giai đoạn 6 đã có thẻ "Nhập theo gợi ý" một lần bấm |
| Cho tiêu vé 🎟️ sớm hơn | **Không làm** | Đã có dòng gợi ý để dành vé (`daily.studioHint`). Dời Studio sẽ làm đổi kinh tế |
| Hũ tiền boa khi offline, Chế độ Thư giãn | **Để giai đoạn sau** | Ảnh hưởng kinh tế, cần đo riêng |
| Bố cục desktop 16:9, động tác pha mới, tùy biến mèo chủ quán, biểu cảm Corgi/Capybara | **Để giai đoạn sau** | Công sức lớn, cần art mới |
| Sự kiện theo mùa, bảng xếp hạng online, pha nhiều ly cùng lúc, cốt truyện dài | **Không làm lúc này** | Làm game phình ra, hoặc cần server, hoặc phá bản sắc pha từng ly |
