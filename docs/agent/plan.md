# Giai đoạn 17: Ấn tượng phiên đầu, thân thiện người mới, lý do chơi thêm

Nguồn: khảo sát lần 14 của Gemini trong [research.md](research.md) (câu hỏi ở [agy-gd17.txt](agy-gd17.txt)). Tech lead đã kiểm chứng các nhận định chính trên code. Plan giai đoạn 16 lưu tại [plan-gd16.md](plan-gd16.md).

Nhánh gốc `nguoi-moi-onboarding`, làm thẳng trên nhánh. Không tạo nhánh, không tạo worktree.

Thứ tự làm: nhóm A (ấn tượng) → nhóm B (người mới, sửa lỗi) → nhóm C (chơi thêm).

## Phân vai

- **Codex viết code.** Mỗi lần chỉ làm một task.
  - **Chỉ chạy test liên quan đến task. KHÔNG chạy toàn bộ bộ test.**
  - **KHÔNG `git commit`, `git push`, `git add`. Không đổi hay tạo nhánh. Không hoàn tác file ngoài phạm vi task.**
  - Sandbox không có mạng. Dùng được Node 22 và Python PIL 13. Cần thư viện khác thì dừng lại và ghi rõ.
- **Tech lead (Claude)** review diff và chạy test liên quan sau mỗi task, sửa tối đa 2 vòng. **Việc chạy đủ bộ test là của tech lead**, chạy một lần ở cuối giai đoạn.

## Ràng buộc chung

- Ở 320×568, 390×844 và 1366×768: không vỡ bố cục. Báo cáo ngày không phải cuộn ở 390×844. Ở 320×568 không làm báo cáo cao hơn hiện tại.
- Chuỗi mới phải có đủ vi và en. Bản vi thuần Việt (chuỗi mới không dùng "Shop", "SFX").
- **Phiên bản cache `?v=` không bao giờ giảm.** File nào sửa thì đặt `barista80`.
- Không để lại `console.log`.
- Trường save mới phải có mặc định, được làm sạch trong `save-manager.js`, và có test. Save cũ không bị đổi tiền, kho hay tiến độ.
- **Không đổi XP, giá, tiền thuê, ngưỡng sao, lịch `PACE.v2`.** `journey-balance.cjs`, `audit.cjs` và `economy.cjs` phải cho kết quả như giai đoạn 16 (stamps 103.45, xpPercent 7.68; career 486→492/phút; endless 581→418).
- Hiệu ứng mới phải tôn trọng `prefers-reduced-motion` và không chặn thao tác (bấm tiếp vẫn được).

## Đánh giá tổng quan (tech lead)

- **Đã mạnh:** vào chơi trong 2 giây, cảm giác rót và âm thanh, ly thật bay lên quầy, mỗi ngày mở một thứ mới, báo cáo ngày gọn, Chế độ Thư giãn, điểm danh không mất chuỗi.
- **Yếu nhất lúc này:** (1) 30 giây đầu chưa có trân châu, món đầu là cà phê đen; (2) lúc giao ly thiếu cao trào (không nắp, không ống hút, điểm hiện một lần cả cục); (3) khách nói câu giống nhau, không có cá tính; (4) nhập kho Ngày 2 và chuỗi coach dày đặc Ngày 2–3; (5) báo cáo ngày ít hé lộ ngày mai sau khi PACE hết mốc (sau Ngày 14).
- **Không mở rộng meta.** Mọi việc dưới đây cải thiện cảm giác và độ rõ ràng, không thêm tab, không thêm tiền tệ.

## Quyết định của tech lead (đồng ý / không đồng ý với Gemini)

**Đồng ý (đã kiểm chứng trên code):**
- Ngày 1 phục vụ theo `unlocked[i]` ([game.js:2934](../../js/game.js)) nên ly trân châu tới khách thứ 4. Đưa `boba_milk` lên khách #1, đặt `cup_boba_milk.png` ở màn tiêu đề.
- `cup.lidClosed = true` ([game.js:5055](../../js/game.js)) không vẽ gì. Thêm nắp vòm, ống hút, tiếng "tách–phập".
- Thẻ điểm hiện cùng lúc ([game.js:5160](../../js/game.js)). Cho 3 chip bật lần lượt, đóng mộc khi 100/100.
- Chế độ Thử thách xóa thẻ điểm sau 420 ms ([game.js:5194](../../js/game.js)), không kịp đọc.
- Khách nói cùng một câu theo công thức. Thêm câu phản ứng ngắn theo tính cách sau khi uống. Corgi/Capybara (chỉ có 1 SVG) thêm huy hiệu biểu cảm.
- `refuseOutOfStockOrder()` cộng `walkouts` ([game.js:1253](../../js/game.js)) nên gợi ý Chế độ Thư giãn bật nhầm khi người chơi quên nhập kho.
- Panel desktop thiếu yêu cầu Lắc và Bánh ([game.js:3854](../../js/game.js)).
- Lỗi chữ: "Set Bonus … Barista XP!" và "⭐ SIG" viết cứng ([game.js:7815, 8068, 8180](../../js/game.js)); `SHAKEN PERFECT!` trong bản vi; `🎟️` bản en lẫn "stamps"/"tickets"; chữ chỉ dẫn gọi nút nhập kho bằng tên cũ; coach còn nói "trả tiền ngay" dù giờ là giỏ nháp.
- Nhập kho Ngày 2–3 quá nhiều thứ. Làm nổi thẻ "⚡ Điền gợi ý vào giỏ", thu gọn danh sách nhập tay, bỏ coach hiển nhiên.
- Báo cáo ngày: thanh tiến độ cho mục tiêu kế tiếp, thời tiết ngày mai (đã roll sẵn ở [game.js:5653](../../js/game.js) nhưng chỉ hiện sáng hôm sau), khách sắp lên mốc tim.
- Ngày 1 đổ bỏ ly vẫn trừ kho (chỉ có 3 trân châu, 3 kem). Hoàn kho khi đổ bỏ ở Ngày 1.

**Không đồng ý / để sau:**
- **Siết 3⭐ (bắt buộc lắc từ Ngày 6, ngưỡng 92 cho khách chốt ca):** đổi ngưỡng sao làm lệch kinh tế và test. Thay bằng phần thưởng cảm giác cho 100/100, không cộng XP/xu.
- **Chặn +4 XP rót PERFECT ở Đua/Thử thách:** thiết kế có chủ đích, `journey-balance` đã tính. Không đổi.
- **Cho tiêu 🎟️ sớm:** giai đoạn 15 đã quyết định không làm, đổi mốc Studio ảnh hưởng kinh tế. Để sau khi có dữ liệu.
- **Đơn "đảo tầng 70/30", khách chốt ca khó tính:** thay đổi lõi cỡ M, cần cân lại kinh tế. Để giai đoạn 18 nếu dữ liệu cho thấy người chơi bỏ ở Lv.15–25.
- **Truyền callback mute vào `commercialBreak`:** tắt tiếng sớm vài trăm ms khi không có QC là vô hại và an toàn hơn với yêu cầu Poki. Không đổi.
- **Hai panel ở màn tiêu đề desktop:** màn tiêu đề chỉ cần một lần bấm, thêm nội dung làm loãng. Không làm.
- **Khay dâu/cam ở Ngày 1:** không ẩn khay (người chơi cần biết thứ sắp tới), chỉ thay số "0" bằng dấu khóa nhỏ khi chưa có món nào đã mở cần tới.

---

## Nhóm A · Ấn tượng phiên đầu

### `p17-open`: trân châu ngay ly đầu tiên

**File:** `js/game.js`, `js/i18n.js`, `index.html`, `style.css` (nếu cần), `docs/browser-test.cjs`.

1. Ngày 1 (không phải legacy pace): thứ tự 4 khách mở màn là `boba_milk`, `iced_coffee`, `bac_xiu`, `matcha_cream` (chỉ lấy món đã mở; legacy giữ nguyên). Không đổi thứ tự `RECIPES` trong `recipes.js`.
2. Màn tiêu đề: thay ly giữa của `.hero-cups` bằng `assets/cup_boba_milk.png` (giữ 3 ly).
3. Ngày 1 chế độ career: `resetCurrentCup()` hoàn lại chất lỏng, topping, bánh đã trừ cho ly bị đổ vào kho (chỉ Ngày 1, chỉ khi ly chưa giao). Ghi lượng đã trừ trên `cup` để hoàn đúng, không hoàn quá lượng đã trừ.
4. Khay topping ở dock: khi không có món nào đã mở dùng topping đó và tồn kho bằng 0, hiện 🔒 nhỏ thay số "0"/HẾT (ảnh khay giữ nguyên, có `title`/`aria-label` i18n giải thích). Khay hết hàng thật vẫn như cũ.
5. Đặt `?v=barista80` cho mọi file sửa ở task này.
6. Sửa assert thứ tự Ngày 1 ở `browser-test.cjs` (~dòng 1782 và 4255). Thêm assert: đổ bỏ ly Ngày 1 không làm giảm `toppingStock.boba`; Ngày 2 đổ bỏ vẫn trừ như cũ.

**Tiêu chí xong:** khách đầu tiên của hồ sơ mới gọi Sữa Tươi Trân Châu; màn tiêu đề có ly trân châu; đổ bỏ ở Ngày 1 không mất kho.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/progression-test.cjs docs/save-test.cjs`

### `p17-lid`: nắp, ống hút và tiếng "tách–phập" khi giao ly

**File:** `js/game.js`, `js/audio.js`, `index.html` (cache), `docs/browser-test.cjs`.

1. Khi giao ly (`cup.lidClosed = true`): thêm `cup.lidAnim` chạy 0→1 trong khoảng 220 ms. Trong hàm vẽ ly (canvas), vẽ nắp vòm trong suốt (viền trắng mờ, vệt sáng) hạ xuống miệng ly rồi ống hút to có sọc cắm chéo. Tỉ lệ theo kích thước ly hiện tại, không dùng ảnh mới.
2. `audio.js`: thêm `playLidSnap()` tổng hợp bằng WebAudio (tiếng "tách" noise ngắn + "phập" sine hạ cao độ), tôn trọng mute/âm lượng SFX. Dùng thay `playPop()` ở chỗ giao ly.
3. Dời thời điểm chụp ly bay lên quầy để ảnh có nắp và ống hút (chờ animation xong, tối đa khoảng 240 ms). Không đổi logic chấm điểm.
4. `prefers-reduced-motion`: vẽ nắp ngay, không animation.

**Tiêu chí xong:** ly giao có nắp và ống hút trong ảnh bay lên quầy; không lỗi console; test timing giao ly vẫn đạt.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/sdk-test.cjs`

### `p17-score`: thẻ điểm bật nhịp và đóng mộc 100/100

**File:** `js/game.js`, `style.css`, `js/audio.js`, `js/i18n.js`, `index.html` (cache), `docs/browser-test.cjs`.

1. `showCupReport()`: 3 chip 💧/🧊/✨ hiện lần lượt (CSS `animation-delay` 0/110/220 ms, pop nhẹ). Chip mất điểm giữ class `partial`.
2. 100/100 (`flawless`): thêm dấu mộc "💎 HOÀN MỸ" / "💎 FLAWLESS" (i18n) bật `scale(1.8)→1` và một hợp âm lấp lánh ngắn (hàm mới trong `audio.js`, không sửa `playResult`). Không cộng XP/xu.
3. Chế độ Thử thách: giữ thẻ điểm 1100 ms thay vì 420 ms; chạm màn hình thì qua khách tiếp ngay. Không đổi kết quả thử thách.
4. `prefers-reduced-motion`: hiện ngay, không animation.

**Tiêu chí xong:** chip hiện lần lượt; 100/100 có mộc; thử thách đọc kịp điểm.
**Kiểm tra:** `node docs/browser-test.cjs`, `node --test docs/challenges-test.cjs docs/i18n-test.cjs`

### `p17-voice`: khách có cá tính

**File:** `js/game.js`, `js/i18n.js`, `style.css`, `index.html` (cache), `docs/i18n-test.cjs`, `docs/browser-test.cjs`.

1. Thêm câu phản ứng ngắn (tối đa khoảng 6 từ) theo tính cách cho 7 khách (kể cả `platypus`) × 3 mức sao, mỗi mức 2 biến thể, đủ vi và en. Tính cách: Mèo Mochi điệu đà, Gấu Bơ hiền và ham ngọt, Cáo Kính kỹ tính, Thỏ Bông hồn nhiên, Corgi hăng hái, Capybara chậm rãi. Nếu đã có khóa i18n theo khách thì mở rộng, không tạo hệ thống mới.
2. Sau khi khách uống (lúc đổi biểu cảm theo sao), hiện bong bóng thoại nhỏ cạnh khách khoảng 1,6 s rồi mờ đi. Không che nút Giao/Lắc, không chặn bấm (`pointer-events: none`). Chọn biến thể bằng RNG mà code đang dùng ở chỗ đó.
3. ~~Huy hiệu emoji cho Corgi/Capybara~~ **Bỏ**: phiên song song đã thêm đủ bộ PNG biểu cảm (`cust_corgi_*.png`, `cust_capybara_*.png`, `cust_platypus_*.png`). Thay vào đó: câu phản ứng phủ cả 7 khách (gồm `platypus`, tính cách kiêu sa, vương giả nhẹ nhàng).
4. Reduced-motion: bong bóng vẫn hiện nhưng không animation.
5. Test: i18n đủ khóa vi/en cho mọi khách trong `CUSTOMERS` × 3 mức; browser test kiểm tra bong bóng xuất hiện sau khi giao ly và không đè `#btnServe`.

**Tiêu chí xong:** mỗi lần giao ly có một câu đúng tính cách khách; không vỡ bố cục ở 320×568.
**Kiểm tra:** `node --test docs/i18n-test.cjs`, `node docs/vi-context.cjs`, `node docs/browser-test.cjs`

---

## Nhóm B · Người mới và sửa lỗi

### `p17-restock`: nhập kho Ngày 2–3 gọn, ít coach hơn

**File:** `js/game.js`, `js/coach.js`, `js/i18n.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`, `docs/save-test.cjs` (nếu kiểm tra coach).

1. Ngày nhập kho 2 và 3 (không phải legacy): thẻ "⚡ Điền gợi ý vào giỏ" và nút Mở Quán nằm trên cùng, nổi bật. Danh sách nhập tay đặt trong `<details>` tiêu đề "Tự chọn từng món" (i18n), mặc định đóng. Hộp quy tắc kho (`stock.summary`) rút còn 1 câu ngắn ở Ngày 2–3. Từ Ngày 4 giữ nguyên.
2. `coach.js`: tắt (`enabled: false`) coach `restock_shop` và `settings`. Không xóa cờ coach trong save.
3. HUD coach (`syncHudCoach`): trong lúc bong bóng coach hiện, kiên nhẫn của khách không giảm (nếu hiện đang pause cả ca thì giữ pause; nếu không thì thêm chặn giảm kiên nhẫn). Bong bóng tự ẩn sau khi người chơi bấm bất kỳ hoặc sau 5 s. Ghi lại cách đã chọn.
4. Sửa chuỗi chỉ dẫn cho đúng hành vi giỏ nháp: `coach.quick_restock`, `coach.marketing`, `report.rentTomorrow` (gọi đúng tên nút `plan.quick`), cả vi và en.

**Tiêu chí xong:** Ngày 2 nhập kho chỉ cần 2 lần bấm (Điền gợi ý → Mở Quán), cả hai thấy được trên 320×568 không cần cuộn; coach `restock_shop`/`settings` không còn hiện; chuỗi không còn nói "trả tiền ngay".
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/save-test.cjs docs/i18n-test.cjs`

### `p17-fix`: lỗi logic, desktop và chữ

**File:** `js/game.js`, `js/i18n.js`, `js/recipes.js` (chỉ `fav_en`), `index.html` (cache), `docs/browser-test.cjs`, `docs/i18n-test.cjs`.

1. Gợi ý Chế độ Thư giãn chỉ đếm khách bỏ về vì hết kiên nhẫn: thêm `dayState.patienceWalkouts` (tăng trong `handleCareerWalkout`, không tăng trong `refuseOutOfStockOrder`). Điều kiện gợi ý dùng biến mới. `walkouts` và báo cáo giữ nguyên. Save giữa ca cũ thiếu trường này thì mặc định 0 (xem chỗ validate `dayState` ~`game.js:3136`).
2. Panel desktop `desktopExtras`: thêm "Lắc" khi `order.needsShake` và tên bánh khi `order.snack`. `desktopGoal` cập nhật cả trong `updateTopResources()` khi panel desktop đang hiện.
3. i18n: "Set Bonus …" và "⭐ SIG" chuyển sang khóa i18n; bản vi `combo.shaken` thuần Việt; `hud.goal` tĩnh không ghi số cũ; bản en thống nhất `🎟️` là "tickets" (không dùng "stamps" cho 🎟️ vì trùng dấu Hành trình 🐾); `CUSTOMERS[0].fav_en` dịch sang tiếng Anh.
4. Luyện tập có giới hạn giây (`privateOrder.speedSec`): chỉ gọi `updateTopResources()` khi số giây nguyên thay đổi, không gọi mỗi frame.
5. Thời gian phiên (`sessionBuffer`) cộng `elapsed` đã chặn trần như `timerDelta`, không cộng thời gian máy ngủ.
6. Test: cozy hint không bật khi chỉ có 2 khách bị từ chối vì hết hàng; bật khi 2 khách bỏ về vì hết kiên nhẫn (Ngày 2–5). i18n-test bắt "Set Bonus" và "⭐ SIG" không còn viết cứng trong `game.js`.

**Tiêu chí xong:** các lỗi trên hết, không đổi kinh tế; `vi-context` không báo chữ tiếng Anh mới.
**Kiểm tra:** `node --test docs/i18n-test.cjs docs/save-test.cjs`, `node docs/vi-context.cjs`, `VIEWPORT=1366,768 node docs/browser-test.cjs`

---

## Nhóm C · Lý do chơi thêm

### `p17-cliff`: báo cáo ngày hé lộ ngày mai

**File:** `js/game.js`, `js/goals.js`, `js/i18n.js`, `style.css`, `index.html`, `docs/browser-test.cjs`, `docs/progression-test.cjs` (nếu kiểm tra goals).

1. `#btnDayNextGoal`: thêm thanh tiến độ mảnh dùng `goal.pct` có sẵn. Khi `goal.ready`, nút đổi màu nổi, nhãn "Sẵn sàng!" (i18n), pulse nhẹ (tắt khi reduced-motion).
2. Dòng hé lộ ngày mai (dùng `#dayUnlockNews` hoặc một dòng mới, tối đa 2 mục trên một dòng): ưu tiên (a) mốc PACE ngày mai nếu có; nếu không thì (b) thời tiết ngày mai từ `profile.nextWeather` khi đã tới mốc thời tiết, dùng tên/mô tả thời tiết có sẵn; và (c) khách gần mốc tim kế tiếp nhất ("Còn 1❤️ nữa Mèo Mochi lên Bạn thân"), dùng dữ liệu friendship có sẵn.
3. Lời hẹn ngày mai (~[game.js:5549](../../js/game.js)): bỏ giới hạn `careerReports < 3 && 8 phút`; thay bằng hiện tối đa 1 lần mỗi 3 báo cáo trong phiên (báo cáo đầu tiên của phiên luôn được hiện nếu có quà ngày mai).
4. `goals.js`: khi có quà điểm danh hoặc nhiệm vụ ngày **nhận được ngay**, đưa mục `daily_meta` lên trước các mục Shop. Khi chưa nhận được thì giữ thứ tự cũ.
5. Test: báo cáo có thanh tiến độ; hé lộ thời tiết ngày mai khớp `profile.nextWeather`; báo cáo ở 390×844 không phải cuộn; goals ưu tiên quà nhận được.

**Tiêu chí xong:** sau mỗi ca người chơi thấy một mục tiêu có thanh tiến độ và ít nhất một điều sắp tới của ngày mai, kể cả sau Ngày 14.
**Kiểm tra:** `node docs/browser-test.cjs`, `VIEWPORT=320,568 node docs/browser-test.cjs`, `node --test docs/progression-test.cjs docs/daily-meta-test.cjs`

---

## Nhóm D · Hoàn tất phần việc ngoài plan

### `p17-platypus`: đồng bộ khách Mỏ Vịt Kem với test

Bối cảnh: trong lúc chờ duyệt plan, một phiên khác (không phải Codex hay tech lead) đã thêm khách thứ 7 `platypus` (Mỏ Vịt Kem, 65⭐, món Bạn thân `char_platypus_fizz`, chương Tri kỷ, 7 SVG `assets/cust_platypus*.svg`) và sửa `recipes.js`, `tales.js`, `friendship.js`, `journal*.js`, `graduation.js`, `challenges.js`, một số test. Phần này chưa xong: `browser-test.cjs` vẫn giả định 6 khách (ví dụ check `six covers` trong `testTales`).

**File:** chỉ những chỗ cần để nhất quán: `docs/browser-test.cjs` và các file `js/` đang có thay đổi platypus (không tạo tính năng mới).

1. **Không đổi thiết kế** của platypus (mốc sao, giá, công thức, truyện). Chỉ sửa chỗ còn giả định 6 khách (test đếm cứng, vòng lặp, chuỗi i18n thiếu vi/en, ảnh biểu cảm không tồn tại, v.v.).
2. Ưu tiên sửa test theo dữ liệu (`CUSTOMERS.length`, danh sách truyện thật) thay vì số cứng.
3. Nếu thấy lỗi thiết kế thật (ví dụ thiếu chuỗi truyện, số liệu phá kinh tế) thì **không tự sửa**, ghi rõ vào báo cáo cuối để tech lead hỏi người dùng.

Bổ sung (vòng 2, sau khi phiên song song dừng): phiên đó đã xóa `assets/cust_corgi.svg`, `assets/cust_capybara.svg`, các `cust_platypus*.svg` và thay bằng bộ PNG đủ biểu cảm; `recipes.js` đã trỏ sang PNG. Cập nhật test còn giả định cũ: check `default portrait without star3` trong `browser-test.cjs` (Corgi giờ có `star3`; chọn cách kiểm tra theo dữ liệu, ví dụ tạm xóa `expressions.star3` của một khách trong test, hoặc bỏ nếu không còn khách nào thiếu), và `docs/build-test.cjs` dòng ~86/94 đang dùng `cust_corgi.svg` (đổi sang một đường dẫn `.png` còn tồn tại, vẫn giữ ý kiểm tra regex chấp nhận `.svg`). Kiểm tra không còn tham chiếu tới SVG đã xóa trong `js/`, `index.html`, `style.css`, `scripts/`, `docs/*.cjs`.

**Tiêu chí xong:** `node docs/browser-test.cjs` không còn fail do số khách hay ảnh biểu cảm; `node --test docs/build-test.cjs` đạt; `node --test docs/tales-test.cjs docs/journal-test.cjs docs/graduation-test.cjs docs/i18n-test.cjs` đạt.
**Kiểm tra:** như tiêu chí.

---

## Bộ test đầy đủ (tech lead chạy ở cuối)

`node --test docs/*-test.cjs`, `node docs/browser-test.cjs` (ở 320,568, 390,844, 1366,768), `node docs/audit.cjs`, `node docs/journey-balance.cjs`, `node docs/economy.cjs`, `node docs/vi-context.cjs`, `node scripts/build-poki.cjs`

## Ghi chú kết quả

- Codex làm cả 8 task (7 task đã duyệt + `p17-platypus`). Số vòng sửa: `p17-score` 1 vòng (test màn tiêu đề phụ thuộc thời gian); `p17-platypus` 2 lượt (lượt 2 sau khi phiên song song đổi SVG sang PNG); `p17-cliff` 2 vòng (stub `style.setProperty` trong `docs/game-document.cjs`; setup i18n-test, audit và rò `lastCheckinDate` trong browser-test). `p17-open`, `p17-lid`, `p17-voice`, `p17-restock`, `p17-fix` đạt ngay từ lần đầu.
- `p17-voice` bỏ phần huy hiệu emoji vì phiên song song đã thêm đủ PNG biểu cảm cho Corgi, Capybara và Mỏ Vịt.
- Bộ test đầy đủ: unit 155 (154 pass, 1 skip, 0 fail); audit PASS; journey-balance exit 0 (stamps **103.10**, giai đoạn 16 là 103.45: do khách thứ 7 và món mở màn đổi, Codex đã đối chứng; xpPercent 7.68); economy như cũ (career 486→492/phút, endless 581→418); vi-context exit 0; build Poki 1.758.951 byte / 73 file (tăng từ 1,48 MB do 21 PNG biểu cảm mới); browser PASS 1439 (390×844), 1441 (320×568), 1438 (1366×768).
- Test `title hidden and paused after fade` từng fail lúc có lúc không tùy môi trường; đã đổi sang chờ tối đa 1,5 giây.
