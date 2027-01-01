# Giai đoạn 18: Tối giản chữ — ít chữ mà vẫn hiểu, vẫn muốn chơi

Nguồn: khảo sát lần 15 của Gemini trong [research.md](research.md) (câu hỏi ở [agy-gd18.txt](agy-gd18.txt)). Số liệu đo của tech lead: bảng vi có 1412 khóa, 9727 từ. Plan giai đoạn 17 lưu tại [plan-gd17.md](plan-gd17.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

Thứ tự làm: A (màn pha chế) → B (coach) → C (màn lặp lại mỗi ngày) → D (chữ tham khảo) → E (chốt giới hạn bằng test).

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh. Không hoàn tác file ngoài phạm vi task.**
  - Sandbox không có mạng. Cần thư viện khác thì dừng lại và ghi rõ.
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Nguyên tắc tối giản (áp dụng cho mọi task)

1. **Giới hạn chữ** (đếm từ, bỏ emoji và `{biến}`): nút ≤ 3 từ; toast ≤ 6 từ; bong bóng coach ≤ 8 từ; dòng hướng dẫn trên màn pha (`guide.*`) ≤ 7 từ; dòng báo cáo/thông báo ≤ 8 từ; mô tả món trong cửa hàng ≤ 8 từ hoặc dạng icon + số.
2. **Một chỉ dẫn mỗi lúc:** bàn tay `#tutPointer` đang hiện thì không hiện thêm chữ giải thích cùng việc đó.
3. **Không lặp điều chip/icon đã nói.**
4. **Số + icon thay câu** khi nghĩa không mất (ví dụ `🧊 ×2`, `🏠 22🪙/tối`, `❄️ 4N · kho 15`).
5. **Luật dài nằm sau nút `?`** (bấm mới mở), không đặt đoạn văn ở đầu màn.
6. **Chỉ dạy khi cần:** bỏ bong bóng giới thiệu nút đã tự rõ; giữ bong bóng cho việc có rủi ro mất tiền/thua.
7. Bản vi và en cùng được rút gọn; bản vi thuần Việt.

## Ràng buộc chung

- **Không xóa tính năng, không đổi kinh tế** (giá, XP, tiền thuê, ngưỡng sao, lịch `PACE.v2`). `journey-balance.cjs`, `audit.cjs`, `economy.cjs` phải giữ kết quả giai đoạn 17 (stamps 103.10, xpPercent 7.68; career 486→492/phút; endless 581→418).
- **Không cắt:** câu đố Khách Ẩn Ý (`riddle`), cảnh báo mất save/tiền lớn (`save.*` xác nhận, `stock.cartOver`, `proj.confirm`, `settings.cozyHelp`), câu thoại `voice.*`, truyện `tale.*`/`story.*`/`letter.*`.
- Khóa i18n bị thay thì sửa giá trị, không đổi tên khóa trừ khi cần; khóa không còn dùng thì xóa cả vi và en.
- Ở 320×568, 390×844, 1366×768 không vỡ bố cục. **Phiên bản cache `?v=` không bao giờ giảm**: file nào sửa thì đặt `barista81`.
- Test đang kiểm tra nguyên văn chuỗi cũ thì sửa test theo `t(key)` thay vì chuỗi cứng.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng):**
- Màn pha đang nói một việc hai lần: phiếu order vừa có chip vừa có câu `orderQuote`; `#pourGuide` hiện 2 dòng trong khi bàn tay đã chỉ bình (ảnh [ui-shots-gd18/day1_390x844.png](ui-shots-gd18/day1_390x844.png)).
- Toast và `guide.*` quá dài so với thời gian hiện (toast ~0,95 s).
- Tắt 12 coach giới thiệu nút hiển nhiên; rút ngắn coach còn lại.
- Nhập kho: hộp quy tắc luôn mở đầu modal, `stock.draftHint` thừa, tiêu đề mục dài.
- Báo cáo ngày: Ngày 2 ghép 36 từ văn xuôi (`report.custom` + `report.rentTomorrow`), `report.firstPace` lặp `dayUnlockNews`.
- Đoạn luật đầu tab Sổ quán / R&D / Dự án / Luyện pha / Thử thách và `#helpModal` nên thành nút `?` + dòng icon.
- Dặn riêng và số tầng dạy bằng chip (đánh dấu chip bị đổi, số thứ tự tầng) thay vì câu trong ngoặc.
- Giữ nguyên câu đố, cảnh báo save/tiền lớn, `voice`, truyện.

**Không đồng ý / để sau:**
- **Xóa `start.welcome`:** lúc chạy, thẻ này đã bị thay bằng "Ngày 1 · Lv.1 · 30🪙" (xem ảnh), người chơi không thấy câu chào. Không cần làm.
- **Đổi nhãn khay "Bình ủ trà" thành "Nước":** "Nước" dễ hiểu nhầm là nước lọc. Dùng `🫖 Đồ uống` / `🫖 Drinks`.
- **Mũi tên lắc vẽ trên canvas, bàn tay chỉ Khay 2 / bánh (việc L của Gemini):** để giai đoạn sau. Giai đoạn này chỉ làm phần chip vì rẻ và bỏ được nhiều chữ nhất.
- **Đổi toàn bộ mô tả cửa hàng sang ký hiệu:** chỉ làm cho Thiết bị, Chi nhánh, Vị mới, Thời tiết (người mới gặp sớm). Studio/Dự án để nguyên vì đã nằm sâu.

---

## Nhóm A · Màn pha chế (chiếm phần lớn thời gian chơi)

### `p18-play`: màn pha chỉ còn chip, bàn tay và số

**File:** `js/game.js`, `js/i18n.js`, `index.html`, `style.css`, `docs/browser-test.cjs`, `docs/i18n-test.cjs` (nếu kiểm tra chuỗi).

1. `#orderQuote`: ẩn ở đơn thường. Chỉ hiện ở Khách Ẩn Ý (riddle), Nhà phê bình, lượt ghé đặc biệt (tốt nghiệp/đối tác/lễ hội nếu có), chế độ Suy luận. Đơn dặn riêng vẫn hiện ghi chú **cho tới khi `p18-chips` xong** (task đó sẽ ẩn nốt).
2. `#pourGuide`: khi `#tutPointer` đang hiện thì ẩn hẳn (không hiện 2 lớp chỉ dẫn). Chỉ hiện khi cần (thiếu < 95%, hết hàng, lắc, topping cần chọn, khay 2) và mỗi lần chỉ **1 dòng**.
3. Rút chuỗi theo nguyên tắc (≤ 7 từ cho `guide.*`, ≤ 6 từ cho toast `play.*` hay gặp). Tối thiểu các khóa: `guide.pour`, `guide.more`, `guide.out`, `guide.short`, `guide.tapShake`, `guide.new` (và các `guide.*` khác đang > 7 từ), `play.fillMore`, `play.discard`, `play.refunded`, `play.quest`, `play.daily`, `play.repair`, `play.creamFirst`. Có thể dùng đề xuất ở mục 3 khảo sát lần 15.
4. Dock: `tray.fill`/`tray.percent` → `💧 {n}%`; `tray.ice`/`tray.scoop(s)` → `🧊 ×{n}`; `tray.drinks` → `🫖 Đồ uống` / `🫖 Drinks`; `tray.toppings` → `🧋 Topping` / `🧋 Toppings`; `check.ice` bỏ chữ "Đá"/"Ice" thừa khi đã có icon.
5. Nút Pha lại: bỏ phụ đề `(Đổ bỏ)` (`cup.discard`), giữ `🗑️ Pha lại` / `🗑️ Remake`.

**Tiêu chí xong:** ở đơn thường Ngày 1, ngoài chip/số/tên món chỉ còn tối đa 1 dòng chỉ dẫn ≤ 7 từ; không còn hai lớp chỉ dẫn cùng lúc; mọi toast `play.*` đã sửa ≤ 6 từ (vi và en).
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`, `node docs/vi-context.cjs`

### `p18-chips`: dạy bằng chip thay câu

**File:** `js/game.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`.

1. Đơn dặn riêng: chip bị đổi so với công thức gốc được đánh dấu — thêm topping: chip có viền tím và dấu `+`; bỏ topping: chip gạch ngang mờ; đổi số đá: chip đá có `▲`/`▼` (hoặc `🚫🧊` khi không đá). Sau đó ẩn ghi chú chữ (`order.notes`) ở đơn dặn riêng; giữ `aria-label` đọc được nội dung.
2. Món nhiều tầng: chip chất lỏng có số thứ tự `①②③` theo thứ tự rót từ dưới lên; dòng `guide.layer` (nếu có) rút ≤ 5 từ hoặc bỏ nếu chip đã đủ.
3. Nguyên liệu thiếu trong kho: chip đó chuyển nền đỏ nhạt + `✕`; thiếu topping nhưng vẫn giao được thì viền vàng `⚠️`.
4. Chip mới không làm phiếu order cao hơn ở 320×568 (dùng cơ chế thu gọn có sẵn `fitOrderTicket`).

**Tiêu chí xong:** đơn dặn riêng và món nhiều tầng hiểu được chỉ bằng chip, không còn câu ghi chú trong ngoặc; phiếu không tràn ở 320×568.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`

---

## Nhóm B · Bong bóng hướng dẫn

### `p18-coach`: bỏ coach hiển nhiên, rút coach còn lại

**File:** `js/coach.js`, `js/i18n.js`, `index.html` (cache), `docs/browser-test.cjs`, `docs/save-test.cjs` (nếu cần).

1. Đặt `enabled: false` cho: `shop`, `quests`, `recipes`, `checkin`, `modes`, `daily_tab`, `journal`, `themes`, `practice`, `endless`, `shop_decor`, `shop_branches`. Không xóa cờ trong save. Nút liên quan vẫn có hiệu ứng `.just-unlocked` như hiện tại (kiểm tra còn hoạt động).
2. Rút mọi coach còn bật còn ≤ 8 từ (vi và en), ví dụ `quick_restock`: "⚡ Bấm gợi ý rồi Mở Quán" / "⚡ Quick fill, then Open"; `mystery_hint`: "🕵️ Tự đoán +15🪙 · Gợi ý −5🪙" / "🕵️ Guess +15🪙 · Hint −5🪙".
3. Sửa `testCoachA`/`testCoachB` và các test khác theo danh sách coach mới.

**Tiêu chí xong:** không còn 12 coach trên; mọi `coach.*` đang bật ≤ 8 từ; save cũ có cờ coach vẫn nạp được.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/save-test.cjs docs/i18n-test.cjs`

---

## Nhóm C · Màn lặp lại mỗi ngày

### `p18-restock`: nhập kho gọn

**File:** `index.html`, `js/game.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`.

1. Thay hộp `#restockTutBox` bằng nút tròn `?` cạnh tiêu đề nhập kho; bấm mở popover 3 chip: `🧴 3 ngày · 🧋 1 ngày · 🔒 Khóa trong ca` (vi/en). Không tự mở. Giữ `#btnDismissRestockTut` hoặc thay bằng nút đóng popover; cập nhật test theo.
2. Xóa `stock.draftHint` (nút Mở Quán đã ghi số tiền).
3. Tiêu đề mục dạng icon + số: `stock.liquids`, `stock.tops`, `stock.pastries`, `stock.ads` (ví dụ `🧴 Đồ uống · {n}N`, `✨ Topping · 1N (🧊 miễn phí)`).
4. Thẻ gợi ý: nút `⚡ Gợi ý · {n} 🪙` / `⚡ Quick fill · {n} 🪙`; dòng phụ dạng icon/số (`👤 4–5 · 🪙 còn 60 · 🏠 22`). Rút `stock.emergency`, `plan.short`, `plan.ready`, `stock.blocked` ≤ 8 từ.
5. Dự báo (Ngày 4+): chỉ giữ `👤 {range} · 🪙 {coins}`; `plan.note` và phần giải thích dài đưa vào nút `?`.

**Tiêu chí xong:** Ngày 2 nhập kho không còn đoạn văn nào > 8 từ hiện sẵn; vẫn 2 lần bấm; Ngày 4+ danh sách đầy đủ vẫn dùng được.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`

### `p18-report`: báo cáo ngày và thanh mục tiêu gọn

**File:** `js/game.js`, `js/goals.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`, `docs/i18n-test.cjs`, `docs/progression-test.cjs` (nếu kiểm tra chữ).

1. Bỏ `report.firstPace` khỏi báo cáo (đã có dòng hé lộ ngày mai). Kiểm tra `report.first` (legacy) chỉ còn ≤ 8 từ.
2. Rút ≤ 8 từ, dạng icon: `report.custom` ("📝 Mai: khách dặn riêng"), `report.rentTomorrow` ("🏠 Từ mai thuê {n}🪙/tối"), `report.vip`, `report.mystery`, `report.shop`, `report.repair`, `report.day2Preview` (giữ placeholder `{label}` mà i18n-test kiểm tra). Khi có nhiều dòng thông báo, mỗi dòng một chip, không ghép thành đoạn.
3. `report.next` bỏ tiền tố "Mục tiêu chính:" → `🎯 {goal} →`. `goal.*` dài (vd `goal.daily`, `goal.rnd`, `goal.studio`) rút ≤ 6 từ.
4. Báo cáo ở 390×844 vẫn không phải cuộn.

**Tiêu chí xong:** mọi dòng hiện sẵn trên báo cáo ngày ≤ 8 từ; không còn đoạn ghép 2 câu.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs docs/progression-test.cjs`

---

## Nhóm D · Chữ tham khảo

### `p18-help`: nút `?` cho luật dài, hướng dẫn thành dòng icon

**File:** `index.html`, `js/game.js`, `js/journal-view.js`, `js/workshop.js`, `js/projects.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`, `docs/i18n-test.cjs`.

1. Viết một helper dùng chung: nút `?` nhỏ cạnh tiêu đề, bấm để hiện/ẩn khối luật (mặc định ẩn, `aria-expanded`).
2. Áp dụng cho các đoạn luật đầu màn: `week.rules`, `invite.rules`, `stats.costs`, `trip.rules`, `ws.intro`, `proj.lockedInfo`, `proj.intro`, `lab.how`, `practice.rules`, `challenge.rules` (khóa nào không tồn tại thì bỏ qua, ghi lại).
3. `#helpModal`: thay 5 đoạn (`help.line`, `help.tray`, `help.guests`, `help.rush`, `help.expiry`) bằng 5 dòng icon, mỗi dòng ≤ 8 từ. `help.guests` phải giữ placeholder `{vip}` và `{mystery}` (i18n-test kiểm tra).

**Tiêu chí xong:** không còn đoạn luật > 8 từ hiện sẵn ở đầu các màn trên; bấm `?` vẫn đọc được luật.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs docs/projects-test.cjs docs/workshop-test.cjs`, `node docs/vi-context.cjs`

### `p18-shop`: mô tả cửa hàng và thời tiết dạng icon + số

**File:** `js/recipes.js`, `js/i18n.js`, `js/game.js` (nếu mô tả ghép trong code), `docs/i18n-test.cjs`, `docs/browser-test.cjs`.

1. Mô tả Thiết bị (mỗi cấp), Chi nhánh, Vị mới (`desc`) và Thời tiết dạng icon + số, ≤ 8 từ, giữ đủ `*_en` (i18n-test kiểm tra đồng bộ). Ví dụ `❄️ HSD 4N · kho 15` / `❄️ 4d shelf · 15 cap`.
2. Không đổi con số nào (chỉ đổi cách viết).

**Tiêu chí xong:** mọi mô tả trên ≤ 8 từ; số liệu trong mô tả khớp dữ liệu thật.
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs`, `node docs/audit.cjs`

---

## Nhóm E · Chốt giới hạn

### `p18-limit`: test giữ chữ luôn ngắn

**File:** `docs/i18n-test.cjs`, và `js/i18n.js` nếu còn khóa vượt giới hạn.

1. Thêm test đếm từ (bỏ emoji, thẻ HTML, `{biến}`) cho cả vi và en: `coach.*` đang bật ≤ 8; `guide.*` ≤ 7; toast `play.*` ≤ 6 (trừ khóa được liệt kê ngoại lệ có lý do); `report.*` hiện trên báo cáo ≤ 8; `tray.*` ≤ 3; `help.*` ≤ 8. Danh sách ngoại lệ ghi rõ trong test (ví dụ khóa dùng trong màn tham khảo sau `?`).
2. Sửa các khóa còn vượt.

**Tiêu chí xong:** test mới đạt; không có ngoại lệ nào chưa có lý do.
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/vi-context.cjs`

---

## Đo lại (tech lead làm ở cuối)

Đếm lại số từ bảng vi theo nhóm (cùng script đã dùng khi khảo sát) và chụp lại màn Ngày 1, báo cáo ngày, nhập kho Ngày 2 để so trước/sau.

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768), `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`

## Ghi chú kết quả

- **Người viết code:** lệnh `codex exec` cho `p18-play` lỗi 401 `token_revoked` (refresh token bị thu hồi). Người dùng yêu cầu Claude viết code thay Codex trong phiên này, nên cả 8 task do Claude viết, không commit.
- **Đã làm đủ 8 task.** Lệch plan:
  - `p18-play`: khi có bàn tay chỉ dẫn, dòng "✨ Mới!" vẫn giữ (thay cho dòng bước). Không có bàn tay, hoặc đang thiếu hàng, thì vẫn hiện 2 dòng như cũ. Ly đầu tiên Ngày 1 không hiện "✨ Mới!".
  - `p18-help`: `lab.how`, `practice.rules`, `challenge.rules` đã đủ ngắn (≤ 8 từ) nên hiện thẳng, không cần nút `?`. `proj.intro` giữ số dư; phần luật chuyển sang khóa mới `proj.rules` nằm sau `❔ Luật`. `invite.rules` còn `💌 n/total · giá thiệp`; hướng dẫn nằm sau `❔`.
  - Sửa thêm lỗi có sẵn: khóa `plan.left`/`plan.buy`/`plan.quick` bị trùng, khiến tiêu đề cột dự báo hiện nguyên `{n}`. Đã tách thành `plan.colLeft`/`plan.colBuy`.
- **Số từ bảng vi** (cùng cách đếm với test p18-limit, bỏ emoji/HTML/{biến}): 8353 → 7475. Theo nhóm: guide 184→99, coach 498→257, help 258→106, report 286→174, play 205→139, stock 321→244, plan 134→93. Mô tả trong `recipes.js`: 465→333.
- **Bộ test đầy đủ:** unit 156 (155 pass, 1 skip); browser PASS 1447 (390×844), 1449 (320×568), 1446 (1366×768: lần đầu lỗi test chập chờn `title hidden and paused after fade` từ giai đoạn 17, chạy lại 2 lần đều qua); audit PASS; journey stamps 103.1, xp 7.68; economy career 486→492, endless 581→418; vi-context OK; build 1.756.001 byte, 73 file.
