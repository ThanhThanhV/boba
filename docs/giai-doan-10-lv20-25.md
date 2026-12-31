# Giai đoạn 10 · Đoạn Lv.20 → Lv.25

Ngày lập: 2027-01-01. Nhánh `nguoi-moi-onboarding`. Làm tiếp sau [giai đoạn 9](giai-doan-9-giua-game-va-save.md). Giai đoạn 8 và 9 lúc này chưa commit.

## 1. Số đo

**Nguồn:**
- Script đo nhịp dựa trên mô phỏng `docs/journey-balance.cjs`.
- Hồ sơ mới v2, 5 seed, lấy trung vị, người chơi khá (75% ly 3⭐).
- Người chơi chậm hơn mất khoảng 1,3–1,5 lần thời gian.

| Mốc | Phút (trung vị) | Mở gì |
|---|---:|---|
| Lv.12 | 37 | Nâng cấp bậc thầy |
| Khách đầu tiên 25 ❤️ | 53 | Công thức riêng của khách |
| Lv.15 | 57 | Hành trình (giai đoạn 9), tia rót Sao Đêm |
| Mua hết đồ Cửa hàng và bậc thầy | 98 | Dự án tự mở (`projects.js:148`; mô phỏng không nạp `projects.js` nên lấy theo mốc mua hết) |
| Lv.20 | 111 | **Chỉ có danh hiệu Nghệ Nhân Trà Sữa** |
| Khách đầu tiên 50 ❤️ | 112 | Tri kỷ: chương 1 truyện, linh vật |
| Cả 6 khách 50 ❤️ | 168 | |
| Lv.25 | 182 | Ca chủ đề Sân Vườn **và** chương 2 Tri kỷ (`tales.js` `levels=[1,25,32]`) |
| Lv.30 | 275 | Ca chủ đề Đêm ba tầng, tia rót Cầu Vồng, Dự án (nếu chưa mở) |
| Lv.32 | 315 | Chương 3 Tri kỷ, danh hiệu |
| Lv.35 / 40 / 45 | 387 / 524 / 674 | Ca chủ đề Lab / Lễ hội / bước đầu Tốt nghiệp |

## 2. Kết luận

- **Đoạn phút 110 → 182 không trống hẳn:**
  - Dự án mở từ phút ~98 với người đã mua hết đồ.
  - Chương 1 Tri kỷ đến dần với 6 khách, từ phút ~112 tới ~168.
  - Hành trình vẫn chạy.
- **Điểm yếu thật nằm ở cách xếp mốc theo Lv:**
  - Lv.20 trở thành mốc rỗng (chỉ có danh hiệu) từ khi Hành trình dời xuống Lv.15.
  - Lv.25 dồn hai thứ: Ca chủ đề Sân Vườn và chương 2 Tri kỷ.
  - Từ Lv.15 (phút 57) tới Lv.25 (phút 182) là 125 phút không có mốc Lv nào mở cơ chế mới.
- **Người chưa mua hết đồ** (ví dụ người chơi chậm, hoặc tiêu xu vào việc khác) không có Dự án ở đoạn này. Họ chỉ còn Tri kỷ và Hành trình.

## 3. Hướng xử lý: `lv-garden`

Dời **Ca chủ đề Sân Vườn** (series đầu của `workshop.js`) từ Lv.25 xuống **Lv.20**. Các series khác giữ nguyên.

Nhịp mốc sau khi dời:

| Mốc | Mở |
|---|---|
| Lv.15 | Hành trình |
| Lv.20 | Ca chủ đề Sân Vườn |
| Lv.25 | Chương 2 Tri kỷ |
| Lv.30 | Ca Đêm, Dự án |
| Lv.32 | Chương 3 Tri kỷ |

Mỗi 5 Lv đều có đúng một thứ mới.

Lý do chọn Sân Vườn:
- Nó dùng món và bánh cơ bản: Matcha latte, Bạc xỉu, Sữa dâu, Trà Đào Cam, các loại bánh. Người chơi Lv.20 (khoảng Ngày 44) đều đã có.
- Dời xuống thấp hơn chỉ làm nó mở sớm, không khóa lại gì của save cũ.

Việc kèm theo:
- Sửa câu mốc: Lv.20 ghi danh hiệu và Sân Vườn; Lv.25 ghi chương 2 Tri kỷ.
- Tab Ca chủ đề trong Sổ quán và coach `workshop_tab` mở theo Lv của series đầu tiên.

Không làm:
- Dời các series khác hoặc chương Tri kỷ.
- Đổi tên khóa chuỗi (`unlock.shift.25`, `goal.reward.25`), vì khóa chỉ là tên. Đổi tên sẽ phải sửa nhiều chỗ mà không được gì.

## 4. Sửa lại sau khảo sát lần 7 của Gemini (tech lead đã kiểm chứng)

- **Dự án mở sớm hơn mình ghi.**
  - `projects.js:145-154` mở Dự án khi có một trong ba điều kiện:
    - Lv.30.
    - Mua hết Cửa hàng và bậc thầy (`allShopDay && masterShopDay`).
    - Có đủ 24 món Studio mua bằng xu.
  - Người chơi khá mua xong bậc thầy khoảng phút 60 (Lv.14–15), chứ không phải phút 98. Phút 98 là lúc mua xong cả Studio.
  - Ở Lv.15–25 chỉ xây được 4/12 bước; các bước còn lại khóa theo Lv.32–42 hoặc theo số Tri kỷ.
- **Chương Tri kỷ có cổng kép.** Chương 2 cần Lv.25, **và** khách đó đã thành Tri kỷ, **và** đã xong chương 1 (ít nhất 3 ca). Lên Lv.25 không tự mở chương 2 cho người chưa có Tri kỷ.
- **Mô phỏng chậm hơn thực tế:** nó không tặng quà (+2 ❤️ mỗi ngày), không chơi Thử Thách, không nhận nhiệm vụ hằng ngày. Người chơi thật đạt 50 ❤️ và các mốc Lv sớm hơn bảng.
- **Bẫy khóa chuỗi:** `goals.js:361` và `game.js:127` ghép tên khóa theo số Lv (`'unlock.shift.' + level`). Dời Sân Vườn mà không sửa hai chỗ này thì game in ra khóa thô `unlock.shift.20`. Phải dùng thẳng `series.title` và `series.reward`.
- **Thông báo lên cấp nuốt mốc.** Ở `game.js:122-132`, nhánh Ca chủ đề thắng câu của mốc. Lên Lv.30 mất ý "Tia rót Cầu Vồng", Lv.45 mất "Huyền Thoại Boba". Câu `rank.milestone.*` ở các mốc 30/35/40/45 đều đã ghi tên Ca chủ đề, nên ưu tiên câu của mốc.
- **`ws.title`** đang ghi cứng "Lv.25–45", phải đổi thành "Lv.20–45".

## 5. Quyết định cuối

Chọn **phương án 1 của Gemini**:
- **`lv-garden`:** Sân Vườn mở Lv.20. Sửa hai chỗ ghép khóa. Thông báo lên cấp ưu tiên câu của mốc.
- **`lv-projects`:** điều kiện Lv của Dự án hạ từ 30 xuống **25**. Hai điều kiện còn lại giữ nguyên.
  - Người chưa mua hết đồ (thường là người chơi chậm) có thứ mới chắc chắn ở Lv.25.
  - Lv.30 bớt dồn (còn Ca Đêm và tia rót Cầu Vồng).
  - Các bước Dự án vốn có khóa Lv riêng vẫn giữ.

Nhịp mốc sau khi làm:

| Mốc | Mở |
|---|---|
| Lv.15 | Hành trình |
| Lv.20 | Ca chủ đề Sân Vườn |
| Lv.25 | Dự án (nếu chưa mở sớm), chương 2 Tri kỷ (khi đã xong chương 1) |
| Lv.30 | Ca Đêm ba tầng, tia rót Cầu Vồng |

Không chọn phương án 2 (dời cả chuỗi Ca chủ đề xuống 5 Lv), vì phạm vi sửa lớn và tách Tuần lễ Barista khỏi chặng Tốt nghiệp.

## 6. Kết quả triển khai (2027-01-01)

Codex làm cả 2 task (`lv-garden`, `lv-projects`), không phải sửa vòng nào. Mọi file sửa trong giai đoạn này lên `?v=barista73`.

| Bộ test | Sau giai đoạn 9 | Sau giai đoạn 10 |
|---|---|---|
| `node --test docs/*-test.cjs` | 117 đạt, 1 bỏ qua | 118 đạt, 1 bỏ qua |
| `audit` / `economy` | đạt / 503 xu/phút | đạt / 503 xu/phút (không đổi) |
| `journey-balance`, phút lên Lv.50 | 790,2 | 790,2 (không đổi: đợt này không đổi XP hay thưởng) |
| Chrome 390×844 / 320×568 / 1366×768 | 1095 / 1095 / 1094 | 1099 / 1099 / 1098 |
| Tiếng Anh 390×844 / 320×568 | 205 / 204 màn | 202 / 209 màn, đạt |
| Retention probe | 183 | 184 |

**Còn lại, chưa làm:**
- **Lv.30 → Lv.35 (phút ~275 → ~387) và các đoạn sau:** mỗi đoạn cách nhau 100–150 phút, nhưng chỉ người chơi rất lâu mới tới. Chờ số liệu Poki trước khi chỉnh.
- **Ca chủ đề chỉ dài 4 ly**, không có XP hay xu. Mỗi mốc Lv chỉ tạo một nhịp ngắn.
