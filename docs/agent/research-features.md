# Khảo sát tính năng mới của Gemini (nguyên văn)

Lệnh: `agy -p "$(cat agy-features.txt)" < /dev/null` — 2026-12-30, sau đợt sửa lỗi rv-* (chưa commit). Prompt nêu 6 đề xuất (a)–(f) và yêu cầu đọc docs/code liên quan.

---

Dưới đây là bản thiết kế và rà soát kỹ thuật cho **6 tính năng mới (a)–(f)** sau đợt sửa lỗi 5C–5E, bám sát bộ tài liệu trong `docs/` và mã nguồn hiện tại (`barista63`).

---

## Tổng quan ưu tiên & Độ lớn

| Thứ tự | Hạng mục | Độ lớn | Giá trị giữ chân / Chi phí | Ghi chú triển khai |
|---:|---|---:|---|---|
| **1** | **(f) Bố cục `.counter-ledge`** | **S** | Rất cao / Rất thấp | Sửa nền hiển thị cuối game trước khi gắn thêm SVG 5D/5E & 5C |
| **2** | **(a) Next Goal Director GĐ5** | **S–M** | Rất cao / Thấp | Giải quyết trực tiếp khoảng trống hướng dẫn ở Lv.20–50+ |
| **3** | **(c) 5E Món Đại Diện & Khách Đồng Hành trong ca** | **M** | Cao / Vừa | Biến đích Lv.50 thành trải nghiệm sống, không phá kinh tế |
| **4** | **(d) 5C Làm lại `lab` & `festival` + thưởng hữu hình** | **M** | Cao / Vừa | Sửa lệch thiết kế rõ nhất của 5C, dùng lại asset sẵn có |
| **5** | **(e) Bàn phím desktop + `prefers-reduced-motion`** | **M** | Trung bình–Cao / Vừa | Mở rộng tiếp cận desktop/máy yếu, rủi ro kẹt phím cần test kỹ |
| **6** | **(b) 5D SVG trên quán + Xem trước + Bước thực chơi** | **L** | Rất cao (Lv.30–50) / Cao | Nhiều đồ họa SVG + thay đổi luật bước 5D + migration phức tạp nhất |

---

## Chi tiết từng tính năng (a)–(f)

### (a) Next Goal Director dẫn đường tới 5B, 5C, 5D, 5E

#### 1. Thiết kế cụ thể & Đối chiếu docs
- **Luật ưu tiên trong `BaristaGoals.getNextGoal()`**:
  - Giữ nguyên chuỗi ưu tiên đầu–giữa game (Branch → Rank → R&D → Postcard → Shop cơ bản → Daily Meta có quà chờ → Master Equip Lv.12 → 30 Thử thách → Studio → Huy hiệu → Bạn thân 25 ❤️).
  - **Chèn nhánh "việc GĐ5 sẵn sàng ngay" trước mốc cày dài và thay `complete` ở Lv.50**:
    1. **Đơn riêng 5B sẵn sàng (`BaristaTales.ticket(p, active)` ≠ `null`)**: `ready: true`, `pct: 100`, mở thẳng chi tiết truyện (`action: { type: 'tale', custId }`). Chỉ tốn 1 đơn miễn phí nên ưu tiên cao nhất trong GĐ5.
    2. **Ca chủ đề 5C đã mở & chưa hoàn thành (`BaristaWorkshop.nextOpen(p)`)**: ưu tiên ngay sau khi hoàn tất Bạn thân 25 ❤️ (hoặc khi đã đủ Lv.25/30/35/40/45 và xong đồ cốt lõi), `pct = done / total`, `ready: true`, `action: { type: 'journal', tab: 'workshop' }`.
    3. **Tuyển/theo chương 5B khả dụng (`tales.available(p, id)` && `!p.tales.active`)**: gợi ý khách có tim cao nhất (≥ 50 ❤️) chưa xong 3 chương; `action: { type: 'journal', tab: 'tales' }`. *(Nếu `p.tales.pinned` đang ghim truyện trên `#journeyPin` và chưa đủ bước đơn riêng thì KHÔNG lặp lại đúng truyện đó ở `#goalText`.)*
    4. **Bước Dự án 5D đủ điều kiện & đủ xu (`projects.canBuildNext(p, id).ok`)**: `ready: true`, `pct: 100`, `action: { type: 'journal', tab: 'projects' }`. Nếu mở 5D nhưng chưa đủ xu cho bước gần nhất thì đặt sau bước cày Lv.50 (hoặc xen trước `complete`).
    5. **Chuẩn bị 5E (Lv.45–49)**: khi `lv >= 45 && lv < 50`, dùng nhãn riêng hướng về mốc kế tiếp của 5E (Lv.47 chọn Món đại diện → Lv.48 chọn Khách đồng hành → Lv.50 Lễ tốt nghiệp), `action: { type: 'journal', tab: 'journey' }`.
    6. **Mốc Barista XP (`lv < 50`)**: giữ nguyên dùng `BaristaXP.nextMilestone(lv)`.
    7. **Sau Lv.50**: chỉ trả `id: 'complete'` khi đã xong 5B (6/6), 5C (20/20 ca) và 5D (12/12 bước). Nếu còn thiếu, lần lượt chỉ sang 5B → 5C → 5D; hoàn tất cả thì hiện `complete` kèm `postShifts` & kỷ lục Đua.
- **Mâu thuẫn / thiếu trong docs**:
  - [giai-doan-5-de-xuat.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L76) nêu *"Khi mục tiêu truyện hoặc sự kiện được ghim, dùng cùng vị trí thay vì thêm thanh tiến độ"*, trong khi HUD hiện có cả `#goalText` lẫn `#journeyPin` trong `.goal-strip`. Cần quy ước tránh trùng lặp giữa 2 dòng này.
  - [giai-doan-5e.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5e.md) khẳng định Lv.50 không bị khóa sau 5B/5D, nhưng chưa chốt sau khi đạt Lv.50 thì `Next Goal` nên dừng ở `complete` hay dẫn tiếp sang 5B/5C/5D. Đề xuất: dẫn tiếp sang 5B/5C/5D để duy trì `postShifts`, vẫn cho tốt nghiệp bình thường ở Lv.50.

#### 2. File/hàm cần sửa & Save migration
- [js/goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L8-L281): mở rộng `getNextGoal(profile, data)` đọc thêm `window.BaristaTales`, `window.BaristaWorkshop`, `window.BaristaProjects`, `window.BaristaGraduation` (luôn kiểm tra tồn tại module vì các test Node có thể chỉ nạp một phần file JS).
- [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1464-L1472): bổ sung nhánh `else if (action.type === 'tale') openTale(action.custId);` trong `runGoalAction(action)`.
- **Trường save mới**: **Không cần** (hoặc tùy chọn `graduation.pickedDrink` / `graduation.pickedPartner` boolean nếu muốn nhắc chọn lần đầu ở Lv.47/48; nếu không thêm, chỉ cần giữ save schema v9 nguyên vẹn).

#### 3. Rủi ro & Test cần thêm
- **Rủi ro**:
  - **Vỡ test hồi quy cũ**: [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L557-L575) (`PROBE_RETENTION=1`) kiểm tra hồ sơ 50 ❤️ (chưa làm 5B/5C/5D) ở `Lv.12..49` phải trả `id: 'barista_lv'` và ở `Lv.50` phải trả `id: 'complete'`. Nếu đổi thứ tự ưu tiên, cần cập nhật rõ fixture/assert trong `browser-test.cjs` để tách trường hợp "chưa xong 5B/5C/5D" và "đã xong sạch 5B/5C/5D".
  - **Thiếu module trong unit test**: [progression-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L7) nạp `goals.js` mà không nạp `tales/workshop/projects/graduation` → phải guard `if (window.BaristaTales && profile.tales)`.
- **Test cần thêm**: tạo `docs/goals-test.cjs` (Node test) phủ đủ thứ tự ưu tiên từ đầu game tới Lv.50+: đơn 5B sẵn sàng, 5B đang ghim không bị lặp, 5C Lv.25/30/35/40/45, 5D sẵn xây, 5E Lv.45–49, Lv.50 còn thiếu 5B/5C/5D vs đã xong 100%; bổ sung kiểm tra `runGoalAction({ type: 'tale', ... })` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs).

#### 4. Độ lớn & Ưu tiên
- **Độ lớn**: **S–M** · **Ưu tiên**: **#2** (tác động giữ chân Lv.20–50+ rất lớn, chi phí code thấp, không chạm save).

---

### (b) 5D: Hình SVG trên nền quán, đổi màu 🎟️, Xem trước, và điều kiện thực chơi ngắn

#### 1. Thiết kế cụ thể & Đối chiếu docs
- **4 lớp SVG nhẹ trên nền quán, đổi màu theo bảng màu 🎟️**:
  - Đặt trong 2 lớp SVG riêng nằm ngay sau nền (`.proj-scene-svg` trong `.cafe-scene` và `.station-area`, `z-index: 1`, `pointer-events: none`) để **không bị bộ lọc `hue-rotate()` của Decor Studio làm lệch màu tint 🎟️** (đồng thời thu hẹp rule `.game-frame[data-studio_wall=...] .cafe-scene` ở [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2827-L2832) xuống `.cafe-bg-svg` cho nhất quán):
    1. `terrace` (*Sân Thượng*, `.cafe-scene`): Bước 1 giàn gỗ & dây đèn trên viền cửa sổ (`x: 10..114, y: 12..34`); Bước 2 cây leo & ghế mây bên cửa; Bước 3 ánh hoàng hôn nhuộm màu tint (`--proj-terrace-color`) trong ô cửa.
    2. `photo_corner` (*Góc Check-in*, `.cafe-scene`): khoảng tường giữa-trái (`x: 122..248, y: 20..92`, tránh đầu khách & phiếu đơn): Bước 1 dây ảnh Polaroid; Bước 2 vòm phông nền ly trà sữa; Bước 3 khung đèn check-in phát sáng màu tint.
    3. `roastery` (*Góc Rang Xay*, `.station-area`): góc trái quầy sau menu (`x: 6..104, y: 112..246`, tránh ly ở `cx = 40%`): Bước 1 hũ hạt rang; Bước 2 máy xay đồng màu tint; Bước 3 máy rang mini & vệt khói nhẹ.
    4. `gallery` (*Triển Lãm*, `.station-area`): mảng tường phải (`x: 258..354, y: 138..244`, né cột `.side-controls` ở rìa phải): Bước 1 tủ kính nhãn ly; Bước 2 2 khung tranh hành trình; Bước 3 đèn rọi & vòm bảo tàng màu tint.
  - Mỗi bước `stage = 1..3` bật dần `<g class="proj-s1/s2/s3">`. Khi `show === false` thì ẩn toàn bộ `<g>` của dự án đó.
- **Cơ chế "Xem trước" (Preview) trước khi chi xu / chi 3 🎟️**:
  - Mỗi `.proj-card` có nút `👁️ Xem trước` (cho bước kế tiếp và cho từng bảng màu chưa sở hữu).
  - **2 lớp xem trước**:
    1. **Thumbnail SVG inline** ngay trong `.proj-card` (vẽ lại chính markup `<g>` của dự án theo `stage` và `color` xem thử — 1 nguồn SVG duy nhất, không lệch art).
    2. **Nút `"Xem thử trên quán"`**: thu gọn `#journalModal` thành 1 thanh nổi nhỏ dưới cùng (`Đang xem trước · [Quay lại Sổ quán]`) và áp `previewProject = { id, stage, color }` tạm thời lên quán. Không sửa `profile`, không gọi `saveProfile()`, tự xóa preview khi đóng modal/chuyển tab/bấm quay lại.
- **Đổi điều kiện bước từ số liệu tích lũy sang mục tiêu thực chơi ngắn (giống 5B)**:
  - **Cơ chế**: Người chơi chọn **1 dự án đang chuẩn bị (`activeId`)** tại một thời điểm (đổi sang dự án khác giữ nguyên tiến độ dở `shifts`/`progress`, giống hệt `BaristaTales`). Ca Sự nghiệp chốt xong vẫn cộng song song cho 5A, 5B và 5D.
  - **Số liệu cân bằng đề xuất** (giữ nguyên giá `15.000 / 25.000 / 40.000 🪙`, tổng `320.000 🪙` ≈ 35% lượng xu dư sau Tri kỷ):
    - **Bước 1 (15.000 🪙)**: `2 ca` có phục vụ + `6 ly ≥ 2⭐` (hoặc `4 PERFECT` / `6 ly bất kỳ` tùy dự án).
    - **Bước 2 (25.000 🪙)**: `2 ca` có phục vụ + `6 ly 3⭐` (hoặc `1 ca có lãi` / `6 PERFECT`).
    - **Bước 3 (40.000 🪙)**: `3 ca` có phục vụ + `8 ly 3⭐` (hoặc `2 ca không khách bỏ đi` / `2 ca có lãi`).
    - Tổng: **7 ca/dự án** (~20 phút), **28 ca cho 4 dự án** (~80 phút), khớp nhịp *"3–5 ca một kết quả hữu hình"* của [giai-doan-5-de-xuat.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L58), buộc hồ sơ nhiều tiền vẫn phải thực chơi từng bước mà không khóa theo ngày thực.
  - **Gỡ ngưỡng cấp cứng trong từng bước (Lv.32/35/38/42)** hay giữ? Đề xuất **giữ ngưỡng cấp nhẹ cho dự án 3–4 (Lv.32 / Lv.35)** để trải đều nội dung sang khoảng trống Lv.32–45, nhưng bỏ kiểm tra hồi tố `journal.days/served/excellent`.
- **Mâu thuẫn / thiếu trong docs**:
  - [giai-doan-5-de-xuat.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L107-L113) yêu cầu *"Mỗi bước cần cả một mục tiêu gameplay và lựa chọn trang trí"*, *"cho xem trước"*, *"người nhiều tiền vẫn phải trải nghiệm từng bước"*, nhưng [giai-doan-5d.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5d.md) chưa mô tả cơ chế theo dõi mục tiêu theo bước (`active`, `shifts`, `progress`), cũng chưa nêu liệu 5D có dùng `#journeyPin` hay nút riêng ở `#dayModal` khi bước vừa đủ điều kiện xây.

#### 2. File/hàm cần sửa & Save migration
- [js/projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L1-L292):
  - Cập nhật `CATALOG` (định nghĩa mục tiêu ngắn `{ metric, target, shifts }` + hàm tạo SVG thuần `renderSceneSvg(p, preview)`).
  - Bổ sung `startStep(p, projId, started)`, `recordProgress(p, metric, delta, day)` (cho `perfect` trong ca nếu dùng), `closeDay(p, shiftRow)`, `stepReady(p, projId)`.
  - Cập nhật `canBuildNext`, `buildNext`, `clean`, `render(p, opts)` (nhận `armedKey`, `preview`).
- [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L86-L248) & [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L284-L398): thêm `<svg id="cafeProjSvg" class="proj-scene-svg">` và `<svg id="stationProjSvg" class="proj-scene-svg">`.
- [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js):
  - `applyBranchTheme()` ([L2138–2205](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2138-L2205)): render 4 lớp SVG theo `projects` + `previewProject`.
  - `finishDay()` ([L4135–4155](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4135-L4155)): gọi `projects.closeDay(profile, latestShift)` cùng lúc chốt 5A/5B; nếu có bước vừa sẵn sàng xây thì hiện thông báo nhỏ trên `#dayModal`.
  - `projectAction(btn)` ([L5801–5851](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5801-L5851)) & `closeAllModals()` ([L5617–5626](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5617-L5626)): xử lý `data-proj-start`, `data-proj-preview`, xóa `previewProject` khi đóng modal/nhập mã/reset.
- [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2827-L2840), [L2991–3088](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2991-L3088): CSS cho `.proj-scene-svg`, khung preview, thanh banner xem thử trên quán.
- **Trường save mới trong `profile.projects`** (giữ `SCHEMA_VERSION = 9`):
  ```js
  projects: {
    active: null,       // 'terrace' | 'photo_corner' | 'roastery' | 'gallery' | null
    lastDay: 0,         // chặn cộng trùng 1 ngày nhiều lần (giống tales.lastDay)
    items: {
      [id]: { stage: 0..3, tints: [...], tint: '...', show: bool, shifts: 0..3, progress: 0..target, from: 0 }
    }
  }
  ```
  - **Migrate/Sanitize hồ sơ cũ**: giữ nguyên `stage`, `tints`, `tint`, `show` đã xây trước đó! Nếu thiếu `shifts/progress/from` → mặc định `0`; nếu `stage >= 3` thì ép `shifts = 0, progress = 0` và xóa `active` nếu đang trỏ vào dự án đã `3/3`. Không thu hồi bất kỳ bước nào người chơi cũ đã mua.

#### 3. Rủi ro & Test cần thêm
- **Rủi ro**:
  - **Xung đột hình ảnh**: SVG 5D có thể bị che bởi khách/phiếu đơn/cột nút phải hoặc lệch màu bởi `filter` của Studio → phải tách lớp SVG khỏi `filter` của Studio và đặt tọa độ vào vùng tường trống.
  - **Lỗi save / cộng trùng ngày**: tải lại hoặc gọi `finishDay()` lặp có thể cộng đúp `shifts/progress` → dùng guard `row.day <= projects.lastDay` và `row.day < item.from` giống hệt `BaristaTales.close()`.
  - **Cảm giác hụt hẫng với người chơi cũ đang dự định mua ngay**: ghi chú rõ trong thẻ dự án *"Bắt đầu chuẩn bị (2 ca) rồi chi 15.000 🪙"*.
  - **Hiệu năng**: SVG thuần tĩnh (< 40 path/shape, không dùng `feGaussianBlur` nặng trên mobile) nên gần như 0 ms CPU/frame.
- **Test cần thêm**:
  - Cập nhật [docs/projects-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/projects-test.cjs): phủ `startStep`, `closeDay`, chặn trùng ngày, đổi dự án giữ tiến độ dở, hoàn thành 3 bước, migrate hồ sơ cũ đã có `stage: 2` không mất tiến độ.
  - Cập nhật [docs/save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs): round-trip các trường `active/lastDay/shifts/progress/from` qua local/cloud/BP3 và tương thích save `barista62` cũ.
  - Cập nhật [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs): kiểm tra bấm `Xem trước` hiện SVG đúng màu mà không đổi `profile.coins`/`saved()`, đóng modal thì preview biến mất; kiểm tra sau khi xây bước 1 thì `<g id="proj-svg-terrace">` hiển thị và đổi màu theo tint `rose`.

#### 4. Độ lớn & Ưu tiên
- **Độ lớn**: **L** (nên tách thành 2 task: b1 vẽ SVG + Xem trước, b2 đổi điều kiện bước sang thực chơi ngắn) · **Ưu tiên**: **#6** (tổng thể), nhưng **b1 (SVG + Preview)** có thể làm sớm ngay sau (c)/(d) nếu ưu tiên phần nhìn.

---

### (c) 5E: Món Đại Diện Lv.50 và Khách Đồng Hành xuất hiện trong ca

#### 1. Thiết kế cụ thể & Đối chiếu docs
- **Kích hoạt**: Chỉ hoạt động trong chế độ **Sự nghiệp (`gameMode === 'career'`)** khi `profile.graduation?.graduated === true` (Lv.50).
- **Món Đại Diện Quán (`sigDrinkId`)**:
  - Trong `buildDayQueue()`: chọn 1 slot thường (không đè slot `0`, không đè `favSlot` của Thiệp mời/Bảo hiểm bưu thiếp, không đè `isCritic`/`isMystery`). Chỉ sinh khi `sigRecipe` thuộc `getUnlockedRecipes()` **và** `canMakeRecipe(sigRecipe)` (đủ nguyên liệu khi mở ca để không tạo đơn bất khả thi).
  - Nếu có đơn gọi đúng `sigDrinkId` trong ca, gắn `order.isHouseSignature = true` (tối đa 1 đơn/ca) với nhãn `<span class="grad-sig-badge">🏆 ĐẠI DIỆN</span>` và lời thoại khen riêng (2–3 biến thể).
  - **Thưởng nhỏ, không phá kinh tế**: khi giao đạt **3⭐**, thưởng **+6 🪙 boa đại diện** (≈ +0,17% lãi ròng ca cuối game ~3.500 🪙/ca), **+0 XP**, ghi dòng review riêng (`🏆 Món Đại Diện Quán!`).
- **Khách Đồng Hành Danh Dự (`partnerId`)**:
  - Trong `buildDayQueue()`: nếu `partnerId` chưa bị chiếm bởi `favSlot`, ưu tiên chọn `partnerId` vào chính slot `isHouseSignature` (hoặc 1 slot thường khác) và gắn `order.isGradPartner = true` (tối đa 1 lượt/ca).
  - **Lời thoại & hiệu ứng**: mỗi nhân vật (6 khách) có 2 câu chúc mừng/đồng hành riêng; độ kiên nhẫn lượt đó tăng **+15%** (`patienceMult: 1.15`); khi giao đạt **≥ 2⭐** hiện phản hồi cổ vũ + thưởng lưu niệm **+5 🪙** (tối đa 1 lần/ca, tổng tối đa cả 5E chỉ **+11 🪙/ca**, không tặng thêm tim vượt 99, không tặng XP).
- **Bảng hiệu Lv.50 trên quán**:
  - Khi `graduation.showTrophy === true`, ngoài `#gradTrophy` trên quầy, hiện thêm nhãn bảng gỗ nhỏ trên `.station-bg-svg` (khu menu stand bên trái `x: 22, y: 200`, ghi `🏆 LV.50` + tên rút gọn món Đại Diện). Tắt/bật đồng bộ bằng nút `Ẩn/Trưng Cúp & Bảng hiệu Lv.50` hiện có.
- **Mâu thuẫn / thiếu trong docs**:
  - [giai-doan-5e.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5e.md#L12) gọi nút là `"Cúp & Bảng hiệu Lv.50"` nhưng phần *"Chưa làm"* xác nhận chưa có bảng hiệu riêng và chưa quy định thứ tự ưu tiên giữa đơn 5E với Thiệp mời bưu thiếp / hết kho. Đề xuất: Thiệp mời & Bảo hiểm bưu thiếp luôn ưu tiên cao hơn; thiếu nguyên liệu thì bỏ qua slot Món Đại Diện cho ca đó.

#### 2. File/hàm cần sửa & Save migration
- [js/graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L1-L187): thêm hằng lời thoại `PARTNER_QUOTES` (6 khách), `HOUSE_SIG_QUOTES`, `HOUSE_SIG_TIP = 6`, `PARTNER_TIP = 5`, hàm thuần `pickShiftAppearance(profile, unlockedRecipes, canMakeFn)` (dễ test bằng Node!).
- [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js):
  - `makeSingleOrder()` ([L1862–1986](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1862-L1986)) & `buildDayQueue()` ([L1988–2135](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1988-L2135)): chèn cờ `isHouseSignature`, `isGradPartner`, tăng `patienceMult` 1.15 cho lượt đồng hành, không tiêu thụ thêm RNG khi `graduated === false` (để giữ nguyên kết quả `docs/audit.cjs`!).
  - `saveProfile()` ([L35–55](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L35-L55)) & `restoreCareer()`: đảm bảo 2 cờ `isHouseSignature`, `isGradPartner` trên phần tử `queue` được bảo toàn khi tải lại giữa ca (đã tự động nhờ `...item`, chỉ cần xác minh khi khôi phục).
  - `loadNextCustomer()` ([L2766–2810](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2766-L2810)): render badge `🏆 ĐẠI DIỆN` / `🐾 ĐỒNG HÀNH` và lời thoại riêng.
  - `serveDrink()` ([L3815–3895](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3815-L3895)): cộng thưởng nhỏ vào `tipEarned`, thêm ghi chú review.
  - `applyBranchTheme()` ([L2189–2195](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2189-L2195)): bật/tắt bảng hiệu Lv.50 trên `.station-bg-svg`.
- [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L377-L384) & [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3089-L3108): thêm nhóm `<g id="gradSignboard">` và style `.grad-sig-badge`, `.grad-partner-badge`.
- **Trường save mới**: **Không cần** (dùng đúng `graduation.graduated`, `sigDrinkId`, `partnerId`, `showTrophy` sẵn có; hồ sơ cũ tự kích hoạt ngay ca đầu sau khi tải bản mới).

#### 3. Rủi ro & Test cần thêm
- **Rủi ro**:
  - **Hồi quy `audit.cjs` / kinh tế**: Nếu `buildDayQueue` gọi `random()` khác đi ở Lv < 50 sẽ lệch seed audit → chỉ nhánh vào logic 5E khi `profile.graduation?.graduated === true`.
  - **Bất khả thi do thiếu nguyên liệu**: Nếu người chơi chọn Món Đại Diện cần `soda` nhưng sáng hôm đó không nhập `soda` → bắt buộc kiểm tra `canMakeRecipe(sigRecipe)` trước khi chèn vào queue.
  - **Đụng `favSlot` / nhiệm vụ `serve_special`**: không ghi đè `favSlot` và không tính đơn 5E là `isCustomMix` trừ khi có mod thật.
- **Test cần thêm**:
  - [docs/graduation-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/graduation-test.cjs): test `pickShiftAppearance()` ở Lv.49 (trả null), Lv.50 đủ nguyên liệu, Lv.50 thiếu nguyên liệu, Lv.50 đổi món/đổi khách đồng hành.
  - [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs): test ca Lv.50 xuất hiện đúng đơn `isHouseSignature` & `isGradPartner`, giao 3⭐ cộng đúng `+6`/`+5` xu, tắt/bật bảng hiệu `#gradSignboard`, và không ảnh hưởng `pendingInviteCustId`.
  - Chạy `node docs/audit.cjs` và `node docs/economy.cjs` để xác nhận không lệch kinh tế.

#### 4. Độ lớn & Ưu tiên
- **Độ lớn**: **M** · **Ưu tiên**: **#3** (chi phí vừa, không đụng migration save, tăng mạnh ý nghĩa chạm đích Lv.50 và chơi tiếp sau Lv.50).

---

### (d) 5C: Làm lại đề `lab` (2 tiêu chí thật + Trang công thức ký tên) và `festival` (dùng cả `pair[0]` & `pair[1]` + Bảng hiệu & Ảnh nhóm)

#### 1. Thiết kế cụ thể & Đối chiếu docs
- **Làm lại 4 đề `lab` (*🧪 Bàn thử vị*, Lv.35)**:
  - **Giữ nguyên 4 mã vòng (`velvet`, `ruby`, `amber`, `spark`)** để tương thích 100% với `workshop.lab.done` của hồ sơ cũ!
  - Mỗi vòng đổi sang **2 tiêu chí biến thể THỰC SỰ khác công thức gốc** (1 topping chưa có ở gốc + 1 yêu cầu lắc/đá khác gốc):
    - `velvet` (gốc `matcha_latte`: 2 đá, `cream`, không lắc) → thêm **Trân châu (`boba`)** + **Lắc 3 nhịp (`reqShake: true`)**.
    - `ruby` (gốc `strawberry_boba`: 2 đá, `boba/cream/berry`, có lắc) → thêm **Cam/Chanh (`citrus`)** + **4 muỗng đá (`reqIce: 4`)** + **Không lắc (`reqShake: false`, `forbidShake: true`)**.
    - `amber` (gốc `taro_latte`: 2 đá, `boba/cream`, không lắc) → thêm **Lát dâu (`berry`)** + **Lắc 3 nhịp (`reqShake: true`)**.
    - `spark` (gốc `ocean_soda`: 4 đá, `citrus`, không lắc) → thêm **Kem tươi (`cream`)** + **2 muỗng đá (`reqIce: 2`)** + **Không lắc**.
  - `choices(r)` tạo 3 phương án phân biệt rõ **cả 2 tiêu chí** (đáp án đúng vs sai tiêu chí 1 vs sai tiêu chí 2). `finish()` chấm đủ `reqTop`, `reqShake`/`forbidShake`, `reqIce` (nếu có).
  - **Phần thưởng "📜 Trang công thức ký tên"**:
    - Sau khi hoàn thành 4/4 `lab`, section `lab` trong `Sổ quán → Chủ đề` hiển thị thẻ **Trang công thức ký tên** in 4 biến thể đã duyệt + ô ký tên ngắn (`maxlength="20"`, mặc định `"Barista Boba Paws"`) + nút **Pha lại miễn phí** từng biến thể từ trang công thức. Không đưa vào menu ngẫu nhiên Sự nghiệp (đúng nguyên tắc [giai-doan-5c.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L17)).
- **Làm lại 4 đề `festival` (*🎉 Lễ hội bạn bè*, Lv.40)**:
  - **Giữ nguyên 4 mã vòng (`duo_cb`, `duo_fb`, `duo_cc`, `duo_bf`)**, sử dụng **CẢ `pair[0]` và `pair[1]`**:
    - **Trong thẻ chọn đề**: hiện 2 chân dung `pair[0]` & `pair[1]` cạnh nhau, gợi ý tách thành 2 câu thoại ngắn rõ nhu cầu từng bạn (bạn 1 quyết định nền/vị chính, bạn 2 quyết định vị phối hoặc bánh ăn kèm).
    - **Trên quầy pha**: khi `privateOrder?.partnerCustomer` (`pair[1]`) có mặt, hiện thêm ảnh khách thứ 2 (`#customerPartnerImg`) đứng cạnh `#customerImg` trong `.customer-box`, cùng biểu cảm/nhún vui khi giao đạt ≥ 2⭐.
    - **Chỉnh `duo_bf` (Gấu Bơ & Cáo Kính)**: hiện đang dùng `mango_tea` (chỉ hợp Cáo Kính, thiếu vị Matcha của Gấu Bơ) → đổi sang `char_capy_yuzu` (`matcha + mango` — hoặc giữ `base` trong `RECIPES`/`CHARACTER_RECIPES`: `matcha + mango` rất hợp cặp Gấu Bơ Matcha + Cáo Kính Đào Cam, kèm `croissant`). *(Lưu ý `choices(r)` phải tìm `base` trong `[...RECIPES, ...CHARACTER_RECIPES, ...TRIPLE_LAYER_RECIPES]`.)*
  - **Phần thưởng "🎪 Bảng hiệu Lễ hội & Ảnh nhóm"**:
    - Sau khi hoàn thành 4/4 `festival`, section `festival` trong `Sổ quán → Chủ đề` hiển thị **Ảnh nhóm Lễ hội 6 nhân vật** (ghép CSS từ 6 `assets/cust_*.png/svg` sẵn có, kiểu Polaroid giống `.tale-print` của 5B).
    - Trên nền quán `.cafe-bg-svg`, khi `workshop.festival.show === true`, hiện **dây cờ & biển gỗ nhỏ `🎉 LỄ HỘI`** treo dưới mái hiên (có thể gỡ/trưng bằng nút sẵn có).
- **Mâu thuẫn / thiếu trong docs**:
  - [giai-doan-5c.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L10) & [L22](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L22): yêu cầu thưởng *"Trang công thức ký tên"* nhưng mục Bản lưu chưa cấp trường lưu tên chữ ký (`labSign`).
  - [giai-doan-5c.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L15) chốt *"Một ca là một đơn riêng"*, chưa làm rõ `festival` là 1 đơn ghép cho 2 khách hay 2 đơn nối tiếp → giữ **1 đơn ghép + 2 khách cùng đứng quầy** là nhất quán nhất với luật 5C và kiến trúc `privateOrder`.

#### 2. File/hàm cần sửa & Save migration
- [js/workshop.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L23-L190):
  - Sửa dữ liệu `series.lab.rounds` và `series.festival.rounds` (thêm `reqIce`, `forbidShake`, `pairHints: [h0, h1]`).
  - Sửa `choices(r)` ([L79–107](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L79-L107)), `ticket(p, key, id, choice)` ([L108–126](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L108-L126)) trả thêm `partnerCustomer`, `reqIce`, `forbidShake`, và `finish()` ([L128–146](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L128-L146)).
  - Thêm `setLabSign(p, name)` (sanitize: trim, bỏ ký tự điều khiển & HTML `<>"&`, cắt 20 ký tự), `replayLab(p, roundId)` (tạo ticket pha lại miễn phí sau khi xong 4/4), và cập nhật `render(p)` vẽ thẻ Trang công thức ký tên + Ảnh nhóm 6 khách.
  - Cập nhật `clean(raw)` ([L50–67](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L50-L67)): thêm `state.labSign`.
- [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L251-L256): thêm `<img class="customer-partner-img" id="customerPartnerImg" hidden alt="" />` trong `.customer-box` và `<g id="festivalBannerSvg" class="decor-layer">` trong `.cafe-bg-svg`.
- [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js):
  - `loadNextCustomer()` ([L2696–2760](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2696-L2760)): hiện/ẩn `#customerPartnerImg` theo `privateOrder?.partnerCustomer`.
  - `applyBranchTheme()` ([L2160–2168](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2160-L2168)): bật/tắt `#festivalBannerSvg` theo `profile.workshop.festival.show`.
  - `journalContent.onclick` ([L6747–6760](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6747-L6760)) / `workshopAction()` ([L5683–5710](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5683-L5710)): xử lý lưu tên ký (`data-lab-sign`) và pha lại biến thể (`data-lab-replay`).
- [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L185-L195), [L2948–2989](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2948-L2989): style `.customer-partner-img`, `.lab-recipe-sheet`, `.festival-group-photo`.
- **Trường save mới**: `profile.workshop.labSign` (`string`, tối đa 20 ký tự, mặc định `''`). Hồ sơ cũ thiếu `labSign` → `clean()` trả `''`, giữ nguyên toàn bộ `done` và `show`.

#### 3. Rủi ro & Test cần thêm
- **Rủi ro**:
  - **XSS khi render tên chữ ký `labSign`**: TUYỆT ĐỐI escape HTML (`& < > " '`) hoặc gán bằng `textContent` sau khi render, không chèn chuỗi thô vào `innerHTML`.
  - **Hẹp màn hình `.customer-box` khi có 2 khách**: trên thiết kế 430px, `.customer-box` rộng ~105px — đặt `#customerPartnerImg` nhỏ hơn 78%, lệch sau bên phải (`z-index: 1`) để không che `.order-ticket` hay thanh `.patience-wrap`.
  - **Tương thích `forbidShake` với `scoreCup` / `serveDrink`**: kiểm tra trong `serveDrink()` rằng khi `order.needsShake === false`, người chơi tự lắc nhầm không bị trừ điểm ở practice thường nhưng bị `workshop.finish()` nhắc rõ ở vòng `ruby`/`spark`.
- **Test cần thêm**:
  - [docs/workshop-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/workshop-test.cjs): assert mọi vòng `lab` đều yêu cầu `reqTop` **KHÔNG** có sẵn trong `base.toppings`; assert `forbidShake` & `reqIce` từ chối khi sai; assert `festival` trả đủ `customer` (`pair[0]`) và `partnerCustomer` (`pair[1]`) khác nhau; test sanitize `labSign` (XSS `<script>`, chuỗi > 20 ký tự).
  - [docs/save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs): round-trip `workshop.labSign` và migrate save không có `labSign`.
  - [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs): kiểm tra `#customerPartnerImg` hiện trong ca `festival` và ẩn khi thoát, kiểm tra Trang công thức ký tên + Ảnh nhóm 6 khách hiển thị và không tràn ngang (`scrollWidth <= clientWidth`).

#### 4. Độ lớn & Ưu tiên
- **Độ lớn**: **M** · **Ưu tiên**: **#4** (khắc phục trọn vẹn điểm lệch thiết kế của 5C, dùng hoàn toàn asset sẵn có).

---

### (e) Điều khiển bàn phím trên desktop + `prefers-reduced-motion` & nút tắt hiệu ứng

#### 1. Thiết kế cụ thể & Đối chiếu docs
- **Điều khiển bàn phím desktop (dùng `KeyboardEvent.code`, KHÔNG dùng `e.key` để tránh hỏng khi bật Telex/VNI)**:
  - `Digit1`–`Digit5` (giữ để rót, thả để dừng): 5 bình nước trên trang khay hiện tại (`#liquidsRow .liquid-btn[0..4]`).
  - `Tab` (hoặc `BracketLeft`/`BracketRight`): chuyển trang Khay bình trà (khi có ≥ 2 khay; tự `stopPouring()` trước khi đổi).
  - `KeyQ`, `KeyW`, `KeyE`, `KeyR`, `KeyT`: thêm 5 topping (`#toppingsRow .top-btn[0..4]`).
  - `KeyZ`, `KeyX`, `KeyC`: thêm bánh ăn kèm (`croissant`, `mochi`, `macaron`) khi `#snackTrayBar` hiển thị.
  - `Space`: Lắc ly (`shakeCup()`).
  - `Enter`: Giao ly (`serveDrink()`).
  - `Backspace`: Đổ bỏ pha lại (`resetCurrentCup()`, chỉ khi không đang rót và `getTotalFill() > 0`).
  - `KeyH`: Mở gợi ý đơn Ẩn Ý (`revealMysteryHint()`).
  - `Escape`: Đóng modal đang mở (trừ khi `adBusy`).
  - **UI**: hiển thị `<kbd class="kbd-hint">` nhỏ ở góc nút **chỉ trong `@media (hover: hover) and (pointer: fine)`** (ẩn 100% trên mobile cảm ứng); thêm 1 mục phím tắt trong `#helpModal`.
- **Tôn trọng `prefers-reduced-motion` & nút tắt hiệu ứng**:
  - **Chế độ**: `profile.settings.reducedMotion` nhận `'auto' | true | false` (mặc định `'auto'`).
    - `'auto'`: tự bật khi `window.matchMedia('(prefers-reduced-motion: reduce)').matches === true`.
    - Người chơi bấm nút mới `#btnToggleMotion` trong `#settingsModal` chuyển đổi rõ giữa `✨ Hiệu ứng: Đầy đủ` (`false`) và `🌿 Hiệu ứng: Giảm` (`true`), đồng thời cập nhật class `.reduced-motion` trên `#gameFrame`.
  - **Hành vi khi giảm hiệu ứng**:
    - **CSS**: tắt toàn bộ `@keyframes` nhấp nháy/rung lắc (`urgentPulse`, `custFidget`, `studioSetAura`, `jarHintGlow`, `trayHintGlow`, `readyGlow`, `heroFloat`, `cupBob`, `custBounce`, `custSip`, `custSad`, `reactBurst`, `popFeed`, `handTapDown`, `handHoldPress`, `stockEmptyPulse`) — thay bằng viền/màu tĩnh rõ nét để **không mất tín hiệu gameplay**.
    - **Canvas & DOM FX**: bỏ tạo `particles`, `ripples`, `bubbles` trong `spawnSplashParticles`/`spawnCrownSplash`/`spawnSparkles`/`drawCupScene`; bỏ `wobbleX`/`wobbleRot` khi lắc ly (giữ nguyên hòa màu `mixProgress` và bộ đếm `LẮC X/3`); rút ngắn/bỏ hiệu ứng bay nhiều đồng xu `fly-coin`. **Giữ nguyên hoàn toàn tốc độ rót `0.38/s` và vạch xanh PERFECT.**
- **Mâu thuẫn / thiếu trong docs**:
  - [danh-gia-game.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/danh-gia-game.md#L107) chỉ ghi tổng quát *"giữ phím để rót, giảm chuyển động và tăng độ dễ đọc"*, chưa định nghĩa sơ đồ phím, chưa lưu ý bộ gõ tiếng Việt và chưa phân định việc tắt hiệu ứng trên Canvas vs CSS.

#### 2. File/hàm cần sửa & Save migration
- [js/save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L56) & [L230–233](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L230-L233):
  - Thêm `reducedMotion: 'auto'` trong `createDefaultState().settings`.
  - Trong `migrateAndSanitize()`: chấp nhận `'auto' | true | false`, mọi giá trị khác (kể cả `undefined` từ hồ sơ cũ) chuẩn hóa về `'auto'`.
- [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L609-L613) & [L630–668](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L630-L668): thêm nút `#btnToggleMotion` trong `#settingsModal` và 1 thẻ `.howto-step` phím tắt trong `#helpModal`.
- [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js):
  - Biến trạng thái `pouringKey = null`, hàm `isReducedMotion()`, `applyMotionPreference()`.
  - `stopPouring()` ([L3207](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3207)): thêm `pouringKey = null`.
  - `renderDispensers()` ([L5546–5606](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5546-L5606)): gắn `<kbd class="kbd-hint">` vào nút bình nước và khay topping.
  - `spawnSplashParticles`/`spawnCrownSplash`/`spawnSparkles`/`drawCupScene`/`serveDrink` ([L1654–1695](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1654-L1695), [L3930–4010](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3930-L4010), [L4293–4475](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4293-L4475)): check `isReducedMotion()`.
  - Khu vực Events ([L6580–6735](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6580-L6735)): thêm `keydown`/`keyup` (chặn `e.repeat`, chặn khi focus nằm trong `input/textarea/select`, chặn khi modal mở hoặc có phím modifier), listener `matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', ...)`, và nút `btnToggleMotion.onclick`.
  - Boot & Import & Reset ([L6912–6950](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6912-L6950), [L7078–7088](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7078-L7088)): gọi `applyMotionPreference()`.
- [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css): thêm `.kbd-hint` trong `@media (hover: hover) and (pointer: fine)` và khối `.reduced-motion` + `@media (prefers-reduced-motion: reduce)`.

#### 3. Rủi ro & Test cần thêm
- **Rủi ro**:
  - **Kẹt phím rót (stuck key)**: người dùng giữ `Digit1` rồi bấm `Alt+Tab`, mở modal, hoặc dùng chuột bấm đổi khay → bắt buộc hủy `pouringKey` và gọi `stopPouring()` ở `blur`, `visibilitychange`, `closeAllModals`, chuyển khay, và khi `keydown` mở modal.
  - **Nhấn `Space`/`Enter` kích hoạt kép nút đang focus**: nếu nút `#btnServe` hoặc `#btnShake` đang có focus trình duyệt mà người dùng bấm `Space`/`Enter`, `keydown` của game lẫn click mặc định của browser đều chạy → bắt buộc `e.preventDefault()` khi game xử lý phím tắt trong phiên chơi!
  - **Nhập mã BP3 hoặc ký tên 5C bị ăn phím**: phải return sớm ngay đầu `keydown` nếu `e.target.closest('input, textarea, select, [contenteditable="true"]')`.
  - **Mobile**: không để `.kbd-hint` hiện trên màn hình cảm ứng (320×568, 390×844).
- **Test cần thêm**:
  - [docs/save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs): sanitize `settings.reducedMotion` (`'auto'`, `true`, `false`, giá trị hỏng → `'auto'`), tương thích save cũ không có khóa này.
  - [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs): hoàn thành trọn 1 ly hoàn toàn bằng `KeyboardEvent` (`Digit1` giữ + `tick` + `keyup`, `KeyQ` đá, `Space` lắc, `Enter` giao); kiểm tra `blur` dừng rót khi đang giữ phím; kiểm tra gõ `Digit1`/`Space` trong `#saveCodeBox` không kích hoạt rót/lắc; kiểm tra nút `#btnToggleMotion` bật `.reduced-motion` và không spawn `particles`.

#### 4. Độ lớn & Ưu tiên
- **Độ lớn**: **M** · **Ưu tiên**: **#5** (rất hữu ích cho desktop & accessibility, nhưng tác động giữ chân dài hạn đứng sau (a)/(c)/(d)).

---

### (f) Sắp lại bố cục các huy hiệu trên `.counter-ledge`

#### 1. Thiết kế cụ thể & Đối chiếu docs
- **Nguyên nhân gốc**: `.game-frame` luôn có chiều rộng thiết kế cố định `430px` (`~424px` lọt lòng), nhưng 8 phần tử con trong `.counter-ledge` ([index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L267-L276)) đang dùng `position: absolute` với tọa độ cứng xung đột nhau:
  - `#projectShowcase` (`left: 8px`) đè `#taleCounter` (`left: 20px` / `.mini left: 38px`).
  - `#gradTrophy` (`left: 50%`) đè thẳng `#soulmateMascotRack` (`left: 142px`, rộng ~125px khi đủ 6 Tri kỷ).
  - `#workshopShowcase` (`right: 48px`) đè `#gardenTray` (`right: 3px`) và sát `.counter-bell` (`right: 18px`).
- **Thiết kế bố cục mới (0 chồng lấn trên cả 320×568, 390×844, 1366×768)**:
  - **Tách nền khỏi hàng huy hiệu**:
    - Giữ `#taleCounter[data-stage="3"]` (khăn trải quầy) phủ nền `position: absolute; inset: auto 0 0 0; height: 16px; z-index: 1`, **nhưng tách ảnh mini `.mini`** (hoặc đổi `#taleCounter` thành chỉ hiển thị khăn ở lớp nền + 1 `<span id="taleBadge">` nằm trong hàng Flex!). Cách sạch nhất không đổi ID: giữ `#taleCounter` ở lớp nền `z-index: 1` chỉ cho khăn stage 3, hoặc dùng Flex trực tiếp trên `.counter-ledge` cho tất cả các huy hiệu và tách `<span id="taleCloth" hidden>` làm lớp khăn nền riêng!
  - **Dùng Flex một hàng gọn gàng trên `.counter-ledge`**:
    - `.counter-ledge`: `display: flex; align-items: flex-end; justify-content: space-between; gap: 3px; padding: 0 28px 3px 6px;` (`padding-right: 28px` chừa chỗ cố định cho `.counter-bell` ở `right: 4px; top: -10px`, `width: 20px`).
    - Tất cả 7 huy hiệu đều chuyển sang `position: relative; left: auto; right: auto; bottom: auto; transform: none; z-index: 3; flex: 0 1 auto; white-space: nowrap;` (những phần tử `hidden` bị `[hidden]{display:none !important}` loại hoàn toàn khỏi luồng Flex → các huy hiệu còn lại tự dàn đều thoáng đẹp!).
    - **Ngân sách chiều rộng tối đa khi bật ĐỦ 8/8 món cuối game (trên `424px` nội bộ)**:
      - `#taleCounter` (stage 1–2: ~42px; stage 3 `.mini`: `width: 42px; height: 26px`)
      - `#studioMascotBadge`: `font-size: 16px` (~20px)
      - `#soulmateMascotRack`: `font-size: 10.5px; gap: 1px; padding: 1px 4px` (6 linh vật ≈ 76px)
      - `#gradTrophy`: `font-size: 10px; padding: 1px 5px` (`🏆 LV.50` ≈ 58px)
      - `#projectShowcase`: `font-size: 10px; gap: 2px; padding: 1px 4px` (4 badge ≈ 72px)
      - `#workshopShowcase`: `font-size: 10.5px; gap: 2px; padding: 1px 4px` (3 icon ≈ 48px)
      - `#gardenTray`: `font-size: 10.5px; padding: 0 4px` (3 icon ≈ 46px)
      - `.counter-bell` (vùng `padding-right: 28px`) + `6 × 3px` gap = **408px ≤ 424px** → còn dư ~16px thở, **0px giao cắt**!
    - **Xóa bỏ rule hack `@media(max-width:390px)`** ở [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L180-L182) vì `.game-frame` scale đồng nhất theo tỷ lệ trên mọi màn hình.
- **Mâu thuẫn / thiếu trong docs**: Các tài liệu 5B/5C/5D/5E đều đặt kỷ vật riêng lên `.counter-ledge` nhưng không có sơ đồ phân vùng chung, dẫn tới chồng lấn khi gom đủ ở cuối game.

#### 2. File/hàm cần sửa & Save migration
- [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L266-L276): thêm `<span id="taleCloth" hidden aria-hidden="true"></span>` (chỉ làm khăn trải nền cho 5B stage 3) trước các huy hiệu trong `.counter-ledge`, giữ nguyên toàn bộ ID hiện có (`#studioMascotBadge`, `#soulmateMascotRack`, `#taleCounter`, `#gardenTray`, `#workshopShowcase`, `#projectShowcase`, `#gradTrophy`) để không vỡ selector/test cũ.
- [js/tales-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L84-L93): trong `counter(p, el)`, nếu có `#taleCloth` thì bật khăn nền khi `r.chapter === 3` và giữ `#taleCounter` chứa đúng huy hiệu/ly mẫu/`.mini` (và vẫn giữ `el.dataset.stage = r.chapter` để tương thích test cũ!).
- [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L180-L184), [L224–231](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L224-L231), [L742–775](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L742-L775), [L2790–2818](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2790-L2818), [L2948–2964](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2948-L2964), [L2991–3012](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2991-L3012), [L3089–3107](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3089-L3107): chuyển `.counter-ledge` sang Flex như thiết kế trên.
- **Trường save mới**: **Không có**.

#### 3. Rủi ro & Test cần thêm
- **Rủi ro**:
  - **Emoji rộng khác nhau giữa Windows/Android/iOS**: một số font hệ thống vẽ emoji rộng hơn 1–2px → giữ `padding` gọn và cho phép `min-width: 0` / font-size linh hoạt, kiểm tra dư ít nhất 12px lề.
  - **Chiều cao `.mini` đè lên chân `.order-ticket` hoặc `.customer-box`**: giới hạn `.mini` cao tối đa `26px`, `bottom: 0`, đặt ngoài vùng `.order-ticket` (bên trái dưới chân khách).
- **Test cần thêm**:
  - [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs): thêm bài **AABB bounding-box overlap check** cho hồ sơ cuối game bật ĐỦ 8 phần tử trên `.counter-ledge`: lấy `getBoundingClientRect()` của từng phần tử hiển thị (`display !== 'none'`), assert mọi cặp `(A, B)` không chồng nhau (`A.right <= B.left + 1 || B.right <= A.left + 1 || A.bottom <= B.top + 1 || B.bottom <= A.top + 1`) và mọi phần tử nằm gọn trong `.counter-ledge` ngang (`el.left >= ledge.left - 1 && el.right <= ledge.right + 1`). Chạy trên cả 3 kích thước `320,568`, `390,844`, `1366,768`.

#### 4. Độ lớn & Ưu tiên
- **Độ lớn**: **S** · **Ưu tiên**: **#1** (sửa nền UI sạch trước mọi tính năng GĐ5 mới, kiểm chứng được tự động bằng bounding-box).

---

## Đề xuất tách thành các task nhỏ độc lập (mỗi task làm & test riêng)

Thứ tự thực thi khuyến nghị (mỗi task tự khép kín, không phụ thuộc chéo hoặc phụ thuộc tối thiểu một chiều):

1. **`feat-ledge` (từ f · S)** — Sắp lại `.counter-ledge` bằng Flex + tách `#taleCloth`
   - *File*: `index.html`, `style.css`, `js/tales-view.js`, `docs/browser-test.cjs`
   - *Test riêng*: chạy `node docs/browser-test.cjs` ở `320,568`, `390,844`, `1366,768` với assert bounding-box không chồng lấn đủ 8 phần tử cuối game.
2. **`feat-goals-5` (từ a · S–M)** — Nâng cấp Next Goal Director nhận biết 5B/5C/5D/5E
   - *File*: `js/goals.js`, `js/game.js` (`runGoalAction`), `docs/goals-test.cjs` (mới), `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/goals-test.cjs docs/progression-test.cjs` + lượt `PROBE_RETENTION=1` của `browser-test.cjs`.
3. **`feat-grad-live` (từ c · M)** — Món Đại Diện Lv.50, Khách Đồng Hành trong ca & Bảng hiệu Lv.50
   - *File*: `js/graduation.js`, `js/game.js`, `index.html`, `style.css`, `docs/graduation-test.cjs`, `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/graduation-test.cjs`, `node docs/audit.cjs`, `node docs/economy.cjs`, `node docs/browser-test.cjs`.
4. **`feat-5c-lab` (từ d1 · S–M)** — Làm lại 4 đề `lab` (2 tiêu chí thực) + Trang công thức ký tên (`labSign`)
   - *File*: `js/workshop.js`, `js/game.js`, `style.css`, `docs/workshop-test.cjs`, `docs/save-test.cjs`, `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/workshop-test.cjs docs/save-test.cjs` + `browser-test.cjs`.
5. **`feat-5c-festival` (từ d2 · S–M)** — Làm lại `festival` (dùng cả `pair[0]` & `pair[1]`) + Bảng hiệu & Ảnh nhóm 6 khách
   - *File*: `js/workshop.js`, `js/game.js`, `index.html`, `style.css`, `docs/workshop-test.cjs`, `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/workshop-test.cjs` + `browser-test.cjs`.
6. **`feat-a11y-motion` (từ e1 · S–M)** — Hỗ trợ `prefers-reduced-motion` + nút tắt/bật hiệu ứng (`settings.reducedMotion`)
   - *File*: `js/save-manager.js`, `js/game.js`, `index.html`, `style.css`, `docs/save-test.cjs`, `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/save-test.cjs` + `browser-test.cjs`.
7. **`feat-keyboard` (từ e2 · S–M)** — Điều khiển bàn phím desktop (giữ `1–5` rót, `Q–T` topping, `Z–C` bánh, `Space` lắc, `Enter` giao)
   - *File*: `js/game.js`, `index.html`, `style.css`, `docs/browser-test.cjs`
   - *Test riêng*: `node docs/browser-test.cjs` (luồng pha hoàn chỉnh bằng bàn phím + test chống kẹt phím khi `blur`/modal/nhập mã BP3).
8. **`feat-5d-svg-preview` (từ b1 · M)** — Vẽ 4 lớp SVG cho dự án 5D trên nền quán, tách khỏi `filter` Studio, đổi màu theo 🎟️ + Xem trước
   - *File*: `js/projects.js`, `js/game.js`, `index.html`, `style.css`, `docs/projects-test.cjs`, `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/projects-test.cjs` + `browser-test.cjs` (3 viewport).
9. **`feat-5d-steps` (từ b2 · M)** — Đổi điều kiện bước 5D sang mục tiêu thực chơi ngắn (2–3 ca/bước) + migration hồ sơ cũ
   - *File*: `js/projects.js`, `js/game.js`, `docs/projects-test.cjs`, `docs/save-test.cjs`, `docs/browser-test.cjs`
   - *Test riêng*: `node --test docs/projects-test.cjs docs/save-test.cjs` + `browser-test.cjs`.
10. **`feat-docs-sync` (S)** — Cập nhật [giai-doan-5c.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md), [giai-doan-5d.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5d.md), [giai-doan-5e.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5e.md) (xóa mục "Chưa làm" đã hoàn thành, ghi nhận trường save mới & kết quả chạy đủ bộ test cuối đợt).
