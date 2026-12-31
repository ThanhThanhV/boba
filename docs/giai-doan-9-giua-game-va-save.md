# Giai đoạn 9 · Mục tiêu giữa game và cảnh báo mất save

Ngày lập: 2027-01-01. Nhánh `nguoi-moi-onboarding`. Làm tiếp sau [giai đoạn 8](giai-doan-8-giu-chan.md), lúc đó chưa commit.

Hai việc còn để lại từ giai đoạn 8:
- Mục tiêu phút 30–45 (Y6).
- Cảnh báo mất save.

Tài liệu này ghi số đo, kết luận và hướng xử lý trước khi code.

## 1. Mục tiêu phút 30–45

### Số đo

**Nguồn:**
- Script đo nhịp dựa trên mô phỏng của `docs/journey-balance.cjs`.
- Hồ sơ mới v2, 5 seed, lấy trung vị.
- Giả định giống `journey-balance`: 75% ly đạt 3⭐, 10% khách bỏ đi, mua theo thứ tự vị → máy → chi nhánh → R&D → trang trí → thiết bị → mẫu ly → bậc thầy → Studio, luôn giữ 100 🪙.

| Ngày | Phút | Lv | Đồ còn phải mua | Mục tiêu trên thanh |
|---:|---:|---:|---:|---|
| 4 | 6 | 5 | 66 | Chi nhánh |
| 9 | 17 | 8 | 53 | Thiết bị |
| 14 | 30 | 10 | 35 | Mẫu ly |
| 16 | 35 | 11 | 34 | Nâng cấp bậc thầy |
| 20 | 46 | 13 | 29 | Nâng cấp bậc thầy |
| 26 | 62 | 15 | 20 | Thử Thách |
| 39 | 98 | 19 | 0 | Thử Thách |
| 44 | 113 | 20 | 0 | Tri kỷ |
| 69 | 182 | 25 | 0 | Tri kỷ |

**Các mốc mở theo Lv** (`barista-xp.js` `MILESTONES`, `journey.js`, `workshop.js`, `projects.js`):

| Mốc | Mở gì |
|---|---|
| Lv.12 | Nâng cấp bậc thầy |
| Lv.15 | Hiệu ứng rót Ánh sao (chỉ là trang trí) |
| Lv.20 | Hành trình |
| Lv.25 | Ca chủ đề |
| Lv.30 | Dự án |

### Kết luận

- **Phút 30–45 hiện không còn trống.** Ở khoảng này có:
  - Studio mở Ngày 14 (khoảng phút 30).
  - Nâng cấp bậc thầy mở Lv.12 (khoảng phút 38).
  - Mỗi ngày mua được khoảng 1 món.

  Tài liệu cũ ([thoi-gian-mo-khoa...](thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md)) đo ở bản barista52. Lúc đó mọi thứ mở từ đầu và mua hết đồ ở phút 32. Lịch mở dần của giai đoạn 6–8 đã đẩy mốc này ra sau.
- **Với người chơi chậm hơn, phút 30–45 còn rơi vào Ngày 10–14**, là đoạn mỗi ngày đều có thứ mới. Người chơi chậm chỉ mất khoảng 1,3–1,5 lần thời gian so với người chơi khá.
- **Khoảng trống thật là từ Lv.12 (phút ~38) tới Lv.20 (phút ~110).**
  - Suốt 72 phút không có cơ chế mới, chỉ có hiệu ứng rót "Sao Đêm" ở Lv.15.
  - Trong khoảng này người chơi vẫn có việc: 10 cấp thiết bị bậc thầy, 24 món Studio, công thức riêng của khách ở 25 ❤️, 30 màn Thử Thách.
  - Thứ thiếu là **vòng mục tiêu ngắn 2–4 ca ngay trong Sự nghiệp** sau khi xong nâng cấp bậc thầy (phút ~55–65).
  - Với nhịp phiên Poki 10–25 phút, đây là phiên thứ 3 đến thứ 6 của người quay lại.
- **Sửa lại sau khảo sát của Gemini:**
  - "Xu dồn không có chỗ tiêu sau phút 100" là **sai**. Dự án (bước đầu 15.000 🪙) tự mở khi đã mua hết đồ Cửa hàng và bậc thầy (`projects.js:148`), không phải chờ Lv.30.
  - Mô phỏng không chơi Thử Thách, không nhận quà và nhiệm vụ hằng ngày, không mua đồ Studio bằng Tem. Người chơi thật lên cấp nhanh hơn số đo một chút.
- **Khoảng Lv.20 → Lv.25 (phút ~110 → ~182) cũng dài.** Để sau, vì phải dời cả chuỗi Ca chủ đề, Dự án, Tri kỷ và Tốt nghiệp.

### Hướng xử lý: `mt-journey`

Dời **Hành trình** từ Lv.20 xuống **Lv.15** (khoảng phút 60), gộp vào mốc Lv.15 đang có sẵn.

Lý do chọn Hành trình:
- Đây vốn là hệ thống "thẻ mục tiêu": chọn 1 trong 3 việc của ca, xong thì nhận dấu và XP, đủ dấu thì mở nhãn ly.
- Nó chính là thứ lấp khoảng trống mục tiêu, và chỉ dùng các việc cơ bản (ly đạt chuẩn, rót chuẩn, phục vụ, có lãi).
- Dời xuống thấp hơn chỉ làm nó mở sớm hơn, không khóa lại gì của save cũ.

Không làm ở đợt này:
- Dời Ca chủ đề, Dự án, Tri kỷ.
- Thêm chỗ tiêu xu sau phút 100 (Dự án đã lo việc này, xem mục sửa lại ở trên).

## 2. Cảnh báo mất save

### Số đo và dữ kiện

- `save-manager.js` chọn chế độ lưu `cloud` (CrazyGames), `local` (localStorage) hoặc `memory` (RAM, mất khi tắt trang).
- Khi ở `memory` hoặc ghi lỗi, game chỉ báo bằng một dòng nhỏ ở màn đầu (`startSaveSummary`). Trong lúc chơi không có gì báo. Coach `backup` chỉ hiện khi tự mở Cài đặt.
- **Poki:** theo tài liệu Accounts của Poki, với người chơi **đã đăng nhập** Poki:
  - SDK tự đồng bộ localStorage và IndexedDB lên cloud, không cần gọi thêm hàm nào.
  - Save được nạp lại trước khi game chạy.
  - Giới hạn 1MB sau gzip. Vượt giới hạn thì người chơi đó bị tắt đồng bộ.
  - Khóa bắt đầu bằng `poki_ignore` không được đồng bộ.
  - Tài liệu không nói gì về khách chưa đăng nhập. Nhiều khả năng họ chỉ có localStorage trong iframe.
- **Save của game rất nhỏ:** hồ sơ mô phỏng tới Ngày 330 có JSON khoảng 9KB, gzip khoảng 2,6KB. Có thêm các bản phụ (`_before_import`, `_offline_backup`) thì vẫn rất xa 1MB.
- Mỗi lần khởi động, game ghi rồi xóa khóa thử `__bp_test__`, nên Poki thấy localStorage có thay đổi dù không có gì đáng đồng bộ.

### Hướng xử lý

| Id | Việc |
|---|---|
| `sv-warn` | Khi ở chế độ `memory` hoặc ghi lỗi: báo cáo ngày có **một dòng gọn** cảnh báo, kèm nút mở Cài đặt để lấy mã. Dòng này chiếm chỗ dòng `#dayComeback`, vì giữ save quan trọng hơn quà ngày mai. Nó hiện ở mọi báo cáo chừng nào lỗi còn. Nút ⚙️ có dấu ⚠️ nhỏ. Đổi khóa thử thành `poki_ignore_bp_test` |
| ~~`sv-nudge`~~ | **Bỏ** (theo phản biện của Gemini, đã kiểm chứng). Bản build Poki ép `hasCrazyCloud()` trả `false` (`scripts/build-poki.cjs:29`), nên chế độ luôn là `local`, kể cả khi người chơi đã đăng nhập và được Poki tự đồng bộ. Gợi ý ở Ngày 7 sẽ hiện cho cả người đã an toàn, dễ làm họ hiểu nhầm là game không lưu |

**Điểm còn lại, chưa có cách phát hiện hoặc chưa đủ dữ kiện (ghi để bàn với Poki):**
- **Mất save âm thầm khi localStorage vẫn ghi được:** khách chưa đăng nhập Poki, Safari xóa dữ liệu iframe, WebView trong app. Game không phân biệt được các trường hợp này với lưu bình thường.
- **Mời đăng nhập Poki:** gọi `PokiSDK.login()` khi người chơi bấm. Cần kiểm tra phiên bản SDK và chính sách của Poki.
- **Trang Cài đặt trên Poki** luôn ghi "Trình duyệt (LocalStorage)", không nói gì về đồng bộ tài khoản Poki.
- **Các bản save phụ** (`_before_import`, `_pre_v9`, `_pre_journal`) không có tiền tố `poki_ignore`. Chúng nhỏ và vô hại với giới hạn 1MB, nhưng vẫn được đồng bộ.
- **Sao chép mã BP3 trong iframe** có thể bị chặn quyền clipboard. Khi đó game rơi về cách tự chép tay chuỗi dài.
- **Mở 2 tab cùng lúc:** tab cũ hơn có thể ghi đè tiến độ của tab mới hơn.

## 3. Kết quả triển khai (2027-01-01)

**Codex làm cả 2 task:**
- `mt-journey`: lần đầu hạ số phiên bản cache (`?v=`) của vài file xuống `barista65`. Lỗi được sửa trong lần giao `sv-warn`: mọi file của giai đoạn 9 lên `barista72`.
- `sv-warn`.

| Bộ test | Sau giai đoạn 8 | Sau giai đoạn 9 |
|---|---|---|
| `node --test docs/*-test.cjs` | 116 đạt, 1 bỏ qua | 117 đạt, 1 bỏ qua |
| `audit` | đạt | đạt |
| `journey-balance`, phút lên Lv.50 có làm Hành trình | 794,0 | 790,2 (dấu trung bình từ 97,5 lên 103,4) |
| `economy`, Sự nghiệp (xu/phút) | 507 | 503 (dao động ngẫu nhiên của mô phỏng: số mẫu 6012 so với 6002, mốc gốc 500 so với 497; đợt này không đổi gì về giá) |
| Chrome 390×844 / 320×568 / 1366×768 | 1083 / 1083 / 1082 | 1095 / 1095 / 1094 |
| Tiếng Anh 390×844 / 320×568 | 199 / 199 màn | 205 / 204 màn |
| Retention probe | 183 | 183 |
| Build Poki | không chạy | đạt (Codex chạy) |

## 4. Bổ sung cho `mt-journey` sau khảo sát (đã làm)

- Mảng `levels` của `journey.js` dùng để ghi số liệu `metrics.first.lv*`. **Thêm 15, giữ 20**, để không xóa `lv20` của save cũ.
- Lên một mốc trong `MILESTONES` (ví dụ Lv.15) thì thông báo lên cấp ghi phần thưởng của mốc đó. Hiện tại thông báo chỉ nhắc lại danh hiệu (lên Lv.15 vẫn ghi danh hiệu của Lv.12), nên người chơi không biết Hành trình vừa mở.
- Câu `rank.milestone.15` thêm "& Hành trình", giữ tiền tố `Lv.15` vì có test kiểm tra.
