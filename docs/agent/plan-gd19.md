# Giai đoạn 19: Dạy bằng hình thay chữ

Nguồn: khảo sát lần 16 của Gemini trong [research.md](research.md) (câu hỏi ở [agy-gd19.txt](agy-gd19.txt)). Plan giai đoạn 18 lưu tại [plan-gd18.md](plan-gd18.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

Mục tiêu: những gì người mới đang phải **đọc** trong lúc pha (10 phút đầu), giờ **nhìn** là hiểu. Sau giai đoạn này, hộp chữ `#pourGuide` chỉ còn xuất hiện ở Ngày 1–2 và khi thiếu hàng.

## Phân vai

- **Người viết code:** Codex. Lệnh `codex exec` lỗi `token_revoked` ở giai đoạn 18 và người dùng đã cho Claude viết thay trong phiên này, nên nếu Codex vẫn chưa đăng nhập lại thì Claude viết. Mỗi lần chỉ làm một task, theo thứ tự bên dưới.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh.**
- **Tech lead (Claude):** review diff và chạy test liên quan sau mỗi task, sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- **Không đổi kinh tế:** `journey-balance.cjs`, `audit.cjs`, `economy.cjs` giữ kết quả giai đoạn 18 (stamps 103.1, xp 7.68; career 486→492; endless 581→418).
- **Canvas:** mọi tín hiệu mới vẽ **sau** `if (cupOnly) return;` trong `drawCupScene()`, vì ảnh chụp ly bay và `testLid` dùng phần trước dòng đó. Không dùng `shadowBlur`/`ctx.filter`; glow giả bằng nét `globalAlpha` thấp.
- **Reduced motion:** mọi animation mới có phiên bản tĩnh khi `isReducedMotion()` / `html.reduced-motion`.
- **Nút trong `.side-controls`:** không `rotate`/`translate` chính nút (`#btnShake`, `#btnTrash`), chỉ rung icon con bên trong, nếu không bounding box nở ra và `testTicketLayout` hỏng.
- **Không xóa entry trong `CoachGuide.MARKS`** (`snack_tray`, `tray_pager`, `mystery_hint`, `trash`) để save cũ vẫn migrate được. Khóa i18n không còn dùng thì xóa cả vi và en.
- **Giữ:** câu đố Khách Ẩn Ý; dòng chữ khi thiếu hàng kèm nút `😔 Hết hàng`; `#tutPointer` giữ `pointer-events: none`, không dim màn hình, không bắt bấm "Tiếp tục".
- Test giới hạn từ giai đoạn 18 (`i18n-test`) vẫn phải đạt.
- 320×568, 390×844, 1366×768 không vỡ bố cục. **Cache `?v=` file nào sửa thì đặt `barista82`**, không bao giờ giảm.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng trong code):**
- Vạch trên ly sáng xanh theo `Math.abs(totalFill - cum) <= tol` (`js/game.js:7185`), không xét mốc 95% của tầng cuối. Với vòi rót cấp cao, vạch sáng từ khoảng 90% trong khi GIAO LY còn khóa. Sửa luôn trong `p19-pour-cue`.
- Chip "đang tới lượt" (`.active-step`) chỉ có ở tầng nước (`js/game.js:4180`), nên hộp chữ bước phải bật suốt Ngày 1–5 (`js/game.js:4330`).
- Đơn Ẩn Ý lặp thông tin thưởng/gợi ý ở tiêu đề, nút gợi ý, `#pourGuide` (luôn hiện vì điều kiện `!hidden`) và dòng "✨ Mới!".
- `updateTutorialPointer()` đã có nhánh trỏ tab khay và nút bánh, chỉ thiếu điều kiện bật lần đầu (`!c_tray_pager`, `!c_snack_tray`).
- Giai đoạn 18 rút `guide.tapShake` nên mất ý "chạm vào ly để lắc". Mũi tên cong quanh ly sẽ dạy lại ý này bằng hình.

**Không đồng ý / để sau:**
- **Hạ hộp chữ bước xuống chỉ Ngày 1** (Gemini gợi ý `≤ 1` hoặc `≤ 2`): chọn `≤ 2` cho an toàn, vì Ngày 2 có đơn dặn riêng đầu tiên.
- **Thời tiết chỉ bằng icon vị** (`🫧🍊🍓`): để sau. Người mới chưa thuộc icon vị, và mô tả thời tiết vừa rút ở giai đoạn 18.
- **Rút nhãn tồn kho/HSD trong nhập kho, thanh nấc cấp thiết bị:** để sau, không thuộc màn pha.
- **Nền dâng trên nút GIAO LY khi chưa đủ 95%** (mục C3): gộp vào `p19-steps` dạng tùy chọn; nếu làm `testTicketLayout` khó giữ thì bỏ và ghi lại.

---

## Thứ tự task

### `p19-pour-cue`: vạch xanh báo "thả tay" và số tầng trên ly

**File:** `js/game.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`.

1. Trong `drawCupScene()` (mục vạch đích): tính vùng chuẩn giống `updateTutorialPointer`. Tầng cuối dùng `Math.max(cum - tol, getMinServeFill())`, và chỉ sáng khi tầng đang rót đúng vị (Ẩn Ý thì bỏ qua vị).
2. Lần đầu tầng vào vùng chuẩn: ghi `cup.zoneHitAt[idx]` (không lưu vào save), phát 1 ripple xanh (dùng `ripples` có sẵn) và vạch lóe ≤ 320 ms. Reduced motion: không ripple, vạch liền dày 3.2px màu đậm.
3. `#tutPointer`: thêm class `release-now` khi `isReleaseNow`; `.tut-ripple` đổi sang xanh lúc đó.
4. Đơn ≥ 2 tầng: nhãn cạnh vạch thành `①🥛 60%`, tầng chưa tới giảm `globalAlpha` 0.65. Nhãn kẹp `maxWidth` để không đụng `.side-controls`.

**Tiêu chí xong:** tầng cuối không sáng xanh dưới 95%; ripple chỉ phát 1 lần mỗi tầng; `①②③` hiện trên ly; không có gì vẽ trước `cupOnly`.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs` (có `testLid`).

### `p19-shake-cue`: mũi tên lắc quanh ly và chấm tiến độ

**File:** `index.html`, `js/game.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`.

1. Helper `isShakeTurn()`: đơn cần lắc, chưa đủ 3 lần, đã rót đủ (≥ mốc giao) và đủ đá, không Ẩn Ý chưa lộ, chưa đậy nắp.
2. Khi `isShakeTurn()`: vẽ 2 cung mũi tên ngược chiều hai bên thân ly (sau `cupOnly`), lắc nhẹ theo thời gian; reduced motion thì vẽ tĩnh.
3. `#btnShake`: thêm `.shake-ico` và 3 chấm `.shake-dots` (●○○ → ●●○ → ✓). Class `.need-shake` cho glow (`box-shadow`) và icon rung; reduced motion dùng `outline` tĩnh. `cup.shake`/`cup.shakes` rút còn `LẮC` / `SHAKE`, giữ `aria-label` đọc `n/3`.
4. Khi mũi tên đã dạy lắc: bỏ `guide.shake` khỏi dòng "✨ Mới!" (giữ `shake` trong `MECHANIC_TUTORIALS` để bàn tay vẫn bật lần đầu).

**Tiêu chí xong:** mũi tên chỉ hiện đúng lượt lắc; chấm cập nhật khi chạm ly hoặc nút; `#btnShake` vẫn nằm gọn trong `.side-controls`.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`

### `p19-steps`: chip sáng theo từng bước, chấm đá

**File:** `js/game.js`, `style.css`, `docs/browser-test.cjs`.

1. Chip đá: thay `🧊 0/2` bằng `🧊` + chấm CSS (`.ice-dots i`: `.on` theo số lần đã chạm, `.over` đỏ khi dư đá). Giữ `▲`/`▼` cho đơn dặn riêng và `aria-label` đọc `n/total`.
2. `.active-step` chuyển theo bước: nước → đá → lắc → topping → bánh. Luôn có đúng 1 chip `.active-step` khi chưa xong.
3. Hộp chữ bước (`basicStepsOn`) chỉ bật ở Ngày ≤ 2 (cùng practice / bàn tay bật tay). Thiếu hàng, tin mới, rót chưa đủ vẫn hiện như cũ.
4. (Tùy chọn) `#btnServe.locked` có nền dâng theo `fill / 0.95`.

**Tiêu chí xong:** chip đá đúng số chấm, chấm đỏ khi dư; `.active-step` đi đúng thứ tự; Ngày 3+ không còn hộp chữ bước ở đơn thường; phiếu không tràn ở 320×568.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`

### `p19-hand-shift`: bàn tay chỉ Khay 2, bánh, Pha lại lần đầu

**File:** `js/game.js`, `js/i18n.js`, `js/coach.js` (nếu đổi `textKey`), `style.css`, `docs/browser-test.cjs`.

1. `updateTutorialPointer()` bật bàn tay thêm khi: lần đầu cần đổi khay (`!c_tray_pager`, bình ở khay khác) và lần đầu cần bánh (`!c_snack_tray`, mọi bước khác đã xong). Tag: `pointer.switch`, khóa mới `pointer.snack` (`THÊM BÁNH!` / `ADD PASTRY!`).
2. Pha sai vị / tràn vạch từ Ngày 2 (`isCupMistaken()`): chip tầng sai chuyển `.chip-short`, lần đầu (`!c_trash`) bàn tay trỏ `#btnTrash` với tag `pointer.trash` (`PHA LẠI!` / `REMAKE!`); `#btnTrash` có glow.
3. Bỏ 3 nhánh tương ứng (`tray_pager`, `snack_tray`, `trash`) khỏi `shiftGuideNews()`; xóa `coach.tray_pager`, `coach.snack_tray`, `coach.trash` khỏi i18n nếu không còn dùng (entry trong `MARKS` giữ, `textKey` đặt `null`).
4. Chỉ ở Sự nghiệp (không legacy, không practice); cờ `c_*` vẫn lưu như hiện tại.

**Tiêu chí xong:** 3 tình huống trên do bàn tay dạy, `#pourGuide` không hiện "✨ Mới!" cho chúng; bấm đúng chỗ thì cờ được lưu và bàn tay tắt.
**Kiểm tra:** `node docs/browser-test.cjs` (viết lại phần `testShiftGuides`), `node --test docs/save-test.cjs docs/i18n-test.cjs`

### `p19-mystery-bar`: Ẩn Ý gọn một hàng

**File:** `js/game.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`, `docs/i18n-test.cjs` (nếu cần).

1. `#orderTitle` đơn Ẩn Ý chỉ còn badge `🕵️ ẨN Ý` (bỏ `+15🪙` và `Đoán món` trùng; `order.guess` giữ cho panel desktop nếu còn dùng).
2. `#orderChecklist` nhánh Ẩn Ý: 1 hàng `.mystery-bar` gồm chip thưởng `🕵️ +15🪙` (Endless `+≈10🪙`, Thử thách không có xu) và nút gợi ý gọn `💡 −5🪙` (`💡 Miễn phí` khi ví < 5; disabled `order.short` khi thiếu hàng; Thử thách disabled với `aria-label` `order.noHint`).
3. `#pourGuide` ẩn ở đơn Ẩn Ý đủ hàng; bỏ nhánh `mystery_hint` khỏi `shiftGuideNews()`; xóa `guide.guess`, `guide.reward`, `coach.mystery_hint` nếu không còn dùng.

**Tiêu chí xong:** thông tin thưởng/gợi ý chỉ xuất hiện 1 lần; câu đố không bị cắt ở 320×568; Thử thách không lộ xu.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768), `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`. Chụp lại màn pha Ngày 1 (ly 2 tầng, lắc) để so trước/sau.

## Ghi chú kết quả

- **Người viết code:** Codex (đã đăng nhập lại), mỗi lần một task theo đúng thứ tự. Tech lead review diff và chạy test sau mỗi task.
- **Sửa sau review (vòng 1):**
  - `p19-mystery-bar`: check `challenge hint locked` trong `browser-test.cjs` còn so chữ cũ; đã sửa sang `aria-label`.
  - `p19-shake-cue`: DOM giả lập `docs/game-document.cjs` thiếu `querySelectorAll` nên `journey-balance` crash; đã thêm stub.
- **Bộ test đầy đủ:** unit 156 (155 pass, 1 skip); browser PASS 1502 (390×844), 1504 (320×568), 1501 (1366×768); audit PASS; vi-context OK; build 1.760.207 byte, 73 file.
- **Kinh tế:** journey stamps 103.65, xp 7.734; economy career 483→488, endless 581→418. Các số này khác mốc giai đoạn 18 nhưng **bản HEAD (chưa có thay đổi giai đoạn 19) chạy ngày 2027-01-02 cho đúng cùng con số**. Vậy chênh lệch đến từ ngày chạy mô phỏng, không phải từ code mới.
