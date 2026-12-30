# Plan tính năng mới GĐ5 · sau barista63

Nguồn: [research-features.md](research-features.md) (Gemini, 2026-12-30), [research.md](research.md) §4, docs `giai-doan-5-de-xuat.md`, `5b`–`5e`, `danh-gia-game.md`, và kiểm chứng trên code của tech lead (Claude).
Nhánh gốc: `master`. Làm thẳng trên `master`, không tạo nhánh hay worktree.

**Điều kiện trước khi code:** đợt sửa lỗi `rv-*` (xem [plan.md](plan.md)) phải được bạn commit trước để hai đợt tách bạch. Hiện đợt này vẫn chưa commit.

## Tech lead đã kiểm chứng
- 4 đề `lab` (`workshop.js:26–29`) đều yêu cầu `reqTop` vốn đã có trong món gốc (`matcha_latte` có `cream`, `strawberry_boba` có `berry`, `taro_latte` có `cream`, `ocean_soda` có `citrus`). Chỉ cờ lắc là khác, nên chưa đúng "hai tiêu chí".
- `festival` chỉ dùng `pair[0]`. Đề `duo_bf` (Gấu Bơ & Cáo Kính) dùng `mango_tea`, không có vị gì của Gấu Bơ.
- Decor Studio áp `filter: hue-rotate()` lên cả `.cafe-scene` (`style.css:2833–2835`). Nếu vẽ dự án 5D trong lớp này, màu bảng màu 🎟️ sẽ bị lệch.
- `.game-frame` rộng cố định 430px và được co giãn theo màn hình. Vì vậy chỉ cần một bố cục quầy duy nhất là đúng cho mọi kích thước màn hình.
- `goals.js` trả `complete` ngay khi đạt Lv.50 và không biết đến 5B/5C/5D/5E.

## Đồng ý / không đồng ý với Gemini

| Đề xuất của Gemini | Ý kiến | Lý do |
|---|---|---|
| Thứ tự: (f) → (a) → (c) → (d) → (e) → (b) | **Đồng ý** | (f) dọn nền hiển thị trước khi thêm đồ lên quầy. (a) rẻ mà giá trị cao |
| (f) chuyển `.counter-ledge` sang Flex, tách `#taleCloth`, test va chạm bounding-box | **Đồng ý** | Kiểm chứng tự động được. Giữ nguyên mọi ID cũ |
| (a) chèn nhánh GĐ5 vào `getNextGoal`; sau Lv.50 chỉ `complete` khi xong 5B/5C/5D | **Đồng ý** | Docs 5E chưa chốt phần này. Dẫn tiếp giúp giữ người chơi sau Lv.50 mà không khóa tốt nghiệp |
| (a) thêm trường `pickedDrink/pickedPartner` | **Không làm** | Không cần trường save mới. Nhãn Lv.47/48 đủ để nhắc |
| (c) đơn Món Đại Diện +6 🪙, Khách Đồng Hành +5 🪙, kiên nhẫn +15%, không XP; chỉ chạy nhánh này khi đã tốt nghiệp để không lệch RNG của audit | **Đồng ý** | Thưởng chưa tới 0,5% lãi một ca cuối game. Thiệp mời và bảo hiểm bưu thiếp luôn được ưu tiên hơn |
| (c) bảng hiệu Lv.50 trên `.station-bg-svg` | **Đồng ý** | Đúng tên nút "Cúp & Bảng hiệu" đã có |
| (d) `ruby` thêm 3 yêu cầu (citrus + 4 đá + **cấm lắc**), `spark` cũng cấm lắc | **Không đồng ý một phần** | Docs ghi "hai tiêu chí", không phải ba. Cấm lắc lại cần thêm luật chấm điểm mới (`forbidShake`) dễ gây lỗi. Thay bằng: mỗi đề = **1 topping chưa có ở gốc + 1 thay đổi về đá hoặc lắc**, chỉ dùng `reqTop`, `reqShake:true` và `reqIce` mới |
| (d) `labSign` tên ký 20 ký tự | **Đồng ý, có điều kiện** | Bắt buộc hiển thị qua `textContent` và sanitize ở `clean()`. Không cho "pha lại từ trang công thức" (ngoài phạm vi, vì Sổ đã có nút chơi lại) |
| (d) `festival` một đơn ghép, khách thứ 2 đứng cạnh, đổi base `duo_bf` | **Đồng ý** | Giữ nguyên id vòng nên hồ sơ cũ không mất `done` |
| (e) phím tắt bằng `KeyboardEvent.code`, chặn khi gõ trong ô nhập, `preventDefault` | **Đồng ý** | |
| (e) `Tab` để đổi khay, `Backspace` để đổ ly | **Không đồng ý** | `Tab` là phím điều hướng trợ năng. `Backspace` đổ ly mất nguyên liệu Sự nghiệp nếu bấm nhầm. Dùng `[`/`]` để đổi khay, không có phím đổ ly |
| (e) tách thành 2 task: giảm chuyển động và bàn phím | **Đồng ý** | |
| (b1) SVG 4 dự án ở lớp riêng ngoài filter Studio + Xem trước không đụng save | **Đồng ý** | |
| (b2) chọn 1 dự án `active`, đếm `shifts/progress` như 5B | **Không đồng ý, đề xuất bản gọn hơn** | Thêm một hệ tiến độ thứ ba song song 5A/5B làm UI nặng hơn. Bản gọn: mỗi bước cần **chơi thêm N ca Sự nghiệp kể từ lúc xây bước trước** (N = 2/2/3), lưu `builtAtDays` theo `journal.days`, giữ điều kiện hiện có. Cả 4 dự án tiến song song, không cần chọn. **Đổi luật cho người chơi hiện tại, cần bạn quyết** |

## Phân vai
- **Codex** viết code theo từng task, **lần lượt**, mỗi lần chỉ một task. Codex chỉ chạy test liên quan đến task đó, **KHÔNG chạy toàn bộ bộ test**, không commit, không `git add`, không đổi nhánh. Sandbox của Codex không có mạng. *(Nếu Codex vẫn hết token, tech lead hỏi bạn trước khi tự viết code.)*
- **Tech lead (Claude)** review `git diff` và chạy test liên quan sau mỗi task; tối đa 2 vòng giao lại. Cuối đợt, **chỉ tech lead** chạy **đủ bộ test** một lần: `node --check` mọi file, `node --test docs/*-test.cjs`, `audit`/`economy`/`journey-balance`, `browser-test.cjs` ở 390×844, 320×568, 1366×768 và lượt `PROBE_RETENTION=1`.
- Không cần thư viện mới.

## Các task (làm theo thứ tự)

### ft-ledge · S · Sắp lại huy hiệu trên quầy (f)
- **File:** `index.html` (`.counter-ledge`), `style.css`, `js/tales-view.js` (`counter`), `docs/browser-test.cjs`
- **Làm:** chuyển `.counter-ledge` sang Flex một hàng, chừa chỗ cho chuông. Tách khăn trải quầy 5B chương 3 thành `#taleCloth` ở lớp nền. Giữ nguyên mọi ID cũ và `#taleCounter.dataset.stage`. Bỏ rule `@media(max-width:390px)` tạm cho `.soulmate-rack`.
- **Xong khi:** browser test có hồ sơ cuối game bật đủ 8 phần tử. Mọi cặp phần tử đang hiện không giao nhau (sai số 1px) và đều nằm gọn trong `.counter-ledge`, trên cả 3 kích thước.
- **Kiểm tra:** `node --check js/tales-view.js docs/browser-test.cjs`, `node --test docs/tales-test.cjs`. Tech lead chạy browser test ở 3 kích thước.

### ft-goals · S–M · Thanh mục tiêu dẫn đường GĐ5 (a)
- **File:** `js/goals.js`, `js/game.js` (`runGoalAction`: thêm `type:'tale'`), `docs/goals-test.cjs` (mới), `docs/browser-test.cjs`
- **Làm:** sau mục Bạn thân 25 ❤️, ưu tiên theo thứ tự:
  1. Đơn riêng 5B sẵn sàng
  2. Ca chủ đề 5C đã mở mà chưa xong
  3. Truyện 5B có thể bắt đầu
  4. Bước 5D đủ điều kiện và đủ xu
  5. Lv.45–49 hướng tới mốc 5E kế tiếp
  6. Mốc XP

  Không lặp lại đúng truyện đang ghim trên `#journeyPin`. Sau Lv.50 chỉ trả `complete` khi đã xong 6/6 truyện, 20/20 ca chủ đề và 12/12 bước dự án; nếu chưa thì dẫn tiếp. Phải kiểm tra module có tồn tại trước khi dùng, vì test Node chỉ nạp một phần file.
- **Xong khi:** `goals-test.cjs` phủ từng nhánh và nhánh `complete`. Assert cũ "only complete after level 50" trong browser test được tách thành 2 ca: chưa xong và đã xong GĐ5.
- **Kiểm tra:** `node --test docs/goals-test.cjs docs/progression-test.cjs`

### ft-grad-live · M · Món Đại Diện và Khách Đồng Hành trong ca, bảng hiệu Lv.50 (c)
- **File:** `js/graduation.js` (hàm thuần `pickShiftAppearance`, lời thoại 6 khách), `js/game.js` (`buildDayQueue`, `loadNextCustomer`, `serveDrink`, `applyBranchTheme`), `index.html`, `style.css`, `docs/graduation-test.cjs`, `docs/browser-test.cjs`
- **Làm:**
  - Chỉ áp dụng khi `graduation.graduated` và đang ở chế độ Sự nghiệp.
  - Mỗi ca tối đa 1 đơn 🏆 ĐẠI DIỆN: chỉ tạo khi `canMakeRecipe`, không đè thiệp mời, đơn phê bình hay đơn ẩn ý. Giao đạt 3⭐ được +6 🪙.
  - Mỗi ca tối đa 1 lượt 🐾 ĐỒNG HÀNH: kiên nhẫn ×1,15, có lời thoại riêng, giao đạt ≥2⭐ được +5 🪙.
  - Không cộng XP, không cộng tim.
  - Bảng hiệu Lv.50 bật/tắt cùng nút "Cúp & Bảng hiệu".
  - Hồ sơ chưa tốt nghiệp không được gọi `random()` thêm lần nào.
- **Xong khi:** test `pickShiftAppearance` ở Lv.49, Lv.50 đủ nguyên liệu và Lv.50 thiếu nguyên liệu. Browser test kiểm tra đơn, thưởng và bảng hiệu. `audit.cjs` ra cùng số liệu như trước.
- **Kiểm tra:** `node --test docs/graduation-test.cjs`, `node docs/audit.cjs`, `node docs/economy.cjs`

### ft-lab · S–M · Làm lại Bàn thử vị và Trang công thức ký tên (d1)
- **File:** `js/workshop.js` (dữ liệu `lab`, `choices`, `ticket`, `finish`, `clean`, `render`, `setLabSign`), `js/game.js` (chấm `reqIce`, xử lý `data-lab-sign`), `style.css`, `docs/workshop-test.cjs`, `docs/save-test.cjs`
- **Làm:**
  - Giữ nguyên 4 id vòng. Mỗi đề gồm 1 topping chưa có ở món gốc và 1 thay đổi (`reqShake:true` với món gốc không lắc, hoặc `reqIce` khác món gốc).
  - 3 lựa chọn phân biệt rõ cả 2 tiêu chí.
  - Xong 4/4 thì hiện "Trang công thức" gồm 4 biến thể và tên ký `labSign` (tối đa 20 ký tự, bỏ ký tự điều khiển và `<>"&`), hiển thị bằng `textContent`.
- **Xong khi:** test chứng minh mọi `reqTop` không có trong `base.toppings`; sai một tiêu chí thì không đạt; `labSign` được sanitize (chuỗi `<script>`, dài hơn 20 ký tự); round-trip save và save cũ thiếu `labSign`.
- **Kiểm tra:** `node --test docs/workshop-test.cjs docs/save-test.cjs`

### ft-festival · S–M · Lễ hội bạn bè dùng cả cặp khách, ảnh nhóm và bảng hiệu (d2)
- **File:** `js/workshop.js`, `js/game.js` (`loadNextCustomer`, `applyBranchTheme`), `index.html` (`#customerPartnerImg`, `#festivalBannerSvg`), `style.css`, `docs/workshop-test.cjs`, `docs/browser-test.cjs`
- **Làm:**
  - `ticket()` trả thêm `partnerCustomer = pair[1]`; khách thứ 2 đứng cạnh, nhỏ hơn, không che phiếu đơn.
  - Gợi ý ghi rõ nhu cầu của từng bạn.
  - `duo_bf` đổi sang món hợp cả hai bạn (`choices` phải tìm base trong cả `CHARACTER_RECIPES`).
  - Xong 4/4 thì có ảnh nhóm 6 khách trong Sổ và dây cờ 🎉 trên nền quán, theo `festival.show`.
- **Xong khi:** test chứng minh `customer` khác `partnerCustomer` ở cả 4 đề. Browser test kiểm tra khách thứ 2 hiện trong ca lễ hội rồi ẩn khi thoát, Sổ không tràn ngang.
- **Kiểm tra:** `node --test docs/workshop-test.cjs`

### ft-motion · S–M · Giảm chuyển động (e1)
- **File:** `js/save-manager.js` (`settings.reducedMotion: 'auto'|true|false`), `js/game.js`, `index.html` (`#btnToggleMotion`), `style.css`, `docs/save-test.cjs`, `docs/browser-test.cjs`
- **Làm:**
  - Chế độ `'auto'` theo `prefers-reduced-motion`.
  - Class `.reduced-motion` tắt các keyframe nhấp nháy và rung, thay bằng viền tĩnh để vẫn giữ tín hiệu gameplay.
  - Bỏ hạt bắn, gợn sóng và rung ly khi lắc.
  - **Giữ nguyên** tốc độ rót và vạch PERFECT.
- **Xong khi:** test sanitize giá trị hỏng về `'auto'`; browser test kiểm tra nút bật class và không sinh hạt.
- **Kiểm tra:** `node --test docs/save-test.cjs`

### ft-keys · S–M · Điều khiển bằng bàn phím trên desktop (e2)
- **File:** `js/game.js`, `index.html` (`#helpModal`), `style.css` (`.kbd-hint` chỉ trong `@media (hover:hover) and (pointer:fine)`), `docs/browser-test.cjs`
- **Làm:**
  - Phím `1`–`5`: giữ để rót, chặn `e.repeat`.
  - `Q W E R T`: thêm topping.
  - `Z X C`: thêm bánh.
  - `Space`: lắc ly. `Enter`: giao ly. `H`: mở gợi ý đơn ẩn ý. `[` `]`: đổi khay. `Escape`: đóng modal.
  - Bỏ qua phím khi đang gõ trong `input`/`textarea`, khi modal đang mở (trừ `Escape`), hoặc khi có phím bổ trợ.
  - Dừng rót khi `blur`, `visibilitychange`, `closeAllModals` và khi đổi khay.
- **Xong khi:** browser test pha trọn một ly chỉ bằng bàn phím; `blur` khi đang giữ phím thì dừng rót; gõ trong `#saveCodeBox` không rót.
- **Kiểm tra:** `node --check js/game.js`. Tech lead chạy browser test.

### ft-5d-art · M · Hình vẽ 4 dự án 5D và Xem trước (b1)
- **File:** `js/projects.js` (`sceneSvg(p, preview)`), `js/game.js` (`applyBranchTheme`, `projectAction`: `data-proj-preview`, xóa preview ở `closeAllModals`/nhập mã/reset), `index.html` (2 lớp `.proj-scene-svg` ngoài filter Studio), `style.css`, `docs/projects-test.cjs`, `docs/browser-test.cjs`
- **Làm:**
  - Mỗi dự án có 3 lớp `<g>` theo bước, đổi màu theo bảng màu đang chọn, đặt ở vùng tường trống (không che khách, phiếu đơn hay cột nút).
  - Xem trước bước kế tiếp hoặc bảng màu chưa sở hữu: hiện ảnh nhỏ trong thẻ dự án, kèm nút "Xem trên quán" dùng trạng thái tạm, không sửa `profile`, không lưu.
  - SVG tĩnh, dưới 40 hình mỗi dự án, không dùng blur.
- **Xong khi:** browser test kiểm tra Xem trước không đổi `coins` hay save, đóng modal thì preview biến mất, xây xong bước 1 thì lớp tương ứng hiện đúng màu.
- **Kiểm tra:** `node --test docs/projects-test.cjs`

### ft-5d-steps · M · Mỗi bước 5D cần chơi thêm vài ca (b2) — CHỈ LÀM NẾU BẠN DUYỆT
- **File:** `js/projects.js` (`clean`, `canBuildNext`, `render`), `docs/projects-test.cjs`, `docs/save-test.cjs`
- **Làm:**
  - Thêm `builtAtDays` cho mỗi dự án, lấy theo `journal.days` lúc xây.
  - Bước kế tiếp cần `journal.days - builtAtDays ≥ N` (N = 2 cho bước 2, 3 cho bước 3) cộng với điều kiện hiện có. Bước 1 không đổi.
  - Hồ sơ cũ: bước đã xây giữ nguyên; `builtAtDays` thiếu thì đặt bằng `journal.days` hiện tại (bước kế tiếp cần chơi thêm N ca, không mất gì đã mua).
- **Xong khi:** có test chờ đủ N ca, test migrate hồ sơ cũ có `stage:2`, và round-trip save.
- **Kiểm tra:** `node --test docs/projects-test.cjs docs/save-test.cjs`

### ft-docs · S · Đồng bộ tài liệu
- **File:** `docs/giai-doan-5c.md`, `5d.md`, `5e.md`, `danh-gia-game.md` (mục 6)
- **Làm:** xóa các mục "Chưa làm" đã xong; ghi lại các trường save mới (`workshop.labSign`, `settings.reducedMotion`, và `projects.items.*.builtAtDays` nếu làm b2), sơ đồ phím, luật dẫn đường của thanh mục tiêu. Tech lead điền kết quả đủ bộ test.

## Câu hỏi cần bạn quyết khi duyệt
1. **ft-5d-steps:** có đổi luật 5D (mỗi bước cần chơi thêm 2–3 ca) không? Việc này ảnh hưởng người chơi hiện tại. Mặc định: **không làm** trong đợt này.
2. Làm hết 9 task hay chia 2 đợt? Đề xuất **đợt 1** gồm ft-ledge, ft-goals, ft-grad-live, ft-lab, ft-festival, ft-docs; **đợt 2** gồm ft-motion, ft-keys, ft-5d-art (và ft-5d-steps nếu duyệt).
3. Tên ký trên Trang công thức: cho người chơi tự nhập (mặc định), hay chỉ in cố định "Chủ quán Boba Paws" để khỏi phải có ô nhập?
4. Codex đã có token lại chưa? Nếu chưa, mình tiếp tục viết code thay như phiên trước nhé?
