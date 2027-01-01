# Giai đoạn 20: Sửa lỗi thấy được trong ảnh thật, dọn chữ lặp, ổn định bộ test

Nguồn: khảo sát lần 17 của Gemini trong [research.md](research.md) (câu hỏi ở [agy-gd20.txt](agy-gd20.txt)), dựa trên 10 ảnh chụp thật ở [ui-shots-gd20/](ui-shots-gd20/). Ảnh do script dựng cảnh [scenes.cjs](scenes.cjs) của tech lead chụp, không cần sửa code game. Plan giai đoạn 19 lưu tại [plan-gd19.md](plan-gd19.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task, theo thứ tự bên dưới.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh.**
- **Tech lead (Claude):** review diff, chạy test liên quan và chụp lại ảnh sau mỗi task; sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- **Không đổi kinh tế, không sửa logic ngày trong `js/game.js`.** Việc cố định ngày chỉ làm trong sandbox `vm` của script mô phỏng.
- **Không ẩn cảnh báo ngoại lệ** trong nhập kho (`⚠️ Còn 1 ngày`, `HẾT HÀNG`, `Chưa nhập`) và giá bán bánh.
- **Thời tiết không chuyển sang chỉ icon vị.** Người mới cần tên vị.
- **Không xóa entry trong `CoachGuide.MARKS`**, không đổi cấu trúc save.
- **Test không được "né" lỗi:** vẫn kiểm `visibility` và `animationPlayState` thật ở test màn tiêu đề.
- Test giới hạn từ của giai đoạn 18 (`i18n-test`) vẫn phải đạt. Khóa i18n không còn dùng thì xóa cả vi và en.
- 320×568, 390×844, 1366×768 không vỡ bố cục. **Cache `?v=` file nào sửa thì đặt `barista83`**, không bao giờ giảm.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng trong ảnh hoặc code):**
- Thẻ quà điểm danh ở màn tiêu đề bị ép mỗi dòng một chữ, do `.btn-main { width:100% }` mà `.start-today-claim` thiếu `width:auto` (ảnh mystery/shake bản đầu, tech lead phát hiện).
- Bàn tay trỏ `#btnTrash` che chữ GIAO LY ([trash_390x844.png](ui-shots-gd20/trash_390x844.png)).
- Nhập kho lặp `HSD: 3 ngày`, `Dùng hôm nay`, `Tồn kho:`, `Sẵn có:` dù tiêu đề mục đã ghi; dòng thời tiết rớt một chữ ([restock4_390x844.png](ui-shots-gd20/restock4_390x844.png)).
- Cửa hàng: `(Lv.0/5)` rớt dòng không đều, dòng bảo trì rớt chữ `ly).` ([shop3_390x844.png](ui-shots-gd20/shop3_390x844.png)).
- Mô phỏng kinh tế phụ thuộc ngày: `todayIsoDate()` dùng `new Date()` (`js/game.js:2241`), `dailyHotRecipe()` dùng ngày đó để chọn món hot cho hàng chờ (`js/game.js:3052`). Hai script mô phỏng mới giả lập `Math.random`, chưa giả lập `Date`.
- Test `title hidden and paused after fade` chờ bằng vòng `delay(25)` giới hạn 1,5 s (`docs/browser-test.cjs:1948`), dễ hụt ở 1366×768.

**Không đồng ý / để sau:**
- **Chip `🕵️ +15🪙` trông giống nút:** chỉ đổi kiểu cho khác nút gợi ý (nền trong suốt, không viền nổi), gộp vào `p20-hand-trash` vì cùng là chỉnh hiển thị nhỏ. Không đổi bố cục.
- **Khay Kem tươi sáng cùng lúc với nút LẮC; chip ② vẫn sáng khi ly đã tràn; dòng "Nhận quà" lặp trên báo cáo:** để sau. Đều không sai luật, và sửa dễ gây hồi quy test.
- **Bàn tay trỏ ngang bằng cách xoay SVG:** đồng ý hướng làm, nhưng tiêu chí xong đo bằng vị trí (không đè `#btnServe`, nằm trong khung); tech lead chụp ảnh xác nhận hướng ngón tay.

---

## Thứ tự task

### `p20-title-gift`: sửa thẻ quà điểm danh ở màn tiêu đề

**File:** `style.css`, `index.html` (cache), `docs/browser-test.cjs`.

1. `.start-today-claim`: thêm `width: auto; white-space: nowrap;`. `.start-today-row span`: `flex: 1 1 auto; min-width: 0; text-align: left;`.
2. Bỏ rule trùng `#dayModal .start-today-claim { width:auto; }` nếu không còn cần.
3. Thêm test: khi thẻ quà hiện ở màn tiêu đề, nút `#btnStartCheckin` rộng dưới 45% hàng, không đè chữ, chữ tối đa 2 dòng.

**Tiêu chí xong:** ở 3 kích thước, thẻ quà đọc được trên 1–2 dòng; báo cáo ngày giữ nguyên bố cục.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `VIEWPORT=1366,768 node docs/browser-test.cjs`

### `p20-hand-trash`: bàn tay không che nút GIAO LY

**File:** `js/game.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`.

1. Khi bàn tay trỏ `#btnTrash` hoặc `#btnOutOfStock`: trỏ ngang từ bên trái nút (class `point-right`), có bản tĩnh cho reduced motion.
2. Dùng cỡ tay nhỏ (như `.on-lid`) cho `.tray-tab` và `.snack-btn`, đầu ngón không đè chữ `Khay 2`.
3. Chip thưởng `🕵️ +15🪙` ở đơn Ẩn Ý đổi kiểu để không giống nút bấm.
4. Thêm test: khi trỏ `#btnTrash` / `#btnOutOfStock`, khung `#tutPointer` không giao với `#btnServe` và nằm trọn trong `#gameFrame`; các check `pointsAt()` cũ vẫn đạt.

**Tiêu chí xong:** ảnh `trash` thấy rõ chữ GIAO LY; test mới đạt ở 320×568 và 390×844.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`

### `p20-restock-clean`: nhập kho bỏ chữ lặp

**File:** `js/game.js`, `js/i18n.js`, `js/recipes.js`, `index.html` (cache), `docs/browser-test.cjs`.

1. Thời tiết: bỏ tiền tố `Thời tiết (...):`, hiện `☀️ Nắng Đẹp · {mô tả}`; rút nhẹ mô tả nhưng giữ tên vị. Xóa `stock.weather` nếu không còn dùng.
2. Đồ uống: chỉ hiện pill HSD khi có ngoại lệ (hết hàng, còn 1 ngày, còn ít hơn HSD chuẩn).
3. Topping: bỏ pill `Dùng hôm nay` khi có hàng (xóa `stock.today` nếu không còn dùng); vẫn hiện `Chưa nhập` khi trống.
4. Bỏ tiền tố `Tồn kho:` / `Sẵn có:` / `Trong tủ:` (`stock.cups`, `stock.portions`, `stock.case` thành dạng `<b>4.0</b>/12 ly`); rút `stock.days`, `stock.last`, `stock.sell`.
5. Thêm test: lô còn đủ HSD không có pill; lô còn 1 ngày có pill cảnh báo; topping có hàng không có `Dùng hôm nay`.

**Tiêu chí xong:** nhập kho Ngày 4 không còn chữ lặp ở trạng thái bình thường; cảnh báo ngoại lệ vẫn hiện.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`, `node docs/vi-context.cjs`, `node docs/audit.cjs`

### `p20-shop-gear`: thanh nấc cấp thiết bị, dòng bảo trì gọn

**File:** `js/game.js`, `js/i18n.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`.

1. Bỏ `(Lv.x/5)` khỏi tên thiết bị; thêm `.equip-pips` 5 nấc (3 thường + 2 Bậc Thầy tách nhóm, khóa trước Lv.12), `aria-label="Lv.x/5"`.
2. Rút `gear.condition`, `gear.stable`, `gear.weak`, `gear.worn` để dòng bảo trì vừa 1 dòng ở 390×844.
3. Thêm test: đủ 5 nấc, số nấc sáng bằng cấp hiện tại, tên không còn `(Lv.`; giá mua thường và Bậc Thầy không đổi.

**Tiêu chí xong:** tab Thiết bị gọn, tiến trình 3+2 nhìn là hiểu; mua nâng cấp như cũ.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`, `node docs/audit.cjs`

### `p20-test-stable`: cố định ngày trong mô phỏng, sửa test chập chờn

**File:** `docs/economy.cjs`, `docs/journey-balance.cjs`, `docs/browser-test.cjs`. **Không sửa `js/`.**

1. Đưa `Date` cố định vào `env` của `vm.runInNewContext` trong 2 script (mặc định `2027-01-01` lúc 12:00 giờ địa phương, cho đổi bằng biến `SIM_DATE`), kèm một kiểm tra `todayIsoDate()` trả đúng ngày đó.
2. Test `title hidden and paused after fade`: chờ 1 frame rồi `finish()` transition qua `getAnimations()`, vẫn kiểm `visibility === 'hidden'` và `animationPlayState === 'paused'`.

**Tiêu chí xong:** `economy.cjs` ra career 486→492, endless 581→418; `journey-balance.cjs` ra stamps 103.1, xp ≈ 7.68 — chạy ngày nào cũng vậy; đặt `SIM_DATE` khác thì số đổi (chứng minh hook chạy thật); test màn tiêu đề đạt 3 lần liên tiếp ở 1366×768.
**Kiểm tra:** `node docs/economy.cjs`, `node docs/journey-balance.cjs`, `SIM_DATE=2027-01-02 node docs/economy.cjs`, `VIEWPORT=1366,768 node docs/browser-test.cjs`

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768), `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`. Chụp lại toàn bộ cảnh bằng `docs/agent/scenes.cjs` để so trước/sau, thêm cảnh màn tiêu đề Ngày 2 có thẻ quà.

## Ghi chú kết quả

- **Người viết code:** Codex, mỗi lần một task theo thứ tự. Tech lead review diff, chạy test liên quan và chụp lại ảnh sau mỗi task.
- **Sửa sau review (vòng 1):**
  - `p20-hand-trash`: vòng gợn sóng của bàn tay trỏ ngang nằm lệch dưới nút Pha lại; đã dời ra đầu ngón tay (chỉ sửa CSS).
  - `p20-restock-clean`: nhãn ngoại lệ `stock.days` bị rút thành `{n} ngày` dễ hiểu nhầm; đổi thành `Còn {n} ngày` / `{n}d left`.
- **Ảnh sau khi sửa:** [ui-shots-gd20/after/](ui-shots-gd20/after/) ở 390×844 và 320×568, thêm cảnh màn tiêu đề (`title2`).
- **Bộ test đầy đủ:** unit 156 (155 pass, 1 skip); browser PASS 1551 (390×844), 1550 (320×568), 1547 (1366×768, lần đầu đã qua); audit PASS; vi-context OK; build 1.761.724 byte, 73 file.
- **Kinh tế** (đã cố định ngày mô phỏng 2027-01-01): journey stamps 103.1, xp 7.68; economy career 486→492, endless 581→418. Trùng mốc giai đoạn 18. `SIM_DATE=2027-01-02` cho career 483→488, chứng tỏ cơ chế cố định ngày hoạt động.
- **Còn thấy trong ảnh (để sau):** dòng "🔜 Ngày mai: …" ở màn tiêu đề có thể rớt một chữ khi danh sách dài (ví dụ "Trà Đào Cam").
