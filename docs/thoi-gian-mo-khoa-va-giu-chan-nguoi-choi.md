# Boba Paws Barista · Thời gian mở khóa và động lực quay lại

**Phạm vi** · Bản barista52 sau [giai đoạn 3](giai-doan-3.md). Tài liệu này bổ sung cho [đánh giá chức năng và ảnh hưởng](danh-gia-game.md). Các đề xuất giai đoạn 4 chưa được triển khai.

**Kết luận** · Trong mô phỏng, người chơi mức bình thường trải nghiệm phần lớn cơ chế trong 8–15 phút, đạt hạng S ở phút 17 và mua hết nâng cấp ở phút 32. Khoảng phút 30–45 là lúc dễ mất mục tiêu nhất. Sau đó, động lực chính còn lại là sưu tập, thành tích, cảm giác pha chế và phá kỷ lục.

Cần phân biệt ba mốc. Người chơi có thể vào Luyện tập và Đua từ màn hình đầu. Mua hết đồ cần tích lũy xu và sao trong quá trình chơi. Hoàn tất bộ sưu tập còn phụ thuộc vào đơn hàng ngẫu nhiên. Đủ 12 huy hiệu cũng yêu cầu đạt kỷ lục 10 ly trong Đua, nên chỉ chơi Sự nghiệp sẽ không hoàn tất mọi mục tiêu.

## 1. Thời gian mở khóa

Thời gian chơi tích lũy trung vị, tính bằng phút từ hồ sơ mới. Các mốc có thể đạt song song, không cộng các dòng với nhau.

| Mốc | Chơi giỏi | Bình thường | Người mới |
|---|---:|---:|---:|
| Trải nghiệm các cơ chế chính đến hết ngày 5 | 5 | 8 | 11 |
| Mở chi nhánh thứ 2 | 3 | 6 | 11 |
| Đủ 7 nguyên liệu và 18 công thức | 5 | 10 | 16 |
| Mở Rooftop | 8 | 15 | 25 |
| Đạt hạng S | 9 | 17 | 28 |
| Mua hết thiết bị, trang trí, chi nhánh và skin | 16 | 32 | 53 |
| Pha 100 ly 3 sao | 20 | 45 | 95 |
| Thắng 4 sự kiện tuần | 37 | 71 | 94 |
| Đủ 6 bưu thiếp | 42 | 120 | 325 |

### Giả định và giới hạn

Hơn 700 lượt mô phỏng từ hồ sơ mới. Bảng sử dụng lần chạy mở rộng 500 lượt cho nhóm bình thường. Đây là ước tính từ mã game, chưa có dữ liệu hành vi người chơi thực tế.

| Giả định | Chơi giỏi | Bình thường | Người mới |
|---|---:|---:|---:|
| Thao tác mỗi ly | 6 giây | 10 giây | 13 giây |
| Đơn đạt 3 sao trên tổng đơn | 90% | 65% | 40% |
| Khách bỏ đi trên tổng đơn | 2% | 10% | 20% |
| Quản lý giữa các ngày | 15 giây | 30 giây | 45 giây |

- Dùng logic tạo hàng khách, tính thưởng, nhiệm vụ, thời tiết, sự kiện và bưu thiếp của game. Mô hình gán kết quả sao và lượt bỏ đi theo tỷ lệ giả định. Thời gian giao ly cộng thêm khoảng 2,35 giây.
- Ước tính nhập kho 10 xu mỗi đơn từ ngày 2, có bảo trì máy, không mua gói quảng bá. Giả định đủ hàng, nghiên cứu đúng ngay lần đầu và giữ lại 100 xu khi mua đồ. Thứ tự mua ưu tiên nguyên liệu, nâng máy pha một cấp và mở chi nhánh, sau đó hoàn thiện menu, trang trí, thiết bị và skin.
- Mỗi lượt theo dõi tối đa 250 ngày trong game. Thời gian tự tìm công thức, mất đơn vì thiếu hàng, nghỉ giữa phiên hoặc thử lại Đua có thể làm thay đổi kết quả. Không có thời hạn bảo đảm nhận đủ bưu thiếp.
- Các số liệu trên ghi lại lần mô phỏng phục vụ phân tích. [economy.cjs](economy.cjs) chỉ so sánh doanh thu gộp, không tái tạo bảng tiến độ này.

## 2. Trải nghiệm theo thời gian

| Phút chơi | Trải nghiệm dự kiến của nhóm bình thường | Động lực dự kiến |
|---|---|---|
| 0–3 | Học rót, thêm topping, nhận sao và nhiệm vụ | Rất cao |
| 3–5 | Nhập hàng, thời tiết, quảng bá, VIP, đơn bí ẩn | Rất cao |
| 5–10 | Chi nhánh mới, khách đặc biệt, nghiên cứu, ngày cao điểm | Rất cao |
| 10–15 | Hoàn thiện menu, mở Rooftop | Cao |
| 15–20 | Đạt hạng S, nâng thiết bị | Khá cao |
| 20–35 | Hoàn thiện trang trí, thiết bị và skin | Khá cao rồi giảm |
| 35–60 | Săn thành tích, bưu thiếp và kỷ lục | Trung bình đến thấp |
| 60–120 | Hoàn thành sự kiện và bộ sưu tập còn thiếu | Thấp |
| Sau 120 | Tiếp tục vì thích pha chế hoặc muốn phá kỷ lục | Rất thấp nếu chỉ thích mở khóa |

Đây là giả thuyết thiết kế cần kiểm chứng. Không thể suy ra tỷ lệ bỏ game từ thời gian mua hết đồ.

## 3. Điều gì khiến người chơi muốn tiếp tục?

### Pha thêm một ly · 9/10

Phản hồi Perfect, mục tiêu 3 sao, áp lực kiên nhẫn và cơ hội sửa sai tạo mục tiêu ngắn. Ba ly 3 sao liên tiếp kích hoạt FEVER với hệ số tiền boa 1,6 lần. Nên giữ nhịp phản hồi hiện tại.

### Phát triển quán · 8/10 trong 30 phút đầu, 3/10 khi đã mua hết

Có 3 chi nhánh, 6 hạng F–S, 7 nguyên liệu, 12 công thức thường, 6 Signature, 5 thiết bị với 15 cấp nâng, 5 trang trí và 5 skin ly kể cả mặc định. Chi nhánh thứ hai cần 680 xu và 24 sao. Rooftop cần 1.650 xu và 55 sao. Hạng S cần 160 sao.

| Khoản mua | Xu |
|---|---:|
| Nguyên liệu | 735 |
| Thiết bị | 4.210 |
| Trang trí | 1.200 |
| Chi nhánh | 2.330 |
| Skin ly | 5.010 |
| 6 lần nghiên cứu thành công | 480 |
| **Tổng** | **13.965** |

Tổng trên chưa gồm chi phí vận hành, bảo trì và thử sai. Thu nhập tăng cùng nâng cấp trong khi số món để mua hữu hạn. Sau khi hoàn tất, giá trị của phần thưởng xu giảm.

### Nghiên cứu công thức · 7/10

Việc ghép hai nguyên liệu, nhận gợi ý và được hoàn 50% xu khi thất bại khuyến khích thử nghiệm. Sau 6 món Signature, bàn nghiên cứu hết mục tiêu khám phá.

### Khách thân thiết và bưu thiếp · Ý tưởng 9/10, triển khai 6/10

Gặp lại khách, tích tim, học sở thích và nhận thư tạo gắn bó. Khó khăn lớn nhất là người chơi ít kiểm soát được lần gặp đúng khách gọi đúng món.

| Ngày trong game | Đủ 6 bưu thiếp trong 500 lượt bình thường | Tỷ lệ |
|---|---:|---:|
| 30 | 192 | 38,4% |
| 60 | 281 | 56,2% |
| 250 | 475 | 95% |

Khoảng 10% hoàn thành trong 14 phút, 50% trong 2 giờ và 90% trong 8 giờ. Có 25 lượt vẫn chưa đủ bộ khi dừng mô phỏng.

**Gấu Bơ là bưu thiếp cuối ở 287/475 lượt hoàn thành, khoảng 60,4%.** Gấu cần gọi đúng `matcha_cream`, đơn có kem và ly giao đạt 3 sao với kem. Khi menu mở rộng, nhiều công thức cạnh tranh với món này. Người chơi có thể đã đạt S, mua hết đồ và vẫn chờ ở 5/6 rất lâu. Nên cho họ cách chủ động tiến gần hơn đến lá thư còn thiếu.

### Nhiệm vụ và sự kiện tuần · 6,5/10

Mục tiêu về chất lượng, combo, doanh thu, VIP và giữ khách tạo lý do chơi thêm một ca. Một tuần kéo dài 7 ngày bán hàng trong game. Người chơi có thể hoàn tất nhiều tuần trong một buổi nên động lực quay lại vào ngày hôm sau còn yếu.

### Đua và phá kỷ lục · 7/10

Độ khó tăng, mốc thưởng và kỷ lục cá nhân phù hợp với người thích thử thách. Sau huy hiệu 10 ly, nhóm thích thư giãn và trang trí ít có lý do tiếp tục Đua nếu xu đã dư.

## 4. Rủi ro mất người chơi

| Vấn đề | Ảnh hưởng | Hệ quả |
|---|---|---|
| Mở hết nâng cấp nhanh | Rất cao | Mất mục tiêu kiếm tiền |
| Thiếu mục tiêu sau hạng S | Rất cao | Cảm giác đã hoàn thành game |
| Ít lý do trở lại ngày hôm sau | Rất cao | Khó duy trì chơi dài hạn |
| Bưu thiếp phụ thuộc ngẫu nhiên | Cao | Nản khi chỉ thiếu một lá thư |
| Chi nhánh mới ít thay đổi thao tác | Cao | Trải nghiệm phát triển thiếu khác biệt |
| Nghiên cứu dừng sau 6 món | Cao | Mất động lực khám phá |
| Sự kiện tuần lặp lại | Trung bình | Giảm tính mới mẻ |
| Tình bạn thiếu chiều sâu | Trung bình | Chưa tận dụng sự gắn bó với nhân vật |
| Ít mục tiêu tiêu tiền dài hạn | Cao | Tiền thưởng giảm giá trị |

## 5. Đề xuất giai đoạn 4

### 5.1. Phát triển tình bạn với từng khách

| Cấp | Tim đề xuất | Phần thưởng |
|---|---:|---|
| Người lạ | 0 | Gặp khách |
| Khách quen | 3 | Tăng tiền boa |
| Bạn bè | 10 | Hội thoại và câu chuyện |
| Bạn thân | 25 | Công thức riêng |
| Tri kỷ | 50 | Skin hoặc trang trí độc quyền |

Thêm đơn cá nhân, nhiệm vụ riêng, hội thoại theo cấp và album kỷ niệm. Cho mời khách quen hoặc tăng cơ hội xuất hiện món yêu thích sau nhiều ca chưa nhận thư. Kế thừa toàn bộ tim và bưu thiếp cũ, công nhận ngay các mốc đã đạt. Kiểm tra để tránh cấp trùng thưởng.

### 5.2. Cấp độ Barista dài hạn

Giữ hạng F–S của quán. Tích kinh nghiệm cá nhân từ pha chế, Perfect, VIP, nhiệm vụ và sự kiện. Với hồ sơ cũ, chỉ tính hồi tố từ dữ liệu đã ghi nhận.

| Cấp đề xuất | Nội dung |
|---|---|
| 1–5 | Danh hiệu, avatar |
| 6–10 | Hiệu ứng rót |
| 11–15 | Công thức nâng cao |
| 16–20 | Skin trang trí |
| 21–30 | Khách đặc biệt |
| 31–40 | Phong cách quán |
| 41–50 | Bộ sưu tập huyền thoại |

### 5.3. Nhiệm vụ theo ngày thực tế

Bổ sung song song với nhiệm vụ từng ca. Ví dụ gồm 10 ly 3 sao, 3 khách thân thiết, 2 ca không mất khách, combo 5 hoặc 3 món Signature. Thưởng vé trang trí, nguyên liệu đặc biệt hoặc đồ sưu tập. Có thể dùng chuỗi quà 7 ngày với cơ chế nghỉ không mất tiến độ.

### 5.4. Trang trí tự do

Cho phép đổi và phối lại bàn ghế, cửa sổ, đèn, cây, tranh, quầy, máy pha, nền và linh vật đã sở hữu. Các bộ Sakura, Ocean, Forest, Galaxy, Candy và Luxury có thể tạo mục tiêu chi tiêu dài hạn và giúp mỗi quán mang dấu ấn riêng.

### 5.5. Thử thách độc lập

Đề xuất 30–50 màn, mỗi màn có 3 sao và thưởng lần đầu. Giữ nhịp chơi thư giãn của Sự nghiệp.

| Màn ví dụ | Mục tiêu |
|---|---|
| 1 | Pha 3 ly hoàn hảo |
| 5 | Phục vụ 5 khách trong thời gian giới hạn |
| 10 | Hoàn thành ca không dùng trợ lý |
| 15 | Pha theo gợi ý |
| 20 | Phục vụ toàn khách VIP |
| 25 | Hoàn thành ca với nguyên liệu giới hạn |
| 30 | Đạt 10 ly 3 sao liên tiếp |

## 6. Mục tiêu thời lượng cần kiểm chứng

| Nội dung | Hiện tại, nhóm bình thường | Mục tiêu đề xuất |
|---|---|---|
| Hiểu cách chơi | 2–3 phút | Giữ nguyên |
| Trải nghiệm cơ chế chính | 8–10 phút | Giữ nguyên |
| Mở chi nhánh cuối | 15 phút | 15–25 phút |
| Hoàn tất nâng cấp cơ bản | 32 phút | 30–45 phút |
| Phát triển nâng cao | Chưa có | 3–5 giờ |
| Tình bạn và câu chuyện mở rộng | Chưa có | 5–10 giờ |
| Bộ sưu tập mở rộng | Chưa có | 10–20 giờ |
| Chơi lại | Đua, sự kiện | Nhiệm vụ, mùa, thử thách, Đua |

Giữ nhịp tiến bộ ban đầu. Tránh tăng giá đồng loạt, giảm thưởng hoặc kéo dài thao tác pha chế chỉ để tăng thời gian chơi.

## 7. Thứ tự ưu tiên

| Mức | Hạng mục | Lợi ích dự kiến | Độ phức tạp |
|---|---|---|---|
| P0 | Giảm phụ thuộc ngẫu nhiên của bưu thiếp | Rất cao | Thấp |
| P0 | Hiển thị mục tiêu tiếp theo sau mỗi ca | Cao | Thấp |
| P0 | Đo hành vi và tỷ lệ quay lại | Rất cao cho đánh giá | Trung bình |
| P1 | Tình bạn khách hàng | Rất cao | Trung bình |
| P1 | Cấp độ Barista và phần thưởng | Rất cao | Trung bình |
| P1 | Nhiệm vụ ngày thực tế | Cao | Trung bình |
| P2 | Trang trí và cá nhân hóa | Rất cao | Cao |
| P2 | Thử thách theo màn | Cao | Trung bình |
| P3 | Sự kiện theo mùa | Cao | Cao |
| P3 | Chi nhánh có cơ chế riêng | Cao | Cao |

Nếu chỉ đầu tư vào ba hệ thống lớn, ưu tiên **tình bạn, cấp độ Barista và trang trí tự do**. Cả ba có thể tận dụng thành quả người chơi đã tích lũy.

## 8. Đánh giá tổng thể và cách kiểm chứng

| Tiêu chí | Điểm thiết kế trên 10 |
|---|---:|
| Pha chế | 9 |
| Cảm giác tiến bộ ban đầu | 9 |
| Đa dạng chức năng | 8 |
| Chơi liên tục trong một phiên | 8 |
| Cân bằng kinh tế dài hạn | 5 |
| Chiều sâu nhân vật | 5 |
| Giữ chân sau 1 giờ | 5 |
| Động lực quay lại ngày hôm sau | 4 |
| Khả năng giữ chân sau 7 ngày | 3 |
| Tiềm năng phát triển | 9 |

Các điểm trên là nhận định thiết kế. Để kiểm chứng, cần đo thời lượng phiên, mốc thoát, thời gian đạt S, mua hết đồ, số ca ở 5/6 bưu thiếp và tỷ lệ quay lại sau từng mốc. So sánh tỷ lệ người chơi mới quay lại ngày hôm sau và ngày thứ 7 theo từng phiên bản.

Nguồn đối chiếu trong dự án gồm [dữ liệu giá và công thức](../js/recipes.js), [logic vận hành quán](../js/game.js), [sổ quán, huy hiệu và sở thích](../js/journal.js) và [quản lý hồ sơ](../js/save-manager.js).

## 9. Chấm lại sau GĐ5–GĐ7 (2026-12-31)

Nhận định thiết kế của tech lead dựa trên khảo sát Gemini ([research.md](agent/research.md)) và code sau GĐ7. Đây không phải số liệu người chơi. Số liệu thật lấy từ Poki Playtest và dashboard Poki sau khi phát hành.

| Tiêu chí | Điểm cũ | Sau GĐ5–6 | Sau GĐ7 | Thay đổi chính |
|---|---:|---:|---:|---|
| Pha chế | 9 | 9 | 9 | Thêm chấm 3 trạm 💧🧊✨ và 💎 Hoàn Mỹ sau khi giao |
| Cảm giác tiến bộ ban đầu | 9 | 9 | 9 | Mở khóa rải 1–14 ngày, Ngày 2 nhẹ hơn |
| Đa dạng chức năng | 8 | 9 | 8,5 | Màn đầu, HUD và báo cáo ngày đã thu gọn. Vẫn còn 7 loại điểm |
| Chơi liên tục trong một phiên | 8 | 8,5 | 9 | Dòng hẹn "🔜 Ngày mai" ở cuối mỗi ngày, hết lỗi kẹt Thử Thách |
| Cân bằng kinh tế dài hạn | 5 | 6,5 | 6,5 | Không đổi |
| Chiều sâu nhân vật | 5 | 7,5 | 8 | Khách nói một câu ngay khi lên Khách quen hoặc Bạn bè |
| Giữ chân sau 1 giờ | 5 | 7,5 | 7,5 | Không đổi |
| Động lực quay lại ngày hôm sau | 4 | 6,5 | 7 | Thẻ quà hôm nay trên màn đầu, Thử thách hằng ngày |
| Giữ chân sau 7 ngày | 3 | 5,5 | 6 | Thử thách hằng ngày luôn có đề mới. Chưa có sự kiện mùa |
| Tiềm năng phát triển | 9 | 8,5 | 8,5 | Bản tiếng Anh mở ra khán giả Poki quốc tế |

Việc còn thiếu theo thứ tự ưu tiên: lấy số liệu Playtest, thêm khách mới (SVG), sự kiện theo mùa, giảm số loại điểm người mới phải thấy.
