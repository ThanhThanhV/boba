# Giai đoạn 15: Người mới, hiệu năng và Poki (tq-boba, tq-gentle, tq-text, tq-perf, tq-touch, tq-load, tq-ads)

Nguồn: [../giai-doan-15-tong-quan.md](../giai-doan-15-tong-quan.md) (đánh giá tổng thể và quyết định) và khảo sát lần 12 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task, theo thứ tự trong file này.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh. Không hoàn tác file ngoài phạm vi task.**
  - Sandbox không có mạng. Cần thư viện thì dừng lại và ghi rõ, không tự tìm cách tải.
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- Ở 320×568, 390×844 và 1366×768: màn chơi ca 1, báo cáo ngày và nhập kho không vỡ bố cục. Báo cáo ngày không phải cuộn.
- Chuỗi mới phải có đủ vi và en trong `js/i18n.js`.
- **Phiên bản cache `?v=` không bao giờ giảm.** File nào sửa trong giai đoạn này thì đặt `barista78`.
- Không để lại `console.log`.
- Save cũ không bị đổi tiền, kho hay tiến độ. Giá trị mặc định mới chỉ áp cho hồ sơ mới. Nếu thêm trường save thì phải làm sạch trong `save-manager.js` và có test.
- Không đổi XP, giá Dự án, giá đổi Tem, tiền thuê hay lịch `PACE.v2`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý, đã kiểm chứng trên code:**
- `help.guests` ghi VIP từ Ngày 3, Ẩn Ý từ Ngày 4 ([i18n.js:668, 1981](../../js/i18n.js)), nhưng `PACE.v2` là `vip: 5`, `mystery: 10`.
- Hồ sơ mới có `boba: 0` ([save-manager.js:61](../../js/save-manager.js)). Không có công thức thường nào dùng trân châu mà chỉ cần cà phê, sữa hoặc matcha. Món trân châu sớm nhất cần dâu (Ngày 2).
- `happyTime()` bị gọi ở mọi ly 3⭐ ([game.js:4925](../../js/game.js)).
- `.start-screen.hidden` chỉ đặt `opacity: 0` ([style.css:1617](../../style.css)), animation phía sau vẫn chạy.
- Thời gian kiên nhẫn Ngày 1 là 20 giây gốc ([game.js:1808](../../js/game.js)). Khách vẫn bỏ về được.
- Nút quảng cáo x2 hiện ngay ở báo cáo Ngày 1.

**Đồng ý một phần:**
- Nhập kho Ngày 2: giai đoạn 6 đã có thẻ "Nhập theo gợi ý" một lần bấm. Chỉ sửa nút đóng hộp quy tắc quá nhỏ (gộp vào tq-touch), không viết lại màn nhập kho.
- Giảm dung lượng bản Poki: chỉ bỏ file thừa và preload có chọn lọc. Không gộp hoặc minify JS vì cần thư viện mới và dễ vỡ thứ tự nạp script.
- Ẩn khay topping trống ở ca 1: không làm. Khi có trân châu, số khay trống còn 2/5, chấp nhận được.

**Không đồng ý hoặc để sau:**
- Cho tiêu vé 🎟️ sớm hơn: đã có gợi ý `daily.studioHint`. Dời Studio sẽ đổi kinh tế.
- Hũ tiền boa offline, Chế độ Thư giãn: để giai đoạn sau vì cần đo kinh tế riêng.
- Bố cục desktop 16:9, động tác pha mới, tùy biến chủ quán, biểu cảm Corgi/Capybara: cần art mới.
- Sự kiện theo mùa, bảng xếp hạng online, pha nhiều ly cùng lúc: không làm.

---

## `tq-boba`: có trân châu ngay ca 1

**File:** `js/recipes.js`, `js/save-manager.js`, `js/game.js`, `js/i18n.js` (nếu tên món cần chuỗi), `docs/browser-test.cjs`, `docs/progression-test.cjs`, `docs/audit.cjs` (nếu có số công thức cố định), `index.html` (cache).

**Việc cần làm:**
1. Thêm một công thức thường `boba_milk` ("Sữa Tươi Trân Châu" / "Boba Milk"). Thành phần: `reqLiquids: ['milk']`, `layers: [{ liquid: 'milk', amount: 1.00 }]`, `ice: 2`, `toppings: ['boba']`, `needsShake: false`, `basePrice: 24`, ảnh ly có sẵn. Có đủ `quote`, `riddle` và bản `_en`. Đặt sau 3 món đầu trong `RECIPES` để thứ tự 3 khách đầu Ngày 1 (`iced_coffee`, `bac_xiu`, `matcha_cream`) **không đổi**.
2. Hồ sơ mới: `toppingStock.boba = 3`. Save cũ không bị cộng thêm.
3. Ngày 1 (career, pace v2): khách thứ 4 luôn gọi `boba_milk`, không rơi vào mix, mystery hay critic. Các ngày sau, món này vào nhóm ngẫu nhiên như món thường.
4. Nếu bàn tay hướng dẫn hoặc coach có bước cho topping thì phải trỏ đúng khay trân châu ở ly này. Nếu chưa có thì giữ nguyên.
5. Cập nhật các test đang đếm số công thức (ví dụ `practiceList ... === 18` thành 19) và thêm kiểm tra: hồ sơ mới ngày 1 có đơn thứ 4 là `boba_milk` và kho `boba >= 1`.

**Tiêu chí xong:** Hồ sơ mới Ngày 1 có 4 khách theo thứ tự cà phê đá, bạc xỉu, matcha kem, sữa tươi trân châu. Giao được ly trân châu 3⭐. Save cũ (ví dụ Ngày 12) không đổi kho trân châu.

**Kiểm tra:** `node --test docs/progression-test.cjs docs/save-test.cjs docs/i18n-test.cjs`, `node docs/audit.cjs`, `node docs/browser-test.cjs`

## `tq-gentle`: ca 1 không phạt người mới

**File:** `js/game.js`, `docs/browser-test.cjs`, `index.html` (cache).

**Việc cần làm:**
1. Career, Ngày 1, pace v2 (không áp cho Đua, Thử thách, Tập pha, pace legacy): thanh kiên nhẫn không xuống dưới 15%. Khách không bỏ về. Thưởng tốc độ vẫn mất như cũ khi chậm.
2. Báo cáo cuối Ngày 1 (`dayState.day === 1`): ẩn `#btnDoubleCoinsAd`. Từ Ngày 2 giữ nguyên hành vi cũ, kể cả khi bị chặn quảng cáo hoặc đã nhận.

**Tiêu chí xong:** Giả lập để kiên nhẫn chạy hết ở Ngày 1 thì khách vẫn chờ. Ở Ngày 2 thì khách bỏ về như cũ. Báo cáo Ngày 1 không có nút quảng cáo, Ngày 2 có.

**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/sdk-test.cjs`

## `tq-text`: chữ đúng và không lẫn tiếng Anh viết cứng

**File:** `js/i18n.js`, `js/game.js`, `docs/i18n-test.cjs`, `index.html` (cache).

**Việc cần làm:**
1. `help.guests` (vi và en) phải khớp `PACE.v2`: VIP từ Ngày 5, Ẩn Ý từ Ngày 10. Ưu tiên truyền số ngày qua tham số `{vip}`, `{mystery}` lấy từ `paceDay()` để khỏi lệch lần sau.
2. Đưa vào i18n các chuỗi đang viết cứng trong `game.js`: `🔥 HOT TREND +30%` (~dòng 778), `🎨 MIX`, `👑 VIP ×1.8`, `⭐ SIGNATURE` (~3474–3489), `Barista Lv.`, `MAX Lv.50` (~559–560), `'Schema v'` (~7961). Bản vi dùng tiếng Việt ngắn (ví dụ "🔥 ĐANG HOT +30%", "🎨 MIX RIÊNG", "⭐ ĐẶC TRƯNG"). Giữ `PERFECT!`, `FEVER` làm hiệu ứng.
3. Cài đặt: thay chữ kỹ thuật dễ thấy (`LocalStorage`, `Schema`, `Checksum`, `Base64`) bằng chữ thường ("Lưu trên máy này", "Mã sao lưu"). Giữ tiền tố mã `BP3.` vì là dữ liệu.
4. i18n-test: thêm kiểm tra `help.guests` khớp `PACE.v2` và các khóa mới có đủ vi/en.

**Tiêu chí xong:** Grep `game.js` không còn các chuỗi trên dạng literal hiển thị. Đủ khóa vi/en.

**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/vi-context.cjs`, `node docs/browser-test.cjs`

## `tq-perf`: hiệu năng và âm thanh

**File:** `style.css`, `js/game.js`, `js/audio.js`, `docs/sdk-test.cjs` hoặc `docs/browser-test.cjs`, `index.html` (cache).

**Việc cần làm:**
1. `.start-screen.hidden`: sau khi chuyển cảnh xong thì `visibility: hidden` (dùng `transition` có `visibility` trễ) và dừng animation con (`animation-play-state: paused`). Hiện lại vẫn mượt.
2. `GameSDK.happyTime()`: bỏ lệnh gọi ở mỗi ly 3⭐. Chỉ gọi ở khoảnh khắc đặc biệt: bắt đầu FEVER, lên cấp Barista, xong ca có toàn bộ ly 3⭐, phá kỷ lục Đua. Tối đa 1 lần mỗi ca (trừ lên cấp).
3. `audio.js`: mở khóa `AudioContext` ở `pointerdown`/`keydown` đầu tiên (gọi `resume()` một lần rồi gỡ listener). Nếu nhạc đang bật sẵn thì không chạy `setInterval` khi context còn `suspended`.

**Tiêu chí xong:** Khi đang chơi, phần tử `#startScreen` có `visibility: hidden` tính toán. Một ca 4 ly 3⭐ không có FEVER chỉ gọi `happyTime` nhiều nhất 1 lần. Âm thanh không lỗi trên desktop.

**Kiểm tra:** `node --test docs/sdk-test.cjs`, `node docs/browser-test.cjs`

## `tq-touch`: dễ bấm trên điện thoại

**File:** `style.css`, `index.html`, `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. Ở 320×568, các nút HUD (🎯🏪📖⚙️, nút Đua), nút OK của bong bóng coach và `.restock-tut-close` có vùng bấm thực ít nhất 32×32 px sau khi scale. Nới vùng bấm bằng `::before`/`::after` hoặc padding trong suốt, **không đổi bố cục nhìn thấy**.
2. `#gradSignboard`: chữ `BARISTA LV.50` không tràn khung và không bị `#snackTrayBar` đè (xem `festival_320x568.png`).
3. Điện thoại xoay ngang (chạm được, `vw > vh` và `vh < 500`): hiện lớp nhắc "Xoay dọc để chơi" (vi/en) phủ màn hình, không tạm dừng logic nếu đang ở tiêu đề. Desktop (không chạm) giữ nguyên.
4. browser-test: đo `getBoundingClientRect` vùng bấm ở 320×568 cho các nút trên. Thêm ca 568×320 có giả lập chạm thì thấy lớp nhắc xoay.

**Tiêu chí xong:** Các nút nêu trên có vùng bấm ≥ 32 px ở 320×568. Ảnh chụp 320×568 không tràn chữ. Lớp nhắc xoay chỉ hiện trên thiết bị chạm xoay ngang.

**Kiểm tra:** `node docs/browser-test.cjs` ở 320,568 và 390,844, `node --test docs/i18n-test.cjs`

## `tq-load`: tải nhẹ hơn

**File:** `scripts/build-poki.cjs`, `js/dock-art.js`, `js/game.js` (`preloadCustomerExpressions`), `docs/sdk-test.cjs` hoặc test build nếu có.

**Việc cần làm:**
1. `build-poki.cjs`: không chép `assets/icon-192.png`, `assets/icon-512.png` và bản `apple-touch-icon.png` trùng vào `dist/poki` nếu `index.html` hoặc `manifest.json` của bản Poki không cần. Nếu manifest tham chiếu thì bỏ thẻ manifest trong bản Poki (Poki chạy trong iframe).
2. `DockArt.preload()`: chỉ preload ảnh bình và khay của nguyên liệu đã sở hữu. Ảnh còn lại tải khi mở khóa hoặc khi cần vẽ.
3. `preloadCustomerExpressions()`: bỏ qua khách chưa mở khóa.
4. Build lại bằng `node scripts/build-poki.cjs` và ghi dung lượng trước/sau của `dist/poki` vào mục cuối file này.

**Tiêu chí xong:** Build chạy được. Bản Poki không còn file icon thừa. Ngày 1 không tải ảnh bình/khay/khách chưa mở. Không có ảnh vỡ khi mở khóa nguyên liệu mới.

**Kiểm tra:** `node scripts/build-poki.cjs`, `node --test docs/sdk-test.cjs`, `node docs/browser-test.cjs`

## `tq-ads`: quảng cáo thưởng đúng lúc

**File:** `js/game.js`, `js/i18n.js`, `index.html`, `style.css`, `docs/sdk-test.cjs`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. Đua: khi mất mạng cuối, nếu quảng cáo không bị chặn thì hiện nút "Xem QC để chơi tiếp +1 ❤️". Mỗi lượt Đua chỉ được 1 lần. Kỷ lục và thưởng tính như lượt liền mạch. Bỏ qua hoặc quảng cáo lỗi thì kết thúc như cũ.
2. Quảng cáo `+45🪙` trong Shop: thưởng theo tiến độ, `max(45, round(tiền thuê hiện tại × 2.5))`. Chữ trên nút hiện đúng số.
3. Không thêm quảng cáo trước Ngày 2.

**Tiêu chí xong:** Lượt Đua hồi sinh được một lần rồi không hiện nút nữa. Khi `adBlocked` thì nút ẩn. Số thưởng Shop đúng công thức.

**Kiểm tra:** `node --test docs/sdk-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs`

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs`, `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`

## Ghi chú kết quả

- `tq-load` — Tổng dung lượng chưa nén của `dist/poki` giảm từ 4.062.053 byte (81 tệp) xuống 3.828.222 byte (76 tệp), tiết kiệm 233.831 byte (5,76%). Cả hai lần đều đo sau khi chạy `node scripts/build-poki.cjs`.

- Tech lead, 2027-01-01: cả 7 task đạt review. Sửa 2 vòng: `tq-perf` (khôi phục `resume()` trong `ensureCtx` cho iOS; thêm `happyTime` vào stub GameSDK của `journey-balance.cjs`). Bộ test đầy đủ: unit 139/139 (1 skip là Chrome), audit PASS, journey-balance PASS, vi-context PASS, build Poki PASS (3.829.430 byte), browser-test PASS 1.309 kiểm tra ở 390×844.
- `tq-load` làm thêm ngoài plan: khay topping hết hàng hiện biểu tượng thay ảnh khay cho tới khi nhập hàng. Cần xem bằng mắt.
