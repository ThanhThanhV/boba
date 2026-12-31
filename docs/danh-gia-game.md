# Boba Paws Barista | Đánh giá chức năng và ảnh hưởng

**Khuyến nghị** Ưu tiên giữ đúng tiến độ ca, bảo toàn giao dịch và bảo đảm nhiệm vụ khả thi. Game đã có đủ nội dung để thử nghiệm vòng chơi dài. Thêm nguyên liệu ngay sẽ tăng số tổ hợp cần dự trữ khi người chơi còn thiếu thông tin để quyết định nhập hàng.

## 1. Game đang có gì?

| Nhóm | Chức năng hiện có | Giá trị và điểm cần chú ý |
|---|---|---|
| Pha chế | 7 loại nước, đá và 4 topping, 3 bánh ăn kèm, rót theo tầng, lắc, bỏ ly, mô phỏng chất lỏng và đá | Có kỹ năng thao tác và quản lý thời gian. Cần đồng bộ chỉ dẫn, điểm và điều kiện giao ly. |
| Thực đơn | 12 công thức thường, 6 món đặc trưng qua nghiên cứu 80 xu/lần, mix riêng, thay đổi đá và topping | Tạo biến thể tốt. Mở khóa nguyên liệu cũng mở rộng tập món khách có thể gọi dù kho đang cạn. |
| Khách hàng | 6 nhân vật, độ kiên nhẫn, tim thân thiết, VIP, khách ẩn ý, nhà phê bình, đánh giá cuối ca | Có phần thưởng cho tốc độ và độ chính xác. Nên giải thích nguyên nhân mất điểm ngay sau giao ly. |
| Kinh doanh | 4–10 khách/ca, 4 thời tiết, 3 gói quảng bá trả phí, cao điểm mỗi 5 ngày, hiệu ứng thịnh hành, thuê mặt bằng, lương, bảo trì | Quyết định đầu ngày có tác động thật. Chi phí và hiệu ứng phải được giữ khi tải lại. |
| Kho | Dùng lô sắp hết hạn trước, tủ lạnh, hàng hết hạn, từ chối đơn, tiếp tế miễn phí khi tổng nước dưới 1 ly và ví dưới 14 xu | Có cách phục hồi khi cạn vốn. Tổng lượng nước không thể hiện số món pha được. |
| Phát triển quán | 5 loại thiết bị gồm mèo phụ bếp, 5 trang trí, 5 mẫu ly, 3 chi nhánh, 6 hạng, 3 nhiệm vụ/ngày | Nhiều mục tiêu dài hạn. Đua vô tận đang tác động mạnh đến tốc độ mở khóa. |
| Đua điểm | 3 mạng, tăng áp lực, VIP, ẩn ý, kỷ lục | Hợp để luyện tay. Chuyển chế độ hiện làm mất ca đang bán. |
| Hỗ trợ | Hướng dẫn, bàn tay chỉ bước, âm thanh, lưu cục bộ, mã BP3, dự phòng RAM, adapter Poki/CrazyGames, manifest | Bản HTML hiện không nạp SDK nền tảng. Quảng cáo cục bộ mô phỏng thành công. Chưa có cơ chế cache ngoại tuyến riêng. |

## 2. Kết quả có thể chạy lại

Chạy `node docs/audit.cjs` từ thư mục dự án bằng Node 22. Script dùng hàm thật trong môi trường VM, thay bộ nhớ bằng đối tượng tạm và bỏ qua khởi tạo giao diện. Không dùng dữ liệu người chơi. Đây là công cụ chẩn đoán in kết quả, chưa phải bộ kiểm thử tự động chặn phát hành.

Đã kiểm tra cú pháp 7/7 tệp JS. Cả 18 công thức tĩnh có tổng lượng nước bằng 1 ly. Trong 355.038 đơn mô phỏng, không gặp đơn có tổng nước sai, yêu cầu trên 5 muỗng đá hoặc giá không dương. Xuất và nhập mã mặc định thành công.

Mỗi mốc chạy 10.000 lần, seed 42, chi nhánh đầu, hồ sơ mặc định, trời nắng, không quảng bá, từ ngày 2 có 3 mochi. Từng mốc độc lập về tiến trình kinh tế, không mô phỏng người chơi tích lũy nâng cấp qua các ngày.

| Ngày | Ca nhận nhiệm vụ 2 đơn đặc biệt | Ca không đủ 2 đơn | Tỷ lệ bất khả thi trong số ca nhận nhiệm vụ | Ca khách gọi quá 3 bánh / 10.000 |
|---|---:|---:|---:|---:|
| 1 | 0 | 0 | — | 0 |
| 2 | 4.941 | 1.837 | 37,2% | 487 |
| 3 | 5.028 | 2.697 | 53,6% | 75 |
| 5 | 4.982 | 169 | 3,4% | 2.085 |
| 10 | 5.083 | 5 | 0,10% | 3.312 |
| 30 | 4.998 | 5 | 0,10% | 3.281 |

Ngày 3 có 26,97% tổng số ca rơi vào tình trạng này. Đây là giới hạn do danh sách khách, chưa tính sai sót và thiếu hàng. Bánh là doanh thu bổ sung, thiếu bánh không tự làm mất sao. Các tỷ lệ trên phụ thuộc cấu hình, không phải số liệu người chơi thật.

## 3. Ưu tiên cao trước khi mở rộng

### A. Lưu và tiếp tục ca chưa nhất quán

**Ảnh hưởng rất cao, công sửa lớn.** Xem js/game.js dòng 805–812, 1607–1675, 4670–4689, 4773–4777, 4822–4829 và js/save-manager.js hàm migrateAndSanitize.

- Bán hai ly rồi về tiêu đề, chọn Tiếp tục hoặc đổi sang Đua rồi quay lại. startDay tạo danh sách khách và nhiệm vụ mới, đưa chỉ số về 0. Xu, sao và hàng đã tiêu vẫn giữ. Người chơi có thể mất tiến độ hoặc lặp lại phần đầu ca để nhận thưởng mà chưa trả tiền thuê. Combo cũng có thể đi từ Đua sang quán do startDay không đặt lại.
- Mua quảng bá rồi tải lại trước khi mở quán. Ví đã bị trừ nhưng lựa chọn quảng bá và tổng tiền nhập sáng nằm ngoài hồ sơ. Hàng mua vẫn còn, báo cáo chi phí bị thiếu. Công cụ thử xác nhận bộ lọc lưu loại bỏ dayState và pendingMarketingId.
- Nút hướng dẫn từ tiêu đề và nút chuyển nhanh từ Đua có thể gọi thẳng startDay khi needsRestock đang bật. Người chơi dễ vào ca thiếu hàng và bỏ qua tiếp tế.

**Đề xuất** Dùng chung một hàm vào quán quyết định nhập kho, tiếp tục hay tạo ngày mới. Lưu giai đoạn, mã ca, đơn đã sinh, khách hiện tại, nhiệm vụ đã nhận, tiền nhập, quảng bá và số liệu ca. Với ly đang pha, lưu lượng từng tầng, đá, topping, bánh, số lần lắc và thời gian còn lại khi dừng thao tác. Khôi phục Set của perfectLayersHit và dựng lại đồ họa từ dữ liệu. Không lưu hạt hiệu ứng. Bản cũ thiếu thông tin ca cần quy tắc chuyển đổi rõ ràng, không trừ lại tiền.

**Kiểm tra đạt** Mua quảng bá, giao 2/5 ly, nhận thưởng, rót nửa ly thứ ba. Thử tải lại, về tiêu đề và chuyển Đua. Cả ba đường phải trở về đúng khách, đúng ví, đúng kho, đúng combo và không thể nhận thưởng lần hai.

### B. Đồng bộ có thể ghi bản cũ sau reset

**Ảnh hưởng rất cao khi bật cloud, công sửa nhỏ đến vừa.** js/save-manager.js dòng 285–355, 384–393. Đã tái hiện với adapter giả lập. Lưu 80 xu theo lịch rồi reset ngay. Sau 450 ms máy còn 30 xu nhưng cloud trở về 80. Lệnh ghi tức thời chưa hủy bộ hẹn giờ 350 ms. Thiết bị khác có thể lấy bản cũ. Trên cùng máy, lựa chọn theo updatedAt có thể cứu bản mới.

Ngoài ra, init gọi save ngay cả khi đọc cloud thất bại. Nếu máy mới không có dữ liệu và ghi lại thành công sau lỗi đọc, bản mặc định có nguy cơ thay tiến trình cũ. lastSavedAt cũng được cập nhật dù ghi local thất bại. Đây là rủi ro suy ra từ mã.

**Đề xuất** Hủy lịch cũ trước mọi ghi tức thời, nhập mã và reset. Tuần tự hóa ghi đang chạy, phân biệt lỗi đọc với kho trống, giữ bản tốt gần nhất, hiển thị trạng thái đồng bộ thực. Cho xem trước ngày, xu, sao trước khi nhập mã thay thế. Thử reset, nhập mã, lỗi đọc, hết dung lượng và hai lần lưu sát nhau.

**Đã làm (GĐ1 + GĐ7 `rt-bp3`, 2026-12-31):** hủy lịch, tuần tự hóa ghi, phân biệt lỗi đọc (GĐ1). Nút Khôi phục mã giờ chạm lần 1 để xem trước "Ngày · xu · Lv" của hồ sơ hiện tại và hồ sơ trong mã, chạm lần 2 mới thay (`SaveManager.previewCode`, không ghi gì).

### C. Nhiệm vụ không khả thi

**Ảnh hưởng cao, công sửa nhỏ.** js/game.js dòng 92–158, 1535–1562, 1618–1629, 2711–2712. Nhiệm vụ rút ngẫu nhiên sau khi tạo đơn nhưng chỉ biết số khách. Ngày 3 luôn có khách ẩn ý và nhà phê bình, hạn chế số đơn có thể mix. Đơn chỉ đổi đá cũng không được tính theo điều kiện hiện tại.

**Đề xuất** Truyền queue vào hàm chọn nhiệm vụ. Dùng chung điều kiện nhận diện đơn đặc biệt khi chọn và khi tính tiến độ. Nếu dưới hai đơn thì thay nhiệm vụ. Không ép thêm đơn khó vào ngày đầu. Mục tiêu doanh thu tăng 18 xu mỗi ngày trước hệ số chi nhánh trong khi lượng khách tối đa 10. Nên giới hạn theo doanh thu khả thi của danh sách đã sinh. Thử lại toàn bộ mốc và yêu cầu 0 ca thiếu đơn khi nhận nhiệm vụ.

### D. Thu tiền và trừ hàng không khớp

**Ảnh hưởng cao, công sửa nhỏ đến vừa.** js/game.js dòng 449–469, 566–598, 819–870, 1444–1452, 2155–2158, 4972–4985.

- Kho 11/12, nút bán +4 cà phê giá 14 xu nhưng hàm chỉ nhận 1 ly. Giá thực tế mỗi ly tăng từ 3,5 lên 14 xu. Hiển thị lượng thật và tính giá theo phần nhận hoặc khóa mua khi thiếu chỗ. Kiểm tra cả topping và bánh.
- Còn 0,1 cà phê, đơn cần 1 ly, hàm kiểm tra trả danh sách thiếu rỗng vì chỉ xét kho gần 0. Người chơi phải rót gần cạn mới biết. So sánh tổng nhu cầu còn lại theo từng nguyên liệu với lượng khả dụng trước khi rót. Tách cảnh báo thiếu để pha đúng khỏi hết hoàn toàn, tránh ép từ chối khi vẫn có thể giao.
- Tổng kho 0,5 ly đã được mở quán nhưng giao cần 0,95. Ở mức 0,5–0,94, người chơi có thể mất cả ca dù không đổ bỏ. Kiểm tra khả năng pha ít nhất một món và hiển thị lựa chọn tiếp tế hoặc mua nhanh trước khi mở.
- Khách chọn bánh từ tồn đầu ngày mà không trừ dự kiến. Ngày 10 có 33,12% ca gọi quá 3 chiếc trong mô phỏng. Dùng tồn dự kiến khi tạo đơn hoặc thông báo bánh đã bán hết, cho phép giao riêng nước. Không trừ kho thật cho đến lúc chọn bánh.

## 4. Tình huống trong lúc chơi

Các mục dưới đây dựa trên đường đi của mã. Cần kiểm tra thao tác trên thiết bị trước khi kết luận tần suất thực tế.

| Mức | Tình huống và ảnh hưởng | Hướng xử lý và tiêu chí đạt | js/game.js |
|---|---|---|---|
| Cao | Tiền và sao cộng khi hiệu ứng bay xu kết thúc. Rời màn hình sớm có thể mất thưởng hoặc callback cũ cộng vào hồ sơ vừa nhập. | Chốt đơn một lần theo mã đơn trước hiệu ứng. Thử thoát ngay khi đóng nắp, khi uống và khi xu bay. | 2633–2648, 2744–2844, 2481–2525 |
| Cao | Đua miễn kho, miễn hao máy nhưng vẫn cộng xu, sao, tim. Ly 1 sao vẫn được 55% giá và 1 sao rồi mất mạng. Tổng kết Đua chỉ cộng tiền ly thành công. | Chốt vai trò Đua. Nếu là luyện tập, thử thưởng theo mốc, giữ kỷ lục và công bố rõ. So sánh xu/phút hai chế độ trước khi giảm thưởng. | 289, 2708–2741, 2832–2846 |
| Cao | Mèo lên lịch sau 150 ms rồi cách 170 ms. Đổ ly hoặc tự thêm đá trước khi mèo làm có thể khiến ly mới nhận topping cũ hay bị dư đá. | Gắn tác vụ vào đúng ly và đơn, kiểm tra lượng còn thiếu mỗi lần, hủy khi đổ ly. | 1876–1906, 2394–2409 |
| Vừa | Mở cửa hàng bằng ngón thứ hai khi giữ rót. Đồng hồ dừng nhưng xử lý rót nằm trước phần kiểm tra cửa sổ. Khi ẩn tab chỉ có xử lý tắt tiếng trong visibilitychange. | Dừng rót khi mở bảng, theo dõi pointerId, tạm dừng nhất quán. Thử đa chạm, chuyển ứng dụng và xoay máy. | 4105–4153, 4252, 4744–4748, 4875 |
| Vừa | Một topping thiếu vẫn đạt 88/100, bỏ lắc đạt 90, lệch một muỗng đá đạt 91 nếu mọi phần khác chuẩn. Cả ba đều được 3 sao. | Nếu muốn dễ chơi, giữ 3 sao và thêm huy hiệu 100/100. Nếu yêu cầu bắt buộc, giới hạn 2 sao khi bỏ bước và kiểm tra lại tốc độ kiếm tiền, chuỗi và nhiệm vụ. | 2666–2698 |
| Vừa | PERFECT xét tổng mức rót và loại vừa rót. Checklist xét lượng từng tầng với dung sai rộng hơn. Có thể hiện PERFECT dù tầng trước sai. | Dùng một hàm đánh giá từng tầng cho gợi ý, thưởng và kết quả. Thử sai thứ tự, sai tỷ lệ và đổi vòi. | 1857–1875, 2225–2240 |
| Vừa | Ngày đang thịnh hành, đạt 3 sao nhà phê bình đặt số ngày còn lại tối thiểu 1 rồi cuối ca trừ 1. Có thể mất thưởng ngày mai. | Tiêu hiệu ứng hôm nay trước khi áp dụng thưởng mới. Thử hai ngày liên tiếp có nhà phê bình. | 2732, 2987–2989 |
| Vừa | Nhận nhiệm vụ thủ công làm thưởng đó biến mất khỏi lãi ròng. Biến wasteCost chưa tăng. | Ghi tổng thưởng riêng với số còn phải trả. Phân biệt dòng tiền và giá trị hao hụt, tránh trừ hai lần hàng đã mua. Cùng ca phải cho cùng báo cáo dù nhận sớm hay tự nhận. | 184–195, 2962–2996 |
| Vừa | Nút quảng cáo chưa khóa khi đang đợi. Lỗi hoặc không có phản hồi có thể giữ luồng chuyển ngày. | Khóa theo lượt, chỉ cấp thưởng một lần, mở lại giao diện khi lỗi hoặc quá hạn, không tự thưởng khi chưa xác nhận. Thử nhấn đôi và mất mạng với SDK thật. | 4955–4962, 5019–5042 và js/sdk.js |
| Nhỏ | Hướng dẫn ghi FEVER ×2, thực tế ×1,6. Thông báo cao điểm ghi VIP ×2 trong khi giá ×1,8 và boa cơ bản ×2. Gợi ý ghi 5 xu nhưng ví dưới 5 vẫn mở. | Dùng chung hằng số với giao diện. Ghi rõ miễn phí khi thiếu tiền nếu đây là chủ ý. | index.html dòng 578, js/game.js dòng 987, 1462, 1660, 1908–1913, 2739 |

## 5. Tối ưu theo chi phí và lợi ích

1. **Ưu tiên giao diện khi rót.** tick gọi cập nhật nhãn kho, dựng lại checklist, truy vấn các khay và tính lại nút giao mỗi khung hình. Ở 60 FPS, rót đầy khoảng 2,63 giây có thể chạy gần 158 lượt cập nhật. Giữ tham chiếu phần tử, chỉ sửa nội dung thay đổi, cập nhật nhãn theo phần mười ly và checklist khi qua ngưỡng. Giữ chuyển động ly theo khung hình. Xem dòng 599, 1920–2039, 4105–4181.
2. **Tách thời gian khỏi tốc độ máy.** dt bị chặn ở 50 ms. Khi chỉ đạt 10 FPS ổn định, mỗi giây thực chỉ xử lý khoảng 0,5 giây game. Tách đồng hồ ca khỏi bước mô phỏng vật lý, loại khoảng thời gian tạm dừng. Thử 10/30/60/120 FPS để tránh thay đổi độ khó ngoài ý muốn.
3. **Giảm công việc nền.** drawCupScene vẫn được gọi ở tiêu đề và dưới bảng. Đo khi đứng yên rồi giảm tần suất nếu ly bị che. Kho đã sắp khi nhập nên có thể sắp lại lúc nạp dữ liệu và tránh sort/filter từng khung hình. Lô ít nên ưu tiên sau giao diện.
4. **Gom lưu theo giao dịch.** addCoins và addStars tự lưu, các thao tác mua còn lưu thêm sau khi cấp hàng. Cập nhật đủ ví, kho, tiến độ trước một lần ghi. Tách hàm thuần cho tính điểm, sinh đơn, kho và kết toán khỏi game.js hơn 5.000 dòng để kiểm thử độc lập.

**Cách đo** Ghi 30 giây cho từng cảnh tiêu đề, rót nhiều tầng có đá, giao ly có hiệu ứng, mở shop. So sánh cùng thiết bị trước và sau bằng thời gian khung hình p95, số lần cập nhật DOM, số lần ghi lưu và thời gian rót đầy. Chưa đo FPS, RAM hay điện năng trên thiết bị thật.

## 6. Nên bổ sung gì?

| Thứ tự | Bổ sung | Lợi ích | Rủi ro cần kiểm soát | Chỉ số đánh giá |
|---|---|---|---|---|
| 1 | Tiếp tục đúng ca và trạng thái đã lưu | Bảo vệ tiến trình khi bị ngắt trên điện thoại | Khôi phục trùng thưởng, mất hàng | Số ca lệch ví, kho, khách sau khôi phục |
| 2 | Dự báo nhập kho theo khoảng, nút mua theo ngân sách có xem trước | Giảm ngày không thể bán, giúp hiểu hạn dùng | Tiết lộ toàn bộ đơn làm giảm thử thách | Tỷ lệ từ chối, giá trị hết hạn, số ngày cần cứu trợ |
| 3 | Phản hồi một dòng sau giao, chẳng hạn “Dư 1 muỗng đá, mất 9 điểm” | Giúp người mới tự sửa, tận dụng dữ liệu chấm sẵn | Che ly hoặc kéo dài hoạt cảnh | Tỷ lệ lặp lại cùng lỗi trong 3 đơn kế |
| 4 | Luyện tập riêng, không hao kho, không tính thưởng | Cho thử công thức khó và thao tác lắc an toàn | Chồng chức năng với Đua | Tỷ lệ hoàn thành công thức sau luyện tập |
| 5 | Điều khiển giữ phím để rót, giảm chuyển động và tăng độ dễ đọc | Hỗ trợ bàn phím, máy yếu và người nhạy với chuyển động | Phím bị giữ khi mất tiêu điểm | Hoàn thành một ca bằng bàn phím, không rót ngoài ý muốn |

**Đã làm (2026-12-30):** phím tắt máy tính theo `KeyboardEvent.code` (không bị bộ gõ Telex/VNI ảnh hưởng). Giữ **1–5** để rót vòi tương ứng, **Q W E R T** thêm đá/topping, **Z X C** thêm bánh, **Space** lắc, **Enter** giao, **H** mở gợi ý đơn ẩn ý, **[ ]** đổi khay vòi. Bỏ qua phím khi đang gõ trong ô nhập, khi có modal mở hoặc khi giữ Ctrl/Alt/⌘. Mất tiêu điểm, chuyển tab hoặc mở modal đều dừng rót. Nhãn phím chỉ hiện trên thiết bị có chuột. Cài đặt **Hiệu ứng** (Tự động theo hệ điều hành / Giảm / Đầy đủ, lưu ở `settings.reducedMotion`): chế độ giảm tắt hạt bắn, rung ly và animation lặp, thay bằng viền tĩnh, giữ nguyên tốc độ rót và vạch PERFECT.

**Thứ tự triển khai** Sửa nhiệm vụ, giới hạn kho và lịch ghi cloud trước vì phạm vi hẹp. Sau đó thống nhất lưu ca và chốt giao dịch, xử lý tác vụ trễ rồi đo hiệu năng. Chỉ cân bằng lại thu nhập Đua và điểm sao sau khi có số liệu chơi thật. Hoãn thêm chi nhánh, bảng xếp hạng và nguyên liệu mới cho đến khi các luồng trên ổn định.
