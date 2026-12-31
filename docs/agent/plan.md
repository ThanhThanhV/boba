# Giai đoạn 14: Lv.45 → Lv.50 và sau Lv.50 (gd-notice, gd-picks, gd-fixes, gd-replay, gd-sink)

Nguồn: [../giai-doan-14-lv45-50.md](../giai-doan-14-lv45-50.md) (quyết định ở mục 4) và khảo sát lần 11 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Giai đoạn 8–13 chưa commit, **không sửa lại hay hoàn tác** phần đó.

## Phân vai

- **Codex viết code.** Lỗi hoặc hết token thì Gemini làm thay. Mỗi lần một task.
  - **Chỉ chạy test liên quan, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`, không đổi hay tạo nhánh, không hoàn tác file ngoài phạm vi task.**
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, tối đa 2 vòng sửa, chạy đủ bộ test ở cuối.

## Ràng buộc chung

- 320×568: báo cáo ngày, tab Hành trình, tab Ca chủ đề không bị vỡ bố cục, báo cáo ngày không cuộn.
- Chuỗi mới có đủ vi và en.
- **Phiên bản cache `?v=` không bao giờ giảm.** File sửa trong giai đoạn này đặt `barista77`.
- Không để lại `console.log`.
- Trường save mới phải được làm sạch trong module sở hữu nó (`graduation.clean`, `daily-meta`…) hoặc `save-manager.js`, và có test.
- Không đổi XP, giá Dự án, giá hai lần đổi Tem thường.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

Xem mục 3–4 của hồ sơ.
- **Đồng ý toàn bộ** 8 lỗi Gemini nêu.
- **Đồng ý** hai đề xuất: chơi lại Ca chủ đề, và đổi xu lấy Tem không giới hạn sau Lv.50.
- **Quyết định thêm của tech lead:**
  - Cờ `drinkPicked` / `partnerPicked`.
  - Tự chọn món đắt nhất khi người chơi tới Lv.50 mà chưa chọn.
  - Nút 🎓 giữ tới khi mở thẻ.
  - Giá đổi 10.000 🪙 cho 1 🎟️.

## `gd-notice`: không ai bỏ lỡ Tốt nghiệp

**File:** `js/game.js`, `js/coach.js` hoặc `save-manager.js` (nếu cần khai báo cờ `c_grad_card` cho migrate), `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. `celebrateGraduationIfDue()` hiện `play.graduate` bằng `showLevelFeedback` (đường ưu tiên 1,6 giây). Kiểm tra lớp `above-modal` khi có modal đang mở. Nhánh của giai đoạn 12 (lên Lv.50 trong `finishDay()`) giữ nguyên.
2. **Nút `#dayGraduation`:**
   - Không ẩn chỉ vì `celebrated`.
   - Với hồ sơ đã Tốt nghiệp, nút hiện (nhãn `late.gradDone`) cho tới khi người chơi mở thẻ Tốt nghiệp lần đầu sau khi Tốt nghiệp. Lúc đó đặt `tutorials.c_grad_card = true`.
   - Save cũ đã Tốt nghiệp từ trước: coi như đã xem (mặc định `true` theo cách migrate cờ coach), để nút không hiện lại vô cớ.
3. **Thử Thách:** trong `finishChallenge` và `finishDailyChallenge`, thông báo lên cấp phải hiện **sau** khi `#challengeResultModal` mở (để có lớp `above-modal`).
   - Cách gợi ý: gom lên cấp vào `dayLevels`-like rồi gọi `showLevelFeedback` sau khi mở modal.
   - Hoặc chuyển chỗ cộng XP xuống sau khi mở modal, miễn kết quả và save không đổi.
4. **Test:**
   - Lên Lv.50 khi giao ly hoặc nhận nhiệm vụ: `play.graduate` không bị ghi đè trong 1,6 giây.
   - Báo cáo ngày sau đó có nút 🎓 với `late.gradDone`. Mở thẻ xong thì nút ẩn.
   - Lên cấp khi xong Thử Thách: thông báo có `above-modal`.

**Kiểm tra:** `node --test docs/graduation-test.cjs docs/save-test.cjs`, `node docs/browser-test.cjs`

## `gd-picks`: nhắc chọn món đại diện và khách đồng hành

**File:** `js/graduation.js`, `js/game.js`, `js/i18n.js`, `docs/graduation-test.cjs`, `docs/save-test.cjs`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. **Cờ mới:** `graduation.clean()` thêm `drinkPicked`, `partnerPicked` (boolean, mặc định `false`). `setSignatureDrink` và `setPartner` đặt cờ tương ứng là `true`.
   - Save cũ: không có trường thì là `false`.
   - Riêng save cũ đã Tốt nghiệp: coi như đã chọn (`true`) để không bị nhắc lại.
2. **Bảng chọn** (`render`): `aria-pressed="true"` chỉ khi cờ đã chọn là `true` và đúng id.
3. **Nút `#dayGraduation`** (chưa Tốt nghiệp):
   - Lv ≥ 47 và chưa chọn món: nhãn "🎓 Chọn món đại diện →".
   - Lv ≥ 48, đã chọn món nhưng chưa chọn khách: "🎓 Chọn khách đồng hành →".
   - Các trường hợp khác giữ `late.gradPrep`. Chuỗi vi/en mới.
4. **Lên Lv.50 mà chưa chọn món** (trong `sync()` khi chuyển sang `graduated`): đặt `sigDrinkId` là món có giá gốc cao nhất trong số món người chơi pha được. Dùng danh sách món đã mở mà `sync` nhận được hoặc tự tính từ `BARISTA_DATA` và `ownedLiquids`. Không chạm `drinkPicked`. Nếu không xác định được thì giữ mặc định cũ.
5. **Test:**
   - `clean` làm sạch cờ.
   - Chọn món thì đặt cờ.
   - Nhãn nút đúng ở Lv.47, 48.
   - Tốt nghiệp không chọn thì món là món đắt nhất pha được, không phải `iced_coffee`.
   - Save cũ đã Tốt nghiệp không bị nhắc.

**Kiểm tra:** `node --test docs/graduation-test.cjs docs/save-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs`

## `gd-fixes`: các lỗi nhỏ sau Lv.50

**File:** `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. `graduationAction` nhánh `gradDrink` (và `gradPartner` nếu bảng hiệu hoặc quầy có hiện khách): gọi `applyBranchTheme()` để bảng hiệu cập nhật ngay.
2. `i18n.js` (vi):
   - `grad.stats.1`: "Dấu 5A" thành "Dấu Hành trình".
   - `grad.stats.2`: "Dự án 5D" thành "Dự án".
   - `grad.replay.projects`: "🏗️ Mở Dự án 5D" thành "🏗️ Mở Dự án".
   - Tìm thêm các chuỗi hiển thị còn mã 5A–5E.
3. Khi thay đơn cho khách đồng hành hoặc món đại diện (`queue[pick.slot] = visit`): nếu `prev.snack` thì trả lại `remainingSnacks[prev.snack]++`, giống khối Món hot. Kiểm tra biến `remainingSnacks` có trong phạm vi.
4. Mục tiêu `complete` (`goals.js`): action đổi thành `{ type: 'endless' }`. `runGoalAction` thêm nhánh `endless` mở Đua Điểm theo đúng cách nút Đua Điểm đang làm. Kiểm tra từ màn đầu và từ báo cáo ngày.
5. **Test:**
   - Đổi món thì chữ bảng hiệu đổi.
   - Không còn "5A"/"5D" trong chuỗi vi hiển thị.
   - Bánh được trả lại (test node hoặc browser).
   - Bấm mục tiêu `complete` thì vào Đua Điểm.

**Kiểm tra:** `node --test docs/i18n-test.cjs docs/graduation-test.cjs docs/journal-test.cjs`, `node docs/browser-test.cjs`

## `gd-replay`: chơi lại Ca chủ đề đã xong

**File:** `js/workshop.js`, `js/game.js`, `js/i18n.js`, `docs/workshop-test.cjs`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. Series đã xong (`done.length === rounds.length`) có thêm nút "🔁 Chơi lại" trong tab Ca chủ đề, cạnh nút Gỡ/Trưng.
2. Chơi lại bắt đầu từ vòng 1 của series đó, chạy lần lượt các vòng như lần đầu. Chế độ Tốc độ 24 giây của Tuần lễ Barista giữ được nếu có.
3. **Không thay đổi** `profile.workshop[key].done`, không thưởng lại XP series (+200 của giai đoạn 11), không cấp lại kỷ vật. Kết quả mỗi vòng vẫn hiện sao.
4. Nút "🧪 Chơi lại Ca chủ đề" trên thẻ Tốt nghiệp vẫn mở tab Ca chủ đề. Giờ ở đó có nút chơi lại thật.
5. **Test:**
   - Chơi lại một series đã xong: `done` giữ nguyên, XP không đổi.
   - Series chưa xong không có nút chơi lại.
   - 320×568 tab không vỡ.

**Kiểm tra:** `node --test docs/workshop-test.cjs docs/save-test.cjs`, `node docs/browser-test.cjs`

## `gd-sink`: dùng xu dư sau Tốt nghiệp

**File:** `js/daily-meta.js`, `js/game.js`, `js/i18n.js`, `docs/daily-meta-test.cjs`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. Người đã Tốt nghiệp (`profile.graduation.graduated`): trong khung Đổi Xu lấy Tem có thêm lựa chọn "Đổi 10.000 🪙 → 1 🎟️", không giới hạn mỗi ngày.
   - Bấm một lần đổi một Tem.
   - Đủ xu mới bấm được.
   - Không ảnh hưởng hai lần đổi thường (600, 1.200).
2. Hàm thuần trong `daily-meta.js`, ví dụ `exchangeGraduate(meta, coins)`, kèm hằng số giá. Không thêm trường save nếu không cần. Nếu cần đếm thì làm sạch và có test.
3. **Test:**
   - Chưa Tốt nghiệp không thấy lựa chọn này.
   - Đã Tốt nghiệp đổi được nhiều lần trong một ngày.
   - Trừ xu và cộng Tem đúng.
   - Thiếu xu thì nút bị khóa.

**Kiểm tra:** `node --test docs/daily-meta-test.cjs docs/save-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs`

## Việc của tech lead sau khi xong

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md`.
- Ghi kết quả vào hồ sơ giai đoạn 14.
- Chạy đủ bộ test.

---

# Giai đoạn 13: đoạn Lv.40 → Lv.45 (lv-gradpeek, lv-fixes, lv-gate)

Nguồn: [../giai-doan-13-lv40-45.md](../giai-doan-13-lv40-45.md) (quyết định ở mục 5) và khảo sát lần 10 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Giai đoạn 8–12 chưa commit, **không sửa lại hay hoàn tác** phần đó.

## Phân vai

- **Codex viết code.** Lỗi hoặc hết token thì Gemini làm thay. Mỗi lần một task.
  - **Chỉ chạy test liên quan, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`, không đổi hay tạo nhánh, không hoàn tác file ngoài phạm vi task.**
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, tối đa 2 vòng sửa, chạy đủ bộ test ở cuối.

## Ràng buộc chung

- 320×568: báo cáo ngày và tab Hành trình không bị vỡ bố cục. Dòng `#dayLevelNotice` tối đa 2 dòng.
- Chuỗi mới có đủ vi và en. Câu `rank.milestone.N` giữ tiền tố `Lv.N`. `rank.next.N` tối đa 32 ký tự.
- **Phiên bản cache `?v=` không bao giờ giảm.** File sửa trong giai đoạn này đặt `barista76`.
- Không để lại `console.log`.
- Không đổi giá, không thêm mốc vào `MILESTONES`, không đổi `journey.js` `levels`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

Xem mục 4–5 của hồ sơ. Tóm tắt:
- **Đồng ý:**
  - Thẻ xem trước phải trả về trước `sync()`.
  - Sửa câu mốc 45.
  - Thanh mục tiêu ưu tiên mục tiêu Lv từ Lv.40.
  - Sửa phần trăm.
  - `#dayGraduation` từ Lv.45.
  - Thêm lối thay thế theo Lv cho Xưởng rang bước 2.
  - `lv-gate` làm theo cách thay câu, không nối chữ.
- **Để sau:** làm lại nội dung Ca Lễ hội và Tuần lễ Barista.

## `lv-gradpeek`: thấy đích Tốt nghiệp từ Lv.40

**File:** `js/graduation.js`, `js/goals.js`, `js/i18n.js`, `style.css` (nếu cần), `index.html`, `docs/graduation-test.cjs`, `docs/progression-test.cjs` hoặc test goals liên quan, `docs/browser-test.cjs`.

**Việc cần làm:**
1. **`graduation.render(p)`:**
   - Khi `PREVIEW_LV - 5 <= lv < PREVIEW_LV`: trả thẻ xem trước gọn. Nội dung: tiêu đề "🎓 Sắp mở: Chặng Tốt Nghiệp (Lv.45–50)", 5 bước Lv.45–50 đều khóa (không có lớp `done`), một dòng "Còn {n} cấp…".
   - Tiếng Anh tách số ít/nhiều như `grad.oneLeft`/`grad.levelsLeft`.
   - **Trả về trước `sync(p)`.** Không đọc hay ghi `p.graduation`, không có nút `data-grad-*`.
   - Lv < 40 vẫn trả chuỗi rỗng.
   - Xuất hằng `PEEK_LV = 40` nếu cần dùng chỗ khác.
2. **`i18n.js`:**
   - `rank.milestone.45` (vi/en): nhắc chặng Tốt nghiệp, giữ tiền tố `Lv.45`, câu ngắn. Ví dụ "Lv.45 · Huyền Thoại 👑 · Tuần lễ Barista · Tốt nghiệp".
   - `rank.next.45`: nhãn ngắn có chữ "Tốt nghiệp", ví dụ "Huyền Thoại & Tốt nghiệp".
3. **`goals.js`:**
   - Nhánh ưu tiên `levelGoal(profile, 45, …)` (dòng ~214) đổi ngưỡng thành 40, dùng `PEEK_LV` nếu có.
   - Phần trăm trong `levelGoal` tính bằng `(level - prevMilestone) / (next - prevMilestone)`, trong đó `prevMilestone` là mốc lớn nhất ≤ level, không có thì 0. Không chia cho 0.
   - Kiểm tra mọi nơi dùng `levelGoal` vẫn đúng.
4. **Test:**
   - `graduation-test`: Lv.39 trả chuỗi rỗng. Lv.40–44 có thẻ xem trước nhưng không có `data-grad-`, không có `done`, và `p.graduation` không đổi (so trước/sau). Lv.45 giữ thẻ đầy đủ như cũ.
   - Test goals: ở Lv.41 thanh mục tiêu là `barista_lv` hướng tới Lv.45, kể cả khi Studio chưa đủ; phần trăm nhỏ ở đầu đoạn (Lv.40 → 0%).
   - `browser-test`: tab Hành trình ở Lv.40 trên 320×568 (vi/en) không vỡ bố cục.

**Kiểm tra:** `node --test docs/graduation-test.cjs docs/progression-test.cjs docs/journal-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs` ở 320,568

## `lv-fixes`: nút Tốt nghiệp từ Lv.45, lối thay thế cho Xưởng rang

**File:** `js/game.js`, `js/projects.js`, `js/i18n.js`, `docs/projects-test.cjs`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. `updateGraduationReport()` (`game.js`): `#dayGraduation` ẩn khi `lv < graduation.PREVIEW_LV` (thay cho `DRINK_LV`) hoặc đã `celebrated`. Kiểm tra chữ của nút ở Lv.45–46 hợp lý; nếu chữ hiện tại giả định đã có món đại diện thì thêm câu phù hợp (vi/en).
2. `projects.js`: Xưởng rang bước 2 thành `seriesComplete(p, 'night') || getLevel(p) >= 35`. Sửa `goal.project.roastery.1` (vi/en) thành "Xong Ca Đêm ba tầng hoặc đạt Lv.35".
3. Test:
   - `#dayGraduation` hiện ở Lv.45, ẩn ở Lv.44.
   - Xưởng rang bước 2 xây được ở Lv.35 khi chưa xong series `night`.

**Kiểm tra:** `node --test docs/projects-test.cjs docs/graduation-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs`

## `lv-gate`: báo bước cuối Dự án khi lên Lv.38 hoặc Lv.42

**File:** `js/game.js`, `js/projects.js` (nếu cần xuất bảng mốc), `js/i18n.js`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. Bảng `{ 38: 'roastery', 42: 'gallery' }`. Nên đặt trong `projects.js` và xuất ra, ví dụ `LEVEL_FINAL_STEPS`.
2. Trong `levelNotice(before, level, inReport)`, cho trường hợp **không phải mốc**:
   - Nếu khoảng (before, level] chứa một Lv trong bảng **và** `projects.canBuildNext(profile, id).ok`, thì thay vế "Còn K cấp…" bằng "📐 Mở bước cuối {tên Dự án}".
   - Chuỗi mới `unlock.projectFinal` (vi/en), ví dụ VI "🎉 Lv.{n} · 📐 Mở bước cuối {name}", EN "🎉 Lv.{n} · 📐 Final step ready: {name}".
   - Dùng cho cả thông báo nổi lẫn dòng báo cáo ngày.
   - Tên Dự án lấy từ chuỗi tên đã có trong i18n hoặc `projects.CATALOG`.
3. Không đổi câu khi bước đó chưa xây được. Test Lv.38 hiện có (hồ sơ chưa xây Dự án nào) phải giữ nguyên.
4. Test: hồ sơ đã xây Xưởng rang bước 2, đủ xu, hết thời gian chờ; lên Lv.38 thì có câu bước cuối. Hồ sơ chưa đủ điều kiện thì giữ câu "Còn K cấp". 320×568 không cuộn.

**Kiểm tra:** `node --test docs/projects-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs` ở 320,568

## Việc của tech lead sau khi xong

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md`.
- Ghi kết quả vào hồ sơ giai đoạn 13.
- Chạy đủ bộ test.

---

# Giai đoạn 12: đoạn Lv.35 → Lv.40 (lv-next, lv-grad, lv-steps)

Nguồn: [../giai-doan-12-lv35-40.md](../giai-doan-12-lv35-40.md) (quyết định ở mục 5) và khảo sát lần 9 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Giai đoạn 8–11 chưa commit, **không sửa lại hay hoàn tác** phần đó.

## Phân vai

- **Codex viết code.** Lỗi hoặc hết token thì Gemini làm thay. Mỗi lần một task.
  - **Chỉ chạy test liên quan, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`, không đổi hay tạo nhánh, không hoàn tác file ngoài phạm vi task.**
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, tối đa 2 vòng sửa, chạy đủ bộ test ở cuối.

## Ràng buộc chung

- **320×568:** báo cáo ngày không cuộn ở lần hiện đầu. Dòng `#dayLevelNotice` chỉ được 1 dòng, tối đa 2 dòng.
- Chuỗi mới có đủ vi và en. Câu `rank.milestone.N` giữ tiền tố `Lv.N`.
- **Phiên bản cache `?v=` không bao giờ giảm.** File sửa trong giai đoạn này đặt `barista75`.
- Không để lại `console.log`.
- Không đổi giá Dự án, không thêm mốc vào `MILESTONES`, không đổi `journey.js` `levels`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

Xem bảng ở mục 4–5 của hồ sơ. Tóm tắt:
- **Đồng ý:** `lv-next` dùng nhãn ngắn; sửa che thông báo Tốt nghiệp; bước 2 Dự án đang tự đạt.
- **Không nhân giá Dự án** (theo số đo của Gemini).
- **Gắn bước 2 Dự án với Ca chủ đề** là quyết định của tech lead. Gemini chỉ đề xuất đổi điều kiện cho có việc làm thật, chưa nêu điều kiện cụ thể.

## `lv-next`: lên cấp ghi mốc kế tiếp

**File:** `js/game.js`, `js/i18n.js`, `index.html`, `docs/browser-test.cjs`, `docs/progression-test.cjs` (nếu thêm kiểm tra nhãn ngắn).

**Việc cần làm:**
1. Thêm khóa `rank.next.N` (vi/en) cho **mọi** N trong `baristaXp.MILESTONES`. Nhãn ngắn tối đa khoảng 30 ký tự, không có tiền tố Lv. Ví dụ: 40 "Ca Lễ hội bạn bè", 45 "Huyền Thoại & Tốt nghiệp", 50 "Lễ Tốt nghiệp".
2. `levelNotice(before, level, inReport)`:
   - Có mốc trong khoảng (before, level]: giữ hành vi hiện tại (câu mốc).
   - Không có mốc: lấy `next = baristaXp.nextMilestone(level)`.
     - Thông báo nổi: `unlock.next` = "🎉 Lv.{n} · Còn {k} cấp: {label}".
     - Báo cáo ngày: cùng ý, dùng khóa `report.next` nếu cần khác chữ.
     - Tiếng Anh tránh chia số nhiều, ví dụ "🎉 Lv.{n} · {label} at Lv.{next}".
   - `next` là `null` (Lv.50, hoặc không còn mốc): dùng câu cũ có danh hiệu.
   - Xóa nhánh `unlock.theme` không chạy, nếu không còn dùng. Kiểm tra khóa `unlock.theme` còn chỗ khác dùng không trước khi xóa khóa.
3. **Test:**
   - Lên Lv.36 (không phải mốc) có nhãn của Lv.40.
   - Lên Lv.49 có nhãn của Lv.50.
   - Lên Lv.32 (mốc) giữ câu mốc.
   - Dòng báo cáo ngày khi lên Lv.38 trong `finishDay()` có nhãn Lv.40, và không làm báo cáo cuộn ở 320×568.
   - Mọi `rank.next.N` có ở cả vi và en, dài không quá 32 ký tự.

**Kiểm tra:** `node --test docs/progression-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs` ở 320,568 và 390,844

## `lv-grad`: không che thông báo Tốt nghiệp

**File:** `js/game.js`, `js/i18n.js` (nếu cần câu cho dòng báo cáo), `docs/browser-test.cjs`.

**Việc cần làm:**
1. Trong `applyBaristaXp`, khi có `dayLevels` (đang ở `finishDay()`) và `graduation.sync()` trả `true`:
   - Ghi `dayLevels.before`, `dayLevels.level`, `dayLevels.graduated = true`.
   - Không gọi `celebrateGraduationIfDue()` ngay. Cờ `markCelebrated` không được đánh dấu trước khi người chơi thấy thông báo.
2. Sau khi báo cáo ngày mở: dòng `#dayLevelNotice` ghi Tốt nghiệp (câu ngắn, ví dụ dùng `rank.milestone.50` bỏ tiền tố). Rồi gọi `applyBranchTheme()` / `celebrateGraduationIfDue()` để `play.graduate` hiện **trên** modal.
3. Lên Lv.50 ngoài `finishDay()` giữ như cũ.
4. **Test:** đặt XP sát Lv.50, kết thúc ngày có thưởng XP:
   - Báo cáo có dòng Tốt nghiệp.
   - `play.graduate` hiện với lớp `above-modal`.
   - `graduation.celebrated` (hoặc cờ tương đương) được đặt.
   - Tải lại không hiện lại.

**Kiểm tra:** `node --test docs/graduation-test.cjs`, `node docs/browser-test.cjs`

## `lv-steps`: bước 2 Dự án gắn với Ca chủ đề

**File:** `js/projects.js`, `js/i18n.js`, `docs/projects-test.cjs`, `docs/browser-test.cjs` (nếu có kiểm tra điều kiện cũ), `index.html`.

**Việc cần làm:**
1. **Xưởng rang bước 2** (`roastery`, phần tử thứ hai): `check` đổi từ `served >= 100` thành "series `night` của Ca chủ đề đã xong". Dùng `p.workshop?.night?.done?.length` so với số vòng của series; lấy số vòng từ `window.BaristaWorkshop` nếu có, dự phòng 4.
2. **Phòng tranh bước 2** (`gallery`, phần tử thứ hai): `check` đổi thành "series `lab` đã xong **hoặc** Lv.38".
3. Sửa câu điều kiện `goal.project.roastery.1` và `goal.project.gallery.1` (vi/en) cho khớp. Ví dụ "Xong Ca Đêm ba tầng", "Xong Ca Bàn thử vị (hoặc Lv.38)".
4. Bước đã xây (`stage` đã qua) không bị ảnh hưởng. Hồ sơ đang chờ ở bước 1 thì giờ cần điều kiện mới. Điều kiện mới làm được, vì Ca chủ đề chơi ở chế độ luyện, không tốn kho.
5. **Test:**
   - Thiếu series thì không xây được bước 2, có series thì xây được.
   - Phòng tranh có Lv.38 mà không có series `lab` vẫn xây được.
   - Save đã xây bước 2 trước đó không bị lùi.

**Kiểm tra:** `node --test docs/projects-test.cjs docs/workshop-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs`

## Việc của tech lead sau khi xong

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md`.
- Ghi kết quả vào hồ sơ giai đoạn 12.
- Chạy đủ bộ test.

---

# Giai đoạn 11: đoạn Lv.30 → Lv.35 (lv-notice, lv-copy, lv-project, lv-sidexp)

Nguồn: [../giai-doan-11-lv30-35.md](../giai-doan-11-lv30-35.md) và khảo sát lần 8 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Giai đoạn 8–10 chưa commit, **không sửa lại hay hoàn tác** phần đó.

## Phân vai

- **Codex viết code.** Lỗi hoặc hết token thì Gemini làm thay. Mỗi lần một task.
  - **Chỉ chạy test liên quan, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`, không đổi hay tạo nhánh, không hoàn tác file ngoài phạm vi task.**
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, tối đa 2 vòng sửa, chạy đủ bộ test ở cuối.

## Ràng buộc chung

- **320×568:** báo cáo ngày không cuộn ở lần hiện đầu. Hiện báo cáo đã có `#dayComeback` hoặc `#daySaveWarning`, thẻ `friend-moment`, `#dayJourney`, các nút `#dayTale`, `#dayWorkshop`, `#dayGraduation`. Thêm gì phải gọn.
- Chuỗi mới có đủ vi và en. Câu `rank.milestone.N` giữ tiền tố `Lv.N`.
- **Phiên bản cache `?v=` không bao giờ giảm.** File sửa trong giai đoạn này đặt `barista74`.
- Không để lại `console.log`.
- Không thêm mốc vào `MILESTONES`. Không đổi `journey.js` `levels`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

| Điểm của Gemini (khảo sát lần 8) | Ý kiến |
|---|---|
| Bước 3 Sân thượng và Góc chụp ảnh mở theo số Tri kỷ, đã mở từ lâu | **Đồng ý**, đã sửa trong hồ sơ |
| Lv.38/42 không im lặng: vẫn có thông báo `unlock.level`, nhưng chỉ nhắc lại danh hiệu cũ | **Đồng ý** |
| Thông báo lên cấp bị báo cáo ngày che, hoặc bị `popFeedback` sau ghi đè | **Đồng ý, đã kiểm chứng** (`game.js:5038-5073` trước `5195`). Thành task `lv-notice`, ưu tiên cao nhất |
| Dự án không có nút nhắc trong báo cáo ngày | **Đồng ý.** Task `lv-project` |
| Ca chủ đề và Tri kỷ không cho XP | **Đồng ý.** Task `lv-sidexp`, XP một lần |
| Thêm mốc 38/42 vào `MILESTONES` | **Không làm.** Thanh `barista_lv` sẽ trỏ vào một bước Dự án tùy chọn |
| Xu dư vượt tổng giá Dự án | **Để sau.** Cần cân bằng lại kinh tế cuối game |

## `lv-notice`: người chơi thấy được thông báo lên cấp

**File:** `js/game.js`, `js/i18n.js`, `style.css`, `index.html`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. `awardBaristaXp` tách phần tạo nội dung thông báo ra (câu mốc, hoặc `unlock.theme`, hoặc `unlock.level`, theo đúng thứ tự hiện có) khỏi phần hiển thị.
2. **Trong `finishDay()`:**
   - Gom các lần lên cấp xảy ra trước khi báo cáo mở.
   - Báo cáo ngày hiện **một dòng gọn**: "🎉 Lên Lv.N · {câu mốc hoặc danh hiệu}". Lên nhiều cấp thì lấy cấp cao nhất; nếu một cấp ở giữa có câu mốc thì ưu tiên câu mốc đó.
   - Không bắn `popFeedback` cho lần lên cấp này nữa.
   - Dòng đặt ở chỗ không làm báo cáo cuộn trên 320×568. Ví dụ ngay dưới tiêu đề, hoặc gộp vào `#dayUnlockNote` nếu gọn.
3. **Lên cấp ở chỗ khác** (giao ly, nhận nhiệm vụ, tặng quà, điểm danh, Thử Thách…):
   - Thông báo lên cấp hiện như cũ nhưng được ưu tiên.
   - Các `popFeedback` gọi trong lúc nó đang hiện (khoảng 1,6 giây, theo animation `.long`) phải chờ tới khi nó xong rồi mới hiện. Chỉ cần hàng đợi một chỗ: lấy cái mới nhất.
   - Tốt nghiệp giữ nhánh riêng như cũ.
4. **Test `browser-test`:**
   - Lên cấp trong `finishDay()` (ví dụ đặt XP sát mốc 15, rồi kết thúc ngày có nhiệm vụ xong): báo cáo có dòng lên cấp kèm câu Hành trình.
   - Lên cấp khi nhận quà điểm danh: thông báo lên cấp còn nguyên, không bị câu "Điểm danh" ghi đè ngay. Câu điểm danh hiện sau.
   - 320×568 không cuộn.

**Kiểm tra:** `node docs/browser-test.cjs` ở 390,844 và 320,568, `node --test docs/i18n-test.cjs docs/progression-test.cjs`

## `lv-copy`: câu mốc 32 và 35

**File:** `js/i18n.js`, `docs/progression-test.cjs` (nếu cần), `index.html`.

**Việc cần làm:** sửa vi và en, câu ngắn (thanh mục tiêu cắt chữ dài, thông báo chỉ hiện khoảng 1,6 giây):
- `rank.milestone.32`: danh hiệu Bậc Thầy Pha Chế, chương 3 Tri kỷ, Dự án Xưởng rang.
- `rank.milestone.35`: Ca Bàn thử vị, Dự án Phòng tranh.

Giữ tiền tố `Lv.32` và `Lv.35`.

**Kiểm tra:** `node --test docs/progression-test.cjs docs/i18n-test.cjs`, `node docs/vi-context.cjs` nếu có

## `lv-project`: nhắc Dự án trong báo cáo ngày

**File:** `js/projects.js` (nếu cần thêm hàm thuần), `js/game.js`, `js/i18n.js`, `index.html`, `style.css`, `docs/projects-test.cjs`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. Hàm thuần trong `projects.js`, ví dụ `readySteps(profile)`: trả các bước người chơi **xây được ngay**. Điều kiện: Dự án đã mở, bước kế tiếp đủ điều kiện, đủ xu, hết `STEP_WAIT`. Dùng lại logic sẵn có, không viết lại quy tắc.
2. Báo cáo ngày Sự nghiệp có nút `#dayProject` "📐 Dự án: có bước xây được →" (vi và en) khi `readySteps` không rỗng. Bấm vào mở Sổ quán ở tab Dự án.
   - Nút theo cùng kiểu và cùng hàng với `#dayTale`, `#dayWorkshop`.
   - Nếu chật trên 320×568, tối đa hiện 2 nút trong nhóm này, theo thứ tự ưu tiên Tốt nghiệp > Tri kỷ > Ca chủ đề > Dự án.
3. Test:
   - `projects-test`: `readySteps` đúng khi thiếu xu, khi chưa hết thời gian chờ, khi đủ điều kiện.
   - `browser-test`: báo cáo có nút khi có bước xây được, không có khi không có; bấm vào mở đúng tab; 320×568 không cuộn.

**Kiểm tra:** `node --test docs/projects-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs` ở 320,568

## `lv-sidexp`: XP một lần cho Ca chủ đề và chương Tri kỷ

**File:** `js/workshop.js` hoặc `js/tales.js` (nếu cần cờ đã thưởng), `js/game.js`, `js/save-manager.js` (nếu thêm trường), `js/i18n.js`, `docs/workshop-test.cjs`, `docs/tales-test.cjs`, `docs/save-test.cjs`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. **Xong một series Ca chủ đề** (đủ 4 vòng lần đầu): +200 XP. **Xong một chương Tri kỷ** lần đầu: +100 XP.
2. **Mỗi series, mỗi chương chỉ thưởng một lần.**
   - Ưu tiên suy ra từ dữ liệu sẵn có: series có `done.length` đủ, chương tăng từ n lên n+1. Thưởng ngay lúc chuyển trạng thái, không cần thêm trường save.
   - Nếu buộc phải thêm trường thì `save-manager.js` phải làm sạch nó, và có test.
   - Save cũ đã xong từ trước thì không được thưởng bù khi tải game.
3. XP cộng thẳng vào hồ sơ dù đang ở chế độ `practice`. Không mở cửa cho mọi XP của `practice`: chỉ hai khoản này. Thông báo đi qua đường của `lv-notice`; kết hợp với câu "xong series/chương" nếu có.
4. Test:
   - Xong series lần đầu được +200, chơi lại không được thêm.
   - Xong chương được +100.
   - Tải save cũ đã xong không được thưởng.
   - `journey-balance.cjs` vẫn đạt; mô phỏng không chơi phần này nên số không đổi.

**Kiểm tra:** `node --test docs/workshop-test.cjs docs/tales-test.cjs docs/save-test.cjs`, `node docs/journey-balance.cjs`, `node docs/browser-test.cjs`

## Việc của tech lead sau khi xong

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md`.
- Ghi kết quả vào `docs/giai-doan-11-lv30-35.md`.
- Chạy đủ bộ test.

---

# Giai đoạn 10: đoạn Lv.20 → Lv.25 (lv-*)

Nguồn: [../giai-doan-10-lv20-25.md](../giai-doan-10-lv20-25.md) (số đo, kết luận, quyết định ở mục 5) và khảo sát lần 7 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`. Làm thẳng trên nhánh. Giai đoạn 8 và 9 chưa commit, **không sửa lại hay hoàn tác** phần đó.

## Phân vai

- **Codex viết code.** Lỗi hoặc hết token thì Gemini làm thay. Mỗi lần một task.
  - **Chỉ chạy test liên quan, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`, không đổi hay tạo nhánh, không hoàn tác file ngoài phạm vi task.**
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, tối đa 2 vòng sửa, chạy đủ bộ test ở cuối.

## Ràng buộc chung

- Save cũ không bị khóa lại thứ đã có.
- `journey.js` `levels` giữ nguyên `20` và `25` (số liệu `metrics.first.lv*` của save cũ).
- Chuỗi mới hoặc sửa có đủ vi và en.
- Câu `rank.milestone.N` phải giữ tiền tố `Lv.N` (vì `docs/progression-test.cjs`).
- **Phiên bản cache `?v=` không bao giờ giảm.** Mọi file sửa trong giai đoạn này đặt `barista73` (cao hơn mọi số đang có, hiện cao nhất là `barista72`).
- Không để lại `console.log`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

| Điểm của Gemini (khảo sát lần 7) | Ý kiến |
|---|---|
| Dự án mở ở phút ~60 với người mua hết đồ (bậc thầy xong), không phải phút 98 | **Đồng ý**, đã sửa trong hồ sơ |
| Chương 2 Tri kỷ có cổng kép (Tri kỷ + xong chương 1 + Lv.25) | **Đồng ý.** Câu mốc Lv.25 phải ghi rõ điều kiện |
| `goals.js:361`, `game.js:127` ghép khóa theo số Lv, sẽ in khóa thô | **Đồng ý, đã kiểm chứng** |
| Thông báo lên cấp nên ưu tiên câu của mốc | **Đồng ý, đã kiểm chứng** (câu các mốc 30/35/40/45 đều ghi tên Ca chủ đề) |
| Phương án 1: `lv-garden` cộng hạ mốc Lv của Dự án từ 30 xuống 25 | **Đồng ý, chọn phương án này** |
| Phương án 2: dời cả chuỗi Ca chủ đề | **Không chọn** (phạm vi lớn) |

## `lv-garden`: Ca chủ đề Sân Vườn mở ở Lv.20

**File:** `js/workshop.js`, `js/goals.js`, `js/game.js`, `js/journal-view.js`, `js/coach.js`, `js/i18n.js`, `index.html`, `docs/workshop-test.cjs`, `docs/progression-test.cjs`, `docs/browser-test.cjs`, `docs/save-test.cjs` (nếu cần).

**Việc cần làm:**
1. **`workshop.js`:**
   - `garden.level` đổi 25 thành 20.
   - Export `FIRST_LEVEL`, tính bằng Lv nhỏ nhất của các series.
   - Sửa comment đầu file.
2. **`goals.js:361`:** dùng `next.series.title` và `next.series.reward`, không ghép `'unlock.shift.' + level`.
3. **`game.js` `awardBaristaXp`:**
   - Bỏ việc ghép `'unlock.shift.' + level`.
   - Khi lần lên cấp vượt qua một mốc trong `MILESTONES` thì thông báo dùng câu của mốc (`milestone.text`), kể cả mốc có Ca chủ đề.
   - Chỉ khi không có câu mốc mới dùng `unlock.theme` với `series.title`, cuối cùng mới tới `unlock.level`.
   - Tốt nghiệp giữ nguyên nhánh riêng.
4. **Tab và coach:**
   - `journal-view.js`: tab Ca chủ đề mở khi `lv >= BaristaWorkshop.FIRST_LEVEL` hoặc đã có tiến độ, như cũ.
   - `coach.js`: `workshop_tab` dùng `window.BaristaWorkshop?.FIRST_LEVEL ?? 20`. Giữ dự phòng vì `save-test` nạp `coach.js` riêng.
5. **`i18n.js` (vi và en):**
   - `rank.milestone.20` ghi danh hiệu và Tiệc trà Sân Vườn.
   - `rank.milestone.25` ghi Dự án trang trí và chương 2 Tri kỷ (khi đã xong chương 1). Câu này dùng chung với `lv-projects`, có thể viết luôn ở đây.
   - `ws.title` đổi "Lv.25–45" thành "Lv.20–45".
   - Tìm và sửa mọi chuỗi khác nói Ca chủ đề hay Sân Vườn mở ở Lv.25.
6. **Test:**
   - `workshop-test`: `series.garden.level === 20`, `FIRST_LEVEL === 20`.
   - `progression-test`: mốc 20 có câu đúng tiền tố.
   - `browser-test`:
     - Tab Ca chủ đề ẩn ở `xpAt(20) - 1`, hiện ở `xpAt(20)`.
     - Coach `workshop_tab` ở Lv.20.
     - Thanh mục tiêu ở Lv.20 không chứa `unlock.shift.` hay `goal.reward.` thô.
     - Thông báo lên Lv.20 có cả danh hiệu và Sân Vườn.
     - Thông báo lên Lv.30 có tia rót Cầu Vồng.

**Kiểm tra:** `node --test docs/workshop-test.cjs docs/progression-test.cjs docs/save-test.cjs docs/i18n-test.cjs docs/journey-test.cjs`, rồi `node docs/browser-test.cjs`

## `lv-projects`: Dự án mở theo Lv ở Lv.25

**File:** `js/projects.js`, `js/journal-view.js`, `js/coach.js`, `js/goals.js` (nếu có so với 30), `js/i18n.js`, `docs/projects-test.cjs`, `docs/browser-test.cjs`, `index.html`.

**Việc cần làm:**
1. `projects.js` `unlocked()`:
   - Điều kiện Lv đổi 30 thành 25, đặt thành hằng `UNLOCK_LEVEL = 25` và export ra ngoài.
   - Hai điều kiện còn lại (mua hết Cửa hàng và bậc thầy; đủ 24 món Studio xu) giữ nguyên.
   - Khóa Lv riêng của từng bước Dự án giữ nguyên.
2. `journal-view.js` (tab Dự án), `coach.js` (`projects_tab`, có dự phòng như `workshop_tab`) và mọi chỗ khác đang so với 30 cho Dự án thì dùng hằng mới.
3. `i18n.js`: sửa chuỗi nói Dự án mở ở Lv.30 (nếu có), vi và en.
4. Test:
   - `projects-test`: Lv.24 chưa mở (khi không có hai điều kiện kia), Lv.25 mở; bước có khóa Lv riêng vẫn khóa.
   - `browser-test`: đổi các mốc kiểm tra tab hoặc coach Dự án từ Lv.30 sang Lv.25.

**Kiểm tra:** `node --test docs/projects-test.cjs docs/save-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs`

## Việc của tech lead sau khi xong

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md` (các mốc Lv.20, Lv.25, Lv.30).
- Ghi kết quả vào `docs/giai-doan-10-lv20-25.md`.
- Chạy đủ bộ test.

---

# Giai đoạn 9: mục tiêu giữa game và cảnh báo mất save (mt-*, sv-*)

Nguồn:
- [../giai-doan-9-giua-game-va-save.md](../giai-doan-9-giua-game-va-save.md): số đo, kết luận, lý do. Đây là nguồn chuẩn.
- Khảo sát lần 6 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding`. Làm thẳng trên nhánh, không tạo nhánh hay worktree. Phần giai đoạn 8 (gc-*) chưa commit, **không sửa lại hay hoàn tác** nó.

## Phân vai

- **Codex viết code.** Nếu Codex lỗi hoặc hết token, Gemini làm thay. Mỗi lần một task.
  - **Chỉ chạy test liên quan, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`, không đổi hay tạo nhánh, không hoàn tác file ngoài phạm vi task.**
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, tối đa 2 vòng sửa mỗi task, chạy đủ bộ test một lần ở cuối.

## Ràng buộc chung

- Save cũ không bị khóa lại thứ đã có.
- 320×568: báo cáo ngày không cuộn ở lần hiện đầu.
- Chuỗi mới có đủ vi và en.
- Không để lại `console.log`.
- Cập nhật `?v=` của file bị sửa trong `index.html` (đang là `barista64` ở vài file; tăng lên `barista65` cho file sửa trong đợt này).

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

| Điểm của Gemini (khảo sát lần 6) | Ý kiến |
|---|---|
| "Xu dồn không chỗ tiêu sau phút 100" sai, vì Dự án tự mở khi mua hết đồ (`projects.js:148`) | **Đồng ý, đã kiểm chứng.** Bỏ khỏi phạm vi |
| Khoảng trống là thiếu vòng mục tiêu ngắn sau nâng cấp bậc thầy, không phải trống hoàn toàn | **Đồng ý.** Vẫn chọn Hành trình, vì nó đúng là vòng mục tiêu ngắn |
| Lv.15 là mốc tốt nhất (không chọn 13 hay 14) | **Đồng ý** |
| `journey.js` `levels`: thêm 15, giữ 20 | **Đồng ý** |
| Thông báo lên Lv.15 không nói Hành trình vừa mở | **Đồng ý, đã kiểm chứng** (`game.js:116-130`). Gộp vào `mt-journey` |
| Bỏ `sv-nudge`, vì bản Poki luôn ở chế độ `local` | **Đồng ý, đã kiểm chứng** (`scripts/build-poki.cjs:29`) |
| `sv-warn` một dòng gọn, chiếm chỗ `#dayComeback`, nút đóng báo cáo rồi mở Cài đặt; dấu ⚠️ trên ⚙️ | **Đồng ý** |
| Thêm tiền tố `poki_ignore` cho mọi bản save phụ | **Không làm.** Chúng nhỏ, và đổi tên khóa có rủi ro với đường khôi phục. Chỉ đổi khóa thử |
| Clipboard trong iframe, mở 2 tab, Safari xóa dữ liệu | **Để sau**, đã ghi trong hồ sơ giai đoạn 9 |

## `mt-journey`: Hành trình mở ở Lv.15

**File:** `js/journey.js`, `js/journal-view.js`, `js/game.js`, `js/coach.js`, `js/i18n.js`, `docs/journey-test.cjs`, `docs/browser-test.cjs`, `docs/save-test.cjs` (chỉ thêm, không bỏ `lv20`), `docs/progression-test.cjs` nếu cần.

**Việc cần làm:**
1. `journey.js`:
   - Thêm hằng `UNLOCK_LEVEL = 15` và export ra ngoài.
   - `unlocked()` dùng `level >= UNLOCK_LEVEL`, giữ điều kiện 50 ❤️.
   - `levels` thành `[15,20,25,30,32,35,40,45,50]`.
2. Những chỗ khác đang so với 20 cho Hành trình thì dùng `BaristaJourney.UNLOCK_LEVEL` hoặc `BaristaJourney.unlocked(profile)`:
   - `journal-view.js` (tab Hành trình).
   - `game.js` (`isFeatureOpen('journal')`, dòng so `level >= 20`).
   - `coach.js` (`journey_tab`, `swap_goal`: `lv: 15`).
3. `i18n.js`:
   - `trip.locked` đổi Lv.20 thành Lv.15.
   - `rank.milestone.15` thêm "& Hành trình" / "& Journey", giữ tiền tố `Lv.15`.
   - Tìm các chuỗi khác nhắc Hành trình mở ở Lv.20 và sửa theo.
4. `awardBaristaXp` (`game.js`): khi lần lên cấp này vượt qua một mốc trong `baristaXp.MILESTONES` mà không phải mốc Ca chủ đề hay Tốt nghiệp (hai mốc này đã có thông báo riêng), thông báo ghi phần thưởng của mốc, tức chuỗi `rank.milestone.N`, thay cho câu chỉ có danh hiệu. Thông báo Ca chủ đề và Tốt nghiệp giữ nguyên.
5. Test:
   - `journey-test.cjs` đổi mốc XP từ Lv.20 sang Lv.15 và tên test; kiểm tra `metrics.first.lv15` và vẫn có `lv20`.
   - `browser-test.cjs` đổi các chỗ `xpAt(20)` và số XP tương ứng của Hành trình sang Lv.15.
   - `save-test.cjs`: giữ kiểm tra `lv20`, thêm `lv15`.

**Xong khi:**
- Hồ sơ Lv.15 thấy tab Hành trình, có coach. Lv.14 không thấy.
- Lên Lv.15 có thông báo nhắc Hành trình.
- Save cũ có `metrics.first.lv20` vẫn giữ nguyên trường này.
- `journey-balance.cjs` vẫn đạt; ghi số phút lên Lv.50 trước/sau vào báo cáo.

**Kiểm tra:** `node --test docs/journey-test.cjs docs/save-test.cjs docs/progression-test.cjs docs/i18n-test.cjs`, `node docs/journey-balance.cjs`, `node docs/browser-test.cjs`

## `sv-warn`: cảnh báo lưu lỗi ngay trong lúc chơi

**File:** `js/save-manager.js`, `js/game.js`, `js/i18n.js`, `style.css`, `index.html`, `docs/browser-test.cjs`, `docs/save-test.cjs`, `scripts/build-poki.cjs` (chỉ khi cần cho khớp).

**Việc cần làm:**
1. **Khóa thử:** `save-manager.js` đổi khóa thử `__bp_test__` thành `poki_ignore_bp_test`. Khóa này bị Poki bỏ qua khi đồng bộ.
2. **Điều kiện lỗi:** `SaveManager.getStatus()` có `mode === 'memory'` hoặc `localError`. Không tính `cloudError` một mình, khi local vẫn ghi được.
3. **Dòng cảnh báo trong báo cáo ngày** (mọi chế độ có báo cáo ngày Sự nghiệp, kể cả Ngày 1):
   - Một dòng gọn, ví dụ "⚠️ Trình duyệt đang không lưu được tiến độ. Tắt trang là mất." kèm nút "💾 Sao lưu".
   - Dòng nằm ở chỗ của `#dayComeback`. Khi đang lỗi lưu thì ẩn `#dayComeback` và hiện dòng này thay. Có thể dùng chung phần tử nếu gọn hơn.
   - Nút "💾 Sao lưu" gọi `closeAllModals()` rồi mở Cài đặt và cuộn hoặc trỏ tới nút xuất mã (`#btnExportSave`). Đóng Cài đặt thì trở về báo cáo ngày như cách `restoreUnderlyingModal()` đang làm. Kiểm tra không bị chồng 2 overlay.
4. **Dấu ⚠️ trên nút ⚙️:** `#btnSettings` trên HUD và nút Cài đặt ở màn đầu có dấu ⚠️ nhỏ (class CSS) chừng nào còn lỗi. Hết lỗi thì bỏ dấu.
5. **Màn đầu:** giữ dòng `startSaveSummary` như hiện tại.
6. **Test:**
   - `browser-test.cjs` giả lập chế độ `memory` (hoặc `localError`): báo cáo ngày có dòng cảnh báo, `#dayComeback` ẩn, bấm nút mở Cài đặt không chồng overlay, ⚙️ có dấu.
   - Chế độ bình thường không có dòng cảnh báo hay dấu.
   - 320×568 không cuộn.
   - `save-test.cjs` kiểm tra khóa thử mới được ghi rồi xóa, không còn sót.

**Xong khi:** các mục trên đạt; bản Poki (`node scripts/build-poki.cjs` nếu chạy được trong sandbox) vẫn build được.

**Kiểm tra:** `node --test docs/save-test.cjs docs/sdk-test.cjs docs/i18n-test.cjs`, `node docs/browser-test.cjs` ở 390,844 và 320,568

## Việc của tech lead sau khi xong

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md` (Hành trình Lv.15).
- Ghi kết quả vào `docs/giai-doan-9-giua-game-va-save.md`.
- Chạy đủ bộ test.

---

# Giai đoạn 8: giữ chân người mới và lý do quay lại (gc-*)

Nguồn:
- Đánh giá lộ trình của tech lead (Claude) ngày 2026-12-31.
- Hồ sơ điểm yếu và hướng xử lý: [../giai-doan-8-giu-chan.md](../giai-doan-8-giu-chan.md). Đây là nguồn chuẩn cho lý do của từng task.
- Khảo sát lần 5 của Gemini trong [research.md](research.md).

Nhánh gốc `nguoi-moi-onboarding` (commit `cfbb81e`). Làm thẳng trên nhánh này, không tạo nhánh hay worktree.

## Phân vai

- **Codex viết code.** Nếu Codex hết token, Gemini làm thay. Mỗi lần chỉ làm một task.
  - **Chỉ chạy test liên quan đến task, KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, KHÔNG `git push`, KHÔNG `git add`, KHÔNG đổi hay tạo nhánh, KHÔNG hoàn tác file ngoài phạm vi task.**
  - Không cài thư viện, không dùng mạng.
- **Tech lead (Claude)** review `git diff` và chạy test liên quan sau mỗi task.
  - Có lỗi thì giao lại, tối đa 2 vòng mỗi task.
  - **Chạy đủ bộ test là việc của tech lead**, một lần ở cuối: `node --check` mọi JS/CJS, `node --test docs/*-test.cjs`, `audit`/`economy`/`journey-balance`, `browser-test.cjs` ở 390,844 / 320,568 / 1366,768, `LANG=en`, `PROBE_RETENTION=1`.

## Ràng buộc chung

- **Save cũ (`tutorials.pace === 'legacy'`) không đổi hành vi.** Không bị khóa lại thứ đã có, không thấy coach tân thủ.
- Hồ sơ v2 đã sở hữu đồ trong một tab hoặc đã dùng một tính năng thì tính năng đó vẫn mở.
- **Màn 320×568:** báo cáo ngày không được phát sinh cuộn ở lần hiện đầu. `browser-test` đang kiểm tra `day-body.scrollTop`. Nút chính không bị che.
- **Chuỗi hiển thị:** mọi chuỗi mới có đủ tiếng Việt và tiếng Anh trong `js/i18n.js`. `docs/i18n-test.cjs` và `docs/vi-context.cjs` phải đạt.
- Không đổi giá, tiền thuê, tỉ lệ thưởng, trừ khi task ghi rõ.
- Không để lại `console.log`. Cập nhật `?v=` của file JS/CSS bị sửa trong `index.html` theo cách dự án đang làm.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

| Điểm của Gemini (khảo sát lần 5) | Ý kiến |
|---|---|
| HUD `updateTopResources()` tự vẽ mục tiêu Chi nhánh/Hạng, bỏ qua `BaristaGoals` (`game.js:1876-1906`) | **Đồng ý, đã kiểm chứng.** Gộp vào `gc-shop`: HUD dùng `BaristaGoals.getNextGoal()` |
| Dòng tiền thuê nằm trong `<details id="dayDetails">` đóng sẵn, coach trỏ vào đó sẽ không bao giờ hiện | **Đồng ý, đã kiểm chứng.** Bỏ coach `rent`. Ghi tiền thuê ngay trên dòng Chi phí của `#daySummary`, kèm báo trước ở dòng ghi chú ngày mai |
| Khung Đổi Xu lấy Tem hiện ngay khi ví có 1 Tem (`game.js:433`) | **Đồng ý, đã kiểm chứng.** Đợt `hd-*` báo "Đổi Tem mở cùng Studio" là chưa đúng hẳn. Thêm task `gc-exchange` |
| `real_special` không đếm đơn đổi đá, dù đơn đó có nhãn "Khách dặn riêng" (`game.js:183` vs `game.js:3746`) | **Đồng ý, đã kiểm chứng.** Gộp vào `gc-quests` |
| `gc-quests`: chỉ thay từng nhiệm vụ không làm được mà chưa có tiến độ, không bốc lại cả bộ | **Đồng ý** |
| Thêm Xu vào quà điểm danh ngày có Tem | **Không đồng ý.** Ở Ngày 7, thu nhập đã khoảng 480 🪙/phút, nên +40 🪙 không tạo được lý do quay lại. Thay bằng "Món hot hôm nay" (`gc-hot`) để mỗi ngày thật có khác biệt ngay trong vòng pha chế |
| "Món Hot Hôm Nay" theo ngày thật, lọc trong món đã mở | **Đồng ý**, thành task `gc-hot` |
| Lời hẹn đi kèm nhân vật | **Đồng ý một phần.** Dùng trong câu của thẻ `gc-comeback` khi có khách quen (≥ 3 ❤️) |
| Chơi liền từ Ngày 1 tới Ngày 3 không qua màn đầu, nên không thấy Điểm danh | **Đồng ý.** `gc-comeback` có dòng nhận quà điểm danh ngay trong báo cáo ngày từ Ngày 2 |
| Thẻ khách quen dùng ảnh `expressions.star3`, và `getStory()` mở từ hạng 1 | **Đồng ý**, thành task `gc-moment` |
| Icon coach khai báo tĩnh trong `MARKS`, cỡ khoảng 20px | **Đồng ý** |
| Thanh tab Cửa hàng dùng grid 4 cột, ẩn tab sẽ để trống | **Đồng ý.** Tab còn lại chia đều chiều ngang |
| Cảnh báo mất save khi trình duyệt chặn bộ nhớ; lễ hội cuối tuần | **Để sau.** Ghi vào hồ sơ giai đoạn 8 |

## Đợt A: sửa lỗi và làm nhẹ Ngày 2

### `gc-quests`: nhiệm vụ hôm nay chỉ gồm việc làm được

**File:** `js/daily-meta.js`, `js/game.js`, `docs/daily-meta-test.cjs`, có thể thêm `docs/browser-test.cjs`.

**Việc cần làm:**
1. `daily-meta.js` nhận bộ lọc tùy chọn qua `window.BaristaPace?.questOk?.(id)`. Không có hàm này thì mọi nhiệm vụ đều hợp lệ, nên test node cũ không đổi.
2. `game.js` thêm `questOk` vào `window.BaristaPace`:
   - `real_vip` hợp lệ khi `profile.day >= paceDay('vip')`.
   - `real_special` hợp lệ khi `profile.day >= paceDay('custom')`.
   - Save `legacy`: mọi nhiệm vụ hợp lệ.
3. Khi tạo bộ nhiệm vụ cho một ngày, chỉ bốc trong số nhiệm vụ hợp lệ. Vẫn giữ tính tất định theo ngày.
4. Khi đồng bộ cùng ngày (`syncDate`): nhiệm vụ nào không hợp lệ, `progress === 0` và chưa nhận thì thay bằng một nhiệm vụ hợp lệ chưa có trong bộ, tất định theo ngày. Nhiệm vụ đã có tiến độ thì giữ nguyên.
5. `real_special` đếm cả đơn có nhãn "Khách dặn riêng" vì đổi đá. Dùng chung điều kiện với `isCustomizedOrder`. Nhiệm vụ ca `serve_special` đổi theo cho khớp; ghi chú việc này trong báo cáo.

**Xong khi:**
- Test node mới: hồ sơ giả lập Ngày 2 v2 chạy qua nhiều ngày thật liên tiếp, không bao giờ có `real_vip` hay `real_special`.
- Bộ cũ có `real_vip` với tiến độ 0 thì bị thay. Có tiến độ thì giữ.
- Không có bộ lọc thì kết quả giống hệt trước.

**Kiểm tra:** `node --test docs/daily-meta-test.cjs docs/save-test.cjs docs/i18n-test.cjs`

### `gc-exchange`: Đổi Xu lấy Tem thật sự mở cùng Studio

**File:** `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. Khung đổi chỉ hiện khi Studio đang bán hoặc đã sở hữu, hoặc `exchangeCount > 0`. Bỏ điều kiện "ví có Tem" (`game.js:433`). Save `legacy` giữ như cũ.
2. Khi Studio chưa mở (v2), ví Tem trong tab Hôm nay ghi thêm một dòng ngắn: Tem để dành cho 🎨 Studio, mở Ngày 14. Dùng `saleLabel('studio')` hoặc chuỗi tương đương có sẵn.
3. Sửa kiểm tra trong `browser-test.cjs` (khoảng dòng 1721) đang chốt hành vi cũ.

**Xong khi:** hồ sơ v2 Ngày 2 có 1 Tem không thấy khung đổi, và thấy dòng giải thích. Hồ sơ đã đổi trước đó (`exchangeCount > 0`) vẫn thấy khung.

**Kiểm tra:** `node docs/browser-test.cjs` (chỉ đọc kết quả các phần liên quan)

### `gc-shop`: Ngày 2 chỉ có tab Vị, mục tiêu trỏ vào việc làm được

**File:** `js/game.js`, `js/goals.js`, `js/coach.js`, `js/i18n.js`, `style.css`, `index.html` (nếu cần), `docs/browser-test.cjs`, `docs/lo-trinh-mo-khoa-va-huong-dan.md` không sửa (tech lead sửa).

**Việc cần làm:**
1. `PACE` thêm khóa:
   - v2: `gear: 3`, `decor: 4`, `branches: 5`.
   - legacy: `2` cho cả ba.
2. Tab ẩn cho tới khi mở. Tab mở khi một trong các điều kiện đúng:
   - Đã tới ngày mở.
   - Save `legacy`.
   - Đã có đồ trong tab:
     - Thiết bị: có cấp > 0.
     - Trang trí: có `decors` hoặc mẫu ly ngoài mặc định.
     - Chi nhánh: `branch > 0`.

   `openShopModal(tab)` gặp tab đang đóng thì mở tab Vị. Tab còn lại chia đều chiều ngang. Khi chỉ còn 1 tab thì thanh tab có thể ẩn.
3. Dòng "Ngày mai: …" báo tab sắp mở (chuỗi `pace.k.gear`, `pace.k.decor`, `pace.k.branches`, vi và en).
4. Coach `shop_equipment` đổi `day: 3`, `shop_decor` `day: 4`, `shop_branches` `day: 5`. `seenByDefault` tính theo ngày mới. Coach chỉ hiện khi tab đó đang hiện.
5. `goals.js`:
   - Mục tiêu `branch` cần `openOk('branches')`.
   - `equip` cần `openOk('gear')`.
   - `decor` và `skin` cần `openOk('decor')`.
   - Khi `branches` chưa mở và có vị đang bán chưa mua, mục tiêu vị đứng trước mục tiêu hạng.
   - `window.BaristaPace.isOpen` trả đúng cho các khóa mới.
6. HUD `updateTopResources()` lấy chữ và phần trăm từ `BaristaGoals.getNextGoal()` ở mọi trường hợp, khớp với hành động khi bấm `#goalStrip`. Giữ nguyên định dạng số (`fmt`) và câu khi đã hết mục tiêu.
7. Cập nhật kiểm tra trong `browser-test.cjs`:
   - Phần thử 3 tab ở cuối Ngày 1 dùng pace `legacy` hoặc đúng ngày.
   - Thêm kiểm tra: v2 Ngày 2 chỉ thấy tab Vị; Ngày 3 thấy thêm Thiết bị; Ngày 5 thấy đủ 4 tab.
   - Thêm kiểm tra: HUD Ngày 2 v2 không ghi Chi nhánh.

**Xong khi:**
- v2 Ngày 2: chỉ có tab Vị, HUD trỏ vào mua 🍓 Sữa Dâu (hoặc hạng nếu đã mua), bấm thanh mục tiêu mở đúng tab.
- `legacy`: giống trước.
- `docs/journal-test.cjs` vẫn đạt (test node không có `BaristaPace`).

**Kiểm tra:** `node --test docs/journal-test.cjs docs/progression-test.cjs docs/i18n-test.cjs`, rồi `node docs/browser-test.cjs`

### `gc-rent`: báo trước tiền thuê, hiện rõ trong báo cáo

**File:** `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. Báo cáo ngày mà ngày kế tiếp là ngày đầu tiên tính thuê (`nextDay === OPENING_GRACE_DAYS + 1`): ghi chú `#dayUnlockNote` báo "Từ mai quán trả tiền thuê {n} 🪙 mỗi tối. ⚡ Nhập theo gợi ý luôn chừa sẵn khoản này." (vi và en). Ghi chú này đứng sau `report.custom` nếu trùng ngày. Nếu trùng thì nối hai câu, hoặc chọn cách hiển thị gọn hơn, miễn cả hai ý đều có.
2. Dòng Chi phí trong `#daySummary` ghi kèm "(gồm thuê {n} 🪙)" khi tiền thuê > 0.
3. Không đổi tiền thuê, không đổi số ngày miễn.

**Xong khi:** báo cáo Ngày 2 có câu báo trước. Báo cáo Ngày 3 có tiền thuê ngay trên dòng Chi phí. 320×568 không cuộn.

**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568`

## Đợt B: lý do quay lại ngày mai

### `gc-comeback`: nhắc điểm danh và hẹn ngày mai trong báo cáo ngày

**File:** `js/game.js`, `js/i18n.js`, `style.css`, `index.html`, `docs/browser-test.cjs`.

**Việc cần làm:** một dòng gọn trong báo cáo ngày (đặt chỗ hợp lý trong `.day-body`), chỉ hiện ở chế độ Sự nghiệp, từ báo cáo Ngày 2, khi `isDailyTabOpen()`.
1. **Hôm nay chưa điểm danh** (`dailyMeta.canCheckin`): dòng "🎁 Quà điểm danh hôm nay: {label}" kèm nút Nhận. Nút gọi `claimDailyCheckin()`, sau đó dòng chuyển sang trạng thái 2.
2. **Đã điểm danh:** dòng hẹn ngày mai, ví dụ "🌙 Mai ghé: 🎁 {quà ngày mai} · 3 nhiệm vụ mới · 🔥 món hot mới".
   - Ý "món hot" chỉ có khi `gc-hot` đã xong. Làm `gc-comeback` trước thì để chỗ cắm, chưa ghi ý này.
   - Nếu quà ngày mai là Tem và Studio chưa mở, ghi "(để dành Studio)".
   - Nếu có khách quen ≥ 3 ❤️, có thể thay mở đầu bằng tên khách, ví dụ "🌙 Mai Mèo Mochi lại ghé…".
3. Dòng hẹn ngày mai (trạng thái 2) chỉ hiện **một lần mỗi phiên**: khi phiên này đã có ≥ 3 báo cáo ngày, hoặc đã chơi ≥ 8 phút tính từ lúc mở trang. Dùng biến đếm trong RAM, không thêm trường vào save. Dòng nhận quà (trạng thái 1) hiện mỗi lần còn quà chưa nhận.
4. Nhận quà ở đây xong thì màn đầu và tab Hôm nay cũng thấy đã nhận (dùng chung `claimDailyCheckin`).

**Xong khi:**
- v2 chơi liền Ngày 1 → 2 thấy dòng nhận quà ở báo cáo Ngày 2. Nhận được, không nhận trùng.
- Sau 3 báo cáo trong phiên thì thấy dòng hẹn một lần.
- 320×568 không cuộn.
- Dòng không hiện ở Luyện pha, Đua Điểm, Thử Thách.

**Kiểm tra:** `node docs/browser-test.cjs` ở 390,844 và 320,568

### `gc-hot`: Món hot hôm nay

**File:** `js/game.js`, `js/i18n.js`, `style.css`, có thể thêm file thuần `js/daily-hot.js` kèm `docs/daily-hot-test.cjs`, `docs/browser-test.cjs`, `docs/economy.cjs` nếu cần mô phỏng.

**Việc cần làm:**
1. Mỗi ngày thật (`todayIsoDate()`) chọn 1 món, tất định theo ngày:
   - Chỉ chọn món người chơi pha được hôm nay: công thức thường đã mở theo vị đang có. Không chọn Signature, Mix, món Ẩn Ý.
   - Danh sách ứng viên sắp xếp ổn định theo id rồi chọn bằng hash ngày (giống `dateSeed` của `challenges.js`).
   - Khi người chơi mua vị mới, món hot hôm nay **giữ nguyên** (tính một lần khi chưa có cho ngày đó). Lưu `{date, recipeId}` trong RAM, hoặc trong save nếu cần tránh nhảy món khi tải lại trang. Nếu thêm vào save thì `save-manager.js` phải làm sạch trường này và `docs/save-test.cjs` phải có test.
2. Mở từ khi `isDailyTabOpen()` (Ngày 2 hồ sơ v2). Chỉ áp dụng cho ca Sự nghiệp.
3. Đơn món hot được +30% giá bán ly (không cộng vào tiền boa). Thẻ đơn có nhãn 🔥.
4. Mỗi ca Sự nghiệp có ít nhất 1 đơn món hot nếu món đó có trong thực đơn hôm nay, bằng cách thay 1 đơn ngẫu nhiên. Không thay đơn khách VIP, Ẩn Ý, nhà phê bình hoặc đơn kịch bản tutorial.
5. Khung "Hôm nay" ở màn đầu có dòng "🔥 Món hot hôm nay: {món} · +30%".
6. `gc-comeback` thêm ý "🔥 món hot mới" vào dòng hẹn ngày mai.

**Xong khi:**
- Test node: cùng ngày cùng danh sách thì cùng món; ngày khác thì phân bố đều; không chọn Signature hay Mix.
- `economy.cjs` và `journey-balance.cjs` vẫn đạt (ghi số trước/sau vào báo cáo).
- Browser: Ngày 2 v2 thấy dòng món hot ở màn đầu, có ít nhất 1 đơn 🔥 trong ca, giá ly đúng +30%.

**Kiểm tra:** `node --test docs/daily-hot-test.cjs docs/save-test.cjs`, `node docs/economy.cjs`, `node docs/browser-test.cjs`

## Đợt C: làm rõ cảm xúc và hướng dẫn

### `gc-moment`: thẻ khách quen có ảnh

**File:** `js/game.js`, `js/friendship.js`, `style.css`, `docs/browser-test.cjs`, test node liên quan nếu có.

**Việc cần làm:**
1. Thẻ `friend-moment` trong báo cáo ngày có ảnh khách: dùng `expressions.star3`, không có thì dùng `img`. Khung tròn cố định khoảng 40px, `object-fit: cover`. Bố cục ngang: ảnh bên trái, tên và hạng cùng câu thoại bên phải.
2. `friendship.getStory()` trả câu thoại từ hạng 1 (3 ❤️) để Sổ công thức, tab Khách quen, đọc lại được.
3. Tối đa 2 thẻ, không làm báo cáo cuộn ở 320×568.

**Kiểm tra:** `node --test docs/*friend*` (nếu có), `node docs/browser-test.cjs` ở 320,568

### `gc-icon`: biểu tượng trong bong bóng hướng dẫn

**File:** `js/coach.js`, `index.html`, `style.css`, `docs/browser-test.cjs`.

**Việc cần làm:**
1. Mỗi mục trong `MARKS` có trường `icon` tĩnh (emoji của nút đó, ví dụ `quick_restock: '⚡'`, `forecast: '📊'`).
2. Bong bóng hiện icon cỡ khoảng 20px trước câu chữ, trong `#coachBubble`. Không đổi câu.
3. Bong bóng vẫn nằm trong khung và không che nút chính ở 320×568. Các kiểm tra coach hiện có phải đạt.

**Kiểm tra:** `node docs/browser-test.cjs` ở 320,568

## Việc của tech lead sau khi xong các task

- Cập nhật `docs/lo-trinh-mo-khoa-va-huong-dan.md`: ngày mở tab Cửa hàng, Đổi Tem, món hot, dòng điểm danh trong báo cáo.
- Cập nhật `docs/giai-doan-8-giu-chan.md`: kết quả.
- Chạy đủ bộ test như mục Phân vai.

---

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
