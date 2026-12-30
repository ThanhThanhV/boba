# Plan rà soát docs ↔ code · barista63

Nguồn: toàn bộ `docs/*.md`, khảo sát của Gemini trong [research.md](research.md) (chạy lại ngày 2026-12-30), và kiểm chứng trực tiếp trên code của tech lead (Claude).
Nhánh gốc: `master` (commit `a67b1ee`). Làm thẳng trên `master`, không tạo nhánh hay worktree.
Mốc ban đầu: `node --test docs/*-test.cjs` cho **66/66 đạt**.

## Kết luận rà soát

Phần lớn yêu cầu trong GĐ1 → 5C **đã triển khai đúng docs**. Lỗi tập trung ở **5D/5E** (hai tài liệu rất mỏng, không có mục kiểm thử) và ở một số điểm biên của lõi game và save-manager. Test hiện có chưa bắt được vì `browser-test.cjs` chỉ kiểm tra thuộc tính `.hidden`, không kiểm tra `display` thực tế.

Tech lead đã tự đọc code và xác nhận các lỗi sau:
- `style.css` không có quy tắc `[hidden]` chung. `.grad-trophy`, `.project-showcase`, `.workshop-showcase` (`inline-flex`) và `.journal-link` (`block`) làm `#gradTrophy`, `#projectShowcase`, `#workshopShowcase`, `#dayWorkshop`, `#dayGraduation` **vẫn hiện dù có `hidden`**. Người chơi Lv.1 đã thấy cúp 🏆 LV.50.
- `graduation.js:131` có `.slice(0, 12)`: Lv.47 chỉ chọn được 12 món cơ bản.
- `awardBaristaXp()` gọi `graduation.sync()` trước, nên `recordPostShift` đếm luôn chính ca tốt nghiệp.
- `changeJourney()` gán `content.innerHTML = tripView.album(...)` nên làm mất thẻ 5E.
- `save-manager.js` ~L380: khi ghi `_offline_backup` bị lỗi quota, `localRes.ok` vẫn là `true`.
- `handleChallengeWalkout()` có `setTimeout` 550 ms nhưng không chặn bằng `serveSeqId`.
- `finishDay()` cộng `dayState.wasteCost` mà không có fallback, có thể ra `NaN`.
- Khi boot, `beginSession(true)` chạy trước `journal.recordMilestones()`.
- `commitGift()` không gọi `renderSnackTrayBar()`.
- `goals.js:262` dùng mảng mốc `[15,20,30,32,45,50]`.
- `workshop.js` ghi "xoài", trong khi `mango` hiển thị là "Trà Đào Cam".
- **Mới (Gemini phát hiện, tech lead đã kiểm chứng):**
  - `style.css:2486,2489` `.practicing` ẩn cả `.patience-wrap` lẫn `.goal-progress-wrap`. Đường ⚡ Tốc độ của Tuần lễ Barista (`gameMode==='practice'`, `game.js:5395`) vì vậy không có thanh đếm giờ nào hiển thị.
  - `#journalModal .journal-tabs` dùng lưới 4 cột cho 9 tab, tab "Dự án" nằm lẻ một hàng.
  - `getUnlockedCharacterRecipes` lọc theo nguyên liệu đã sở hữu, nên món Bạn thân bị ẩn hẳn khỏi Sổ công thức. Món 3 tầng thì vẫn hiện ở dạng khóa.
  - Nút "Sao chép chỉ số" (`game.js:6728`) không xuất `projects`.
  - `journal-view.js:138` có `reduce((n,_,i)=>n,0)` luôn trả về 0 (code thừa).

## Đồng ý / không đồng ý với Gemini

| Điểm của Gemini | Ý kiến | Lý do |
|---|---|---|
| 11 nghi vấn cũ (đều ĐÚNG) | **Đồng ý** | Tech lead đã kiểm chứng |
| P0: `finishDay` NaN khi thiếu `wasteCost` | **Đồng ý, nhưng hạ xuống P1** | Chỉ xảy ra với save bị sửa tay hoặc save hỏng. Save bình thường luôn có trường này |
| P1 #8: bảng màu 3 🎟️ chỉ dùng `shown[0].color` | **Đồng ý** | Nằm trong rv-proj |
| P1 #9: Tốc độ 24s bị ẩn thanh giờ | **Đồng ý** | Đã kiểm chứng, đưa vào rv-core |
| P1 #9 (phụ): `updateTopResources()` 60 lần/giây | **Không làm** | Chưa đo thấy giật. Tối ưu hiệu năng khi chưa có số liệu dễ gây lỗi mới |
| P1 #11: nhập BP3 hồ sơ Lv.50 không `graduation.sync` | **Đồng ý** | Nằm trong rv-grad |
| P1 #7: các huy hiệu trên `.counter-ledge` đè nhau | **Hoãn** | Cần thiết kế lại bố cục và kiểm tra bằng mắt trên 3 kích thước. Sửa `[hidden]` xong thì phần tử ẩn không còn đè, phần còn lại (hồ sơ cuối game) nên tách thành một đợt riêng |
| P2 #12–15, #17, #19 | **Đồng ý** | Xếp vào rv-core / rv-goals / rv-text |
| P2 #16: 9 tab Sổ quán lẻ hàng | **Đồng ý** | Đổi sang lưới 3×3, không phải thiết kế lại |
| P2 #18: món Bạn thân bị ẩn | **Đồng ý** | Hiện ở dạng khóa, giống món 3 tầng |
| §2: 5D thiếu xem trước, điều kiện bước dựa trên số liệu tích lũy; 5C `lab` chỉ đổi cờ lắc, `festival` chỉ dùng `pair[0]`, phần thưởng 📜/🎪 chỉ là emoji | **Đồng ý là lệch so với đề xuất, nhưng không làm trong đợt sửa lỗi** | Đây là thay đổi thiết kế hoặc nội dung (cần vẽ SVG, viết đề mới), không phải sửa lỗi. Xem câu hỏi 2 |
| §2.5 / Đề xuất 2: Next Goal Director chưa biết GĐ5 | **Đồng ý một phần** | rv-goals chỉ sửa mốc cấp và `%`. Việc điều hướng tới 5B/5C/5D là tính năng mới, xem câu hỏi 2 |
| §4: đề xuất tính năng (SVG 5D, Món Đại Diện sống, bàn phím, `prefers-reduced-motion`, gom tab) | **Hoãn, chờ bạn quyết** | Không phải lỗi so với docs đã chốt |
| *(Lần khảo sát trước, không còn bản ghi)* Rót PERFECT +4 XP trong Đua/Thử thách | **Chưa quyết** | Có thể là chủ ý thiết kế. Mặc định: không đổi. Xem câu hỏi 1 |
| *(Lần khảo sát trước)* `daily-meta` đổi `!==` thành `>` | **Không đồng ý** | Người chơi có đồng hồ máy từng chạy nhanh sẽ bị khóa điểm danh nhiều ngày |

## Phân vai

- **Codex** viết code và test, mỗi lần chỉ làm một task dưới đây. Codex **chỉ chạy test liên quan đến task đó, KHÔNG chạy toàn bộ bộ test**. Codex không commit, không `git add`, không đổi nhánh. Sandbox của Codex không có mạng.
- **Tech lead (Claude)** review `git diff` và chạy test liên quan sau mỗi task. Cuối đợt, **chỉ tech lead** chạy **đủ bộ test** một lần: `node --check` mọi file JS, `node --test docs/*-test.cjs`, các script `audit`/`economy`/`journey-balance`, và `browser-test.cjs` (Chrome headless).
- Không cần thư viện mới. Nếu cần tải gì thì tech lead làm.

## Các task

### rv-hidden · P0 · Phần tử có `hidden` vẫn hiển thị
- **File:** `style.css`, `js/game.js` (render `#projectShowcase` ~L2150–2167), `docs/browser-test.cjs`
- **Làm:** thêm `[hidden]{display:none !important;}` vào `style.css`. Khi không còn dự án nào được trưng thì xóa `textContent` của `#projectShowcase`. Trong `browser-test.cjs`, mọi assert `.hidden` của 5 phần tử trên phải kiểm tra thêm `getComputedStyle(el).display === 'none'`. Thêm assert: với hồ sơ Lv.1 mới, cả 5 phần tử đều có display `none`.
- **Xong khi:** đã có đủ các assert mới; không phần tử nào thiếu `hidden` bị đổi cách hiển thị.
- **Kiểm tra:** `node --check js/game.js docs/browser-test.cjs`. Tech lead chạy `node docs/browser-test.cjs`.

### rv-grad · P0/P1 · Logic 5E Tốt nghiệp
- **File:** `js/graduation.js`, `js/game.js` (`awardBaristaXp`, `finishDay`, `changeJourney`, `btnImportSave`, `enterCareer`, boot), `style.css` (`.grad-chips`), `docs/graduation-test.cjs`
- **Làm:**
  1. Bỏ `.slice(0, 12)` để hiện mọi món đã mở (cơ bản, Signature, Bạn thân, 3 tầng). Cho `.grad-chips` cuộn dọc (`max-height` khoảng 140px, `overflow-y:auto`).
  2. Không tính ca tốt nghiệp vào `postShifts`: khi vừa tốt nghiệp, `sync()` đặt `lastPostDay = graduatedDay`. Hồ sơ cũ có `postShifts` sai thì không tự sửa.
  3. Nếu chưa tốt nghiệp, `clean()` ép `postShifts = 0` và `lastPostDay = 0`.
  4. `changeJourney()` dựng lại cả thẻ 5E lẫn album (giống `renderJournal('journey')`).
  5. `btnImportSave` và đường boot gọi `graduation.sync(profile)`, kể cả khi `needsRestock` mở thẳng `restockModal`. Dùng cờ `celebrated`: khi thấy `graduated && !celebrated` lần đầu thì hiện thông báo mừng một lần, đặt `celebrated = true` rồi lưu.
- **Xong khi:** `graduation-test.cjs` có test `render()` ở Lv.46–50; Lv.47 liệt kê được món Signature, Bạn thân, 3 tầng (nếu đã mở); `recordPostShift` trả `false` vào ngày `graduatedDay` và `true` vào ngày sau; `clean()` ép bộ đếm về 0 khi chưa tốt nghiệp; `celebrated` chỉ bật một lần.
- **Kiểm tra:** `node --test docs/graduation-test.cjs docs/save-test.cjs`

### rv-save · P1 · Biên của save-manager
- **File:** `js/save-manager.js`, `js/game.js` (`restoreCareer`, `finishDay` ~L4071), `docs/save-test.cjs`
- **Làm:**
  1. `_offline_backup`: đặt `localRes.ok = false` **trước** khi ghi backup, và bọc riêng `setItem` backup trong try/catch. Lỗi quota không được làm game chọn bản offline, cũng không được chặn cloud.
  2. Sanitize `equippedSkin`: phải thuộc `ownedSkins`, nếu không thì về `'classic'`.
  3. `restoreCareer` chuẩn hóa `wasteCost` và các trường tiền khác của ca thành số hữu hạn ≥ 0. `finishDay` dùng `(dayState.wasteCost || 0)`.
  4. Thêm test round-trip `projects` và `graduation` qua local, cloud giả lập và BP3; test save v9 cũ chưa có hai trường này; test lỗi quota ở `_offline_backup`; test `_before_import`.
- **Xong khi:** các test mới đạt và test cũ không đổi kết quả.
- **Kiểm tra:** `node --test docs/save-test.cjs`

### rv-proj · P1 · Xác nhận 2 chạm và trưng bày 5D
- **File:** `js/game.js` (khối 5D ~L5745–5800, `closeAllModals`, nhập mã, reset, render showcase ~L2154), `js/projects.js` nếu cần, `docs/projects-test.cjs`
- **Làm:** khi re-render cùng tab, giữ `scrollTop`. Xóa `armedProjectKey` khi đóng Sổ quán, nhập mã hoặc reset. Nếu mua bảng màu thất bại thì re-render để gỡ nhãn "Bấm lần nữa…". `#projectShowcase` hiện mỗi dự án được trưng thành một badge có màu `x.color` riêng.
- **Xong khi:** `projects-test.cjs` phủ đủ 4 dự án × 3 bước (điều kiện và giá 15k/25k/40k), mở khóa bằng Lv.30 và bằng mua hết đồ xu, chống mua lặp, và bảng màu 3 tem khi thiếu tem thì không trừ.
- **Kiểm tra:** `node --test docs/projects-test.cjs`

### rv-core · P1/P2 · Lỗi biên trong lõi game
- **File:** `js/game.js`, `style.css`, `js/journal.js` nếu cần, test liên quan
- **Làm:**
  1. `handleChallengeWalkout`: chặn timeout cũ bằng `serveSeqId`, giống `serveDrink`.
  2. Giới hạn `elapsed` ≤ 1 s trước khi trừ `patience` và cộng `sessionSec`. Reset `lastTs` khi `visibilitychange`, `blur`, `focus`.
  3. Khi boot và khi nhập BP3, gọi `journal.recordMilestones()` trước `beginSession(true)`.
  4. `commitGift()` gọi `renderSnackTrayBar()`.
  5. Tuần lễ Barista đường tốc độ: dùng `order?.patience ?? privateOrder.speedSec` thay cho `||` (`game.js:1477`).
  6. **Mới:** ở đường ⚡ Tốc độ (`gameMode==='practice' && privateOrder?.speedSec`), thêm class `practicing-speed` (hoặc tương đương) để `.goal-progress-wrap` hiện lại, cho người chơi thấy thanh đếm 24s. Luyện tập thường không đổi.
  7. `exitPractice()` lưu sau khi tăng `aborts`, và cập nhật thẻ tốt nghiệp khi quay lại `#dayModal`.
  8. `revealMysteryHint()` không xóa các nhãn ❤️/💌/🌙 GIỜ VÀNG của tiêu đề đơn.
- **Xong khi:** các phần thuần logic có test Node. Phần phụ thuộc DOM chỉ sửa tối thiểu.
- **Kiểm tra:** `node --check js/game.js`, `node --test docs/journal-test.cjs docs/challenges-test.cjs`

### rv-goals · P2 · Mốc cấp trong mục tiêu kế tiếp
- **File:** `js/goals.js`, `js/barista-xp.js`, `docs/progression-test.cjs`
- **Làm:** `goals.js` và `nextMilestoneReward` dùng chung một mảng mốc, bổ sung 25, 35, 40 (Lv.35 Bàn thử vị, Lv.40 Lễ hội bạn bè). Thanh `%` chia theo đúng mốc kế tiếp mà nhãn đang hiển thị.
- **Xong khi:** có test kiểm tra từng cấp 12–49 cho nhãn và `pct` khớp nhau.
- **Kiểm tra:** `node --test docs/journal-test.cjs docs/progression-test.cjs`

### rv-text · P2 · Lệch chữ, hiển thị và code thừa
- **File:** `js/workshop.js`, `js/game.js`, `js/journal-view.js`, `js/dock-art.js`, `style.css`, `index.html`
- **Làm:**
  - Đổi "xoài" thành "đào cam" trong `workshop.js`.
  - Ở Sân Vườn, phiếu đơn và khay bánh hiện giá đã nhân +15%, đúng với số thực thu.
  - Vòng `festival` hiện 🎉 thay vì 🌿.
  - Khi đã đủ 6/6 Signature, R&D báo rõ đã mở hết và không trừ xu.
  - `dock-art.js` dùng VER `barista63`.
  - **Mới:**
    - `#journalModal .journal-tabs` đổi sang lưới 3×3.
    - Sổ công thức hiện món Bạn thân (đủ 25 ❤️ nhưng thiếu nguyên liệu) ở dạng khóa, giống món 3 tầng.
    - "Sao chép chỉ số" thêm `projects`.
    - Bỏ biểu thức thừa ở `journal-view.js:138`, giữ nguyên kết quả.
- **Xong khi:** `grep -n "xoài\|Xoài" js/workshop.js` rỗng; test cũ vẫn đạt.
- **Kiểm tra:** `node --test docs/workshop-test.cjs docs/progression-test.cjs docs/journal-test.cjs`

### rv-docs · P2 · Đồng bộ tài liệu
- **File:** `docs/giai-doan-5c.md`, `docs/giai-doan-5d.md`, `docs/giai-doan-5e.md`
- **Làm:**
  - Xóa các câu còn sót trong 5c ("8 đơn này", "Tuần lễ Barista cũng chưa thuộc đợt thử này", "xen kẽ hai chủ đề").
  - Thêm mục "Kiểm thử" vào 5d và 5e, liệt kê lệnh test. Tech lead điền số liệu thực sau khi chạy đủ bộ test.
  - Thêm mục "Chưa làm" ghi lại các điểm còn lệch so với đề xuất (§2 của research).
- **Kiểm tra:** đọc lại.

## Thứ tự
rv-hidden → rv-grad → rv-save → rv-proj → rv-core → rv-goals → rv-text → rv-docs (lần lượt, không chạy song song).

## Câu hỏi cần bạn quyết khi duyệt
1. Rót PERFECT +4 XP trong **Đua/Thử thách**: giữ như hiện tại (mặc định), hay chỉ cho chế độ Sự nghiệp?
2. Có thêm vào đợt này một phần tính năng mới không? Mặc định: **không**, để làm sau thành một plan riêng:
   - (a) Next Goal Director dẫn đường tới 5B/5C/5D/5E
   - (b) Vẽ SVG cho 4 dự án 5D, có xem trước
   - (c) Món Đại Diện Lv.50 xuất hiện trong ca
   - (d) Làm lại đề `lab`/`festival` đúng như đề xuất
   - (e) Điều khiển bằng bàn phím, `prefers-reduced-motion`
   - (f) Sắp lại huy hiệu trên quầy
3. Có bỏ task nào không?
