# Giai đoạn 23: Rà soát toàn bộ chức năng, tinh gọn 5 ngày đầu cho người mới

Nguồn: khảo sát lần 20 của Gemini trong [research.md](research.md) (mục "Khảo sát lần 20", câu hỏi ở [agy-tinhgon.txt](agy-tinhgon.txt)). Plan giai đoạn 22 lưu tại [plan-gd22.md](plan-gd22.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

## Phân vai (phiên này Gemini code thay Codex)

- **Gemini (`agy`) viết code.** Mỗi lần chỉ làm một task, theo thứ tự bên dưới. Lệnh giao:
  `agy -p "Đọc docs/agent/plan.md, chỉ làm task <id>. Chỉ chạy test liên quan, KHÔNG chạy toàn bộ test. Không commit, không git add, không đổi nhánh." < /dev/null`
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh. Không xóa file.**
- **Tech lead (Claude):** review diff, chạy test liên quan, chụp lại cảnh (vi và en) sau mỗi task; sửa tối đa 2 vòng rồi hỏi người dùng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn. Cần tải thư viện thì tech lead làm.

## Kết luận rà soát (tóm tắt cho người dùng)

Game có **48 nhóm chức năng nhìn thấy được** trên một vòng lõi 3 thao tác (rót, chạm topping, lắc). Chia làm 3 vùng:

| Vùng | Chức năng | Đánh giá |
|---|---|---|
| **Lõi, giữ nguyên** | Rót tách tầng, đá/topping, lắc, chấm sao, combo/FEVER, khách thú, kiên nhẫn + chế độ Thư giãn, xu + sao, vị mới, thiết bị, chi nhánh, thời tiết, VIP/Ngày cao điểm, Đua Điểm, Lab R&D, mèo phụ bếp, quảng cáo thưởng | Cần thiết và hấp dẫn người mới. Đây là phần giống các game thành công (Papa's, Good Pizza): mở nguyên liệu mới, nâng cấp để "đỡ tay, đẹp quán". |
| **Late-game, đã ẩn kín, giữ** | Hành trình, Ca chủ đề, Dự án tường, Truyện Tri kỷ, Tốt nghiệp, Decor Studio | Chỉ mở từ Ngày 14 hoặc Lv.15–50, người mới không thấy. Trùng vai trò nhau (đều là "thanh tiến độ dài hạn/sưu tầm"), nhưng xóa thì hỏng save v9 và hơn 500 assertion mà không giúp 5 phút đầu. **Không đụng giai đoạn này.** |
| **Vấn đề thật: Ngày 2–4 dồn quá nhiều** | Điểm danh + nhiệm vụ ngày + Tem 🎟️ (Ngày 2), mòn máy + sửa máy (Ngày 3), đơn dặn riêng + luyện pha + thiết bị + thời tiết + tiền thuê (Ngày 3), dự báo + Sổ quán 5 tab + trang trí + vị mới (Ngày 4), Khách Ẩn Ý rơi đúng Ngày cao điểm 10 | Người mới chơi 90 giây vui ở Ngày 1 rồi gặp "bức tường kế toán". Các game cùng thể loại mở khoảng 1 thứ mới mỗi 1–2 ngày và giữ trong ca gần như không có nút meta. |

Số đo đã kiểm chứng: 5 loại tiền/điểm người chơi thấy ở Ngày 2 (xu, sao, XP, tim, Tem), modal 🎯 có 5 thanh tiến độ cùng lúc (ảnh `ui-shots-gd22/after/quests4_320x568.png`), báo cáo Ngày 2 có 2 dải "Ngày mai" lặp ý (`report2_320x568.png`), máy mòn 6%/ly từ Ngày 1 ở chế độ career ([game.js:193](../../js/game.js), [game.js:5417](../../js/game.js)) nên sáng Ngày 3 có thể đã dưới 70% và hiện hộp sửa máy ([game.js:1920](../../js/game.js)), Ngày 10 vừa là Ngày cao điểm vừa là ngày đầu có Khách Ẩn Ý ([game.js:2911](../../js/game.js), [game.js:2943](../../js/game.js)).

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng trên code/ảnh):**
- Ngày 2–4 quá tải; cách sửa là **dời mốc, ẩn, gộp giao diện**, không xóa dữ liệu hay hệ thống.
- Mòn máy từ Ngày 1 là phạt người đang tập chơi, game cùng thể loại không làm vậy.
- Tem 🎟️ hiện từ Ngày 2 nhưng nơi tiêu (Decor Studio) mở Ngày 14: "tiền chết" gây rối.
- Rank F–S và Barista Lv.1 cùng hiện trong modal 🎯 ở phút đầu gây rối.
- Báo cáo ngày có dải "Ngày mai" lặp.
- Thông số kỹ thuật (phiên bản save, telemetry "số ngày kẹt bưu thiếp") lộ ra cho người chơi.
- Không xóa late-game, không viết lại kinh tế kho, không xóa khóa i18n, không thêm tính năng mới.

**Không đồng ý / để sau:**
- **Gộp Hạng quán F–S với Barista XP:** không làm. Hai trục gắn với giá bán, mở khóa thiết bị Bậc Thầy và `journey-balance.cjs`; gộp là viết lại kinh tế. Chỉ **ẩn thẻ XP ở 4 ngày đầu** (task `t23-quests`).
- **Bỏ hẳn điểm danh ở Ngày 2–4:** không làm. Quà điểm danh bằng xu trên báo cáo ngày ("Today's gift +40 🪙 / Claim") là hook quay lại, dễ hiểu, giữ. Chỉ dời **tab Hôm nay, nhiệm vụ ngày, ví Tem, Món Hot trên màn tiêu đề** sang Ngày 5.
- **"Mở tab Hôm nay khi quay lại vào ngày thực khác":** không làm, thêm một nhánh logic khó test. Dùng mốc ngày game.
- **Gộp Bưu thiếp vào tab Khách quen, bỏ một lối vào Luyện pha:** để giai đoạn sau. Đụng nhiều test coach (`invite`, `practice_book`), lợi ích cho người mới nhỏ vì Sổ quán sẽ dời sang Ngày 7.
- **Dời Luyện pha khỏi Ngày 3:** không làm; nó không thêm khái niệm, chỉ là nút phụ.
- **Cấm Khách Ẩn Ý mọi Ngày cao điểm:** chỉ cấm ở Ngày cao điểm **trước Ngày 20**, để kinh tế cuối game gần như không đổi.

## Ràng buộc chung

- **Chỉ áp dụng cho hồ sơ mới (`pace = 'v2'`).** Hồ sơ `legacy` giữ nguyên lịch cũ. Hồ sơ v2 đã từng dùng/sở hữu một tính năng thì không bị khóa lại (giữ cơ chế `isFeatureOpen` hiện có).
- **Không xóa trường nào trong save** (`js/save-manager.js`), không đổi schema v9.
- **Không xóa khóa i18n**; khóa mới phải có đủ vi và en.
- **Kinh tế:** `economy.cjs` / `journey-balance.cjs` được phép lệch nhẹ do dời mốc; tech lead ghi số mới. Mốc cũ: stamps 103.1, xp 7.68, career 486→492, endless 581→418. Nếu `journey-balance.cjs` FAIL thì dừng, báo tech lead, không tự chỉnh hệ số kinh tế.
- 320×568, 390×844, 1366×768 không vỡ bố cục. **Cache `?v=` file nào sửa thì đặt `barista86`.**
- Test nào kiểm tra mốc ngày cũ thì sửa assertion theo mốc mới, ghi rõ trong báo cáo; không xóa test.

---

## Thứ tự task

### `t23-pace`: dãn lịch mở khóa v2, mỗi ngày tối đa 2 thứ mới

**Sửa:** `js/game.js` (`PACE.v2`, `buildDayQueue` chỗ chọn `mysterySlots`), `js/save-manager.js` nếu có bảng ngày mở khóa trùng (bảng `unlockDays` ở `js/save-manager.js:282-287` phải khớp `PACE.v2` mới), các test kiểm tra mốc ngày.

**Nội dung:**
- `PACE.v2` mới: `custom 3→4`, `forecast 4→8`, `journal 4→7`, `challenges 9→12`, `mystery 10→11`. Thêm khóa mới `daily: 5` và `wear: 6` vào v2; legacy đặt `daily: 2`, `wear: 1` (giữ hành vi cũ). Các khóa khác giữ nguyên.
- Lịch v2 sau khi sửa: N2 shop · N3 gear, weather, practice · N4 decor, custom · N5 branches, vip, daily · N6 endless, rnd, (wear, không hiện) · N7 snacks, journal · N8 marketing, mix, forecast · N10 helper · N11 mystery · N12 challenges · N13 critic.
- Khách Ẩn Ý không xuất hiện vào Ngày cao điểm (`day % 5 === 0`) khi `day < 20`.
- Bảng "Ngày mai mở gì" (`PACE_MECHANICS`, `reportTomorrow`) tự đi theo mốc mới; `daily`, `wear` không cần vào danh sách báo trước.

**Xong khi:** với hồ sơ mới, Ngày 3 không còn "Khách dặn riêng", Ngày 4 không còn Dự báo và Sổ quán, Ngày 10 không có Khách Ẩn Ý; hồ sơ legacy y như cũ.

**Kiểm tra:** `node --test docs/save-test.cjs docs/progression-test.cjs`, `node docs/browser-test.cjs` (chú ý `testPace`, `testOnboarding`, `testCoachA`, `testCoachB`), `node docs/audit.cjs`.

### `t23-wear`: mòn máy bắt đầu từ Ngày 6, ẩn chấm Bậc Thầy khi còn xa

**Sửa:** `js/game.js` (`degradeMachine`, tab Thiết bị trong `openShopModal` quanh dòng 8120–8165).

**Nội dung:**
- `degradeMachine` không trừ độ bền khi `profile.day < paceDay('wear')`.
- Tab Thiết bị: khi `level < MASTER_UNLOCK_LEVEL - 2` (tức dưới Lv.10) thì chỉ hiện 3 chấm cấp thường, không hiện 2 chấm khóa và chữ khóa Bậc Thầy. Từ Lv.10 hiện như cũ.

**Xong khi:** hồ sơ mới chơi hết Ngày 5 vẫn 100% độ bền, không hiện hộp/coach sửa máy; Ngày 3 tab Thiết bị không có 🔒 Lv.12; save cũ đang mòn vẫn sửa được.

**Kiểm tra:** `node docs/browser-test.cjs` (`testShopGear`, `testRestockCoaches`, `testCoachA`), `node docs/journey-balance.cjs`, `node docs/economy.cjs`.

### `t23-daily`: dời tab Hôm nay, nhiệm vụ ngày, Tem và Món Hot sang Ngày 5

**Sửa:** `js/game.js` (`isDailyTabOpen` dùng `paceDay('daily')`, `renderStartToday`, `updateQuestBadgeUI`, chỗ hiện ví Tem), `js/goals.js` (mục tiêu `daily_meta` không ưu tiên trước mốc `daily`).

**Nội dung:**
- Trước mốc `daily`: không hiện tab "Hôm nay" trong modal 🎯, không hiện khối `#startToday` (Món Hot, nhiệm vụ ngày, thử thách ngày) trên màn tiêu đề, không hiện Tem 🎟️ ở bất cứ đâu, Goal Strip không trỏ "Có quà hôm nay", không bật chấm đỏ 🎯 vì quà ngày.
- **Giữ** quà điểm danh bằng xu trên báo cáo ngày (dòng "Quà hôm nay +N 🪙 · Nhận"). Nếu quà điểm danh các ngày đầu có phần Tem, cộng ngầm vẫn được nhưng không hiện.
- Món Hot vẫn tính giá bình thường (🔥 trên phiếu đơn được phép hiện), chỉ ẩn phần giới thiệu trên màn tiêu đề trước mốc.
- Save đã có Tem > 0 hoặc legacy: hiện như cũ.

**Xong khi:** hồ sơ mới Ngày 2–4: màn tiêu đề tối đa 3 nút (Mở quán, ⚙️, và nút Chế độ khi đã mở), không thấy 🎟️; Goal Strip Ngày 2–4 trỏ vào vị mới / thiết bị / chi nhánh.

**Kiểm tra:** `node --test docs/daily-meta-test.cjs docs/daily-hot-test.cjs`, `node docs/browser-test.cjs` (`testDailyHot`, `testHotTitle`, `testComeback`, `testPace`).

### `t23-quests`: modal 🎯 gọn hơn ở 4 ngày đầu

**Sửa:** `js/game.js` (chỗ render `#rankSummaryCard` / `#baristaXpCard` quanh dòng 366–400, nhãn `Lv.` trên màn tiêu đề).

**Nội dung:** khi `profile.day < 5` và Barista chưa tới Lv.3: ẩn `#baristaXpCard` và chữ `Lv.N` trên màn tiêu đề. XP vẫn cộng bình thường. Thông báo lên cấp cuối ngày (`#dayLevelNotice`) giữ như cũ.

**Xong khi:** modal 🎯 Ngày 1–4 có tối đa 4 thanh tiến độ (Rank + 3 nhiệm vụ ca); từ Ngày 5 hoặc Lv.3 hiện thẻ XP như cũ.

**Kiểm tra:** `node docs/browser-test.cjs` (`testLevelNotice`), `node --test docs/progression-test.cjs`.

### `t23-report`: báo cáo ngày chỉ còn một dải "Ngày mai"

**Sửa:** `js/game.js` (`finishDay`, `renderTomorrow`, `reportTomorrow`, chỗ điền `#dayUnlockNote`, `#dayUnlockNews`), `style.css` nếu cần.

**Nội dung:** gộp `#dayUnlockNote` và `#dayUnlockNews` thành **một** dòng "Ngày mai: …" (tối đa 2 mục, mục thứ 3 trở đi bỏ). Cảnh báo tiền thuê vẫn được giữ nhưng ghép vào cùng dòng đó hoặc ngay dưới, không thêm khối. Không đổi bảng Thu/Chi, quà điểm danh, nút mục tiêu, nút Ngày tiếp và nút quảng cáo.

**Xong khi:** báo cáo Ngày 1–4 ở 320×568 có tối đa 1 dải "Ngày mai" và không cần cuộn để thấy nút "Bắt đầu ngày".

**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs` (`testPace`, `testRentReport`, `testOnboarding`), `node --test docs/i18n-test.cjs`.

### `t23-restock`: màn Nhập kho gọn tới hết Ngày 5

**Sửa:** `js/game.js` (`openRestockModal` quanh dòng 1930 `compact-restock`, `createQuickRestockCard`), `style.css`.

**Nội dung:** mở rộng chế độ `compact-restock` tới hết Ngày 5 với hồ sơ v2; ở chế độ compact bỏ dòng báo khóa "Bánh mở Ngày 7 · Quảng bá mở Ngày 8". Giữ nút Nhập nhanh, số khách dự kiến, phần nhập tự chọn (gập) và hộp cứu trợ. Không đổi logic giỏ, giá, trừ tiền.

**Xong khi:** Nhập kho Ngày 2–5 ở 320×568 thấy nút Nhập nhanh và nút Mở ngày không cần cuộn; không còn dòng báo khóa.

**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs` (`testRestockLabels`, `testRestockCoaches`, `testOnboarding`).

### `t23-devinfo`: giấu thông số kỹ thuật khỏi người chơi

**Sửa:** `index.html` (`.save-status-box` quanh dòng 770, khung xuất/nhập mã), `js/game.js` (render trạng thái save quanh dòng 8848, coach `backup`), `js/journal-view.js` (`renderTelemetrySummary` dòng 136), `js/i18n.js` nếu cần khóa mới.

**Nội dung:**
- Cài đặt: thay 3 dòng Storage / Last saved / Save version bằng 1 dòng "💾 Đã tự lưu lúc HH:MM" (cảnh báo lỗi lưu vẫn hiện nếu có). Khung xuất/nhập mã BP3 đặt trong `<details>` "Chuyển máy / sao lưu". Khi coach `backup` hoặc cảnh báo save trỏ tới `#btnExportSave` thì tự mở `<details>`.
- Thống kê trong Sổ quán: `renderTelemetrySummary` chỉ hiện khi URL có `?debug=1`.

**Xong khi:** Cài đặt ở 320×568 không lộ chữ `v9`, `Storage`; tab Thống kê không có dòng telemetry; xuất/nhập mã vẫn chạy.

**Kiểm tra:** `node docs/browser-test.cjs` (`testSaveWarning`, `testCoachB`), `node --test docs/journal-test.cjs docs/save-test.cjs docs/i18n-test.cjs`.

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` ở 320,568 / 390,844 / 1366,768 và chế độ `LANG=en`, `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`. Chụp lại các cảnh Ngày 1–5 (`title2`, `custom2`, `report2`, `quests4`, `shop3`, `journal5`, `mystery`, `settings3`) vào `docs/agent/ui-shots-gd23/` bằng `node docs/agent/scenes.cjs`, cả vi và en, so với `ui-shots-gd22/after/`.

Đo lại sau giai đoạn: số nút màn tiêu đề Ngày 2/3, số loại tiền thấy ở Ngày 1–4, số thanh tiến độ trong 🎯 Ngày 1–4, số thứ mới mỗi ngày N2–N5.

## Ghi chú kết quả

- **Người viết code:** Gemini (`agy -p`), mỗi lần một task theo thứ tự. Tech lead review diff, chạy lại test liên quan sau mỗi task.
- **Sửa sau review (vòng 1):** `t23-pace`: `docs/i18n-test.cjs:75` còn ghim mystery = 10 → 11. `t23-quests`: assertion mới trong `phaseThree` giả định pace v2 trong khi test mặc định legacy; Gemini chỉ chạy `LV_NOTICE_ONLY` nên lọt. Từ `t23-report` yêu cầu Gemini chạy browser-test đầy đủ.
- **Ghi chú hành vi:** `isDailyTabOpen` cũng mở khi hồ sơ đã có Tem > 0. Trước Ngày 5, quà điểm danh chỉ có Tem thì không hiện (không nhận được), quà có xu chỉ hiện phần xu. Thiết bị dưới Lv.10 hiện `MAX ✓` ở cấp 3, từ Lv.10 mới lộ 2 cấp Bậc Thầy.
- **Đo lại (hồ sơ mới):** màn tiêu đề Ngày 2–4 tối đa 3 nút (trước 4–5); không thấy 🎟️ trước Ngày 5 (loại tiền/điểm thấy ở Ngày 1–4: xu, sao, tim; trước 5); modal 🎯 Ngày 1–4 còn 4 thanh tiến độ, không có tab Hôm nay (trước 5 thanh, 2 tab); báo cáo Ngày 2 còn 1 dải "Ngày mai" kèm dòng tiền thuê (trước 2 dải); thứ mới theo ngày: N3 3 (gear, weather, practice), N4 2 (decor, custom), N5 3 (branches, vip, daily).
- **Ảnh sau khi sửa:** [ui-shots-gd23/vi/](ui-shots-gd23/vi/), [ui-shots-gd23/en/](ui-shots-gd23/en/) (27 cảnh, 320×568). Tên cảnh giữ theo bộ cũ (`journal5`, `challenges9`...) dù mốc đã dời.
- **Bộ test đầy đủ:** unit 160 (159 pass, 1 skip); browser PASS 1657 (390×844), 1656 (320×568), 1653 (1366×768); `LANG=en` PASS "English scan" 207 màn; audit PASS; vi-context OK; build 1.768.538 byte, 73 file.
- **Kinh tế:** stamps 103.1 → 103.5, xp 7.68 → 7.73 (journey-balance PASS); career 486→492, endless 581→418 (không đổi).
