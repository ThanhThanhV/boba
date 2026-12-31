# Giai đoạn 14 · Đoạn Lv.45 → Lv.50 và sau Lv.50

Ngày lập: 2027-01-01. Nhánh `nguoi-moi-onboarding`. Giai đoạn 8–13 lúc này chưa commit.

## 1. Đoạn này có gì

Theo `graduation.js` (thiết kế 5E, [giai-doan-5e.md](giai-doan-5e.md)) và `barista-xp.js` `MILESTONES` (45, 46, 47, 48, 50):

| Mốc | Mở |
|---|---|
| Lv.45 | Huyền Thoại Boba, Ca chủ đề Tuần lễ Barista, thẻ Tốt nghiệp đầy đủ, nút 🎓 trong báo cáo ngày (giai đoạn 13) |
| Lv.46 | Sổ Tổng Kết Hành Trình |
| Lv.47 | Chọn Món Đại Diện Quán |
| Lv.48 | Chọn Khách Đồng Hành Danh Dự |
| Lv.49 | Sẵn sàng (còn 1 cấp) |
| Lv.50 | Lễ Tốt nghiệp, Cúp trên quầy. Sau Lv.50: món đại diện 3⭐ được +6 🪙 boa, khách đồng hành ghé (2⭐ trở lên được +5 🪙, kiên nhẫn ×1,15). Đếm số ca sau Lv.50 |

Mỗi cấp mất khoảng 3.000–3.300 XP, tức khoảng 30 phút với người chơi khá.

## 2. Nhận định ban đầu (chờ phản biện)

- **Lv.45 → 50 đã đủ nội dung**, vì cấp nào cũng có một bước. Không cần dời mốc.
- **Câu hỏi thật là sau Lv.50.**
  - Phần thưởng sau Lv.50 cố ý rất nhỏ.
  - Thanh mục tiêu có thể trỏ vào Dự án còn dở hoặc mục "100% Hoàn thành".
  - Xu dư (khoảng 550k 🪙 theo mô phỏng ở giai đoạn 12) không có chỗ tiêu.
  - Chưa rõ người chơi có lý do gì để chơi tiếp sau Lễ Tốt nghiệp.
- Cần Gemini kiểm tra: các bước 46–48 có thật sự hiện ra và nhắc người chơi làm không (chọn món, chọn khách), lỗi bị che kiểu giai đoạn 11–12, và vòng chơi sau Lv.50.

## 3. Sau khảo sát lần 11 của Gemini (tech lead đã kiểm chứng)

**Sửa lại nhận định:**
- **"Lv.45 → 50 đã đủ nội dung" chỉ đúng trên giấy.**
  - Lv.46 chỉ thêm 3 dòng thống kê.
  - Lv.47 và Lv.48 mỗi cấp là một hàng nút chọn, bấm trong 5 giây, và chưa có tác dụng gì trước Lv.50.
  - Lv.49 chỉ đổi một dòng chữ.
  - Đoạn này là khoảng 40 ca cày XP.
- **Các bước chọn dễ bị bỏ qua.**
  - Thanh mục tiêu nhảy ngay sang mốc kế tiếp.
  - Nút 🎓 luôn ghi câu chung "Chuẩn bị Lễ Tốt Nghiệp".
  - Bảng chọn tô sẵn lựa chọn mặc định (Cà Phê Đá, Mèo Mochi) như thể người chơi đã chọn.
  - Không chọn thì sau Lv.50 bảng hiệu treo Cà Phê Đá, món rẻ nhất game.

**Lỗi (đã kiểm chứng):**
1. **Thông báo Tốt nghiệp bị ghi đè.**
   - `celebrateGraduationIfDue()` dùng `popFeedback` thường (`game.js:104-107`), nên thông báo kế tiếp (tiền giao ly, nhận nhiệm vụ, điểm danh…) ghi đè ngay.
   - Cờ `celebrated` đã lưu, nên lời chúc không bao giờ hiện lại.
2. **Nút 🎓 biến mất ngay sau khi Tốt nghiệp.** Nút ẩn khi `celebrated` (`game.js:6842`), nên nhãn "Lễ Tốt Nghiệp · Cúp & Trang Kỷ Niệm" gần như không ai thấy.
3. **Lên cấp sau Thử Thách bị bảng kết quả che.** XP được cộng trước khi mở `#challengeResultModal` (`finishChallenge`, `finishDailyChallenge`).
4. **Đổi món đại diện không cập nhật bảng hiệu trên quầy.** Thiếu `applyBranchTheme()` (`game.js:7069-7073`).
5. **Nút "🧪 Chơi lại Ca chủ đề" không chơi lại được.** Nó chỉ mở tab Ca chủ đề. Series đã xong chỉ có nút Gỡ/Trưng.
6. **Lộ mã nội bộ** "5A", "5D" trong câu tiếng Việt (`grad.stats.1`, `grad.stats.2`, `grad.replay.projects`).
7. **Thay đơn cho khách đồng hành không trả lại bánh** của đơn bị thay. Khối Món hot thì có trả.
8. **Mục tiêu "100% Hoàn thành"** ghi "Phá kỷ lục Đua Điểm" nhưng bấm vào lại mở tab Thống kê.

**Sau Lv.50:**
- XP hết tác dụng, xu dư khoảng 550k 🪙.
- Tem còn cần cho 12 món Studio và màu Dự án (tối đa 78 🎟️). Đổi Xu lấy Tem bị giới hạn 2 lần mỗi ngày thật.

## 4. Quyết định cuối

| Id | Việc |
|---|---|
| `gd-notice` | Thông báo Tốt nghiệp dùng đường ưu tiên (không bị ghi đè). Nút 🎓 vẫn hiện sau khi Tốt nghiệp, tới khi người chơi mở thẻ Tốt nghiệp lần đầu (cờ `tutorials.c_grad_card`). Lên cấp từ Thử Thách hiện sau khi bảng kết quả mở |
| `gd-picks` | Thêm cờ `drinkPicked` / `partnerPicked` (save, có làm sạch). Bảng chọn chỉ tô nút khi người chơi đã chọn. Từ Lv.47/48, nếu chưa chọn thì nút 🎓 ghi "Chọn món đại diện" / "Chọn khách đồng hành". Lên Lv.50 mà chưa chọn món thì tự chọn món đắt nhất người chơi pha được |
| `gd-fixes` | Đổi món cập nhật bảng hiệu. Bỏ mã "5A", "5D" khỏi chữ tiếng Việt. Trả lại bánh khi thay đơn cho khách đồng hành. Mục tiêu "100% Hoàn thành" bấm vào mở Đua Điểm |
| `gd-replay` | Series Ca chủ đề đã xong có nút "Chơi lại": chơi lại từ vòng 1, không thưởng XP, không đổi tiến độ đã lưu |
| `gd-sink` | Người đã Tốt nghiệp có thêm lựa chọn đổi 10.000 🪙 lấy 1 🎟️, không giới hạn mỗi ngày. Hai lần đổi thường giữ nguyên |

**Không làm:** làm lại nội dung Ca Lễ hội và Tuần lễ Barista (đã ghi ở giai đoạn 13).

## 5. Kết quả triển khai (2027-01-01)

Codex làm cả 5 task. Có **1 vòng sửa**: ở bước chạy toàn bộ test, `VIEWPORT=1366,768` báo `pick reminder fits`. Nguyên nhân là báo cáo ngày tràn (547/508 px) khi hiện đủ 4 nút nhắc trên màn rộng. Đã sửa bằng cách nới khung báo cáo ở màn ≥ 500 px khi có 4 nút; bố cục điện thoại giữ nguyên và không nới lỏng kiểm tra. Các file sửa trong giai đoạn này lên `?v=barista77`.

| Bộ test | Sau giai đoạn 13 | Sau giai đoạn 14 |
|---|---|---|
| `node --test docs/*-test.cjs` | 128 đạt, 1 bỏ qua | 132 đạt, 1 bỏ qua |
| `audit` / `economy` / `journey-balance` | đạt / 503 / 790,2 phút | đạt / 503 / 790,2 phút (không đổi) |
| Chrome 390×844 / 320×568 / 1366×768 | 1223 / 1225 / 1222 | 1274 / 1276 / 1273 |
| Tiếng Anh 390×844 / 320×568 / 1366×768 | 201 / 206 / – màn | 196 / 200 / 216 màn, đạt |
| Retention probe | 184 | 184 |
| Build Poki (`scripts/build-poki.cjs`) | – | đạt |
