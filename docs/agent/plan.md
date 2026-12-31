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
