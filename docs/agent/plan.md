# Giai đoạn 21: Soát hành trình 10 phút đầu ở 3 khổ màn hình

Nguồn: khảo sát lần 18 của Gemini trong [research.md](research.md) (câu hỏi ở [agy-gd21.txt](agy-gd21.txt)), dựa trên 42 ảnh ở [ui-shots-gd21/](ui-shots-gd21/) (14 cảnh × 390×844, 320×568, 1366×768), chụp bằng [scenes.cjs](scenes.cjs). Plan giai đoạn 20 lưu tại [plan-gd20.md](plan-gd20.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task, theo thứ tự bên dưới.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh.**
- **Tech lead (Claude):** review diff, chạy test liên quan, chụp lại cảnh bằng `scenes.cjs` sau mỗi task; sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- **Không đổi kinh tế:** không sửa `CUSTOM_TOPPING_IDS`, tỷ lệ đơn dặn riêng, `forecastStock()`. `economy.cjs` / `journey-balance.cjs` (đã cố định ngày) phải giữ stamps 103.1, xp 7.68, career 486→492, endless 581→418.
- **Không đổi ưu tiên toàn cục của `BaristaGoals.getNextGoal()`**: HUD trong ca vẫn nhắc quà hôm nay trước; chỉ chỉnh ở phạm vi báo cáo cuối ngày.
- **Không thiết kế lại desktop**; không biến `#desktopQuests` thành nút nhận thưởng.
- **Không ẩn phần mã sao lưu** trong Cài đặt vào `<details>`; không thêm lại chữ giải thích dài.
- Test giới hạn từ (`i18n-test`) vẫn đạt. Khóa i18n không còn dùng thì xóa cả vi và en.
- 320×568, 390×844, 1366×768 không vỡ bố cục. **Cache `?v=` file nào sửa thì đặt `barista84`**, không bao giờ giảm.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng trong ảnh hoặc code):**
- **Báo cáo Ngày 1 mâu thuẫn:** `finishDay()` tăng `profile.day` lên 2 trước khi vẽ báo cáo, nên nút mục tiêu ra "Nhận quà hôm nay" trong khi dòng quà ghi "Ngày 2". Báo cáo Ngày 2 có 2 lời kêu gọi nhận cùng một quà; quay lại báo cáo từ modal Nhiệm vụ không vẽ lại ([report1_390x844.png](ui-shots-gd21/report1_390x844.png)).
- **Cài đặt cắt mất nút Đóng** ở 1366×768 và 320×568 ([settings3_1366x768.png](ui-shots-gd21/settings3_1366x768.png)).
- **Nhập kho: thẻ lòi dưới nút dính "Mở Quán"** ở 320×568 ([restock4_320x568.png](ui-shots-gd21/restock4_320x568.png)).
- **Khay topping hiện 🔒** khi kho 0 và chưa công thức nào dùng (`js/game.js:1225`), trong khi đơn dặn riêng có thể gọi topping đó và màn nhập kho gợi ý mua.
- **Sổ quán: "Tuần kế tiếp" lặp tuần hiện tại** khi `journal.since` là 0 (`js/journal.js:178`, `js/journal-view.js:12`). Người chơi mới ít gặp nhưng save cũ có thể gặp.
- **Nút "Nâng cấp" chỉ rộng nửa hàng** khi nút quảng cáo ẩn (báo cáo Ngày 1).
- **Desktop:** bảng phụ hai bên vẫn sáng khi mở modal; dòng mục tiêu "chạm nhận" ở bảng phải không bấm được; khay topping khóa vẫn hiện phím `R`/`T`; modal danh sách chật hơn cả trên điện thoại.
- **Chữ/bố cục nhỏ:** dòng món hot ở màn tiêu đề căn giữa lệch với 2 dòng còn lại; dòng "Ngày mai" rớt 1 chữ; Hướng dẫn chèn thẻ phím tắt giữa bước 3 và 4; icon `🧋` cho topping không khớp `✨` ở nhập kho; danh sách Thử thách rớt dòng và lặp 2 ổ khóa.

**Không đồng ý / để sau:**
- **Nhiệm vụ "Mix Riêng hoặc Tùy chỉnh" xuất hiện Ngày 4:** để sau, vì đổi bể nhiệm vụ có thể ảnh hưởng kinh tế.
- **Dòng gợi ý vai trò trong modal Chế độ:** không thêm, giữ tối giản.

---

## Thứ tự task

### `p21-report-gift`: báo cáo ngày nói nhất quán về quà

**File:** `js/game.js`, `js/goals.js` (nếu cần tùy chọn), `style.css`, `index.html` (cache), `docs/browser-test.cjs`.

1. Báo cáo Ngày 1: mục tiêu trên báo cáo đánh giá "tab Hôm nay đã mở chưa" theo ngày của báo cáo (`dayState.day`), nên không hiện "Nhận quà hôm nay"; dòng hé lộ quà Ngày 2 giữ nguyên.
2. Báo cáo Ngày 2+: khi nút `[Nhận]` trong `#dayComeback` đang hiện, nút mục tiêu không lặp lời nhận cùng quà đó (hiện mục tiêu kế tiếp).
3. `restoreUnderlyingModal()`: khi mở lại `#dayModal`, vẽ lại `renderDayComeback()` và `renderReportGoal()`.
4. `.day-actions`: nút còn lại chiếm cả hàng khi nút quảng cáo ẩn.

**Tiêu chí xong:** báo cáo Ngày 1 không chứa "Nhận quà hôm nay"; báo cáo Ngày 2 chỉ có 1 lời kêu gọi nhận quà; nhận quà qua modal Nhiệm vụ rồi quay lại thì báo cáo cập nhật ngay; nút Nâng cấp rộng đủ hàng ở Ngày 1.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `VIEWPORT=1366,768 node docs/browser-test.cjs`

### `p21-settings-restock`: Cài đặt luôn thấy nút Đóng, nhập kho không lòi thẻ

**File:** `index.html`, `style.css`, `js/i18n.js`, `docs/browser-test.cjs`.

1. `#settingsModal`: phần nội dung cuộn, chân cố định chứa `#btnBackToTitle` và nút Đóng; nút xuất mã sao lưu vừa 1 dòng (rút `save.export` nếu cần). `focusExportSave()` vẫn đưa `#btnExportSave` vào khung nhìn.
2. `#restockModal`: vùng dưới nút dính `#btnConfirmOpenDay` được che kín, không lộ thẻ hàng; bản thu gọn Ngày 2–3 không đổi.

**Tiêu chí xong:** ở 3 khổ, nút Đóng của Cài đặt bấm được ngay khi mở (không cần cuộn); nhập kho Ngày 4 không lộ thẻ dưới nút.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `VIEWPORT=1366,768 node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`

### `p21-journal-lock`: Sổ quán không lặp tuần; khay topping không khóa sai

**File:** `js/journal-view.js`, `js/game.js`, `index.html` (cache), `docs/browser-test.cjs` hoặc `docs/journal-test.cjs`.

1. `JournalView.week()`: "Tuần kế tiếp" tính từ tuần hiện tại, không lặp tuần hiện tại khi `journal.since` là 0.
2. `refreshDispenserStockBadges()`: từ ngày có đơn dặn riêng (`paceDay('custom')`), topping trong danh sách có thể được gọi khi dặn riêng không hiện 🔒 khi kho 0 (hiện `0`, hoặc `HẾT` nếu đơn đang cần), khớp với màn nhập kho. Trước ngày đó giữ như cũ.

**Tiêu chí xong:** Sổ quán với `since = 0` hiện 2 sự kiện khác nhau; Ngày 3+ đơn dặn riêng cần Lát dâu khi kho 0 thì khay hiện `HẾT`, không 🔒.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/journal-test.cjs`

### `p21-desktop-polish`: desktop gọn và bấm được

**File:** `index.html`, `style.css`, `js/game.js`, `docs/browser-test.cjs`.

1. Khi có modal mở: `.desktop-panel` mờ đi (`opacity` thấp, `pointer-events: none`); reduced motion chỉ hạ `opacity`.
2. `#desktopGoal` thành nút bấm, chạy cùng hành động với `#goalStrip`. `#desktopQuests` vẫn chỉ đọc.
3. `#desktopQuests`: số tiến độ không rớt dòng lẻ.
4. Khay topping đang khóa không hiện nhãn phím tắt.
5. Modal danh sách (`#recipesModal`, `#challengesModal`, `#questsModal`, `#settingsModal`) rộng thêm chút trên desktop để bù thanh cuộn (khoảng 376px), không ảnh hưởng điện thoại.

**Tiêu chí xong:** ở 1366×768, mở modal thì bảng phụ mờ và không bấm được; bấm `#desktopGoal` mở đúng modal; khay khóa không có `R`/`T`; Sổ công thức không rớt lẻ icon/giá.
**Kiểm tra:** `VIEWPORT=1366,768 node docs/browser-test.cjs`, `node docs/browser-test.cjs`

### `p21-copy-polish`: căn lề và chữ nhỏ

**File:** `style.css`, `index.html`, `js/i18n.js`, `js/game.js`, `docs/browser-test.cjs`.

1. Màn tiêu đề: dòng món hot căn trái như 2 dòng còn lại; dòng "Ngày mai" cân dòng (`text-wrap: balance`).
2. Hướng dẫn: thẻ phím tắt xuống sau bước 5; `help.expiry` và `stock.summary` dùng `✨` cho topping (vi và en).
3. Thử thách: phần thưởng tách dòng riêng; màn khóa chỉ còn 1 ổ khóa mỗi hàng.

**Tiêu chí xong:** 3 dòng thẻ hôm nay thẳng lề trái; bước 1–5 liền nhau trước thẻ phím tắt; mỗi thẻ thử thách mô tả và thưởng tách 2 dòng, 1 ổ khóa.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/i18n-test.cjs`, `node docs/vi-context.cjs`

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768), `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`. Chụp lại 14 cảnh ở 3 khổ vào `ui-shots-gd21/after/`.

## Ghi chú kết quả

- **Người viết code:** Codex, mỗi lần một task theo thứ tự. Tech lead review diff, chạy test liên quan, chụp lại cảnh sau mỗi task.
- **Sửa sau review (vòng 1):** `p21-copy-polish`: thêm `text-wrap: balance` làm dòng "Ngày mai" tách đôi cụm "Trang / trí"; đã bọc mỗi mục liền một khối, chỉ xuống dòng ở dấu "·" (màn tiêu đề, báo cáo ngày, bảng desktop).
- **Ảnh sau khi sửa:** [ui-shots-gd21/after/](ui-shots-gd21/after/), 14 cảnh × 3 khổ.
- **Bộ test đầy đủ:** unit 156 (155 pass, 1 skip); browser PASS 1574 (390×844), 1573 (320×568), 1570 (1366×768); audit PASS; vi-context OK; build 1.763.853 byte, 73 file.
- **Kinh tế:** stamps 103.1, xp 7.68; career 486→492, endless 581→418 (khớp mốc).
- **Để sau:** nhiệm vụ "Mix Riêng hoặc Tùy chỉnh" xuất hiện từ Ngày 4; dòng mô tả Thử thách vẫn có thể rớt "(2 khách)" xuống dòng.
