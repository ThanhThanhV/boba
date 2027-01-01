# Giai đoạn 22: Bản tiếng Anh sạch cho người chơi Poki

Nguồn: khảo sát lần 19 của Gemini trong [research.md](research.md) (câu hỏi ở [agy-gd22.txt](agy-gd22.txt)), dựa trên 81 ảnh giao diện tiếng Anh ở [ui-shots-gd22/](ui-shots-gd22/) (27 cảnh × 390×844, 320×568, 1366×768), chụp bằng `UI_LANG=en-US node docs/agent/scenes.cjs`. Plan giai đoạn 21 lưu tại [plan-gd21.md](plan-gd21.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task, theo thứ tự bên dưới.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh.**
- **Tech lead (Claude):** review diff, chạy test liên quan, chụp lại cảnh (cả tiếng Anh và tiếng Việt) sau mỗi task; sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- **Không đổi kinh tế, không đổi lịch mở khóa.** Mốc `economy.cjs` / `journey-balance.cjs` giữ nguyên (stamps 103.1, xp 7.68, career 486→492, endless 581→418).
- **Bản tiếng Việt không được xấu đi:** mọi thay đổi hiển thị phải chụp lại cả tiếng Việt.
- **Không nhân đôi ảnh** thành bản `_en`; dùng một bộ ảnh nhãn trơn + chữ HTML.
- **Không viết lại thoại, thư, truyện** (`voice.*`, `letter.*`, `tale.*`, `story.*`), trừ chỗ còn chữ Việt trong bản en.
- **Không nới giới hạn từ của test p18.**
- 320×568, 390×844, 1366×768 không vỡ bố cục. **Cache `?v=` file nào sửa thì đặt `barista85`**; ảnh bình/khay dùng mã riêng `VER` trong `js/dock-art.js`, cũng đặt `barista85`.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng):**
- **Nhãn bình/khay tiếng Việt vẽ cứng trong 10/12 ảnh PNG** (`assets/jar_*.png`, `assets/tray_*.png`). Tech lead đã phóng to `jar_coffee.png`, `tray_ice.png`: dải nhãn là hình chữ nhật màu kem phẳng, xóa chữ bằng PIL (có sẵn trên máy) là khả thi. `js/dock-art.js` chỉ xuất `<img>`.
- **Tên món trong bản en còn chữ Việt và ngoặc đơn dài:** `Cà Phê Đá (iced coffee)`, `Bạc Xỉu (sweet milk coffee)`, `Trà Đào (peach orange tea)`, `Mochi’s Cà Phê Muối`, cùng `grad.drinkDefault`, `story.corgi.3`. Chúng gây rớt dòng ở phiếu order, Sổ công thức, bảng desktop. Nơi khác (hồ sơ khách `fav_en`, `order.coffee`) lại dùng tên tiếng Anh, nên đang không nhất quán.
- **Thuật ngữ đụng nhau:** "Rush" vừa là Ngày cao điểm vừa là chế độ Đua; "Riddle guests" / "Mystery"; "branches" / "Cafés"; "customers" / "guests"; "Cat Helper" / "Helper Cat"; "Décor" / "Decor"; "purple chips" là từ của lập trình viên.
- **Lỗi bố cục bản en:** Sổ công thức rớt dòng; tiền thuê chi nhánh tách số khỏi đơn vị; bảng desktop đơn Ẩn Ý dính chữ "Guess" vào câu đố; thanh mục tiêu Thử thách rớt 2 dòng và lặp số khách.

**Quyết định đã được người dùng xác nhận (2027-01-02: "dùng tên tiếng Anh"):**
- **Tên món tiếng Anh:** tech lead chọn tên tiếng Anh ngắn, bỏ chữ Việt trong bản en: `Iced Coffee`, `Sweet Milk Coffee`, `Peach Orange Tea`, `Mochi’s Salted Coffee`. Bản tiếng Việt giữ nguyên tên Việt. Lý do: người chơi Poki đọc tên món dưới áp lực thời gian, chú thích trong ngoặc gây rớt dòng, và tên tiếng Anh đã dùng sẵn ở hồ sơ khách. Việc này đổi một assertion có chủ ý trong `docs/i18n-test.cjs:130` (`'Bạc Xỉu (sweet milk coffee)'`). Nếu muốn giữ nét Việt trong bản en, phương án thay thế là chỉ rút ngoặc, giữ tên Việt không dấu.

**Không đồng ý / để sau:**
- **Đổi `today.gift` thành `Check-in {day}/7`:** để sau, cần xem chu kỳ điểm danh có đúng 7 bước không.
- **Đổi tên Hạng quán, tên chi nhánh trong `branch.*`:** chỉ làm cho khớp giữa các nơi hiển thị, không đặt tên mới.

---

## Thứ tự task

### `p22-dock-labels`: nhãn bình/khay theo ngôn ngữ

**File:** `assets/jar_*.png`, `assets/tray_*.png`, `scripts/` (script xóa nhãn, để chạy lại được), `js/recipes.js`, `js/dock-art.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`, `docs/i18n-test.cjs`.

1. Viết script Python (PIL) xóa chữ trên dải nhãn kem của 12 ảnh, giữ nguyên tên file, kích thước, viền dải nhãn và phần ảnh còn lại. Lưu script vào `scripts/` để chạy lại được (chỉ đọc/ghi `assets/`).
2. Thêm `short` / `short_en` cho `TOPPINGS` (ví dụ `Đá`/`Ice`, `Trân châu`/`Boba`, `Kem`/`Cream`, `Dâu`/`Berry`, `Cam`/`Citrus`); `LIQUIDS` dùng `short`/`short_en` có sẵn.
3. `js/dock-art.js`: hiện nhãn bằng `<span class="dispenser-label">` / `<span class="tray-label">` (`aria-hidden`), đặt đúng giữa dải nhãn; tăng `VER` để trình duyệt tải ảnh mới. Đổi ngôn ngữ giữa ca thì nhãn đổi theo.
4. Thêm test: ở cả `lang=vi` và `lang=en`, nhãn hiện đúng ngôn ngữ, nằm trọn 1 dòng trong dải nhãn (không tràn), không che badge kho hay phím tắt.

**Tiêu chí xong:** ảnh không còn chữ nào; tiếng Việt nhìn gần như cũ (chữ HTML thay chữ in sẵn); tiếng Anh hiện `Coffee`, `Milk`, `Ice`, `Boba`…; build Poki không tăng số file.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`, `node scripts/build-poki.cjs`; tech lead chụp lại `day1first`, `tray2`, `endless` ở vi và en.

### `p22-en-recipe-names`: tên món tiếng Anh, bỏ chữ Việt sót trong bản en

**File:** `js/recipes.js`, `js/i18n.js`, `index.html` (cache), `docs/i18n-test.cjs`.

1. `name_en`: `Iced Coffee`, `Sweet Milk Coffee`, `Peach Orange Tea`, `Mochi’s Salted Coffee`; `quote_en` của Bạc Xỉu bỏ chữ Việt.
2. `grad.drinkDefault` (en) → `Iced Coffee`; `story.corgi.3` (en) → `golden latte` cho khớp món của Corgi.
3. Sửa assertion ở `docs/i18n-test.cjs` theo tên mới.

**Tiêu chí xong:** không còn chữ có dấu tiếng Việt trong bảng en và các trường `*_en`; phiếu order, Sổ công thức, bảng desktop bản en không rớt ngoặc hay để icon 💌 đứng lẻ dòng.
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs`

### `p22-en-layout`: 4 lỗi rớt dòng/dính chữ của bản en

**File:** `style.css`, `js/game.js`, `js/i18n.js`, `index.html` (cache), `docs/browser-test.cjs`.

1. Sổ công thức: 5 món đầu vừa 1 dòng tên + 1 dòng nguyên liệu ở 3 khổ (rút `book.shake`, chỉnh padding nút Luyện/Practice nếu cần).
2. Chi nhánh: dùng một kiểu dấu chấm `·`; cụm tiền thuê không tách số khỏi đơn vị.
3. Bảng desktop đơn Ẩn Ý: tên món xuống dòng riêng, tách khỏi câu đố; `order.guess` (en) thành `Mystery drink`.
4. Thanh mục tiêu Thử thách: bỏ lặp số khách, vừa 1 dòng.

**Tiêu chí xong:** 4 chỗ trên sạch ở cả en và vi, 3 khổ.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `VIEWPORT=1366,768 node docs/browser-test.cjs`

### `p22-en-terms`: thống nhất thuật ngữ và câu tiếng Anh

**File:** `js/i18n.js`, `js/recipes.js`, `docs/i18n-test.cjs`.

1. Ngày cao điểm đổi thành **Busy day** (`play.rush`, `pace.k.rush`, `stock.firstRush`, `stock.rush` bản en); "Rush" chỉ còn cho chế độ Đua.
2. Thống nhất: `Mystery` (bỏ `Riddle guests`), `guests` (bỏ `customers`), `cafés` (bỏ `branches` ở nơi người chơi thấy), `Helper Cat`, `Decor`, `pastries` (bỏ `treats`/`snacks` ở nơi hiển thị), `trays` (bỏ `taps` ở phím tắt), `×3` thay `x3`, `Custom` cho đơn dặn riêng.
3. Sửa câu vụng theo mục B của khảo sát: `guide.custom` (bỏ "chips"), `report.tomorrow` → `▶ Start Day {n}`, `report.rentTomorrow`, `report.day2Preview`, `week.task.*`/`daily.real_3star` ("at 3⭐"), `gear.condition` → `Condition:`, `stock.liquids` ("last {n} days"), `practice.night` (bỏ "pp"), `ws.prompt.lab` ("clues"), `shift.serve_special`, tên chi nhánh/hạng khớp giữa `branch.*` và `BRANCHES`/`SHOP_RANKS`.

**Tiêu chí xong:** `i18n-test` (gồm giới hạn từ p18) đạt; tìm trong bảng en không còn `purple chips`, `pp`, `customers`, `Riddle guests`, `Cat Helper`, `Décor` (trừ nếu cố ý), `Tea Shop`.
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs`

### `p22-en-guard`: test chặn chữ Việt lọt vào bản en

**File:** `docs/i18n-test.cjs`, `docs/browser-test.cjs`.

1. `i18n-test`: quét bảng en và mọi `*_en` trong `recipes.js`, cấm chữ có dấu tiếng Việt (cho phép `é` trong `café`); danh sách trắng các khóa en trùng vi (thương hiệu, phím, số) để phát hiện khóa mới quên dịch.
2. `browser-test`: thêm chế độ chạy tiếng Anh (hoặc một khối test chuyển sang en) quét chữ hiển thị trên DOM ở màn tiêu đề, ca chơi, báo cáo, nhập kho, cửa hàng, Sổ công thức, Cài đặt; có chữ Việt thì fail.

**Tiêu chí xong:** test mới đạt; cố ý chèn một chữ có dấu vào bảng en thì test fail (kiểm thử một lần rồi hoàn lại).
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/browser-test.cjs`

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768) và chế độ tiếng Anh mới, `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`. Chụp lại 27 cảnh tiếng Anh vào `ui-shots-gd22/after/`, và các cảnh có bình/khay bằng tiếng Việt để xác nhận không xấu đi.

## Ghi chú kết quả

- **Người viết code:** Codex, mỗi lần một task theo thứ tự. Tech lead review diff, chạy test liên quan, chụp lại cảnh ở cả tiếng Anh và tiếng Việt sau mỗi task.
- **Sửa sau review (vòng 1):** `p22-dock-labels`: nhãn khay lát dâu trùng chữ với bình Sữa Dâu (`Dâu`/`Berry`); đổi thành `Lát dâu`/`Berries`, `Cam chanh`/`Citrus`.
- **Sửa thêm trong `p22-en-guard`:** check `Vietnamese HUD after switch` hỏng khi chạy `LANG=en` (do giai đoạn 18 đổi `guide.pour`); đã đổi sang so theo `t()`. Chế độ `LANG=en` giờ chạy hết.
- **Ảnh sau khi sửa:** [ui-shots-gd22/after/](ui-shots-gd22/after/) (27 cảnh tiếng Anh × 3 khổ), [ui-shots-gd22/after-vi/](ui-shots-gd22/after-vi/) (4 cảnh tiếng Việt có bình/khay).
- **Bộ test đầy đủ:** unit 159 (158 pass, 1 skip); browser tiếng Việt PASS 1574 (390×844), 1573 (320×568), 1570 (1366×768); browser tiếng Anh PASS "English scan" 205 màn (390×844), 197 màn (1366×768), đạt ở 320×568; audit PASS; vi-context OK; build 1.759.686 byte, 73 file.
- **Kinh tế:** stamps 103.1, xp 7.68; career 486→492, endless 581→418 (khớp mốc).
