# Giai đoạn 16: Hoàn thiện để phát hành Poki và giữ chân người chơi

Nguồn: khảo sát lần 13 của Gemini trong [research.md](research.md) và [../giai-doan-15-tong-quan.md](../giai-doan-15-tong-quan.md). Plan giai đoạn 15 lưu tại [plan-gd15.md](plan-gd15.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

Thứ tự làm: nhóm A (sửa ngay) → nhóm B (Poki) → nhóm C (giữ chân).

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh. Không hoàn tác file ngoài phạm vi task.**
  - Sandbox không có mạng. Dùng được Node 22 và Python PIL 13 (có WebP). Cần thư viện khác thì dừng lại và ghi rõ.
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- Ở 320×568, 390×844 và 1366×768: không vỡ bố cục. Báo cáo ngày không phải cuộn.
- Chuỗi mới phải có đủ vi và en.
- **Phiên bản cache `?v=` không bao giờ giảm.** File nào sửa thì đặt `barista79`.
- Không để lại `console.log`.
- Trường save mới phải có mặc định, được làm sạch trong `save-manager.js`, và có test. Save cũ không bị đổi tiền, kho hay tiến độ.
- Không đổi XP, giá, tiền thuê, lịch `PACE.v2`. Khi tắt các tính năng mới, `journey-balance.cjs`, `audit.cjs` và `economy.cjs` phải cho kết quả như cũ.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý:**
- Đưa khay topping hết hàng về lại ảnh khay xám. `.tray-placeholder` không có CSS, emoji trôi lơ lửng.
- Tạo ảnh ly riêng cho `boba_milk` từ `cup_taro.png` bằng PIL.
- Sửa nút Lắc tràn khung. Thẻ đơn cắt dòng làm `fitOrderTicket()` không bật chế độ thu gọn.
- Các lỗi giai đoạn 15 để lại: nhắc xoay dọc không dừng ca và dùng cú pháp `height < 500px` (không chạy trên Safari < 16.4); thanh kiên nhẫn ngày 1 vẫn nháy đỏ mãi; vùng bấm HUD có thể đè sang cụm xu/sao; `unlockAudio` gỡ listener quá sớm.
- Build Poki: ảnh WebP (chỉ trong `dist/poki`), gộp JS theo thứ tự `index.html`, tên file có hash, kiểm tra đường dẫn. Regex `custExprImg` ([game.js:2773](../../js/game.js)) phải nhận `.webp`, nếu không save giữa ca trên Poki sẽ bị từ chối.
- Poki SDK: timeout khi khởi tạo SDK, bỏ timeout 90 giây của QC trên Poki (nhạc phát đè lên quảng cáo), phím mũi tên không cuộn trang, backup phụ có tiền tố `poki_ignore_`.
- Giữ chân: hé lộ quà điểm danh ở báo cáo Ngày 1, Chế độ Thư giãn, bố cục desktop hai cột phụ.
- Không làm: hũ tiền boa offline, động tác pha mới, biểu cảm SVG, tiếng kêu tổng hợp.

**Không đồng ý:**
- Nâng cache `sdk.js` vì `happyTime`: giai đoạn 15 không sửa `sdk.js`, hàm này đã có từ trước.
- Cho thử lại hồi sinh khi QC lỗi: Poki trả `false` cho cả bỏ qua lẫn không có QC nên không phân biệt được. Giữ một lần, khớp với test hiện có.
- Cozy giảm FEVER xuống ×1,25: quá phức tạp. Chỉ bỏ thưởng tốc độ là đủ cân bằng.
- `gameLoadingFinished` chờ ảnh: chỉ chờ tối đa 1,5 giây để không kéo dài màn tải.

---

## Nhóm A · Sửa ngay

### `p16-tray`: khay topping hết hàng hiện lại ảnh

**File:** `js/game.js`, `js/dock-art.js`, `docs/browser-test.cjs`, `docs/sdk-test.cjs` (nếu đang kiểm tra placeholder), `index.html` (cache).

1. Bỏ nhánh `tray-placeholder` (~`game.js:6868` và ~`1211`). Khay luôn dùng `DockArt.createToppingTrayHTML`, trạng thái hết hàng dùng `.out-of-stock` xám và nhãn HẾT như trước giai đoạn 15.
2. Giữ `DockArt.preload(profile)` có chọn lọc. Thêm `loading="lazy"` và `decoding="async"` cho `img.tray-img`.
3. Sửa test đang dựa vào placeholder.

**Tiêu chí xong:** Ngày 1, cả 5 khay là ảnh. Khay hết hàng có màu xám và nhãn HẾT. Grep `tray-placeholder` không còn trong `js/` và `style.css`.
**Kiểm tra:** `node --test docs/sdk-test.cjs`, `node docs/browser-test.cjs`

### `p16-cup`: ảnh ly Sữa Tươi Trân Châu

**File:** `scripts/make-cup-boba-milk.py` (mới), `assets/cup_boba_milk.png` (mới, sinh từ script), `js/recipes.js`, `index.html` (cache).

1. Script Python PIL đọc `assets/cup_taro.png` và đổi các pixel tông tím (không đụng pixel tối của hạt trân châu và viền) sang tông sữa kem ấm (~`#f5ead6`). Giữ alpha. Lưu thành `assets/cup_boba_milk.png`, cùng kích thước.
2. `boba_milk.img = 'assets/cup_boba_milk.png'`.
3. Chạy script một lần để sinh ảnh. Ghi trong đầu file script cách chạy lại.

**Tiêu chí xong:** Có file ảnh. Ly nhìn trắng sữa, có hạt đen ở đáy (tech lead sẽ xem ảnh). Test progression qua.
**Kiểm tra:** `python scripts/make-cup-boba-milk.py`, `node --test docs/progression-test.cjs`

### `p16-css`: nút Lắc và thẻ đơn

**File:** `style.css`, `js/game.js` (`fitOrderTicket`), `docs/browser-test.cjs`, `index.html` (cache).

1. `.shake-btn`: `width: 100%; min-width: 0`, padding/font vừa khung `.side-controls`. `.out-stock-btn` rộng 100% cột nút.
2. `.order-ticket > .checklist`: không cắt mất chip. Dùng `overflow-y: auto` có thanh cuộn mảnh. `fitOrderTicket()` bật `.compact` khi ticket **hoặc** checklist tràn. Khi `.compact`, câu thoại (không phải câu đố Ẩn Ý) cắt tối đa 2 dòng.
3. browser-test: đơn nhiều thành phần nhất (3 tầng + đá + 2 topping + bánh) ở 320×568 thì mọi chip đều nằm trong vùng thấy được của ticket, hoặc cuộn tới được. Nút Lắc không tràn `.side-controls`.

**Tiêu chí xong:** Như trên, ở cả 3 kích thước.
**Kiểm tra:** `node docs/browser-test.cjs` ở 320,568 và 390,844

### `p16-fix15`: lỗi giai đoạn 15 để lại

**File:** `style.css`, `js/game.js`, `js/audio.js`, `docs/browser-test.cjs`, `docs/sdk-test.cjs`, `index.html` (cache).

1. Nhắc xoay dọc: media query dùng `(max-height: 499px)`. Khi lời nhắc đang hiện (cùng điều kiện qua `matchMedia`, nghe sự kiện `change`), `syncGameplay()` coi là tạm dừng: kiên nhẫn không tụt, gọi `gameplayStop`. Xoay lại thì chơi tiếp.
2. Ngày 1 (đang ở sàn 15%): không bật `.urgent` nhấp nháy, không đổi mặt khách sang `impatient`.
3. `fitHudTargets`: vùng bấm nới ra không được vượt mép trái `.hud-actions` (không đè cụm xu/sao). Test đo ở 320×568, kể cả khi đang ở chế độ Đua.
4. `unlockAudio`: nghe thêm `touchend`. Chỉ gỡ listener khi `ctx.state === 'running'` (kiểm tra trong `.then` của `resume()`).

**Tiêu chí xong:** Có test cho các ý 1–3. Ý 4 có test SDK/audio giả lập nếu làm được.
**Kiểm tra:** `node --test docs/sdk-test.cjs`, `node docs/browser-test.cjs` ở 320,568

---

## Nhóm B · Phát hành Poki

### `p16-bundle`: build Poki nhẹ

**File:** `scripts/build-poki.cjs`, `scripts/png-to-webp.py` (mới), `js/game.js` (regex `custExprImg` nhận `png|webp|svg`; chuẩn hóa ảnh review khi khôi phục), `docs/sdk-test.cjs` (hoặc `docs/build-test.cjs` mới).

1. Ảnh: trong `dist/poki/assets`, đổi mọi `.png` (trừ `favicon-32.png`) sang `.webp` bằng PIL (quality 82, method 6). Thu nhỏ `cust_*` về tối đa 320 px, `jar_*`, `tray_*`, `cup_*` về tối đa 256 px (chỉ khi ảnh gốc lớn hơn). Xóa PNG đã chuyển **trong dist**. Thư mục gốc giữ nguyên PNG.
2. JS: đọc thứ tự `<script src="js/...">` từ `index.html`, áp các transform hiện có (bỏ CrazyGames), nối bằng `;\n` thành `app.<hash8>.js`. Kiểm tra cú pháp bằng `new vm.Script`. Thay các thẻ script trong `dist/poki/index.html` bằng SDK Poki và bundle. Không chép thư mục `js/`.
3. CSS: chép thành `style.<hash8>.css` (chỉ bỏ comment nếu làm an toàn).
4. Đổi đường dẫn `assets/*.png` → `.webp` trong HTML, bundle JS và CSS của dist (kể cả `` `assets/jar_${id}.png?v=` `` trong dock-art và `cup_coffee.png` trong `generateCustomMixRecipe`). **Không** đụng `toDataURL('image/png')`.
5. Cuối build: mọi chuỗi `assets/...(png|webp|svg)` trong dist đều trỏ tới file có thật. Không còn `crazygames`. In tổng dung lượng và số file.
6. Save: mã `BP3.` tạo từ bản PNG nhập vào bản WebP vẫn khôi phục được ca (ảnh review đổi đuôi theo bản đang chạy).
7. Test build: chạy build, parse bundle, kiểm tra đường dẫn, kiểm tra regex nhận `.webp`.

**Tiêu chí xong:** `dist/poki` ≤ 1,8 MB chưa nén, ≤ 15 file tải lúc vào màn tiêu đề. Test qua.
**Kiểm tra:** `node scripts/build-poki.cjs`, test build mới, `node --test docs/sdk-test.cjs docs/save-test.cjs`

### `p16-poki`: đạt yêu cầu SDK Poki

**File:** `js/sdk.js`, `js/game.js`, `js/save-manager.js`, `docs/sdk-test.cjs`, `docs/save-test.cjs`, `index.html` (cache).

1. `GameSDK.init()`: hết 6 giây mà SDK chưa sẵn sàng thì coi như bị chặn QC (`adBlocked = true`) và vẫn vào được game.
2. `gameLoadingFinished()`: gọi sau khi ảnh màn tiêu đề decode xong, tối đa 1,5 giây.
3. `runAd`: trên Poki không dùng timeout 90 giây, tin Promise của SDK. Các nền tảng khác giữ timeout. Chỉ bật lại âm thanh sau khi Promise xong.
4. Phím: luôn `preventDefault` cho phím mũi tên và Space khi không focus vào `input`/`textarea`, để trang Poki không cuộn. Space vẫn kích được nút đang focus khi không chơi.
5. Các khóa backup phụ (`_pre_v9`, `_pre_journal`, `_before_import`…) đổi sang tiền tố `poki_ignore_`, có migrate đọc khóa cũ.

**Tiêu chí xong:** Có test cho ý 1, 3, 4, 5.
**Kiểm tra:** `node --test docs/sdk-test.cjs docs/save-test.cjs`, `node docs/browser-test.cjs`

---

## Nhóm C · Giữ chân

### `p16-d1`: hé lộ quà ngày mai ở báo cáo Ngày 1

**File:** `js/game.js` (`renderDayComeback`), `js/i18n.js`, `docs/browser-test.cjs`, `docs/i18n-test.cjs`.

1. Báo cáo Ngày 1 (khi không có cảnh báo save): hiện một dòng, ví dụ "🎁 Ngày 2: quà điểm danh +40 🪙 và Món Hot mỗi ngày". Số xu lấy từ `CHECKIN_REWARDS[0]`. Không có nút nhận, không có QC.
2. Từ Ngày 2 giữ nguyên hành vi cũ.

**Tiêu chí xong:** Báo cáo Ngày 1 có dòng này và không phải cuộn ở 320×568. Không đổi kinh tế.
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs` ở 320,568

### `p16-cozy`: Chế độ Thư giãn

**File:** `js/save-manager.js`, `js/game.js`, `js/i18n.js`, `index.html`, `style.css`, `docs/save-test.cjs`, `docs/i18n-test.cjs`, `docs/browser-test.cjs`.

1. `settings.cozyMode` mặc định `false`, làm sạch về boolean.
2. Nút bật/tắt "🌿 Chế độ Thư giãn" trong Cài đặt, kèm một dòng giải thích (khách kiên nhẫn hơn, không có thưởng tốc độ).
3. Khi bật, chỉ áp cho career (không áp cho Đua, Thử thách, Tập pha): kiên nhẫn tụt 0,5×, dừng ở sàn 15%, không nháy đỏ, khách không bỏ về. Thưởng tốc độ = 0.
4. Gợi ý một lần: nếu Ngày 2–5 có ít nhất 2 khách bỏ về trong một ca và đang tắt Cozy, báo cáo ngày hiện một dòng gợi ý kèm nút bật. Lưu cờ đã gợi ý.
5. Tắt Cozy (mặc định) thì kinh tế không đổi.

**Tiêu chí xong:** Có test cho save, cho việc khách không bỏ về khi bật, và cho Đua vẫn mất mạng khi bật. Nút gợi ý chỉ hiện một lần.
**Kiểm tra:** `node --test docs/save-test.cjs docs/i18n-test.cjs`, `node docs/journey-balance.cjs`, `node docs/browser-test.cjs`

### `p16-desktop`: desktop có hai cột phụ

**File:** `index.html`, `style.css`, `js/game.js` (`syncDesktopPanels()`), `js/i18n.js`, `docs/browser-test.cjs`.

1. Chỉ khi `(min-width: 980px) and (hover: hover) and (pointer: fine)`: hai panel 220–240 px hai bên `#gameFrame`. Mobile và tablet chạm: `display: none`, bố cục 430 px giữ nguyên, canvas và tọa độ bàn tay hướng dẫn không đổi.
2. Panel trái: phím tắt (`1–5`, `Q–T`, Space, Enter), công thức của đơn hiện tại (tên, tầng, đá, topping). Từ Ngày 2 thêm Món Hot hôm nay.
3. Panel phải: tiến độ nhiệm vụ ca (đọc `dayState.quests`, chỉ hiển thị, nhận thưởng vẫn trong modal), mục tiêu kế tiếp và "Ngày mai mở…".
4. Nền ngoài khung: họa tiết CSS nhẹ theo tông chi nhánh, không dùng ảnh.
5. `syncDesktopPanels()` chỉ gọi khi đổi khách, nhiệm vụ, ngày hay ngôn ngữ, không gọi trong vòng lặp 60 FPS. Ẩn các phần chưa mở theo `PACE` (ngày 1 chỉ có phím tắt và công thức).
6. Nếu panel làm `#gameFrame` nhỏ đi ở 1366×768 thì co panel lại chứ không co khung game.

**Tiêu chí xong:** Ở 1366×768, hai panel hiện, không tràn, `#gameFrame` giữ kích thước như trước. Ở 320×568 và 390×844, panel ẩn và test mobile qua.
**Kiểm tra:** `node docs/browser-test.cjs` ở 1366,768, 390,844 và 320,568

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768), `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`

## Ghi chú kết quả

- Cả 9 task đều do Codex làm, tech lead review. p16-tray mất 3 vòng (vòng 3 chỉ sửa 1 dòng để khôi phục `t('play.out')` + `fmt(count)`). p16-cup mất 1 vòng sửa (bọt và trân châu bị tím). Các task còn lại đạt ngay từ lần đầu.
- Bộ test đầy đủ: unit 151 (150 pass, 1 skip, 0 fail). audit PASS. journey-balance, economy, vi-context exit 0. build 1.483.851 byte / 54 file (trước đó 3,83 MB). browser PASS ở 390×844 (1335), 320×568 (1337), 1366×768 (1334).
- Chưa chụp được ảnh in-game desktop và bản dist/poki (script CDP bị treo nên đã dừng). Cần xem thủ công.
