# Giai đoạn 12 · Đoạn Lv.35 → Lv.40

Ngày lập: 2027-01-01. Nhánh `nguoi-moi-onboarding`. Giai đoạn 8–11 lúc này chưa commit.

## 1. Đoạn này có gì

Phút lấy theo mô phỏng người chơi khá, trung vị 5 seed (xem [giai-doan-10](giai-doan-10-lv20-25.md)).

| Mốc | Phút | Mở theo code |
|---|---:|---|
| Lv.35 | ~387 | Ca chủ đề Bàn thử vị, bước 1 Dự án Phòng tranh |
| Lv.36, 37 | | Không có gì |
| Lv.38 | ~470 (nội suy) | Bước 3 Dự án Xưởng rang (`projects.js:100`). Bước 2 Phòng tranh (`stamps >= 4 \|\| Lv.38`) thường đã mở nhờ dấu Hành trình |
| Lv.39 | | Không có gì |
| Lv.40 | ~524 | Ca chủ đề Lễ hội bạn bè |
| Lv.42 | | Bước 3 Dự án Phòng tranh |
| Lv.45 | ~674 | Huyền Thoại Boba, Tuần lễ Barista, bước đầu Tốt nghiệp (`graduation.js` `PREVIEW_LV = 45`) |

## 2. Kết luận

1. **Mỗi cấp không phải mốc chỉ lặp lại danh hiệu cũ.**
   - Ở Lv.36–39, lên cấp chỉ báo "🎉 BARISTA Lv.N · Bậc Thầy Pha Chế", là danh hiệu từ Lv.32 (`unlock.level`).
   - Cấp nào cũng vậy, không riêng đoạn này. Ví dụ Lv.16–19, 21–24, 26–29.
   - Người chơi không biết còn bao xa tới thứ mới tiếp theo.
2. **Lv.38 mở một bước Dự án nhưng không báo.**
   - Nút "📐 Dự án" (giai đoạn 11) chỉ hiện khi bước đó xây được thật: đủ xu và hết thời gian chờ.
   - Xu thì luôn dư (xem điểm 3), nên nút thường hiện. Nhưng thông báo lên cấp không nói lý do.
3. **Xu dư làm Dự án mất vai trò mục tiêu.**
   - Theo đo của Gemini ở giai đoạn 11, nếu không tiêu vào Dự án: Lv.35 có khoảng 269k 🪙, Lv.38 khoảng 353k 🪙, Lv.50 khoảng 865k 🪙.
   - Tổng giá cả 12 bước Dự án là 320k 🪙 (mỗi Dự án: 15k + 25k + 40k).
   - Từ khoảng Lv.25, bước nào mở là mua được ngay. Cái giữ nhịp chỉ còn khóa Lv và thời gian chờ 2–3 ca.
   - Trong đoạn Lv.35–40, xu kiếm được gần như không dùng vào việc gì.

## 3. Hướng xử lý dự kiến (chờ phản biện)

| Id | Việc |
|---|---|
| `lv-next` | Thông báo lên một cấp **không phải mốc** ghi cấp mới và mốc kế tiếp, ví dụ "🎉 Lv.38 · Còn 2 cấp: Lv.40 · Ca Lễ hội bạn bè". Nếu lần lên cấp đó làm có thêm bước Dự án xây được thì ghi "📐 Dự án có bước mới". Áp dụng cho cả thông báo nổi lẫn dòng trong báo cáo ngày |
| `lv-sink` | **(Cần quyết định.)** Tăng giá các bước Dự án để xu có chỗ tiêu suốt Lv.25–50. Ví dụ nhân 3 (45k / 75k / 120k, tổng 960k 🪙). Chỉ đổi giá các bước chưa xây; bước đã xây giữ nguyên |

## 4. Sau khảo sát lần 9 của Gemini (tech lead đã kiểm chứng)

**Sửa lại nhận định:**
- **Lên cấp trong `finishDay()` dùng `report.level`, không phải `unlock.level`.** Cả hai đều lặp lại danh hiệu cũ, nên `lv-next` phải sửa cả hai nhánh.
- **"Từ Lv.25 bước nào mở là mua được ngay" là sai.** Gemini mô phỏng người chơi xây Dự án ngay khi mở, giá như hiện tại:
  - Lv.25 mới xây 3/12 bước.
  - Lv.30 xây 5/12, Lv.32 xây 7/12. Ở hai mốc này vẫn thiếu xu cho bước kế.
  - Từ khoảng Lv.33–35, xu mới thật sự dư.
  - Người chơi khá xây xong cả 12 bước ở Lv.42 (phút ~544), tới Lv.50 còn khoảng 550k 🪙.
- **Nút "📐 Dự án" có thể bị ẩn trên màn nhỏ.** Màn nhỏ chỉ hiện 2 nút nhắc, và Dự án xếp cuối trong thứ tự ưu tiên.

**Phát hiện thêm (đã kiểm chứng):**
- **Lên Lv.50 trong `finishDay()` thì thông báo Tốt nghiệp bị che.** `applyBaristaXp` gọi `graduation.sync()` rồi `applyBranchTheme()`, rồi `celebrateGraduationIfDue()`, rồi `popFeedback(play.graduate)`. Tất cả chạy trước khi báo cáo ngày mở (`game.js:104-107, 137-139`). Dòng `#dayLevelNotice` cũng trống, vì hàm trả về sớm.
- **Điều kiện bước 2 của Xưởng rang và Phòng tranh gần như tự đạt.**
  - Xưởng rang bước 2 cần phục vụ 100 ly (`projects.js:94`); tới Lv.32 người chơi đã phục vụ khoảng 900 ly.
  - Phòng tranh bước 2 cần 4 dấu Hành trình hoặc Lv.38 (`projects.js:124`); tới Lv.35 người chơi đã có khoảng 37 dấu.
  - Hậu quả: bước 2 xong ngay sau thời gian chờ, rồi tới bước 3 chỉ còn đợi khóa Lv.
- **`unlock.theme` trong `levelNotice` không bao giờ chạy**, vì mọi Lv có Ca chủ đề đều nằm trong `MILESTONES`.

## 5. Quyết định cuối

| Id | Việc |
|---|---|
| `lv-next` | Lên cấp không phải mốc: "🎉 Lv.N · Còn K cấp: {nhãn ngắn của mốc kế}". Dùng chung cho thông báo nổi và dòng báo cáo ngày. Thêm nhãn ngắn `rank.next.N` (vi/en, tối đa khoảng 30 ký tự) cho mọi mốc trong `MILESTONES`. Có xử lý khi không còn mốc kế (Lv.50). Dọn nhánh `unlock.theme` không chạy |
| `lv-grad` | Lên Lv.50 trong `finishDay()`: báo cáo ngày có dòng Tốt nghiệp, và thông báo `play.graduate` hiện **sau** khi báo cáo mở (ở trên modal). Lên Lv.50 ở chỗ khác giữ như cũ |
| `lv-steps` | Gắn bước 2 Dự án với Ca chủ đề cùng đoạn Lv. **Xưởng rang bước 2:** xong Ca Đêm ba tầng (series `night`, Lv.30). **Phòng tranh bước 2:** xong Ca Bàn thử vị (series `lab`, Lv.35), **hoặc** Lv.38. Sửa câu điều kiện vi/en. Bước đã xây giữ nguyên |

**Không làm (đồng ý với Gemini):**
- **Nhân giá Dự án.** Với giá nhân 3, người chơi khá tới Lv.50 vẫn chưa xây xong. Người chơi chậm phải bỏ thêm khoảng 1,5–3 giờ chơi cho một bước. Ở Lv.25–32 giá hiện tại đang vừa. Xu dư chỉ xuất hiện từ khoảng Lv.35, nên chờ số liệu Poki.
- **Tiêu xu tự nguyện** (màu Dự án bằng xu, trả xu để bỏ thời gian chờ). Đây là thiết kế mới, để sau.
- **Đổi cách xếp nút nhắc trên màn nhỏ.** Ghi lại là rủi ro: ở Lv.35–40, nút Dự án thường bị ẩn khi Tri kỷ và Ca chủ đề còn dở.

## 6. Kết quả triển khai (2027-01-01)

Codex làm cả 3 task, không phải sửa vòng nào. Các file sửa trong giai đoạn này lên `?v=barista75`.

| Bộ test | Sau giai đoạn 11 | Sau giai đoạn 12 |
|---|---|---|
| `node --test docs/*-test.cjs` | 119 đạt, 1 bỏ qua | 125 đạt, 1 bỏ qua |
| `audit` / `economy` / `journey-balance` | đạt / 503 / 790,2 phút | đạt / 503 / 790,2 phút (không đổi) |
| Chrome 390×844 / 320×568 / 1366×768 | 1204 / 1206 / 1203 | 1214 / 1216 / 1213 |
| Tiếng Anh 390×844 / 320×568 | 205 / 215 màn | 201 / 211 màn, đạt |
| Retention probe | 184 | 184 |
