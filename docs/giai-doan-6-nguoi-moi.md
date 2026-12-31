# Giai đoạn 6 · Trải nghiệm người chơi mới

Đợt này sửa phần giới thiệu game cho người mới. Đánh giá ban đầu cho thấy cơ chế pha chế đã tốt, nhưng người mới bị ngợp vì mọi chế độ hiện ngay từ phút đầu, hướng dẫn kết thúc sau 2 khách, ngày 1 có thể lỗ và màn nhập kho ngày 2 dồn quá nhiều khái niệm. Gemini test UI trên trình duyệt 3 vòng (390×844, 320×568, 1366×768). Điểm người mới tăng từ khoảng 4/10 (đánh giá ban đầu) lên 8–8,5/10.

## 1. Mở dần tính năng

> **Cập nhật GĐ7 (pk-pace) và đợt hd-\* (2026-12-31):** hồ sơ mới dùng lịch "mỗi ngày một thứ mới" ở [giai-doan-7-poki.md](giai-doan-7-poki.md) §3. Lịch đầy đủ cho mọi nút kèm hướng dẫn nằm ở [lo-trinh-mo-khoa-va-huong-dan.md](lo-trinh-mo-khoa-va-huong-dan.md). Bảng dưới là lịch GĐ6, nay chỉ còn dùng cho save đã qua Ngày 1 trước khi cập nhật (`tutorials.pace = 'legacy'`).

| Ngày | Mở thêm |
|---|---|
| 1 | Chỉ Mở quán, Cách chơi, Cài đặt. Màn đầu có dòng "🔜 Ngày mai: …" liệt kê thứ sẽ mở |
| 2 | 🏪 Cửa hàng, 🧪 R&D, 🧋 Luyện pha, 📔 Sổ quán |
| 3 | ⚡ Đua Điểm |
| 4 | 🏆 Thử Thách 30 Màn |

- Báo cáo cuối ngày có khung "🔜 Ngày mai". Nút vừa mở phát sáng cho tới lần bấm đầu tiên (cờ `tutorials.u_*`, lưu trong save).
- Save đã qua mốc ngày, hoặc đã từng chơi Đua/Thử Thách, thấy đủ như trước.
- Nút ⚡ của HUD vẫn hiện trong Luyện pha, Đua và Thử Thách vì nó là nút thoát.

## 2. Nhịp khách đặc biệt (lịch legacy)

| Ngày | Thứ mới |
|---|---|
| 1 | Rót 1 tầng, 2 tầng, lắc, topping |
| 2 | Nhập kho lần đầu, khách dặn riêng (đá, topping) |
| 3 | Khách VIP, món Mix |
| 4 | Khách Ẩn Ý |
| 5 | Ngày cao điểm, Nhà phê bình |

VIP mua bằng gói quảng bá vẫn đến từ ngày 2. Doanh thu/phút trong `economy.cjs` lệch dưới 1%.

## 3. Hướng dẫn trong ca

- Bàn tay chỉ dẫn hiện ở 2 khách đầu ngày 1 và ở **lần đầu gặp** mỗi cơ chế: món 2 tầng, lắc, topping, khách dặn riêng, lần đầu phải từ chối vì hết hàng. Bong bóng hướng dẫn có dòng "✨ Mới!", mỗi lần một dòng. Cơ chế chỉ được tính là đã học sau khi dòng của nó đã hiện và ly được giao (cờ `tutorials.layer|shake|topping|custom|favorite`).
- Lần đầu gặp món 💌 có dòng giải thích (trừ ly đầu tiên của sự nghiệp).
- Nút "Bật bàn tay chỉ dẫn" trong Cách chơi giữ bàn tay đến hết ca và cho tắt lại.
- Thứ tự bước: rót từng tầng → rót bù cho ly đạt 95% → đá → lắc → topping → giao ly. Trước đây một tầng đạt dung sai ±11% đã được tính là xong nên hướng dẫn nhảy sang GIAO LY khi nút còn khóa. Nhãn "THẢ TAY NGAY" ở tầng trên cùng chờ tới khi ly đủ 95%.
- Nếu lượng nước trong ly và trong kho không đủ để pha tới 95%, bong bóng nêu tên nguyên liệu thiếu, bàn tay chỉ vào nút "😔 Hết hàng" và nút "Pha lại" tạm ẩn.
- Nếu chỉ thiếu topping, bong bóng báo "Hết Kem tươi — vẫn giao được (mất điểm topping) hoặc bấm 😔 Hết hàng" với tên topping tương ứng. Nút "Pha lại" vẫn hiện. Bàn tay bỏ qua topping đã hết và tiếp tục hướng dẫn pha, giao ly.
- Trong cả hai trường hợp, Khách Ẩn Ý vẫn giấu tên nguyên liệu và khóa nút gợi ý (-5 🪙).
- Từ ngày 6, bong bóng các bước cơ bản tự ẩn. Cảnh báo, gợi ý Ẩn Ý, dòng "Mới!" và nhắc rót bù vẫn hiện.

## 4. Kinh tế đầu game

- Ngày 1–2 miễn tiền thuê ("🎉 Miễn phí khai trương"). Topping được tặng ngày 1 không bị hủy cuối ngày.
- Màn nhập kho có nút "⚡ Nhập theo gợi ý" dùng thuật toán dự báo có sẵn. Từ ngày 3 nút giữ lại trong ví một khoản bằng tiền thuê của ngày đó, nhưng luôn đủ để nhập một bình cà phê. Gói quảng bá ẩn khi ví chưa đủ gói rẻ nhất (45 🪙). Với hồ sơ mới, quảng bá mở từ Ngày 8 và bánh ngọt từ Ngày 7 (GĐ7).
- Khay topping chỉ báo "HẾT" đỏ khi đơn hiện tại cần món đó, còn lại hiện "0" xám.

## 5. Sửa giao diện theo báo cáo Gemini

- Phiếu gọi món: tên món cạnh huy hiệu xuống 2 dòng thay vì bị cắt thành "Cà …". Phiếu đông chữ chuyển sang dạng gọn (`.compact`), lời thoại có ghi chú trong ngoặc không bao giờ bị cắt.
- Nhập kho và báo cáo cuối ngày: cả hộp thoại cuộn chung, nút chính ghim ở đáy, thanh cuộn mảnh.
- HUD khi Đua ở màn hẹp tự rút gọn số (3000 → 3k), nút thoát chỉ còn 🏠 nếu vẫn chật. Đua mở từ màn đầu thì thoát về màn đầu.
- Bàn tay ấn lên nắp bình để tên bình luôn đọc được. Nhãn vàng không tràn mép màn hình.
- Bong bóng hướng dẫn tự thu hẹp khi sắp chạm miệng ly (màn thấp như 320×568, 1366×768).
- Bảng thời tiết tự đặt ở hàng trên, cạnh nhãn chuỗi, khi kệ để trống chỗ đó, và tránh cụm nút bên phải.
- Thông báo nổi dài có nền đặc, hiện phía trên ly. Chữ cổ vũ ngắn (PERFECT!) không còn đè lên bong bóng và nhãn FEVER.
- Nhãn phím tắt chỉ hiện trên màn hình rộng từ 500px có chuột. Nút gợi ý Ẩn Ý có nhãn [H].
- Chấm đỏ nút 🎯 không hiện ở ngày 1 và mở đúng tab có quà. Nút bị khóa màu xám (tiếp tế, R&D, giá trong Cửa hàng). Lãi ròng âm trong Thống kê màu đỏ. Hộp thoại mở từ 📖 đổi tên thành "Sổ Công Thức & Khách Quen". Khách chưa mở hiện hình bóng "❓ ???".

## 6. Còn lại

- Bàn tay và nhãn "NHẤN GIỮ!" vẫn che một phần tiêu đề "BÌNH Ủ TRÀ". Đây là lựa chọn có chủ ý để tên bình luôn đọc được.
- Giữ nguyên theo thiết kế: topping hết hạn mỗi ngày (Tủ lạnh cấp 3 trở lên giữ lại một phần qua đêm) và nút "Xem QC" (thưởng qua `GameSDK.showRewardedAd`).

## 7. Kiểm thử (2026-12-31)

```
node --test docs/*-test.cjs
node docs/audit.cjs
node docs/economy.cjs
node docs/journey-balance.cjs
foreach ($size in '390,844','320,568','1366,768') { $env:VIEWPORT=$size; node docs/browser-test.cjs }
$env:PROBE_RETENTION='1'; node docs/browser-test.cjs
```

- 88/88 test Node đạt. Audit, `economy` và `journey-balance` đạt (doanh thu/phút lệch dưới 1%).
- Chrome đạt 739 kiểm tra ở 390×844 và 320×568, 738 ở 1366×768; lượt biên đạt 177.
- `testOnboarding` trong `browser-test.cjs` (29 kiểm tra) phủ: bong bóng không chạm miệng ly, chữ cổ vũ không đè bong bóng, nút nhập gợi ý giữ tiền thuê, mở dần tính năng và save cũ, miễn tiền thuê, lịch khách đặc biệt, hướng dẫn rót bù 95% và tầng thứ hai, hết hàng và Khách Ẩn Ý, ghi nhận cơ chế đã học, nút phát sáng, chuyển đổi save cũ, nút nhập kho gợi ý và ẩn quảng bá. Làm hỏng logic rót bù thì test báo đúng chỗ.
- Gemini kiểm UI bằng trình duyệt, 4 phần × 3 kích thước, có danh sách kiểm lại sau mỗi lượt sửa. Không có lỗi JavaScript. Lượt cuối (phần 1 và 4) chấm 8,5/10 cả hai; các mục còn chưa đạt (chữ SHAKEN PERFECT đè bong bóng, vệt chữ dưới nút ghim, nhãn bàn tay đè nhãn Chuỗi, HUD cũ sau khi nhập save, nền thẻ lỗ trong Thống kê) đã sửa sau lượt đó.
