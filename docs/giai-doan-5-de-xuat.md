# Giai đoạn 5 · Từ Tri kỷ đến Barista Lv.50

**Trạng thái** · **ĐÃ HOÀN THÀNH TOÀN BỘ GIAI ĐOẠN 5 (5A `barista58` → 5B `barista59` → 5C 5/5 chủ đề `barista61` → 5D `barista62` → 5E `barista63`).** Đọc cùng [kiểm thử barista57](kiem-thu-barista57.md) và [đánh giá ban đầu](thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md).

## 1. Người chơi còn bao nhiêu việc sau khi hoàn thành quán?

**Đoạn cần ưu tiên là Lv.32–45.** Hai đầu đều là danh hiệu. Ở giữa cần thêm 32.022 XP, bằng 42% tổng XP của cả hành trình. Trong mô phỏng cơ sở, khoảng này dài 360 phút, 130 ca và 1.092 ly đã phục vụ. Ở Lv.30 người chơi đã có hiệu ứng rót cuối cùng. Lv.50 hiện là mốc tối đa, chưa có phần thưởng riêng có thể trưng trong quán.

### Mốc theo kịch bản cơ sở

36 hồ sơ mới, đi tới cấp 50. Bảng dùng giá trị giữa của từng cột. Số xu là số dư ước tính sau mua theo kế hoạch. Số XP ở cột yêu cầu lấy đúng từ [công thức tính cấp](../js/barista-xp.js).

| Mốc | Phút tích lũy | Ca tích lũy | Ly đã bán | Cấp | XP tối thiểu của cấp | Xu còn lại xấp xỉ |
|---|---:|---:|---:|---:|---:|---:|
| Mua hết đồ bằng xu | 96 | 38 | 298 | 19 | 8.996 | 1.100 |
| Danh hiệu Nghệ Nhân Trà Sữa | 109 | 43 | 337 | 20 | 10.046 | 13.100 |
| Cả 6 khách đạt Tri kỷ | 159 | 61 | 488 | 23 | 13.596 | 60.700 |
| Tia rót Cầu Vồng | 271 | 101 | 824 | 30 | 24.339 | 175.300 |
| Danh hiệu Bậc Thầy Pha Chế | 315 | 116 | 954 | 32 | 28.073 | 220.000 |
| Lv.40 | 519 | 190 | 1.570 | 40 | 46.141 | 468.600 |
| Danh hiệu Huyền Thoại Boba | 672 | 246 | 2.044 | 45 | 60.095 | 686.800 |
| Lv.50 | 856 | 311 | 2.590 | 50 | 76.199 | 968.100 |

Tính chênh lệch trên từng hồ sơ trước khi lấy giá trị giữa, từ lúc đủ Tri kỷ còn khoảng **697 phút, 251 ca, 2.108 ly và 61.700 XP**. Trong quãng đó số dư tăng khoảng 907.000 xu. Đây là dấu hiệu phần thưởng xu mất dần giá trị khi đã có mọi nâng cấp. Không nên đặt giá đồ bắt buộc dựa trên số dư này.

### Phân biệt mua hết bằng xu với mua đủ Studio

[Studio](../js/decor-studio.js) cần thêm 54 tem. Đạt 90 sao [Thử thách](../js/challenges.js) cấp tối đa 36 tem và 2.295 XP cơ bản cho lần đầu, tương đương khoảng 3% XP lên Lv.50. Chơi lại để cải thiện thành tích vẫn có giá trị, nhưng không có thêm thưởng lần đầu. Người chơi không thích thử thách phụ thuộc nhiều hơn vào [điểm danh, nhiệm vụ và đổi tem](../js/daily-meta.js).

Mô phỏng bổ sung 12 hồ sơ cho mỗi nhịp chơi, nhận thưởng ngày thực, dùng bốn món cùng bộ khi đủ và dành 54 tem cho Studio. Không chơi Đua hay Thử thách. Mốc hoàn thành chung được tính riêng từng hồ sơ khi đã mua hết bằng xu, đủ tem mua toàn bộ phần còn lại và cả 6 khách đạt ít nhất 50 tim.

| Số ca mỗi ngày thực | Đủ Shop và Tri kỷ | Cấp lúc đó | Đạt Lv.50 | Còn chơi sau khi đủ cả hai | Số ca còn lại | Ly còn phục vụ |
|---|---:|---:|---:|---:|---:|---:|
| 4 | 2 giờ 38 | 25 | 11 giờ 42 | 9 giờ 07 | 197 | 1.643 |
| 8 | 3 giờ 14 | 27 | 12 giờ 24 | 9 giờ 09 | 200 | 1.677 |
| 16 | 5 giờ 54 | 35 | 13 giờ 02 | 7 giờ 11 | 155 | 1.307 |

Giá trị giữa của hiệu có thể lệch vài phút so với hiệu của hai giá trị giữa. Người chơi nhiều ca liên tiếp cần tích lũy nhiều phút hơn để thấy ngày thực mới. Nên mở hoạt động mới theo cấp và quan hệ từng khách. Nếu đòi hỏi đủ toàn bộ Studio, nhóm chơi 16 ca/ngày có thể chờ đến Lv.35.

### Giới hạn của phép tính

- Chạy [logic game](../js/game.js) trong bộ nhớ, gán kết quả đơn theo giả định bình thường của báo cáo trước. 65% đơn 3 sao, 10% khách bỏ đi, 10 giây thao tác, 2,345 giây giao, 30 giây quản lý mỗi ca, một PERFECT mỗi ly 3 sao. Nhập kho giả định 10 xu/đơn từ ca 2, đủ nguyên liệu, có bảo trì, không mua quảng bá, không tặng quà, nghiên cứu trúng lần đầu.
- Kịch bản cơ sở không nhận thưởng ngày thực, không dùng thưởng bộ. Kịch bản bổ sung giả lập ngày liên tiếp từ 01/01/2026, nhận điểm danh và thưởng nhiệm vụ đủ điều kiện, đổi tem sau khi mua hết đồ bằng xu. Không tính thời gian thao tác nhận thưởng riêng. Thời gian trong bảng là phút chơi, không phải thời gian lịch.
- Chưa đo được tỷ lệ bỏ game. Mẫu nhỏ và cùng giả định kỹ năng, dùng để so sánh nhịp mở khóa. Người tặng quà để tăng tim sớm, người hoàn thành thử thách và người bỏ qua điểm danh có thể đạt các mốc theo thứ tự khác.

## 2. Nút thắt và nguyên tắc thiết kế

| Nút thắt | Hành vi có thể xảy ra | Cách kiểm chứng | Hướng xử lý |
|---|---|---|---|
| Tim sau 50 ít thay đổi trải nghiệm | Người chơi ngừng quan tâm đến khách | Tỷ lệ mở Khách quen và số ca tiếp theo sau Tri kỷ | Mở câu chuyện, đơn đặt trước và ảnh kỷ niệm riêng |
| Hết đích mua bằng xu và tem | Mất hứng với doanh thu và nhiệm vụ ngày | Theo dõi số dư và tỷ lệ nhận thưởng sau khi đủ Studio | Dự án trang trí quán có nhiều bước, lựa chọn thẩm mỹ |
| Khoảng 5–6 giờ giữa hai danh hiệu | Thấy thanh cấp tăng mà không biết ca sau có gì | Tỷ lệ bắt đầu ca kế, quay lại sau Lv.32, 35, 40 | Cho chọn mục tiêu ngắn và thay đổi cách phục vụ |
| Mở hết 6 Signature | R&D không còn hấp dẫn | Số lần tự nguyện quay lại bàn nghiên cứu | Thử biến thể theo đề bài, không làm loãng menu chính |
| Hết 90 sao hoặc không thích áp lực thời gian | Bỏ qua chế độ Đua và Thử thách | Tỷ lệ chọn loại mục tiêu và bỏ dở | Có đường thư giãn và đường kỹ năng, cùng quyền mở truyện |
| Đích Lv.50 chỉ hiện MAX | Người chơi hoàn thành rồi rời quán | Tỷ lệ chơi thêm 1, 5 và 10 ca sau Lv.50 | Lễ tốt nghiệp, vật phẩm trưng bày và chơi lại tùy chọn |

**Nhịp đề xuất để thử nghiệm** · Một việc nhìn thấy tiến độ trong 1 ca, một kết quả hữu hình sau 3–5 ca, một thay đổi đáng kể sau 15–20 ca. Ở nhịp hiện tại tương ứng khoảng 3 phút, 8–14 phút và 40–55 phút. Muốn phủ 200 ca cần khoảng 40–65 mục tiêu ngắn và 10–13 mốc lớn. Nên dùng lại cơ chế với đề bài khác nhau. Tránh bắt người chơi thực hiện tuần tự hàng chục lần cùng một việc.

## 3. Kế hoạch triển khai

### 5A · P0 · Theo dõi và chọn mục tiêu ngắn

**Cập nhật barista58** · Đã triển khai đầy đủ. Xem [hướng dẫn và kết quả kiểm thử 5A](giai-doan-5a.md).

**Bản đầu** · Mở từ Lv.20 hoặc khi có Tri kỷ đầu tiên. Tại báo cáo cuối ca cho chọn 1 trong 3 việc, ghim một việc dưới mục tiêu lớn. Tận dụng [bộ gợi ý](../js/goals.js) và [sổ quán](../js/journal.js). Giữ nguyên ưu tiên nhập kho, hướng dẫn và các mốc mở chi nhánh. Không tự mở cửa sổ khi người chơi đang pha.

- Thư giãn — phục vụ 16 ly từ 2 sao qua nhiều ca.
- Kỹ năng — đạt 12 lần PERFECT với các tầng khác nhau, không yêu cầu liên tiếp.
- Quản lý — hoàn thành 3 ca có lãi theo cách tính hiện tại của báo cáo. Có đường đổi miễn phí nếu không muốn tối ưu lợi nhuận.
- Dùng 6–8 mẫu điều kiện ban đầu. Đổi mục tiêu không cấp thưởng, lưu tiến độ dở, không tính lại lịch sử hoặc thưởng trùng. Có thể giữ mục tiêu qua ngày thực. Chỉ sinh đề khả thi với nội dung đã mở.
- Mỗi lần hoàn thành thêm một dấu vào trang kỷ niệm. Bốn dấu mở một mẫu nhãn ly hoặc khung ảnh, không cần tiền tệ mới. Phần thưởng thử nghiệm 60 XP cơ bản mỗi việc, tối đa một việc kết toán mỗi ca. Không phát thêm xu.
- Đo số lần nhìn thấy, chọn, đổi, hoàn thành và bắt đầu ca tiếp. Ghi mốc đủ Tri kỷ, cấp 20/25/30/32/35/40/45/50 và hoàn thành Shop. Đếm thời gian toàn phiên riêng với thời gian đang pha. Dữ liệu cục bộ giúp chẩn đoán từng hồ sơ. Đo D1/D7 theo nhóm cần kênh tổng hợp được phép, không tự gửi dữ liệu.

**Ảnh hưởng** · Thấp đến vừa. Có thể cải thiện mục tiêu ngay lập tức nhưng dễ trùng nhiệm vụ hiện hữu. Chỉ giữ nếu người chơi thực sự chọn và hoàn thành. Khi mục tiêu truyện hoặc sự kiện được ghim, dùng cùng vị trí thay vì thêm thanh tiến độ.

### 5B · P1 · Chuyện sau Tri kỷ

**Cập nhật barista59** · Xem [phạm vi đã triển khai và kết quả kiểm thử](giai-doan-5b.md). Phần bên dưới là đề xuất ban đầu.

Mỗi khách mở một tuyến khi đạt 50 tim. Thử trước Gấu Bơ và Corgi, mỗi khách 3 chương. Nếu có tín hiệu tốt, mở đủ 6 khách × 3 chương. Mỗi chương kéo dài khoảng 3–5 ca, kết thúc bằng thay đổi nhìn thấy trong quán. Chia chương sau theo mốc cấp để giữ nội dung cho đoạn giữa. Người đã vượt cấp được chơi ngay, không bắt tích lại tim.

**Ví dụ Gấu Bơ mở tiệc trà**

1. Gấu nhờ thử hai cách trang trí Matcha Mây Kem. Người chơi chọn phong cách và phục vụ 8 ly đạt 2 sao trở lên để chuẩn bị tiệc.
2. Gấu đặt một ly riêng. Hiện trước công thức, có nút nhận khi sẵn sàng. Cho thử lại miễn phí trong lượt truyện tách khỏi kho nếu thiếu nguyên liệu, không phát xu lặp.
3. Hoàn thành buổi tiệc cùng một khách do người chơi chọn. Mở ảnh kỷ niệm, lời nhắn và một kiểu khăn bàn. Có thể xem lại mà không nhận thưởng lần hai.

**Ảnh hưởng** · Gắn bó với nhân vật, tận dụng món riêng hiện có. Chi phí chính nằm ở viết truyện, hình ảnh và kiểm thử chuyển chế độ. Không thêm đơn bắt buộc vào hàng khách hiện tại, không chiếm chỗ khách được mời hoặc khách ưu tiên bưu thiếp. Không tăng trần tim. Trước khi dùng quà trong truyện cần đồng bộ danh sách bánh, vì [hàm tìm bánh tặng](../js/friendship.js) đang dò croissant, cupcake, cookie trong khi [kho thực tế](../js/recipes.js) có croissant, mochi, macaron.

### 5C · P1 · Ca theo chủ đề và R&D nâng cao

**Cập nhật barista61** · Đã triển khai đủ **5/5 chủ đề** (Lv.25 *Tiệc trà Sân Vườn*, Lv.30 *Đêm ba tầng*, Lv.35 *Bàn thử vị*, Lv.40 *Lễ hội bạn bè*, Lv.45 *Tuần lễ Barista* kèm đường Thư giãn/Tốc độ), bổ sung nút vào nhanh `#dayWorkshop` và telemetry cục bộ cho 5B–5C. Xem [luật chơi, giới hạn và kiểm thử 5C](giai-doan-5c.md).

Đây là phần cần làm sớm nếu người chơi đã đạt Lv.32. Thử hai chủ đề, mở rộng lên bốn sau khi đo. Mỗi đợt gồm 3–5 ca tự chọn, có thể tạm dừng. Đổi chủ đề theo số ca thực chơi. Không giới hạn bằng đồng hồ hoặc xóa tiến độ khi nghỉ.

| Cấp gợi ý | Chủ đề | Khác biệt trong cách chơi | Phần thưởng |
|---|---|---|---|
| 25 | Tiệc trà Sân Vườn | Chọn cặp bánh và đồ uống theo gợi ý | Khay bánh trưng bày |
| 30 | Đêm ba tầng | Chọn thứ tự tầng và giữ tỷ lệ | Viền ly phát sáng |
| 35 | Bàn thử vị | Pha biến thể theo hai tiêu chí, trước khi giao thử | Trang công thức có tên người chơi |
| 40 | Lễ hội bạn bè | Chọn thực đơn cho nhóm khách có sở thích khác nhau | Ảnh nhóm và bảng hiệu |
| 45–49 | Tuần lễ Barista | Phối hợp ba kỹ năng, tự chọn đường thư giãn hoặc tốc độ | Bộ vật phẩm tốt nghiệp |

Ưu tiên màn tách biệt như Thử thách nếu cần thay luật. Giữ nguyên đơn Sự nghiệp đang dở và điểm Đua. Không đưa mọi biến thể vào menu ngẫu nhiên. Chỉ lưu mã biến thể đã duyệt, không nhân bản công thức vào bản lưu. Nếu ca tách biệt có tính XP, cân theo thời gian và thay thế thưởng mục tiêu tương đương, tránh thưởng kép.

**Ảnh hưởng** · Cao nhất đối với sự đa dạng thao tác, cũng có nguy cơ cao nhất với tính điểm, sinh đơn, kho và khôi phục ca. Tránh chạy đồng thời hai hệ thống tính điểm cho cùng một đơn.

### 5D · P2 · Dự án trang trí dài hạn

**Cập nhật barista62** · Đã triển khai đầy đủ 4 dự án × 3 bước (`320.000 🪙`) kèm bảng màu Tem dư & xác nhận 2 chạm. Xem [tài liệu 5D](giai-doan-5d.md).

Mở sau khi đã mua hết nhóm bằng xu hoặc đạt Lv.30. Làm thử một khu vực có 3 bước. Mỗi bước cần cả một mục tiêu gameplay và lựa chọn trang trí. Thí dụ mở sân thượng, dựng góc chụp ảnh, tổ chức triển lãm kỷ niệm. Tách phần mở tự do với phần trang trí cao cấp. Mỗi dự án cho xem trước và đổi lại đồ đã mua.

- Thử giá 15.000, 25.000 và 40.000 xu cho ba bước, tổng 80.000 xu. Ở mức tăng số dư khoảng 3.500 xu/ca cuối game, tương đương khoảng 23 ca. Kiểm tra theo người có số dư thấp trước khi chốt giá.
- Nếu mở rộng 4 dự án, tổng 320.000 xu chỉ hấp thụ khoảng 35% lượng xu phát sinh sau Tri kỷ trong kịch bản cơ sở. Không cần triệt tiêu toàn bộ số dư. Tránh ép tỷ lệ quy đổi bất lợi hoặc giảm thu nhập hiện tại.
- Tem dư sau khi đủ Studio có thể đổi màu tùy chọn. Không khóa truyện, XP, tốt nghiệp hoặc chức năng quản lý sau giao dịch. Tách dự án khỏi mốc Toàn bộ Shop của barista57, không làm người chơi mất trạng thái hoàn tất.
- Chặn thao tác mua lặp, xác nhận khoản lớn, lưu quyền sở hữu cùng số dư. Người có nhiều tiền sẵn vẫn cần trải nghiệm từng bước, nhưng không phải đợi ngày thực.

**Ảnh hưởng** · Tạo công dụng cho xu và tem, tăng cảm giác sở hữu. Rủi ro trung bình đến cao về giao dịch và hiển thị trên màn hình nhỏ. Không ưu tiên trước nội dung thay đổi gameplay nếu thiếu nguồn lực.

### 5E · P2 · Đích Lv.50 và chơi lại

**Cập nhật barista63** · Đã triển khai lộ trình Lv.45–50, chọn Món Đại Diện & Khách Đồng Hành, Cúp & Bằng Tốt Nghiệp Lv.50 và theo dõi chơi tiếp sau Lv.50. Xem [tài liệu 5E](giai-doan-5e.md).

Lv.45 cho xem trước lễ tốt nghiệp. Lv.46–49 mở dần sổ tổng kết, lựa chọn món đại diện và khách đồng hành. Chạm Lv.50 tự mở cúp đặt quầy, bảng hiệu và trang kỷ niệm dựa trên dữ liệu thực có. Không chặn phần thưởng cấp tối đa nếu chưa hoàn thành truyện phụ. Người cũ đã đạt 50 được mở ngay một lần. Sau đó có thể chơi lại chủ đề, cải thiện điểm cá nhân hoặc sưu tập phong cách khác. Giữ nguyên XP và tài sản, không ép chơi lại từ đầu.

**Ảnh hưởng** · Làm rõ lý do đi tới đích. Ưu tiên cúp và lời chúc trước nếu đã có nhiều hồ sơ gần cấp tối đa. Hoãn mở trần cấp cho đến khi biết người chơi muốn làm gì sau Lv.50.

## 4. Cân bằng XP và kế hoạch đo

Giữ nguyên 76.199 XP trong lần thử đầu. Cơ sở sau Tri kỷ khoảng 246 XP/ca. Nếu hoàn thành một mục tiêu mỗi 4 ca, 60 XP/việc tương đương thêm 15 XP/ca, tăng khoảng 6%. Với 200 ca, giả sử vẫn cần cùng lượng XP và chơi cùng tốc độ, còn khoảng 189 ca nếu chỉ xét tác động thưởng này. Đây là tính nhạy theo giả định, chưa phải kết quả playtest. Thưởng theo bộ và cách làm tròn cần kiểm tra khi triển khai. Nếu người chơi làm cả truyện và sự kiện, dùng chung ngân sách thưởng, ưu tiên vật phẩm kỷ niệm.

| Theo dõi | Cách đo | Ngưỡng thử nghiệm đề xuất |
|---|---|---|
| Chơi tiếp sau mốc | Trong số người đạt mốc, bao nhiêu người bắt đầu ca mới trong cùng phiên | Tăng ít nhất 5 điểm phần trăm so với nhóm đối chứng |
| Quay lại | Nhóm đã đạt mốc có quay lại ngày lịch kế và ngày thứ 7 sau mốc hay không | Theo dõi riêng hai tỷ lệ, đủ thời gian quan sát mới kết luận |
| Sức hút mục tiêu | Người hoàn thành ít nhất 1 việc trong 5 ca tiếp theo trên số người đã thấy đề | Mục tiêu ban đầu 50%, xem riêng nhóm không chơi tiếp |
| Khoảng trống Lv.32–45 | Tỷ lệ đạt thêm 3 cấp trong 7 ngày sau Lv.32, thời gian đến phần thưởng hữu hình | Không để quá 5 ca liên tiếp thiếu cơ hội nhận kết quả nhỏ |
| Ảnh hưởng ngoài dự kiến | Thời gian đạt hạng S, lãi/ca, XP/phút, bỏ dở, lỗi lưu, thưởng trùng | Hạng S lệch dưới 5%, XP/phút tăng dưới 10%, không chấp nhận lỗi mất dữ liệu hoặc trả trùng |

Ưu tiên so sánh hồ sơ cùng cấp, số ca/ngày, mức hoàn thành Studio và thời điểm Tri kỷ. Phân biệt người chơi cũ đã đủ mốc khi cập nhật. Không coi tỷ lệ người chơi quay lại sau mốc là D1/D7 kể từ cài game. Chưa có số liệu nền để bảo đảm mức tăng. Nếu chưa thể thử nghiệm theo nhóm, dùng playtest quan sát và xuất thống kê tự nguyện, ghi rõ giới hạn cỡ mẫu.

## 5. An toàn dữ liệu và kiểm thử trước phát hành

- Lưu riêng tiến độ mới, có giá trị mặc định cho hồ sơ cũ, giới hạn số bản ghi, kiểm tra mã hợp lệ. Không đổi ý nghĩa tim, XP, bưu thiếp, bản ghi ngày hay mốc Shop. Kiểm tra cả chiều cập nhật và quay lại bản trước để tránh bản cũ lọc mất trường mới.
- Công nhận điều kiện mở theo dữ liệu sẵn có. Không suy đoán đã hoàn thành mục tiêu yêu cầu hành động chưa từng được ghi. Mỗi phần thưởng có mã duy nhất, ghi đồng thời với thay đổi tài sản. Xác minh thao tác kép, mất kết nối, nhập BP3, cloud xung đột và tải lại giữa giao dịch.
- Kiểm thử các ngưỡng ngay trước, đúng và sau từng cấp, 49/50/51 tim, 0/1/6 Tri kỷ, Studio chưa đủ và đủ, 0/90 sao, ví trống và ví dư, trang trí bị gỡ. Kiểm tra đặc biệt người đã Lv.50 trước cập nhật.
- Tạm rời Sự nghiệp khi đang pha, có thiệp mời hoặc đang chờ nhận thưởng. Quay lại phải đúng khách, ly, kho, độ kiên nhẫn và số lần trừ tiền. Kiểm tra qua nửa đêm, hết hàng, đổ ly, khách bỏ đi, quảng cáo thất bại, tắt/mở app và màn hình nhỏ.
- Chạy lại [bộ hồi quy hiện có](kiem-thu-barista57.md) và bổ sung các ca kiểm thử mới theo từng đợt. Không dùng bản lưu thật để thử giao dịch.

**Thứ tự đầu tư** · Làm 5A trước, 5B thử hai khách và 5C thử hai chủ đề. Với đội nhỏ, triển khai lần lượt. Nếu số liệu cho thấy người chơi vẫn tiếp tục sau Tri kỷ nhưng rời game ở Lv.32, ưu tiên mở rộng 5C trước khi viết thêm bốn tuyến truyện. Chỉ mở rộng 5D khi có dấu hiệu người chơi quan tâm trang trí và còn dư xu. Phần thưởng Lv.50 cơ bản có thể phát hành sớm độc lập với các dự án lớn.
