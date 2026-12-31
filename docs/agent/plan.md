# Đợt hướng dẫn người mới: mọi nút là một tính năng (hd-*)

Nguồn: yêu cầu của chủ dự án ngày 2026-12-31 ("mọi button trên màn hình đều là tính năng, đều cần hướng dẫn cụ thể cho người mới; tech lead toàn quyền sắp xếp lịch mở"), khảo sát lần 3 và lần 4 của Gemini trong [research.md](research.md), và kiểm chứng trên code của tech lead (Claude).
Nhánh gốc `nguoi-moi-onboarding` (commit `e03a50c`). Làm thẳng trên nhánh này, không tạo nhánh hay worktree.
**Lộ trình đã chốt nằm ở [../lo-trinh-mo-khoa-va-huong-dan.md](../lo-trinh-mo-khoa-va-huong-dan.md).** Đó là nguồn chuẩn cho lịch mở, id coach và câu chữ vi/en.
Plan sửa nhanh `nk-forecast` và `nk-tip` (chưa làm) được thay hoàn toàn bằng `hd-core`.

**Mốc test ban đầu (tech lead chạy):** `node --test docs/*-test.cjs` cho 107 đạt, 1 bỏ qua. `audit`, `economy`, `journey-balance` đạt. Chrome 390×844 đạt 856 kiểm tra.

## Phân vai

- **Gemini viết code** thay Codex (Codex hết token). Mỗi lần chỉ làm một task.
  - **Chỉ chạy test liên quan đến task, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, KHÔNG `git push`, KHÔNG `git add`, KHÔNG đổi hay tạo nhánh, KHÔNG hoàn tác file ngoài phạm vi task.**
  - Không cài thư viện, không dùng mạng.
- **Tech lead (Claude)** review `git diff` và chạy test liên quan sau mỗi task.
  - Có lỗi thì giao lại Gemini, tối đa 2 vòng.
  - **Chạy đủ bộ test là việc của tech lead**, một lần ở cuối: `node --check` mọi JS/CJS, `node --test docs/*-test.cjs`, `audit`/`economy`/`journey-balance`, `browser-test.cjs` ở 390,844 / 320,568 / 1366,768, `LANG=en`, `PROBE_RETENTION=1`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

| Điểm của Gemini | Ý kiến |
|---|---|
| Kiểm kê: Dự báo hiện từ Ngày 2. Tab Hôm nay và Đổi Tem có từ Ngày 1. Nút Luyện, tab R&D, Album bưu thiếp hiện ở Ngày 1 rồi báo khóa. R&D không có trong `FEATURE_BUTTONS`. Tri kỷ lộ Corgi/Capybara. Nút dev "Sao chép chỉ số" | **Đồng ý.** Tech lead đã đọc code và xác nhận (`game.js:888`, `game.js:429`, `game.js:7116`, `tales-view.js:24-31`) |
| Một hệ thống coach mark duy nhất, không phủ màn, hàng đợi, cờ `tutorials.c_<id>` | **Đồng ý** |
| File riêng `js/coach.js` | **Đồng ý.** Nạp **trước** `save-manager.js` để migrate dùng chung bảng mốc mở. `scripts/build-poki.cjs` chỉ biến đổi `sdk.js` và `save-manager.js`, nên thêm thẻ script là đủ |
| Lịch mở: Dự báo Ngày 4 | **Đồng ý** |
| Sổ quán giữ ở Ngày 2 | **Không đồng ý. Dời sang Ngày 4.** Ngày 2 đã có Nhập kho, Cửa hàng 4 tab, Điểm danh, Nhiệm vụ hôm nay. Ngày 4 đang trống. `legacy` giữ Ngày 2 |
| Thiết bị có thể dời sang Ngày 3–4 | **Không dời.** Nâng cấp là tiến trình cốt lõi. Thay vào đó, mỗi tab Shop có coach riêng khi mở lần đầu |
| Coach trên HUD giữa ca: không hiện khi khách chờ, hoặc tạm dừng đồng hồ kiên nhẫn | **Chốt:** chỉ hiện lúc đầu ca (khách đầu tiên của ca), mỗi ca tối đa một coach HUD. **Đồng hồ kiên nhẫn tạm dừng khi bong bóng đang hiện**, dùng cùng điều kiện tạm dừng với modal |
| Tắt hướng dẫn khi mở ca (đề xuất lần 3) | **Không.** Chỉ tắt khi bấm nút đích, bấm "Đã hiểu" hoặc Esc |
| Ví 0 🪙 và kho thiếu: in câu "Ví chưa đủ…" | **Không.** Không in dòng ghi chú nào, vì 0 🪙 thì nhập tay cũng không được |
| Gộp 4 dòng khóa Mẫu ly. Ẩn 4 tab cuối game. Nút dev chỉ hiện khi `?debug=1`. Xóa 2 nút chết | **Đồng ý** |

## Ràng buộc chung

- Giữ schema v9, khóa `boba_paws_barista_save_v3`, mã BP3.
- Cờ mới nằm trong `profile.tutorials`, có mặc định trong `createDefaultState` và được migrate trong `migrateAndSanitize`.
- **Save cũ không bao giờ bị khóa lại thứ đã thấy hoặc đã dùng, và không bị hiện lại hướng dẫn tân thủ.**
  - Thiếu cờ `c_<id>` thì đặt `true` khi save là `legacy`, khi `day` đã qua ngày mở của mục đó, hoặc khi đã vượt mốc Lv/❤️ tương ứng.
  - Hồ sơ mới thì đặt `false`.
- Mọi chuỗi mới có cả `vi` và `en` (`docs/i18n-test.cjs` kiểm tra khớp khóa). Dùng `textContent`, hoặc escape khi phải dùng `innerHTML`.
- Bố cục phải vừa 320×568. Bong bóng không được che `#btnStartPlay`, `#btnStartNextDay`, `#btnConfirmOpenDay`, `#btnServe`. Test `reachable()` dùng `elementFromPoint` để kiểm tra điều này.
- `dismissCoach` không gọi `saveProfile()` khi đang ở Luyện pha, Đua, Thử Thách hoặc ca chủ đề. Test kiểm tra luyện pha không chạm save.
- `positionCoach` chạy theo sự kiện (mở màn, resize, cuộn modal qua rAF), không chạy trong `tick()`.
- Không đổi giá và hệ số kinh tế. `audit`/`economy`/`journey-balance` phải giữ nguyên kết quả.
- `browser-test.cjs`: lượt mặc định ép `pace = 'legacy'`, còn `testOnboarding`/`testPace` dùng `window.paceV2`. Assert cũ thay đổi do lịch mới thì sửa trong cùng task và ghi lý do trong báo cáo.

## Thứ tự task

### hd-core · Khung coach mark + Dự báo Ngày 4 + coach Nhập theo gợi ý

**File:** `js/coach.js` (mới), `index.html`, `style.css`, `js/game.js`, `js/save-manager.js`, `js/i18n.js`, `docs/save-test.cjs`, `docs/browser-test.cjs`.

**Việc:**
1. **`js/coach.js`, phần dữ liệu (không đụng DOM):**
   - `window.CoachGuide.MARKS` là bảng duy nhất. Mỗi mục `{ id, day?, lv?, hearts?, scope, target, priority, textKey }`.
   - `CoachGuide.seenByDefault(raw, id)` cho `save-manager` dùng khi migrate.
   - Khai báo đủ **mọi id trong mục 3 của lộ trình** ngay từ task này (kể cả các id dùng ở task sau) để migrate đúng một lần.
2. **`js/coach.js`, phần runtime:**
   - `syncCoach(scope, ctx)`: lọc mục theo scope, chưa có cờ, `when(ctx)` đúng, đích đang hiện và không `disabled`. Lấy mục có `priority` cao nhất.
   - `positionCoach()`: đặt bong bóng trên hoặc dưới nút đích, nằm trong `#gameFrame`, quy đổi theo `currentFrameScale`, tránh nút chính.
   - `dismissCoach(id)`, `hideCoach()`.
   - Bấm nút đích thì tắt coach đó, gắn listener capture một lần. Esc hoặc `#btnCoachOk` cũng tắt.
   - DOM `#coachBubble` (gồm `#coachText`, `#btnCoachOk` với `data-i18n="coach.ok"`). Class `.coach-target` có viền sáng, tôn trọng `reduced-motion`.
   - `game.js` truyền vào các hàm cần dùng (`getProfile`, `save`, `isSandboxMode`, `t`) để `coach.js` không phụ thuộc biến nội bộ.
3. **`save-manager.js`:** thêm cờ `c_*` vào mặc định (`false`) và migrate theo quy tắc ở mục Ràng buộc. Nếu `window.CoachGuide` không có (test node) thì không vỡ.
4. **Dự báo:**
   - `PACE.v2.forecast = 4`, `PACE.legacy.forecast = 2`. Thêm `'forecast'` vào `PACE_MECHANICS` và `pace.k.forecast`.
   - `#btnForecast.hidden = targetDay < paceDay('forecast')`.
   - `showForecast()` thoát sớm khi chưa mở.
5. **Coach:**
   - `quick_restock` trên `#btnQuickRestock`: chỉ khi nút tồn tại, `targetDay < paceDay('forecast')`, hoặc khi chưa từng dùng. Tắt khi bấm nút hoặc khi `buyPlan` thành công.
   - `forecast` trên `#btnForecast` (từ Ngày 4).
   - `budget_slider` trên `#stockBudget` khi mở modal Dự báo.
6. **Lỗi biên** trong `createQuickRestockCard`: ví 0 🪙 và kho thiếu thì không in dòng ghi chú.
7. **Hộp `#restockTutBox`:** rút gọn để ở 320×568, sáng Ngày 2 vẫn thấy cả `#btnQuickRestock` lẫn `#btnConfirmOpenDay` mà không cần cuộn. Giữ cờ `tutorials.restock`.

**Test thêm** (`testOnboarding`, pace v2):
- Ngày 2: không thấy `#btnForecast`, `#coachBubble` hiện và trỏ vào `#btnQuickRestock`.
- Bấm nút thì mua hàng và `tutorials.c_quick_restock === true`. Mở lại thì không còn bong bóng.
- Ngày 4: thấy `#btnForecast` và có coach `forecast`.
- Save `legacy` ở Ngày 2: thấy `#btnForecast`, không có coach.
- Ví 0 🪙 và kho trống: thẻ không chứa "Kho đủ".
- `save-test`: `migrateAndSanitize({day:12})` cho mọi `c_*` = `true`, `({day:1, tutorials:{pace:'v2'}})` cho `c_quick_restock === false`.

**Xong khi:** các test trên đạt. Lượt EN (pace legacy) vẫn bấm được `btnForecast` ở Ngày 2.

**Kiểm tra:** `node --check js/coach.js js/game.js js/save-manager.js js/i18n.js docs/browser-test.cjs`, `node --test docs/save-test.cjs docs/i18n-test.cjs docs/progression-test.cjs`, `node docs/browser-test.cjs`.

### hd-gates · Lịch mở mới, bỏ dead-end, dọn nút

**File:** `js/game.js`, `js/journal-view.js`, `js/tales-view.js`, `js/save-manager.js`, `index.html`, `style.css`, `js/i18n.js`, `docs/browser-test.cjs` (và `docs/*-test.cjs` liên quan nếu assert đổi).

**Việc (theo mục 2 và mục 4 của lộ trình):**
1. **Sổ quán mở Ngày 4:** `PACE.v2.journal = 4`, legacy giữ 2. `#btnDayJournal` và `#btnDayOpenShop`/`#btnRestockOpenShop` đi theo gate `journal`/`shop` (ẩn khi chưa mở). `u_journal` trong migrate vẫn coi save cũ có `day > 2` là đã xem.
2. **Bỏ dead-end ở Ngày 1:**
   - Ẩn `.practice-small` khi `!isFeatureOpen('practice')`.
   - Ẩn tab `[data-book-tab="rnd"]` khi `!isFeatureOpen('rnd')`.
   - Ẩn link 💌 Album trong tab Khách quen khi `!isFeatureOpen('journal')`.
   - Ẩn tab `[data-quest-tab="daily"]` khi `profile.day < 2` và không phải legacy.
   - `#goalStrip` ở Ngày 1 (v2) chỉ hiện tiến độ ca, bấm không mở Shop.
3. **Đổi Tem:** ẩn `#btnExchangeTicket` cho tới khi `onSale('studio')`. Nếu đã có tem hoặc đã từng đổi thì vẫn hiện.
4. **R&D:** thêm `rnd` vào cơ chế viền sáng. `#btnRecipes` và tab `rnd` sáng tới khi mở R&D.
5. **Sổ quán:**
   - Ẩn tab `journey` (< Lv.20), `workshop` (< Lv.25), `projects` (< Lv.30), `tales` (chưa khách nào đủ 50 ❤️ và chưa có record). Đã có dữ liệu thì vẫn hiện.
   - `tales-view.js` không lộ tên và ảnh khách chưa mở (dùng cùng điều kiện "chưa gặp" với tab Khách quen).
   - `[data-copy-metrics]` chỉ hiện khi URL có `?debug=1`.
6. **Tab Trang trí:** 4 dòng khóa Mẫu ly gộp thành 1 dòng `pace-locked`. Cập nhật assert `studio and paid cups wait`.
7. **Nút chết:** xóa `#btnStartMusic`, `#btnStartHelp` và listener. Grep để chắc không còn chỗ nào tham chiếu.
8. **Test:**
   - Đổi các assert "day 1 blocks X from recipesModal/questsModal" thành: nút ẩn, và gọi thẳng `requireFeature(...)` vẫn chặn.
   - `day 2 opens the journal` đổi thành Ngày 4 (v2).
   - Thêm: Ngày 1 (v2) không có nút nào nhìn thấy mà bấm vào ra "🔒".

**Xong khi:** Ngày 1 bấm mọi nút nhìn thấy không gặp "🔒". Sổ quán Ngày 4 có 5 tab. Không lộ Corgi/Capybara. Save legacy giữ nguyên.

**Kiểm tra:** `node --check` các file sửa, `node --test docs/journal-test.cjs docs/tales-test.cjs docs/save-test.cjs docs/i18n-test.cjs docs/daily-meta-test.cjs`, `node docs/browser-test.cjs`.

### hd-coach-a · Coach cho màn đầu, báo cáo ngày, nhập kho, Cửa hàng, Nhiệm vụ

**File:** `js/coach.js`, `js/game.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`.

**Việc:** nối `syncCoach` vào `showStartScreen`, báo cáo cuối ngày, `openRestockModal`, `openShopModal` (mỗi lần đổi tab), `openQuestsModal`. Gắn các coach:
- Nhập kho: `restock_shop`, `repair`, `snacks`, `marketing`.
- Báo cáo ngày: `shop` trên nút Cửa hàng của báo cáo. Cùng id với `#btnShop`, thấy ở đâu trước thì tắt ở đó.
- Cửa hàng: `shop_equipment`, `shop_decor`, `shop_branches`, `helper`, `skins`, `studio`.
- Nhiệm vụ: `daily_tab`, `exchange`.
- Màn đầu: `checkin`, `settings` (từ Ngày 2).

Mỗi màn chỉ một bong bóng, các mục còn lại xếp hàng.

**Test:** báo cáo cuối Ngày 1 có coach `shop` và nút "Nhập kho ngày mai" vẫn bấm được. Tab Thiết bị lần đầu có coach. Ngày 7 có `snacks`. Ngày 8 có `marketing` khi đủ tiền. Studio mở thì có `exchange`. Mỗi coach tắt sau khi bấm. Ở 320×568 không che nút chính.

**Kiểm tra:** `node --check` các file sửa, `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`.

### hd-coach-b · Coach cho Sổ công thức, Sổ quán, Chế độ, Cài đặt, HUD giữa ca

**File:** `js/coach.js`, `js/game.js`, `js/journal-view.js`, `js/i18n.js`, `docs/browser-test.cjs`.

**Việc:**
- Sổ công thức: `recipes`, `practice_book`, `rnd`, `gift`.
- Sổ quán: `journal`, `themes`, `invite`, `journey_tab`, `workshop_tab`, `projects_tab`, `tales_tab`, `swap_goal`.
- Chế độ: `modes`, `practice`, `endless`, `challenges`, `daily_challenge`.
- Cài đặt: `backup`.
- **HUD giữa ca:** `quests` (Ngày 2), `recipes` (Ngày 3), `shop` nếu chưa xem.
  - Chỉ hiện ở khách đầu tiên của ca, tối đa một coach mỗi ca, không hiện ở Ngày 1.
  - **Đồng hồ kiên nhẫn dừng khi bong bóng đang hiện**, dùng chung điều kiện tạm dừng với modal.
  - Không hiện cùng lúc với bàn tay `#tutPointer`.

**Test:**
- Ngày 2 đầu ca có coach `quests`, và kiên nhẫn của khách không giảm khi bong bóng còn hiện.
- Ngày 6 có `endless` ở màn đầu và `rnd` trong Sổ công thức.
- Lv.20 có `journey_tab`.
- Luyện pha bấm "Đã hiểu" không ghi save.

**Kiểm tra:** `node --check` các file sửa, `node --test docs/i18n-test.cjs docs/journey-test.cjs`, `node docs/browser-test.cjs`.

### hd-shift · "✨ Mới!" trong ca: bánh, khay 2, Ẩn Ý, đổ bỏ

**File:** `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.

**Việc:**
- `updateChecklistAndHints`: khi đơn có bánh mà ly chưa có bánh thì nhắc chạm khay bánh trước khi giao. Lỗi Gemini tìm ra: hiện tại bước này bị bỏ qua.
- Thêm các dòng "✨ Mới!" một lần theo cờ `c_snack_tray`, `c_tray_pager`, `c_mystery_hint`, `c_trash` (câu chữ ở lộ trình mục 3).
- Dòng nhắc không che miệng ly (dùng `fitGuideBubble` có sẵn).

**Test:** mỗi trường hợp hiện đúng một lần, rồi tắt sau khi người chơi làm đúng thao tác. Save legacy không thấy.

**Kiểm tra:** `node --check js/game.js js/i18n.js docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs`.

### hd-docs · Tài liệu (tech lead làm)

Cập nhật `docs/giai-doan-6-nguoi-moi.md` và `docs/giai-doan-7-poki.md` theo lịch mới, trỏ tới `docs/lo-trinh-mo-khoa-va-huong-dan.md`.

---

# Plan phát hành Poki & giữ chân người chơi

Nguồn: toàn bộ `docs/*.md`, hai lần khảo sát của Gemini trong [research.md](research.md) (2026-12-31: lần 1 là rà soát và giữ chân, lần 2 là nhịp mở khóa, khách mới và Poki), cùng kiểm chứng trên code của tech lead (Claude).
Nhánh gốc: `nguoi-moi-onboarding` (commit `21b7d66`). Làm thẳng trên nhánh này, không tạo nhánh hay worktree.
Mốc ban đầu: `node --test docs/*-test.cjs` **89/89 đạt**. `audit`, `economy`, `journey-balance` đạt. Chrome 390×844 đạt **739** kiểm tra.

## 1. Mục tiêu và nhận định

**Mục tiêu:** phát hành trên Poki, tăng thời gian chơi mỗi phiên và tỷ lệ quay lại.

Người chơi Poki thường chơi mỗi phiên 10–25 phút. Vì vậy thứ quyết định là **3 phút đầu**, **phút 10–45** và **lý do quay lại hôm sau**. Phần cuối game (Lv.32→50, khoảng 10 giờ) gần như không ai trên Poki chạm tới, nên **đợt này không làm nội dung cuối game**. Tech lead đã đổi ý theo phản biện này của Gemini.

**Ba vấn đề chặn phát hành (tech lead đã kiểm chứng):**
1. **Toàn bộ game là tiếng Việt.** `index.html` có `lang="vi"`, khoảng 1.190 dòng chuỗi nằm trong 20 file. Người chơi Poki chủ yếu ở nước ngoài, không hiểu đề trong 30 giây đầu thì sẽ thoát.
2. **SDK chưa đúng chuẩn Poki.**
   - Chưa gọi `gameLoadingFinished()`.
   - `sdk.js` luôn gọi `gameplayStart()` sau quảng cáo, kể cả khi đang đứng ở menu.
   - Mở modal giữa ca không gọi `gameplayStop()`.
   - Tắt tiếng chưa `suspend` AudioContext.
   - Giao diện còn chữ "CrazyGames" (`game.js:7059`, `index.html:788`).
   - Game tự vẽ `#adOverlay` chồng lên overlay của Poki.
3. **Lỗi kẹt P0 ở Thử Thách.** Màn kết quả không có lối thoát, phải F5.

**Vấn đề giữ chân:**
- Ngày 1–5 (khoảng 8 phút) dồn mọi cơ chế. **Ngày 6–19 (khoảng 9–45 phút) không có gì mở theo ngày**, đúng vào khung thời gian chơi trên Poki.
- Sáng Ngày 2, màn nhập kho dồn 7 khái niệm cùng lúc.
- Màn đầu có 9 nút. HUD có 9 cụm và 2 dòng mục tiêu. Báo cáo cuối ngày có tới 10 nút và 12 dòng sổ sách.
- Phản hồi khi giao ly còn sơ sài.
- Quà ngày mới bị giấu trong menu.

**Số liệu thật:** Poki Playtest (video người chơi thật) và dashboard Poki (thời gian chơi trung bình, tỷ lệ tải xong rồi vào chơi, quay lại) thay cho việc tự dựng telemetry. Phải lên Playtest sớm rồi chỉnh theo số liệu.

## 2. Đồng ý / không đồng ý với Gemini

| Điểm của Gemini | Ý kiến | Lý do |
|---|---|---|
| i18n tiếng Anh và tuân thủ Poki SDK là blocker P0 | **Đồng ý** | Tech lead đã kiểm chứng. Đây là thiếu sót lớn nhất của plan trước |
| Lv.32→50 không phải nguyên nhân gốc trên Poki | **Đồng ý** | Thời lượng phiên trên Poki ngắn. Bỏ mọi việc cuối game khỏi đợt này |
| Lịch "mỗi ngày một thứ mới" Ngày 1–20, kiểu "mở bán theo ngày, hoặc sớm hơn nếu đủ sao" | **Đồng ý, chỉnh lịch** | Giữ quyền tự chọn. Nhưng tech lead **không** dời Đua sang Ngày 8 và Thử Thách sang Ngày 12. Một phiên Poki 20–30 phút chỉ tới khoảng Ngày 8–12, dời muộn quá sẽ làm mất chế độ chơi lại ngắn. Chọn Đua ở Ngày 6, Thử Thách ở Ngày 9. Xem pk-pace |
| Đẩy bánh, quảng bá, thời tiết khỏi Ngày 2 | **Đồng ý** | Ngày 2 đang là điểm rơi người chơi |
| Thêm 4 khách SVG để Đợt 3, sau Playtest | **Đồng ý** | Có khoảng 10 chỗ viết cứng 6 khách, trong đó `tales-view.js` sẽ crash và `save-manager.js` xóa tim của khách mới. Rủi ro cao, chưa phải nhu cầu của phiên Poki |
| Thu gọn màn đầu, HUD, báo cáo ngày, giữ nguyên ID DOM | **Đồng ý** | pk-slim |
| Bỏ cooldown 180 s phía client khi chạy trên Poki | **Đồng ý, có điều kiện** | Theo hiểu biết chung, Poki SDK tự điều tiết tần suất `commercialBreak`. Phải đối chiếu tài liệu Poki chính thức khi có tài khoản dev. Vẫn giữ cooldown cho bản local |
| Gọi `commercialBreak` khi bấm Chơi lại ở Đua/Thử Thách | **Đồng ý** | Đây là điểm nghỉ tự nhiên |
| Nén PNG sang WebP | **Hoãn, tùy chọn** | Tổng 3,65 MB vẫn chấp nhận được. Sandbox Codex không có mạng để cài công cụ. Tech lead làm nếu máy có sẵn `cwebp` |
| Chặn mặc định `Space` và phím mũi tên để khung Poki không cuộn | **Đồng ý, có giới hạn** | Chỉ chặn khi focus không nằm trong ô nhập hay nút, để không phá thao tác bàn phím trên nút |
| Hộp tiền boa offline, khách Closer, trang trí ngày lễ, tiền tệ mới, nội dung cuối game, viết lại `game.js` | **Không làm** | Giống lần trước |

## 3. Phân vai và quy tắc chung

- **Codex** viết code và test, mỗi lần chỉ làm một task. Codex **chỉ chạy test liên quan đến task đó, KHÔNG chạy toàn bộ bộ test**. Không commit, không `git add`, không đổi nhánh. Sandbox không có mạng. Nếu Chrome không chạy được trong sandbox thì ghi rõ để tech lead chạy.
- **Tech lead (Claude)** review `git diff` và chạy test liên quan sau mỗi task. Cuối mỗi đợt, **chỉ tech lead** chạy **đủ bộ test** một lần: `node --check` mọi JS/CJS, `node --test docs/*-test.cjs`, `audit`/`economy`/`journey-balance`, `browser-test.cjs` ở 390,844 / 320,568 / 1366,768, và `PROBE_RETENTION=1`.
- Giữ schema v9, khóa lưu `boba_paws_barista_save_v3`, mã BP3. Trường mới phải có mặc định trong `clean()` hoặc `migrateAndSanitize`. **Không bao giờ khóa lại** thứ người chơi đã sở hữu hoặc đã dùng.
- Không đổi giá, hệ số xu/XP. Ngoại lệ duy nhất là **pk-pace**: task này được phép đổi nhịp và RNG cho hồ sơ mới, và phải cập nhật mốc trong `audit`/`economy`/`journey-balance` kèm giải thích.
- Chuỗi hiển thị dùng `textContent`, hoặc escape nếu buộc phải dùng `innerHTML`.
- **Test và ngôn ngữ:** từ pk-i18n-base trở đi, `browser-test.cjs` phải ép `lang=vi` để các assert chữ tiếng Việt hiện có vẫn đúng. Có thêm một lượt `LANG=en` để quét chữ tiếng Việt còn sót và chữ bị tràn.

## 4. ĐỢT 1 · Sẵn sàng cho Poki Playtest

### rt-exit · P0 · S · Thoát khỏi Thử Thách, không chồng modal
- **File:** `index.html`, `js/game.js`, `docs/browser-test.cjs`
- **Làm:** thêm nút `🏠 Về màn đầu` (`btnExitChallengeResult`) vào `#challengeResultModal`, bấm vào thì đi luồng `exitChallenge()` và giữ nguyên ca Sự nghiệp đang dở. `finishChallenge()` và `finishEndlessMode()` gọi `closeAllModals()` trước khi mở modal kết quả. Đóng Danh sách vẫn quay lại màn kết quả như cũ.
- **Xong khi:** chơi xong màn 1 → Danh sách → Đóng → Về màn đầu, ca đang dở còn nguyên. Mở ⚙️ ngay trước khi màn kết thúc thì chỉ còn một modal.
- **Kiểm tra:** `node --check js/game.js docs/browser-test.cjs`. Chạy Chrome nếu được: `$env:VIEWPORT='390,844'; node docs/browser-test.cjs`.

### rt-gate · P1 · S · Chặn mở tính năng trước ngày
- **File:** `js/game.js`, `docs/browser-test.cjs`
- **Làm:** thêm hàm chung `requireFeature(key)`. Nếu `!isFeatureOpen(key)` thì `popFeedback('🔒 … mở từ Ngày N')` rồi trả `false`. Gọi ở đầu `openShopModal`, `practicePicker`/`startPractice` (trừ đơn truyện `privateOrder`), mọi lối mở Sổ quán (`journalLink`, `btnQuestJournal`…) và trong `runGoalAction`. Thêm cổng `rnd` cho tab R&D (ngày mở do pk-pace quyết, tạm thời đặt bằng ngày mở Shop). `#btnEndless` chỉ gọi `markUnlockSeen('endless')` khi `gameMode === 'career'`.
- **Xong khi:** hồ sơ mới ở Ngày 1 không vào được Shop, Luyện pha, Sổ quán hay R&D bằng bất kỳ đường nào. Save cũ không bị ảnh hưởng. Thoát Luyện pha không tắt đèn của Đua.
- **Kiểm tra:** như trên. Thêm assert vào `testOnboarding`.

### rt-ftue · P2 · S · Bàn tay sau modal, giới hạn thời gian, phím Esc và cuộn trang
- **File:** `js/game.js`, `docs/browser-test.cjs`
- **Làm:**
  1. Khi đóng modal mà ca đang chạy, gọi lại `updateChecklistAndHints()` (bắt ở lúc `modalOpen` đổi từ true sang false trong `tick()`).
  2. Phần trừ kiên nhẫn và các đồng hồ ca/Đua/Thử Thách/24 s dùng `Math.min(1, elapsed)`. `dt` vật lý giữ nguyên. Test 10/30/60/120 fps phải vẫn đạt.
  3. `Escape` bấm hộ nút Đóng của modal trên cùng nếu có. Bỏ qua `#restockModal`, `#dayModal`, `#challengeResultModal`, `#endlessModal` và ô nhập.
  4. Chặn mặc định `Space` và phím mũi tên khi `document.activeElement` không phải ô nhập, nút hay select, để khung trang Poki không cuộn.
- **Kiểm tra:** như trên.

### rt-toast · P1 · S · Thông báo nổi trên modal, tốt nghiệp, điểm danh, phiếu Thử Thách
- **File:** `js/game.js`, `style.css`, `docs/browser-test.cjs`
- **Làm:**
  1. Khi đang ở màn đầu hoặc có modal mở, `popFeedback` thêm class có z-index cao hơn `.modal-overlay` (ví dụ 120), giữ `pointer-events:none`.
  2. Sau `markCelebrated` thì lưu theo luồng lưu bình thường.
  3. Lưới điểm danh:
     - ô `done` khi `idx < step`, hoặc đã nhận hôm nay mà `idx === step-1`;
     - ô `today` chỉ khi còn `canCheckin`;
     - hết vòng (`step === 0` mà hôm nay đã nhận) thì cả 7 ô là `done`.
  4. Trong Thử Thách, phiếu món không hiện giá xu, boa hay VIP ×1.8. Nút gợi ý bị khóa, ghi "Không dùng trong Thử Thách". Kiểm lại trước, chỉ sửa phần nào thật sự đang hiện.
- **Kiểm tra:** như trên, cộng `node --test docs/daily-meta-test.cjs docs/graduation-test.cjs`.

### rt-oos · P1 · S · Thiếu topping chỉ cảnh báo nhẹ
- **File:** `js/game.js`, `docs/browser-test.cjs`, `docs/giai-doan-6-nguoi-moi.md` (mục 3)
- **Làm:** thiếu nước (không pha nổi 95%) thì giữ hành vi GĐ6. Chỉ thiếu topping thì bong bóng ghi "Hết <topping> — vẫn giao được (mất điểm topping) hoặc bấm 😔 Hết hàng". Không ẩn nút Pha lại, bàn tay không ép chỉ vào Hết hàng. Khách Ẩn Ý vẫn không lộ tên nguyên liệu.
- **Xong khi:** test hết nước cũ vẫn đạt. Thêm test thiếu kem → vẫn giao được, đạt từ 2⭐ trở lên.
- **Kiểm tra:** như trên.

### pk-sdk · P0 · M · Tuân thủ Poki SDK và bản build Poki
- **File:** `js/sdk.js`, `js/audio.js`, `js/game.js`, `index.html`, `docs/sdk-test.cjs` (mới), `scripts/build-poki.cjs` (mới), `.gitignore` (mới, chứa `dist/`)
- **Làm:**
  1. `sdk.js`:
     - Thêm `gameLoadingFinished()`, gọi một lần khi màn đầu đã hiện.
     - Theo dõi `isPlaying`. `gameplayStart`/`Stop` không gọi lặp.
     - Sau quảng cáo chỉ gọi lại `gameplayStart` nếu trước đó đang chơi.
     - Nếu `init()` reject thì bật cờ `adBlocked`.
     - Trên Poki bỏ cooldown 180 s phía client, local/CrazyGames vẫn giữ.
  2. `game.js`:
     - Mở modal giữa ca, hoặc ẩn tab, thì `gameplayStop`. Đóng thì `gameplayStart`. Gom vào một hàm `syncGameplay()` để không rải lệnh gọi khắp nơi.
     - Gọi `commercialBreak` khi bấm Chơi lại hoặc Màn kế ở Đua/Thử Thách.
     - Có `adBlocked` thì ẩn các nút quảng cáo thưởng.
     - Trên Poki không bật `#adOverlay` của game.
  3. `audio.js`: khi mute thì `ctx.suspend()`, khi bỏ mute thì `resume()`. Không làm vỡ cơ chế mở audio sau lần chạm đầu.
  4. Chữ hiển thị không còn nhắc tên cổng nào:
     - Dòng "(Mô phỏng Poki / CrazyGames SDK trên local)" chỉ hiện khi `platform === 'local'`.
     - Trạng thái cloud ghi "☁️ Cloud + Local".
  5. `scripts/build-poki.cjs`: chép game sang `dist/poki/`, chèn `<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>` trước `js/sdk.js`, rồi kiểm và báo lỗi nếu bản build còn chữ "CrazyGames". Bản dev (`index.html`) **không** nạp SDK ngoài, để test offline vẫn chạy.
- **Xong khi:** `docs/sdk-test.cjs` dùng `PokiSDK` giả để kiểm thứ tự gọi `init → gameLoadingFinished → gameplayStart/Stop → commercialBreak/rewardedBreak`. Kiểm cả: quảng cáo mở từ menu không kéo theo `gameplayStart`, mở/đóng modal giữa ca tạo đúng một cặp Stop/Start, và `adBlocked` ẩn nút thưởng. `node scripts/build-poki.cjs` tạo bản build hợp lệ.
- **Kiểm tra:** `node --test docs/sdk-test.cjs`, `node scripts/build-poki.cjs`, Chrome 390,844.

### pk-i18n-base · P0 · M · Hạ tầng đa ngôn ngữ và index.html
- **File:** `js/i18n.js` (mới, nạp ngay sau `sdk.js`), `index.html`, `js/game.js` (Cài đặt), `js/save-manager.js` (`settings.lang`), `docs/browser-test.cjs`, `docs/i18n-test.cjs` (mới)
- **Làm:**
  - Dùng `window.I18N` gồm `t(key, vars)` (nội suy `{n}`, `{name}`), `setLang`, `applyDom()` (quét `data-i18n`, `data-i18n-title`, `data-i18n-aria`) và `fmt(n)` (thay mọi `toLocaleString('vi-VN')`).
  - Ngôn ngữ ưu tiên theo thứ tự: tham số URL `?lang=` → `settings.lang` → `navigator.language` bắt đầu bằng `vi` thì vi → còn lại `en`.
  - Bảng chuỗi `vi` dùng **đúng** chữ hiện tại. Bảng `en` viết lại ngắn hơn khoảng 30%, không dịch từng chữ.
  - Chuyển **toàn bộ `index.html`** sang khóa. Đổi `lang` của `<html>` theo ngôn ngữ đang dùng. Cài đặt có nút chọn ngôn ngữ, đổi thì vẽ lại giao diện.
  - `browser-test.cjs` mở trang với `?lang=vi`. Thêm `LANG=en` để quét chữ tiếng Việt còn sót (regex dấu tiếng Việt) trong phần DOM nhìn thấy ở màn đầu và Ngày 1.
- **Xong khi:** `i18n-test.cjs` đạt: hai bảng có cùng tập khóa, nội suy đúng, khóa thiếu thì trả về chữ vi thay vì để trống. Chrome ở `lang=vi` đạt như cũ.
- **Kiểm tra:** `node --test docs/i18n-test.cjs docs/save-test.cjs`, Chrome 390,844.

### pk-i18n-play · P0 · L · Tiếng Anh cho vòng chơi chính (khoảng 30–45 phút đầu)
- **File:** `js/recipes.js`, `js/game.js` (FTUE, bong bóng hướng dẫn, phiếu món, chấm điểm, báo cáo ngày, nhập kho và dự báo, Shop cơ bản, R&D, Luyện pha, popFeedback), `js/i18n.js`
- **Làm:**
  - Tên vị và món giữ chất Việt kèm mô tả, ví dụ "Bạc Xỉu (sweet milk coffee)". Codex đề xuất cách viết thống nhất cho cả bảng.
  - Câu **Ẩn Ý** viết lại để người chơi quốc tế đoán được (màu, đá, lắc).
  - Dữ liệu trong `recipes.js` giữ nguyên `id`. Chỉ thay trường hiển thị bằng khóa, hoặc thêm `name_en`. Chọn một cách và áp dụng nhất quán.
  - **Có thể chia làm nhiều lượt Codex** (recipes → FTUE/phiếu/chấm điểm → ngày/kho/shop). Mỗi lượt phải để test xanh.
- **Xong khi:** ở `lang=en`, chơi từ Ngày 1 tới Ngày 5 (hướng dẫn, nhập kho, shop, R&D, báo cáo) không còn chữ tiếng Việt nhìn thấy. Không tràn chữ ở 320×568. `lang=vi` không đổi.
- **Kiểm tra:** `node --test docs/i18n-test.cjs`, Chrome `lang=vi` và lượt quét `lang=en`.

### pk-i18n-meta · P1 · M · Tiếng Anh cho nhiệm vụ, mục tiêu, Đua, Thử Thách, điểm danh, lưu
- **File:** `js/goals.js`, `js/challenges.js`, `js/daily-meta.js`, `js/save-manager.js` (thông báo), `js/barista-xp.js`, `js/journal.js` + `js/journal-view.js` (tuần, huy hiệu, bưu thiếp, thống kê), `js/friendship.js`, `js/decor-studio.js`, phần tương ứng trong `js/game.js`
- **Xong khi:** quét `lang=en` qua 🎯, Sổ quán (tuần/huy hiệu/bưu thiếp/thống kê/trang trí), Đua, Thử Thách, Studio, Khách quen không còn chữ tiếng Việt.
- **Kiểm tra:** như trên, cộng `node --test docs/journal-test.cjs docs/daily-meta-test.cjs docs/challenges-test.cjs docs/progression-test.cjs`.

### pk-slim · P1 · M · Thu gọn màn đầu, HUD và báo cáo cuối ngày
- **File:** `index.html`, `js/game.js`, `style.css`, `docs/browser-test.cjs`
- **Làm (giữ nguyên mọi ID cũ, chỉ ẩn hoặc chuyển chỗ):**
  - **Màn đầu:**
    - Một nút lớn `▶ Mở quán`, một dòng `Ngày X · Lv.Y · Z 🪙`, chỗ cho thẻ "Việc hôm nay" (rt-welcome điền ở Đợt 2).
    - Hàng icon nhỏ gồm Chế độ (mở sheet chứa Đua, Thử Thách, Luyện pha), 📔 và ⚙️.
    - Cách chơi chuyển vào ⚙️.
    - Bỏ dòng `#startLocked` dài, thay bằng một dòng "🔜 Ngày mai: …" khi có.
  - **HUD trong Sự nghiệp:** ẩn `#btnEndless` (vẫn hiện làm nút thoát ở các chế độ khác). `#goalStrip` chỉ hiện **một** dòng: khi có ghim 5A/5B thì ghim thay chỗ dòng mục tiêu, có nút nhỏ để đổi qua lại.
  - **Báo cáo cuối ngày:**
    - Mặc định 3 dòng: Thu, Chi, Lãi ròng. Chi tiết và đánh giá nằm trong `<details>`.
    - Hai thẻ: "🎯 Mục tiêu chính" (BaristaGoals) và "🔜 Ngày mai" (pk-pace điền; tạm thời dùng mở khóa ngày kế của FEATURE_GATES nếu có).
    - Các lối 5B/5C/5E/5A chỉ hiện khi có việc làm ngay.
    - 3 nút đáy: Ngày tiếp theo, Nâng cấp, QC thưởng.
- **Xong khi:** 320×568 thấy nút Mở quán mà không cần cuộn. Báo cáo cuối ngày thấy nút Ngày tiếp theo mà không cần cuộn khi `<details>` đang đóng. Mọi assert cũ đạt, được phép sửa selector nếu chỉ đổi vị trí.
- **Kiểm tra:** Chrome ở cả 3 kích thước.

### rt-score · P1 · S · Thẻ chấm 3 trạm và 💎 Hoàn Mỹ
- **File:** `js/game.js`, `style.css`, `docs/browser-test.cjs`, `js/i18n.js`
- **Làm:** sau khi giao (Sự nghiệp, Đua, Thử Thách) hiện 3 chip `💧 50/50 · 🧊 25/25 · ✨ 25/25`, chip thiếu điểm màu cam. Đặt cạnh lời khuyên một dòng có sẵn, không che ly. Đạt 100/100 thì hiện `💎 Hoàn Mỹ!` và tăng `journal.metrics.flawless` (mặc định 0). **Không đổi xu, XP hay sao.** Tôn trọng chế độ giảm chuyển động.
- **Kiểm tra:** Chrome, cộng `node --test docs/journal-test.cjs docs/save-test.cjs`. `economy` và `audit` không đổi.

**Kết thúc Đợt 1:** tech lead chạy đủ bộ test, sau đó `node scripts/build-poki.cjs`. Bạn nộp `dist/poki/` lên Poki Playtest.

## 5. ĐỢT 2 · Nhịp 20 ngày và lý do quay lại (làm sau Đợt 1, có thể chỉnh theo Playtest)

### pk-pace · P1 · M · Mỗi ngày một thứ mới, kèm lời hẹn "Ngày mai"
- **File:** `js/recipes.js` (thêm `unlockDay`, `earlyStars` cho nguyên liệu, bánh, thiết bị, skin, Studio; `reqDay` cho khách), `js/game.js` (hàm `isOnSale(item)`, lịch cơ chế, `UNLOCK_GATE_DAYS`, dòng "Ngày mai"), `docs/audit.cjs`, `docs/economy.cjs`, `docs/journey-balance.cjs`, `docs/save-test.cjs`, `docs/browser-test.cjs`, `docs/giai-doan-6-nguoi-moi.md`
- **Lịch đề xuất** (tech lead chỉnh từ bản của Gemini; "/ N⭐" là mở sớm nếu đủ sao):

| Ngày | Mở mới |
|---:|---|
| 1 | 3 vị gốc, rót 1–2 tầng, lắc, kem tặng |
| 2 | Nhập kho (chỉ nước và topping, nút Nhập theo gợi ý nổi bật), 🏪 Shop: Sữa Dâu, 📔 Sổ quán |
| 3 | Khách dặn riêng, 🧋 Luyện pha, thời tiết |
| 4 | Trà Đào Cam (/12⭐), thiết bị cơ bản |
| 5 | VIP, Ngày Cao Điểm đầu tiên, Corgi (giữ cả mốc 15⭐) |
| 6 | ⚡ Đua Điểm, 🧪 R&D Signature |
| 7 | 🥐 Bánh, tổng kết Tuần 1 |
| 8 | 📢 Quảng bá, Mix riêng |
| 9 | 🏆 Thử Thách 30 Màn, Khoai Môn (/30⭐) |
| 10 | 🕵️ Ẩn Ý, Mèo phụ bếp |
| 11 | Nhắc mốc Sân Vườn, Capybara (giữ cả mốc 35⭐) |
| 12 | Soda Biển (/45⭐), skin ly |
| 13 | 🎩 Nhà phê bình |
| 14 | Studio trang trí (/55⭐), tổng kết Tuần 2 |
| 15–20 | Cao điểm, nhắc Rooftop/3 tầng, quà tặng khách quen và thiệp mời, Bậc Thầy (Lv.12) |

- **Quy tắc:**
  - Chỉ chặn **mở bán**, không khóa thứ đã sở hữu.
  - Save cũ: `day >= unlockDay`, hoặc đã sở hữu, hoặc đã dùng thì luôn mở.
  - Khách gọi bánh nếu đã có bánh trong kho.
  - Dòng "🔜 Ngày mai: …" lấy từ cùng bảng lịch. Sau Ngày 20 thì lấy mốc gần nhất từ BaristaGoals.
- **Được phép:** đổi RNG và nhịp cho hồ sơ mới. Cập nhật mốc trong `audit`, `economy`, `journey-balance` và ghi số mới vào docs.
- **Xong khi:** `save-test` có case save cũ Ngày 3 đã có Khoai Môn và R&D không bị khóa lại. `audit` đạt. `journey-balance` cặp đối chứng vẫn bằng nhau. Chrome có test lịch Ngày 1–14 và dòng Ngày mai.
- **Kiểm tra:** `node --test docs/save-test.cjs docs/progression-test.cjs`, `node docs/audit.cjs`, `node docs/economy.cjs`, `node docs/journey-balance.cjs`, Chrome.

### rt-welcome · P1 · S · Thẻ "Quà hôm nay" trên màn đầu
- **File:** `js/game.js`, `index.html`, `style.css`, `docs/browser-test.cjs`
- **Làm:** từ Ngày 2, nếu còn `canCheckin` thì hiện thẻ gồm quà N<x> và nút Nhận, dòng "Ngày mai: …" và dòng "📅 Nhiệm vụ hôm nay a/3". Nút Nhận dùng đúng hàm của tab Hôm nay, chỉ lưu một lần. Sau khi nhận, thẻ đổi trạng thái và chấm 🎯 được cập nhật.
- **Kiểm tra:** Chrome, cộng `node --test docs/daily-meta-test.cjs`.

### rt-friend · P1 · S–M · Khoảnh khắc khách quen từ sớm
- **File:** `js/friendship.js`, `js/game.js`, `style.css`, `js/i18n.js`, `docs/browser-test.cjs`
- **Làm:**
  - Mỗi khách có một câu ở mốc 3 tim. Mốc 10 tim dùng câu mở của `STORIES`.
  - Trong ca có khách vượt mốc 3/10/25/50 thì báo cáo ngày hiện "💬 <Tên> giờ là <Cấp>: “…”", tối đa 2 thẻ, kèm nút xem khách quen.
  - So tim đầu ca với cuối ca, không cần trường save mới.
  - Có cả bản vi và en.
- **Kiểm tra:** Chrome, cộng `node --test docs/save-test.cjs`.

### rt-daily · P1 · M · Thử Thách Hằng Ngày
- **File:** `js/challenges.js` (`dailyStage(isoDate)` thuần), `js/daily-meta.js` (`dailyChallenge: {date, bestStars, claimed}` trong `clean()`), `js/game.js`, `index.html`, `docs/challenges-test.cjs`, `docs/daily-meta-test.cjs`, `docs/browser-test.cjs`
- **Làm:**
  - Mở cùng Thử Thách. Đề sinh từ `hashDate`: 1 trong 6 kiểu luật, 4 khách, công thức MID/HARD. Không ghi vào `challenges.stars`.
  - Lối vào ở thẻ rt-welcome và tab Hôm nay.
  - Lần đầu trong ngày đạt từ 2⭐: `+1 🎟️ +40 XP`. Chơi lại chỉ cập nhật `bestStars`.
  - Màn kết quả ẩn nút Màn kế. Ca Sự nghiệp đang dở được giữ nguyên.
- **Kiểm tra:** `node --test docs/challenges-test.cjs docs/daily-meta-test.cjs docs/save-test.cjs`, Chrome.

### pk-i18n-late · P2 · M · Tiếng Anh cho nội dung sau Lv.20
- **File:** `js/journey*.js`, `js/tales*.js`, `js/workshop.js`, `js/projects.js`, `js/graduation.js`, phần tương ứng trong `game.js`
- **Xong khi:** quét `lang=en` toàn bộ test Chrome hiện có không còn chữ tiếng Việt nhìn thấy.

### rt-goals · P2 · S · Mục tiêu cuối game
- **File:** `js/goals.js`, `docs/progression-test.cjs`
- **Làm:** từ Lv.45–49, mục tiêu Tốt nghiệp đứng trước Thử Thách 90⭐ và Studio. Sau Lv.50, nếu còn truyện 5B đang theo thì không báo `complete`.

### rt-bp3 · P2 · S · Xem trước khi nhập mã
- **File:** `js/save-manager.js` (`previewCode` thuần), `js/game.js`, `docs/save-test.cjs`
- **Làm:** hiện "Thay (Ngày A · B🪙 · Lv.C) bằng (Ngày X · Y🪙 · Lv.Z)?" và phải xác nhận lần hai.

### rt-docs · S · Tài liệu
- **File:** `docs/giai-doan-7-poki.md` (mới), cập nhật `docs/giai-doan-6-nguoi-moi.md`, `docs/danh-gia-game.md` (3B), `docs/thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md` (bảng chấm lại, có ghi ngày)
- **Làm:** luật mới, cách build Poki, mục Kiểm thử. Tech lead điền số liệu thật.

## 6. ĐỢT 3 · Sau Poki Playtest (chỉ phác thảo, chưa giao)
- Bổ sung biểu cảm SVG (`star3`, `angry`, `impatient`) cho Corgi và Capybara.
- Thêm 2–4 khách SVG mở theo ngày. Trước đó phải bỏ mọi chỗ viết cứng 6 khách: `save-manager.js:199,206`, `tales-view.js` (lọc theo catalog), `journal.js` letters, `graduation.js` "/6", `journey.js:47`. Các mốc "6" cũ giữ nguyên ý nghĩa.
- Chỉnh độ khó, tốc độ rót và nền desktop 16:9 theo video và số liệu của Poki.
- Nén ảnh khách sang WebP.

## 7. Thứ tự
**Đợt 1:** rt-exit → rt-gate → rt-ftue → rt-toast → rt-oos → pk-sdk → pk-i18n-base → pk-i18n-play (nhiều lượt) → pk-i18n-meta → pk-slim → rt-score → tech lead chạy đủ test, build Poki.
**Đợt 2:** pk-pace → rt-welcome → rt-friend → rt-daily → pk-i18n-late → rt-goals → rt-bp3 → rt-docs.
Làm lần lượt, không chạy song song.

## 8. Quyết định (2026-12-31, người dùng giao tech lead tự chọn)
1. Ngôn ngữ mặc định là `en` cho mọi trình duyệt không phải `vi*`, `vi` là lựa chọn trong Cài đặt. Codex viết bản tiếng Anh, tech lead rà lại câu chữ khi review.
2. Build Poki bằng `scripts/build-poki.cjs` ra `dist/poki/`. `index.html` dev không nạp SDK ngoài.
3. pk-pace làm theo lịch ở mục 5, trong Đợt 2.
4. Làm Đợt 1 ngay, sau đó tới Đợt 2.

5. **Đợt 2 do tech lead tự viết code**, người dùng cho phép ngày 2026-12-31 vì Codex hết hạn mức đến 8:04 PM. `pk-i18n-late` giao cho một agent con của tech lead. Kết quả ghi trong [giai-doan-7-poki.md](../giai-doan-7-poki.md).

## 9. Câu hỏi đã hỏi khi duyệt (lưu lại)
1. **Ngôn ngữ:** mặc định tiếng Anh cho mọi trình duyệt không phải `vi`, và giữ tiếng Việt làm lựa chọn. Bạn đồng ý không? Bản tiếng Anh do Codex viết. Bạn có người xem lại câu chữ không, hay tech lead tự rà?
2. **Bản build Poki:** dùng `scripts/build-poki.cjs` xuất ra `dist/poki/` (đề xuất, giữ bản dev chạy offline), hay chèn thẳng SDK vào `index.html`?
3. **pk-pace** đổi lịch GĐ6: Đua từ Ngày 3 sang Ngày 6, Thử Thách từ Ngày 4 sang Ngày 9. Bánh và quảng bá rời khỏi Ngày 2. Bạn đồng ý không?
4. Bạn duyệt **Đợt 1** (khoảng 11–13 lượt Codex) để làm ngay, còn Đợt 2 sau khi xong Đợt 1 chứ?
