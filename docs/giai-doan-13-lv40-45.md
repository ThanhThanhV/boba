# Giai đoạn 13 · Đoạn Lv.40 → Lv.45

Ngày lập: 2027-01-01. Nhánh `nguoi-moi-onboarding`. Giai đoạn 8–12 lúc này chưa commit.

## 1. Đoạn này có gì

Phút lấy theo mô phỏng người chơi khá, trung vị 5 seed (giai đoạn 10).

| Mốc | Phút | Mở theo code |
|---|---:|---|
| Lv.40 | ~524 | Ca chủ đề Lễ hội bạn bè (xong lần đầu được +200 XP, giai đoạn 11) |
| Lv.41 | | Không có gì |
| Lv.42 | | Bước 3 Dự án Phòng tranh (`projects.js:130`) |
| Lv.43, 44 | | Không có gì |
| Lv.45 | ~674 | Huyền Thoại Boba, Ca chủ đề Tuần lễ Barista, thẻ Tốt nghiệp xem trước (`graduation.js` `PREVIEW_LV = 45`) |

Ở đoạn này người chơi khá thường đã:
- Xây xong cả 12 bước Dự án (khoảng Lv.42, theo mô phỏng của Gemini ở giai đoạn 12).
- Có đủ 6 Tri kỷ, và hầu hết các chương truyện đã xong (chương 3 mở ở Lv.32).

## 2. Kết luận

1. **Không thấy đích đến.**
   - Chặng Tốt nghiệp (Lv.45–50: tổng kết, món đại diện, khách đồng hành, cúp) là phần thưởng lớn nhất của game.
   - Nhưng `graduation.render()` trả chuỗi rỗng khi Lv < 45, nên ở Lv.40–44 không có gì cho thấy chặng này tồn tại.
   - Thanh mục tiêu chỉ ghi "Barista Lv.4x → Huyền Thoại & Tuần lễ Barista".
2. **Lên Lv.42 không nói gì về Dự án.**
   - Thông báo ghi "Còn 3 cấp: Huyền Thoại…" (giai đoạn 12).
   - Bước 3 Phòng tranh vừa mở thì chỉ hiện qua nút "📐 Dự án", và nút này có thể bị ẩn trên màn nhỏ.
3. **Hết việc để tiêu xu và hết nội dung theo mốc.** Đoạn này chủ yếu là cày XP: Hành trình, nhiệm vụ hằng ngày, Thử Thách.

## 3. Hướng xử lý dự kiến (chờ phản biện)

| Id | Việc |
|---|---|
| `lv-gradpeek` | Từ Lv.40, tab Hành trình có thẻ Tốt nghiệp ở dạng **xem trước gọn**: tiêu đề, 5 bước Lv.45–50 đều khóa, và câu "Còn N cấp tới chặng Tốt nghiệp". Không gọi `sync()`, không đổi trạng thái save. Từ Lv.45 giữ nguyên thẻ đầy đủ hiện tại |
| `lv-gate` | Lên cấp vượt qua một mốc chỉ mở bước Dự án (Lv.38, Lv.42) khi người chơi chưa xây bước đó: thông báo thêm "· 📐 Dự án mới". Câu phải ngắn |

## 4. Sau khảo sát lần 10 của Gemini (tech lead đã kiểm chứng)

**Sửa lại nhận định:**
- **Ở Lv.40–44, thanh mục tiêu gần như không hiện mục tiêu Lv.**
  - `levelGoal(profile, 45)` chỉ chạy từ Lv.45 (`goals.js:214`).
  - Nhánh `levelGoal(profile, 0)` đứng sau Thử Thách, Studio, Huy hiệu và Tri kỷ.
  - Studio cần 54 🎟️ cho 12 món mua bằng Tem, nên người chơi chưa đủ Tem bị kẹt mục tiêu Studio suốt Lv.40–44.
  - Thanh `barista_lv` tính phần trăm bằng `level / next`, nên đầu đoạn Lv.40→45 đã hiện 89%.
- **Số phút cũ chưa tính XP phụ của giai đoạn 11.** Đo lại: người chơi tích cực đi Lv.40 → 45 trong khoảng 52 ca (~144 phút).
- **Việc còn lại ở Lv.40–44:**
  - Tri kỷ đã xong từ khoảng Lv.34. Dự án xong ở Lv.42. Ca Lễ hội bạn bè chỉ 4 ly.
  - Phần còn lại là cày Hành trình, Thử Thách, Tem cho Studio, và XP.

**Phát hiện thêm (đã kiểm chứng):**
- **Nút `#dayGraduation` hiện muộn.** Thiết kế 5E (`giai-doan-5e.md:6`) ghi nút này hiện từ Lv.45, nhưng code ẩn tới Lv.47 (`game.js:6842`, `lv < graduation.DRINK_LV`).
- **Xưởng rang bước 2 thiếu lối thay thế theo Lv** (lỗi của giai đoạn 12). Người không chơi Ca Đêm bị kẹt ở 10/12 bước. Phòng tranh bước 2 thì có lối "hoặc Lv.38".
- **Chất lượng Ca chủ đề cuối game** (ghi lại, chưa làm):
  - Lễ hội bạn bè lặp luật của Sân Vườn. Khách đi cùng không đổi biểu cảm. Cặp cáo–gấu xuất hiện hai lần.
  - Tuần lễ Barista dùng y nguyên đề của Đêm ba tầng. Câu gợi ý đọc thẳng đáp án. Xong chỉ có một biểu tượng 🎓 trên quầy.

## 5. Quyết định cuối

| Id | Việc |
|---|---|
| `lv-gradpeek` | **Thẻ xem trước gọn:** từ Lv.40, tab Hành trình có thẻ Tốt nghiệp dạng xem trước gọn, trả về trước `sync()`, không có nút `data-grad-*`. **Câu mốc:** `rank.milestone.45` và `rank.next.45` nhắc "Tốt nghiệp". **Thanh mục tiêu:** ưu tiên mục tiêu Lv từ Lv.40 (thay cho Lv.45). Phần trăm `barista_lv` tính theo khoảng giữa mốc trước và mốc kế, không chia cho 0 |
| `lv-fixes` | `#dayGraduation` hiện từ `PREVIEW_LV` (45), đúng thiết kế 5E. Xưởng rang bước 2 thêm lối "hoặc Lv.35" (bước 3 vẫn Lv.38) |
| `lv-gate` | Theo cách gọn Gemini đề xuất: lên cấp vượt qua Lv.38 hoặc Lv.42 **và** `projects.canBuildNext()` của Dự án tương ứng là `ok` thì thay vế "Còn K cấp…" bằng "📐 Mở bước cuối {tên Dự án}". Không nối thêm chữ |

**Không làm ở đợt này:**
- Làm lại nội dung Ca Lễ hội và Tuần lễ Barista (biểu cảm khách, đề mới, kỷ vật). Đây là việc làm nội dung, cần thiết kế riêng.

## 6. Kết quả triển khai (2027-01-01)

Codex làm cả 3 task (`lv-gradpeek`, `lv-fixes`, `lv-gate`), không phải sửa vòng nào. Các file sửa trong giai đoạn này lên `?v=barista76`.

| Bộ test | Sau giai đoạn 12 | Sau giai đoạn 13 |
|---|---|---|
| `node --test docs/*-test.cjs` | 125 đạt, 1 bỏ qua | 128 đạt, 1 bỏ qua |
| `audit` / `economy` / `journey-balance` | đạt / 503 / 790,2 phút | đạt / 503 / 790,2 phút (không đổi) |
| Chrome 390×844 / 320×568 / 1366×768 | 1214 / 1216 / 1213 | 1223 / 1225 / 1222 |
| Tiếng Anh 390×844 / 320×568 | 201 / 211 màn | 201 / 206 màn, đạt |
| Retention probe | 184 | 184 |
