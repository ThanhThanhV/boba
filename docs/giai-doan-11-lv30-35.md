# Giai đoạn 11 · Đoạn Lv.30 → Lv.35

Ngày lập: 2027-01-01. Nhánh `nguoi-moi-onboarding`. Giai đoạn 8–10 lúc này chưa commit.

## 1. Đoạn này có gì

**Phút** lấy theo mô phỏng người chơi khá, trung vị 5 seed (xem [giai-doan-10](giai-doan-10-lv20-25.md)).

| Mốc | Phút | Mở theo code |
|---|---:|---|
| Lv.30 | ~275 | Ca chủ đề Đêm ba tầng, tia rót Cầu Vồng |
| Lv.32 | ~315 | Danh hiệu Bậc Thầy Pha Chế, chương 3 Tri kỷ (cần đã xong chương 2), bước 1 Dự án Xưởng rang |
| Lv.35 | ~387 | Ca chủ đề Bàn thử vị, bước 1 Dự án Phòng tranh |

Tech lead ban đầu tính thêm bước 3 Sân thượng (Lv.32) và bước 3 Góc chụp ảnh (Lv.35). Gemini chỉ ra hai bước này còn mở theo số Tri kỷ (`projects.js:39, 68`). Phần lớn người chơi đủ 1 Tri kỷ ở khoảng Lv.20 và đủ 3 Tri kỷ ở khoảng Lv.24, tức là đã mở từ lâu.

## 2. Kết luận

Đoạn Lv.30 → 35 có nội dung, nhưng **người chơi không được báo**:

1. **Thông báo lên cấp bị che hoặc bị ghi đè (lỗi, tech lead đã kiểm chứng).**
   - `finishDay()` cộng XP nhiệm vụ ca, sự kiện tuần và Hành trình (`game.js:5038, 5047, 5073`) **trước** khi mở báo cáo ngày (`game.js:5195`).
   - Lúc đó chưa có modal nào mở, nên `popFeedback` không gắn lớp `above-modal`. Ngay sau đó báo cáo ngày (z-index 100) phủ lên thông báo (z-index 20).
   - Lên cấp lúc cuối ngày rất phổ biến, vì đây là lúc nhận nhiều XP nhất.
   - Các chỗ khác (nhận nhiệm vụ, tặng quà, điểm danh, giao ly) gọi `popFeedback` lần nữa ngay sau khi cộng XP, nên ghi đè thông báo lên cấp.
   - Hậu quả: các câu mốc mới của giai đoạn 9–10 (Hành trình Lv.15, Sân Vườn Lv.20, Dự án Lv.25) phần lớn không ai thấy.
2. **Câu mốc 32 và 35 không nhắc chương 3 Tri kỷ hay bước Dự án mới.** Câu 32 chỉ ghi danh hiệu.
3. **Dự án không có lời nhắc.**
   - Tri kỷ, Ca chủ đề và Tốt nghiệp đều có nút riêng trong báo cáo ngày; Dự án thì không.
   - Mục tiêu Dự án đứng cuối `stageFiveNow()`, bị Tri kỷ và Ca chủ đề che.
   - Người chơi vừa hết thời gian chờ 2–3 ca của một bước, hoặc vừa lên Lv.32/35, không được nhắc quay lại.
4. **Ca chủ đề và truyện Tri kỷ không cho XP.** Chúng chạy ở chế độ `practice`, bị `awardBaristaXp` chặn. Chơi xong không góp gì vào đoạn cày khoảng 110 phút mỗi 5 Lv.

**Để sau, ghi lại:**
- **Xu dư quá nhiều.** Theo đo của Gemini, ở Lv.32 người chơi có khoảng 197k 🪙, ở Lv.38 khoảng 353k 🪙. Con số này đã vượt tổng 320k 🪙 của cả 12 bước Dự án, nên Dự án mất vai trò mục tiêu kinh tế. Sửa phần này phải cân bằng lại kinh tế cuối game. Rất ít người chơi Poki đi tới đây, nên chờ số liệu.
- **Một số điều kiện bước Dự án gần như tự đạt**, ví dụ phục vụ 100 ly ở Lv.32 trong khi người chơi đã phục vụ khoảng 900 ly.
- **Không thêm mốc 38/42 vào `MILESTONES`.** Khi đó thanh `barista_lv` sẽ trỏ vào một bước Dự án tùy chọn thay vì Ca Lễ hội Lv.40. Lời nhắc Dự án ở mục 3 thay cho việc này.

## 3. Hướng xử lý

| Id | Việc |
|---|---|
| `lv-notice` | **Lên cấp trong `finishDay()`:** báo cáo ngày có một dòng "🎉 Lên Lv.N" kèm câu của mốc (nếu có), thay vì thông báo nổi bị che. **Lên cấp ở chỗ khác:** thông báo lên cấp được ưu tiên; `popFeedback` gọi ngay sau đó phải chờ thông báo lên cấp hiện xong |
| `lv-copy` | Câu mốc 32: danh hiệu, chương 3 Tri kỷ, Dự án Xưởng rang. Câu mốc 35: Ca Bàn thử vị, Dự án Phòng tranh. Câu ngắn, vì thanh mục tiêu cắt chữ dài |
| `lv-project` | Báo cáo ngày có nút "📐 Dự án: có bước xây được →" khi có ít nhất một bước đủ điều kiện, đủ xu và hết thời gian chờ. Bấm vào mở tab Dự án. Nút xếp cùng hàng với nút Tri kỷ và Ca chủ đề |
| `lv-sidexp` | XP một lần: xong một series Ca chủ đề được +200 XP, xong một chương Tri kỷ được +100 XP. Không lặp lại khi chơi lại. Cộng thẳng vào hồ sơ dù đang ở chế độ `practice`, và đi qua đường thông báo của `lv-notice` |

Cách tính mức XP: ở Lv.30 một cấp cần khoảng 1.830 XP, nên +200 XP chừng 11% một cấp. Có 5 series Ca chủ đề và 18 chương Tri kỷ (6 khách × 3 chương), tổng thêm khoảng 2.800 XP, xấp xỉ 1,5 cấp trên cả chặng Lv.20–50.

## 4. Kết quả triển khai (2027-01-01)

Codex làm cả 4 task, không phải sửa vòng nào. Các file sửa trong giai đoạn này lên `?v=barista74`.

| Task | Kết quả |
|---|---|
| `lv-notice` | Lên cấp trong `finishDay()` hiện thành dòng `#dayLevelNotice` trong báo cáo ngày, ưu tiên câu mốc khi lên nhiều cấp. Lên cấp ở chỗ khác được giữ 1,6 giây; `popFeedback` gọi trong lúc đó phải chờ, chỉ giữ câu mới nhất. Bảng Hành trình trong báo cáo tự thu gọn thành `<details>` khi thiếu chỗ |
| `lv-copy` | Câu mốc 32 và 35 ghi đủ chương 3 Tri kỷ và các bước Dự án |
| `lv-project` | `projects.readySteps()` dùng lại `canBuildNext()`. Nút `#dayProject` mở tab Dự án. Màn nhỏ hiện tối đa 2 nút nhắc |
| `lv-sidexp` | +200 XP khi xong một series Ca chủ đề lần đầu, +100 XP khi xong một chương Tri kỷ lần đầu. Thưởng ngay lúc chuyển trạng thái, không thêm trường save, không thưởng bù cho save cũ |

| Bộ test | Sau giai đoạn 10 | Sau giai đoạn 11 |
|---|---|---|
| `node --test docs/*-test.cjs` | 118 đạt, 1 bỏ qua | 119 đạt, 1 bỏ qua |
| `audit` / `economy` / `journey-balance` | đạt / 503 / 790,2 phút | đạt / 503 / 790,2 phút (mô phỏng không chơi Ca chủ đề hay Tri kỷ nên số không đổi) |
| Chrome 390×844 / 320×568 / 1366×768 | 1099 / 1099 / 1098 | 1204 / 1206 / 1203 |
| Tiếng Anh 390×844 / 320×568 | 202 / 209 màn | 205 / 215 màn, đạt |
| Retention probe | 184 | 184 |
