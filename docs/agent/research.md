# Khảo sát của Gemini (nguyên văn)

Lệnh: `agy -p "$(cat agy-retention.txt)" < /dev/null` — 2026-12-31, nhánh `nguoi-moi-onboarding`, commit 21b7d66. Prompt yêu cầu: đối chiếu docs ↔ code, tìm lỗi logic, chấm lại khả năng giữ chân, so sánh game cùng thể loại, đề xuất ưu tiên. Gemini tự đọc docs/code trong workspace.

---

Dưới đây là báo cáo rà soát độc lập (Game Design + QA) cho **Boba Paws Barista** trên nhánh hiện tại (chỉ đọc code/docs, không chỉnh sửa tệp).

---

## 1. Đối chiếu Docs ↔ Code

### 1.1. Các giai đoạn (`docs/giai-doan-1..6*.md`)

| Tài liệu | Trạng thái | Đối chiếu & Bằng chứng |
|---|---|---|
| [giai-doan-1.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-1.md) | **Đã làm** | Lưu v9 (`career`, `pendingRestockCost`, `pendingMarketingId`), chốt giao dịch trước hoạt cảnh, backup `_pre_v9`/`_before_import`, `restockOffer`, `canMakeRecipe`, `remainingSnacks`, `buildDailyQuests(dayNum, queue)`. Xem [save-manager.js:186-188](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L186-L188), [save-manager.js:308-399](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L308-L399), [game.js:54-71](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L54-L71), [game.js:4208-4251](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4208-L4251). |
| [giai-doan-2.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-2.md) | **Đã làm** | Dự báo 96 ca mẫu (`forecastStock`/`planStock`), Luyện pha miễn phí không thưởng, Đua điểm 65% + 1⭐ cho 2–3⭐, 0 xu/sao cho 1⭐, thưởng mốc 5/10/20… ([game.js:1056-1162](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1056-L1162), [game.js:2491-2561](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2491-L2561), [game.js:3972-3977](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3972-L3977)). |
| [giai-doan-3.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-3.md) | **Đã làm** | Tuần 7 ca (+40 xu), 12 huy hiệu, 6 bưu thiếp (+4 xu đúng gu), lịch sử 30 ca, 5 chủ đề tường miễn phí, backup `_pre_journal` ([journal.js:1-219](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L1-L219), [journal-view.js:1-158](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L1-L158)). |
| [giai-doan-4.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-4.md) & [doi-chieu-giai-doan-4.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/doi-chieu-giai-doan-4.md) | **Đã làm** (còn 1 lỗi kẹt thoát ở Thử Thách) | Thiệp mời 70 🪙 chặn mời trùng ([journal.js:84-94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L84-L94)), Pity 3 ca, Tình bạn 5 cấp ([friendship.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js)), Barista Lv.1–50 ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js)), Thiết bị Bậc Thầy Lv.4–5, Daily Meta ([daily-meta.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js)), Studio 36 món ([decor-studio.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js)), 30 Thử Thách ([challenges.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/challenges.js)), Bản sắc Sân Vườn/Rooftop. Cả 5 lỗi `doi-chieu-giai-doan-4.md` đã được vá. |
| [giai-doan-5a.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5a.md) | **Đã làm** | Mở Lv.20 hoặc 1 Tri kỷ, 3 nhóm mục tiêu luân phiên, +60 XP (+8% Studio), 4 dấu mở 1 nhãn ly, đo `sessionSec`/`sessions` ([journey.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js), [journey-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey-view.js)). |
| [giai-doan-5b.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5b.md) | **Đã làm** | 6 tuyến × 3 chương (50 ❤️, Lv.25, Lv.32), chọn phong cách & bạn dự tiệc, đơn riêng miễn kho/giờ, huy hiệu/ly mẫu/khăn trải `#taleCloth` ([tales.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js), [tales-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js)). |
| [giai-doan-5c.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md) | **Đã làm** | Đủ 5/5 chủ đề (Lv.25–45), `lab` 2 tiêu chí thật + Trang công thức ký tên `labSign`, `festival` cặp khách + ảnh nhóm + dây cờ `#festivalBunting`, `week` chọn Thư giãn/Tốc độ 24s ([workshop.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js)). |
| [giai-doan-5d.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5d.md) | **Đã làm** | 4 dự án × 3 bước (15k/25k/40k), bảng màu 3 🎟️, xác nhận 2 chạm, khung tranh `#projWallSvg` ngoài filter Studio, xem trước không sửa save, nhịp chờ 2/3 ca `STEP_WAIT` + `builtAtDays` ([projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js)). |
| [giai-doan-5e.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5e.md) | **Làm phần lớn (còn lỗi chúc mừng & `goals`)** | Lộ trình Lv.45–50, chọn Món Đại Diện (đủ mọi nhóm món) & Khách Đồng Hành, Cúp & Bảng hiệu `#gradSignboard`, lượt ghé sau Lv.50 (+6/+5 🪙, kiên nhẫn ×1,15) ([graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js), [game.js:2319-2338](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2319-L2338)). Tuy nhiên thông báo chúc mừng `celebrateGraduationIfDue()` bị che sau `#startScreen`/`#restockModal` và không tự lưu ([game.js:101-104](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L101-L104)). |
| [giai-doan-6-nguoi-moi.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-6-nguoi-moi.md) | **Làm phần lớn (còn lỗ hổng bypass & lỗi bàn tay)** | Đã làm `FEATURE_GATES` Ngày 1–4, nhịp khách đặc biệt Ngày 2–5, bàn tay lần đầu gặp cơ chế (`tutorials.layer..favorite`), miễn thuê Ngày 1–2, nút `⚡ Nhập theo gợi ý` giữ tiền thuê, ẩn quảng bá khi ví < 45 🪙 ([game.js:825-874](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L825-L874), [game.js:1166-1190](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1166-L1190), [game.js:3301-3425](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3301-L3425)). **Khác/sót:** Ngày 1 vẫn vượt rào mở được Cửa hàng, Luyện pha và Sổ quán (xem mục 2 #3). |

### 1.2. Đối chiếu từng mục 3, 4, 6 của `docs/danh-gia-game.md`

| Mục trong [danh-gia-game.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/danh-gia-game.md) | Trạng thái | Bằng chứng trong code hiện tại |
|---|---|---|
| **3A.** Lưu và tiếp tục ca nhất quán (dùng chung hàm vào quán, lưu queue/ly/quảng bá/combo) | **Đã làm** | `enterCareer()` ([game.js:2712-2734](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2712-L2734)), `saveProfile()` ([game.js:54-71](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L54-L71)), `restoreCareer()` ([game.js:2424-2464](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2424-L2464)). |
| **3B.** Đồng bộ cloud: hủy lịch cũ, tuần tự hóa, phân biệt lỗi đọc, xem trước khi nhập mã | **Làm phần lớn (thiếu xem trước BP3)** | Đã hủy `cloudTimer`, tuần tự hóa `flushCloud()`, chặn ghi đè khi lỗi đọc cloud, lưu `_offline_backup`/`_before_import` ([save-manager.js:308-451](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L308-L451)). **Chưa làm:** xem trước ngày/xu/sao trước khi nhập mã BP3 ([game.js:7477-7505](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7477-L7505)). |
| **3C.** Nhiệm vụ bất khả thi (truyền `queue`, chung điều kiện đơn đặc biệt, trần doanh thu) | **Đã làm** | `buildDailyQuests(dayNum, queue)` dùng chung `isShiftSpecialOrder()` và chặn trần theo `item.price + 10` ([game.js:174-260](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L174-L260)). |
| **3D.** Thu tiền & trừ hàng (kho gần đầy, 0.1 cà phê, tổng kho 0.5 ly, khách gọi quá 3 bánh) | **Đã làm** | `restockOffer()` tính đúng lượng nhận được cho nước/topping/bánh ([game.js:1049-1053](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1049-L1053)); `getMissingIngredientsForOrder()` tính tổng thiếu & `possibleFill < 0.95` ([game.js:908-941](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L908-L941)); `canMakeRecipe()` khóa mở quán nếu không pha được món nào ([game.js:1043-1047](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1043-L1047)); `remainingSnacks` giới hạn đơn bánh ([game.js:2185, 2261](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2185)). *(Cảnh báo thiếu topping vẫn gợi ý từ chối dù có thể giao 3⭐).* |
| **4.1** (Cao) Tiền/sao cộng sau hiệu ứng bay xu | **Đã sửa** | Commit xu/sao/review & `saveProfile()` ngay trong `serveDrink()` trước `setTimeout`; `serveSeqId` chặn callback cũ ([game.js:4208-4254](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4208-L4254)). |
| **4.2** (Cao) Đua miễn kho nhưng ly 1⭐ vẫn ăn 55% + 1⭐ | **Đã sửa phần lớn** | `raceReward()` trả `0 xu, 0⭐` cho ly 1⭐, `65% + 1⭐ + thưởng mốc` cho 2–3⭐ ([game.js:3972-3977](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3972-L3977)). Đua vẫn cộng tim ở 3⭐ ([game.js:4167](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4167)) và +4 XP PERFECT ([game.js:3585](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3585)). |
| **4.3** (Cao) Mèo phụ bếp đổ nhầm topping sang ly mới / dư đá | **Đã sửa** | Gắn `targetCup`, kiểm tra `cup !== targetCup`, modal/hidden và `cup.iceScoops < order.ice` ([game.js:3119-3133](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3119-L3133)). |
| **4.4** (Vừa) Đa chạm mở shop lúc giữ rót; ẩn tab | **Đã sửa** | `modalOpen` kiểm trước khi rót + gọi `stopPouring()`, theo dõi `pouringPointer`, `visibilitychange` gọi `checkpointOnLeave()` ([game.js:5805-5820](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5805-L5820), [game.js:7111-7118](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7111-L7118), [game.js:7448-7459](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7448-L7459)). |
| **4.5** (Vừa) Thiếu 1 topping (88đ), bỏ lắc (90đ), lệch 1 đá (91đ) vẫn đạt 3⭐ | **Chưa đổi** | Giữ nguyên công thức (`>= 85` là 3⭐) và chưa thêm huy hiệu 100/100 ([game.js:4030-4059](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4030-L4059)). |
| **4.6** (Vừa) PERFECT vs Checklist lệch dung sai, có thể PERFECT dù tầng trước sai | **Sửa một phần** | `stopPouring()` đã kiểm tra đủ mọi tầng trước ([game.js:3573-3577](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3573-L3577)), nhưng `checkLayerDone()` vẫn dùng dung sai rộng hơn `+ 0.045` ([game.js:3087-3092](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3087-L3092)). |
| **4.7** (Vừa) Nhà phê bình trong ngày đang thịnh hành bị trừ mất thưởng ngày mai | **Đã sửa** | Đặt `hotTrendDays = Math.max(..., dayState.hotTrendActive ? 2 : 1)` trước khi trừ 1 cuối ca ([game.js:4193, 4481](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4193)). |
| **4.8** (Vừa) Nhận nhiệm vụ thủ công mất khỏi lãi ròng; `wasteCost` không tăng | **Đã sửa** (còn biến thừa) | `allQuestCoins` cộng cả nhiệm vụ nhận tay vào lãi ròng không cộng trùng xu ([game.js:4468, 4509](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4468)). `wasteCost` giữ `0` (tránh trừ hai lần hàng đã mua). |
| **4.9** (Vừa) Nút QC không khóa khi đợi / kẹt chuyển ngày | **Đã sửa** | Cờ `adBusy` + `Promise.race` timeout 90s + `finally` mở lại UI ([game.js:7636-7682](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7636-L7682)). |
| **4.10** (Nhỏ) Lệch chữ FEVER ×2, VIP ×2, gợi ý 5 xu khi ví < 5 | **Đã sửa** | [index.html:761](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L761) ghi ×1,6; [game.js:1215, 2803](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1215) ghi VIP ×1,8; [game.js:3186](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3186) ghi rõ "miễn phí" khi < 5 xu. |
| **6.** 5 bổ sung (Lưu ca, Dự báo, Phản hồi 1 dòng, Luyện tập, Phím tắt + Giảm chuyển động) | **Đã làm** | Cả 5 hạng mục + bàn phím & `reducedMotion` đều đã triển khai ([game.js:36-52](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L36-L52), [game.js:7185-7220](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7185-L7220)). |

### 1.3. Đối chiếu `docs/agent/plan.md` (`rv-*`) và `docs/agent/plan-features.md` (`ft-*`)

| Task | Trạng thái | Ghi chú & Bằng chứng |
|---|---|---|
| `rv-hidden` | **Đã làm** | `[hidden]{display:none !important;}` ([style.css:2](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2)), xóa `textContent` `#projectShowcase` ([game.js:2380](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2380)). |
| `rv-grad` | **Làm phần lớn** | Bỏ `.slice(0,12)`, giữ `lastPostDay`, `clean()`, `journeyTabHtml()`. **Sót:** `celebrateGraduationIfDue()` không gọi `saveProfile()` và chạy sau `#startScreen`/`#restockModal` ([game.js:101-104, 2393, 2729](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L101-L104)). |
| `rv-save` | **Đã làm** | `localRes.ok = false` đặt trước `_offline_backup` ([save-manager.js:346-348](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L346-L348)), sanitize `equippedSkin` ([save-manager.js:217](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L217)), chuẩn hóa `wasteCost` ([game.js:2445](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2445)). |
| `rv-proj` | **Đã làm** | Giữ `scrollTop` ở `rerenderProjects()`, xóa `armedProjectKey`, mỗi dự án 1 `.proj-badge` riêng màu ([game.js:2371-2378, 6366-6372](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6366-L6372)). |
| `rv-core` | **Làm một phần (sót mục #2)** | Đã làm #1, #3–#8 (`.practicing-speed`, `serveSeqId`, `commitGift` gọi `renderSnackTrayBar`, `orderLoyalTag`). **Chưa làm #2:** `elapsed` trong `tick()` **không chặn trần `≤ 1s`** trước khi trừ `patience` và cộng `sessionSec`, và `blur` chưa reset `lastTs` ([game.js:5792, 5797, 5855, 5874, 7118](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5792)). |
| `rv-goals` | **Đã làm** | Dùng chung `MILESTONES` trong [barista-xp.js:57-73](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L57-L73) và [goals.js:264-275](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L264-L275). |
| `rv-text`, `rv-docs` | **Đã làm** | Hết chữ "xoài", giá bánh +15% ở Sân Vườn (`snackSellPrice`), lưới 3×3 `#journalModal .journal-tabs` ([style.css:179](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L179)), món Bạn thân hiện khóa ([game.js:6793](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6793)), `copyMetrics` có `projects` ([game.js:7397](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7397)). |
| `ft-ledge` | **Đã làm** | `.counter-ledge` dùng Flex + tách `#taleCloth` ([style.css:3261-3296](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3261-L3296), [tales-view.js:84-97](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L84-L97)). |
| `ft-goals` | **Làm khác docs (có lỗi logic)** | Đặt `stageFiveNow` **trước** Thử Thách/Studio/Huy hiệu/Tình bạn; ưu tiên `tale_start` trước `workshop`; mốc Lv.45–49 bị chôn sau 90⭐ Thử thách & 36 Studio; và sau Lv.50 vẫn trả `complete` khi đang có truyện 5B `active` ([goals.js:195-323](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L195-L323)). |
| `ft-grad-live` | **Đã làm** | `pickShiftAppearance()` không gọi `random()`, +6/+5 🪙 không XP/tim, bảng hiệu `#gradSignboard` ([graduation.js:192-222](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L192-L222), [game.js:2319-2338](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2319-L2338)). |
| `ft-lab` | **Đã làm** | 4 đề có 2 tiêu chí thật (`reqTop` không trùng gốc + `reqShake`/`reqIce`), Trang công thức + `labSign` sanitized 20 ký tự ([workshop.js:24-30, 49-58, 221-226](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L24-L30)). |
| `ft-festival` | **Đã làm (khác nhẹ plan)** | 2 khách đứng cạnh (`#customerPartnerImg`), ảnh nhóm + dây cờ `#festivalBunting`. `duo_bf` đổi `pair` thành `['fox','bear']` dùng `mango_tea` + `croissant` thay vì `CHARACTER_RECIPES` ([workshop.js:35](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L35), khớp `giai-doan-5c.md`). |
| `ft-motion` | **Đã làm** | `settings.reducedMotion` (`'auto'|true|false`), class `html.reduced-motion` tắt hạt/rung/animation, giữ tốc độ rót & vạch PERFECT ([game.js:36-52](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L36-L52), [style.css:3318-3326](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3318-L3326)). |
| `ft-keys` | **Làm một phần** | Đủ phím `1–5`, `Q-T`, `Z-C`, `Space`, `Enter`, `H`, `[ ]`. **Thiếu `Escape` đóng modal** ([game.js:7185-7220](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7185-L7220)). |
| `ft-5d-art` | **Đã làm (khác nhẹ plan)** | Dùng 1 lớp `#projWallSvg` ngoài filter Studio + xem trước trên thẻ & tường cùng lúc (không ẩn modal khi xem tường) ([index.html:386](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L386), [projects.js:244-252, 361](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L244-L252)). |
| `ft-5d-steps` *(có điều kiện)* | **Đã triển khai** | Đã triển khai `STEP_WAIT = [0, 2, 3]` và `builtAtDays` ([projects.js:7, 153, 160-165](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L7)). Khác nhẹ plan: save cũ đặt `builtAtDays = 0` (không phải chờ), đã cập nhật khớp trong `giai-doan-5d.md`. |
| `ft-docs` | **Đã làm** | Đã cập nhật `giai-doan-5c/5d/5e.md` và mục 6 `danh-gia-game.md`. |

---

## 2. Kiểm tra lỗi logic thực sự (Hoạt động đúng chưa?)

| # | Mức | Độ chắc | Mô tả lỗi & Kịch bản tái hiện | Bằng chứng |
|---|---|---|---|---|
| 1 | **P0** | **Chắc chắn** | **Kẹt vòng lặp thoát (soft-lock) sau khi kết thúc bất kỳ màn Thử Thách nào.** Vào 🏆 Thử Thách 30 Màn → chơi xong 1 màn (thắng hoặc thua) → `#challengeResultModal` mở ra (chỉ có 3 nút: Màn kế tiếp, Chơi lại, Danh sách 30 màn — **không có nút Thoát**) → bấm `📋 Danh sách 30 màn` → bấm `Đóng` (`btnCloseChallenges`) → `restoreUnderlyingModal()` thấy `gameMode === 'challenge' && challengeState && !challengeState.active` nên **mở lại `#challengeResultModal`**! Lặp vô hạn; HUD bị modal che không bấm `🏠 Thoát` được (chỉ thoát được nếu bấm chơi lại một màn rồi bấm `🏠 Thoát` giữa màn, hoặc F5). | [index.html:590-608](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L590-L608), [game.js:7236-7252](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7236-L7252) |
| 2 | **P1** | **Chắc chắn** | **Trôi thời gian `elapsed` không có trần trong `tick()` & `blur` không reset `lastTs`.** Đang bán (hoặc chơi Đua / Thử Thách / 5C đường Tốc độ 24s) → cửa sổ mất tiêu điểm hoặc trình duyệt bị khựng/đóng băng 15–30s mà không kích `visibilitychange` → khung kế tiếp `elapsed` không bị chặn ở 1s → trừ thẳng `order.patience` về 0 (khách bỏ đi / mất mạng Đua / trượt ca 24s) và cộng khống vào `sessionSec`. | [game.js:5791-5799](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5791-L5799), [game.js:5855, 5874](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5855), [game.js:7118](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7118) |
| 3 | **P1** | **Chắc chắn** | **Vượt rào GĐ6 mở dần tính năng ngay trong Ngày 1.** Hồ sơ mới ở Ngày 1 (khi 🏪 Cửa hàng, 🧋 Luyện pha, 📔 Sổ quán bị ẩn khóa tới Ngày 2): (a) Bấm thanh mục tiêu `#goalStrip` → mở thẳng **Cửa hàng** (`openShopModal`), mua được đồ & xem QC +45 🪙; (b) Bấm `📖` → bấm nút `Luyện` → vào thẳng **Luyện pha**; (c) Bấm `📖` → tab `❤️ Khách quen` → bấm `💌 Sở thích và bưu thiếp` → mở thẳng **Sổ quán**. | [game.js:844-860](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L844-L860), [game.js:6818-6825, 6896](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6818-L6825), [game.js:7152-7163](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7152-L7163) |
| 4 | **P1** | **Chắc chắn** | **Chồng 2 modal khi kết thúc Thử Thách / Đua Điểm.** Ở khách cuối màn Thử Thách, bấm Giao ly → trong 420ms chờ `setTimeout`, bấm `#goalStrip` (mở `#challengesModal`) hoặc `⚙️` (mở `#settingsModal`) → `finishChallenge()` không gọi `closeAllModals()`, mở `#challengeResultModal` đè lên modal đang mở (tương tự ở `finishEndlessMode()`). | [game.js:2656-2710](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2656-L2710), [game.js:3947-3970](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3947-L3970), [game.js:4091-4101](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4091-L4101) |
| 5 | **P1** | **Chắc chắn** | **Next Goal Director báo `complete` (100%) sớm khi còn truyện 5B, và chôn mốc Tốt nghiệp Lv.45–49.** Nếu đạt Lv.50, xong Thử Thách/Studio/Huy hiệu/Tri kỷ/Chủ đề/Dự án nhưng đang theo 1 tuyến truyện 5B (`t.active` khác null, đang làm dở hoặc đã sẵn sàng nhưng `t.pinned === true`), `stageFiveNow()` trả `null` và `getNextGoal()` báo `complete`! Ngoài ra, người chơi Lv.45–49 chưa xong 90⭐ Thử Thách hoặc 36/36 Studio sẽ không bao giờ thấy mục tiêu tốt nghiệp 5E trên HUD. | [goals.js:195-285](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L195-L285), [goals.js:298-315](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L298-L315) |
| 6 | **P1** | **Chắc chắn** | **Chúc mừng Tốt nghiệp Lv.50 (và mọi `popFeedback` trong modal) bị che khuất, cờ `celebrated` không tự lưu.** Khi boot hồ sơ Lv.50 cũ, `showStartScreen()` → `applyBranchTheme()` → `celebrateGraduationIfDue()` bật `celebrated = true` mà **không gọi `saveProfile()`**, đồng thời hiện `#feedbackFloat` (`z-index: 15`) **đằng sau** `#startScreen` (`z-index: 80`). Tương tự khi nhập mã BP3 ở trạng thái `needsRestock: true` (`#restockModal` `z-index: 100` che `#feedbackFloat`), và mọi toast khi mua/điểm danh/ký tên trong modal đều bị nền mờ `.modal-overlay` che. | [game.js:101-104](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L101-L104), [game.js:2393, 2729, 7009](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2393), [style.css:904, 1174, 1582](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L904) |
| 7 | **P2** | **Chắc chắn** | **Bàn tay hướng dẫn GĐ6 biến mất sau khi đóng modal.** Ở Ngày 1 khách 1 (bàn tay đang chỉ bình Cà phê), bấm mở `📖` / `🎯` / `⚙️` → `tick()` ẩn `#tutPointer` → bấm `Đóng` (`[data-close-modal]`) không gọi lại `updateChecklistAndHints()` → bàn tay biến mất hẳn cho tới thao tác pha kế tiếp. | [game.js:5817-5818](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5817-L5818), [game.js:6216-6225, 7568-7572](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7568-L7572) |
| 8 | **P2** | **Chắc chắn** | **Thoát Luyện pha ở Ngày 3 làm tắt đèn "mới mở" của Đua Điểm.** Ngày 3 (`u_endless: false`), người chơi vào Luyện pha rồi bấm nút `↩ Thoát` (`#btnEndless`) → listener `click` trên `#btnEndless` gọi `markUnlockSeen('endless')` dù chưa từng mở Đua Điểm. Ngoài ra `markUnlockSeen()` không tự lưu nên xem rồi F5 vẫn sáng lại. | [game.js:844-874](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L844-L874), [game.js:7140-7142](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7140-L7142) |
| 9 | **P2** | **Chắc chắn** | **Hiển thị sai thưởng & nút gợi ý trong Thử Thách.** Màn Suy Luận / VIP vẫn hiện `+15🪙`, giá ly `22 🪙`, `👑 VIP ×1.8` và nút `💡 Xem gợi ý công thức (-5 🪙)` sáng (bấm mới báo không cho dùng), dù Thử Thách không thưởng xu theo ly. | [game.js:2959-2999](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2959-L2999), [game.js:3146, 3186, 3264](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3146) |
| 10 | **P2** | **Chắc chắn** | **Lưới Điểm Danh 7 Ngày tô nhầm ô `.today` sau khi vừa nhận quà.** Sau khi bấm Điểm danh Ngày 1 (`checkinStep` thành 1), ô `N2` lập tức sáng `.today` dù là quà ngày mai; sau Ngày 7 (`checkinStep` về 0), cả 7 ô mất `.done` và `N1` sáng `.today`. | [daily-meta.js:114-127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L114-L127), [game.js:360-368](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L360-L368) |
| 11 | **P2** | **Chắc chắn** | **Khai thác đồng hồ máy trong `daily-meta.js` & `awardBaristaXp(4)` trong Đua/Thử Thách.** (a) `canCheckin`/`syncDate` dùng `!==` theo `new Date()` nên chỉnh ngày lùi-tiến 1 ngày nhận vô hạn điểm danh, nhiệm vụ ngày và lượt đổi Tem (đánh đổi có chủ ý theo `plan.md`, nhưng dễ phá kinh tế Tem). (b) Rót PERFECT ở Đua/Thử Thách vẫn cộng `+4 XP` miễn phí không tốn kho (`plan.md` để ngỏ chưa chốt). | [daily-meta.js:94-112](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L94-L112), [game.js:108, 3585](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3585) |
| 12 | **P2** | **Chắc chắn** | **5C Tốc độ 24s gọi `updateTopResources()` 60 lần/giây + thiếu phím `Escape`.** Mỗi khung hình ở 5C Tốc độ gọi lại `applyFeatureGates()` (ghi `innerHTML`) và `fitHudPills()` (đọc `scrollWidth`, ép reflow DOM). Ngoài ra phím `Escape` đóng modal theo `ft-keys` chưa được viết. | [game.js:1639-1646, 5856](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5856), [game.js:7185-7220](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7185-L7220) |
| 13 | **P2** | **Nghi vấn** | **Xung đột chấm điểm 3⭐ vs cảnh báo "Hết hàng" topping & chuyển ngày qua 00:00 ngoài modal.** (a) Thiếu 1 topping (như Kem tươi) vẫn giao được `88/100 = 3⭐`, nhưng UI ẩn nút `Pha lại` và giục bấm `😔 Hết hàng` (làm mất 100% tiền + gãy combo + trượt `no_walkout`). (b) Chơi qua 00:00 mà không mở tab Hôm nay thì chấm đỏ `🎯` không tự bật tới khi có hành động cập nhật mới. (c) Chưa kiểm chứng SDK/Cloud thật vì `index.html` chưa nạp script Poki/CrazyGames. | [game.js:929-939](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L929-L939), [game.js:4056-4059](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4056-L4059), [game.js:5808-5815](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5808-L5815), [sdk.js:4-9](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L4-L9) |

---

## 3. Đánh giá mục tiêu "Tạo hứng thú và giữ chân người chơi"

### 3.1. Chấm lại 10 tiêu chí (§8 của `thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md`)

| Tiêu chí | Điểm cũ | Điểm mới | Lý do dựa trên hiện trạng code |
|---|---:|---:|---|
| Pha chế | 9 | **9,0** | Cảm giác rót/lắc/vật lý đá & hòa màu rất tốt; thêm 3 tầng Rooftop, bàn phím, giảm chuyển động, phản hồi 1 dòng. Chưa lên 9,5 vì ngưỡng 3⭐ hơi dễ (thiếu 1 topping hoặc quên lắc vẫn 3⭐). |
| Cảm giác tiến bộ ban đầu | 9 | **9,0** | GĐ6 xử lý tốt nhịp Ngày 1–4 (mở dần tính năng, miễn thuê Ngày 1–2, bàn tay theo cơ chế, nhập gợi ý). Trừ nhẹ vì lỗ hổng bypass Ngày 1 và Ngày 2 vẫn dội nhiều khái niệm. |
| Đa dạng chức năng | 8 | **9,0** | Rất giàu nội dung (27 công thức + Mix, 5 chế độ, Studio 36 món, 5A–5E). Bắt đầu chạm ngưỡng quá tải giao diện (18 tab modal). |
| Chơi liên tục trong một phiên | 8 | **8,5** | Thiệp mời + bảo hiểm bưu thiếp gỡ kẹt 5/6 thư (120p → ~23p); Next Goal & Hành trình 5A tạo mạch "thêm 1 ca". Bị trừ vì lỗi kẹt thoát ở Thử Thách. |
| Cân bằng kinh tế dài hạn | 5 | **6,5** | Thêm ~375.000 🪙 đầu ra (Bậc Thầy, Studio, 4 Dự án 5D) + đổi Xu→Tem. Tuy nhiên tới Lv.50 vẫn dư >600.000 🪙; đồng hồ cục bộ khiến Tem dễ bị lách. |
| Chiều sâu nhân vật | 5 | **7,5** | Bước nhảy lớn (Tình bạn 5 cấp, quà, 6 món Bạn Thân, 6 tuyến truyện 5B, Lễ hội cặp khách 5C, Khách Đồng Hành 5E). Điểm yếu: 5B khóa quá sâu (50 ❤️ + Lv.25/32), Corgi/Capybara thiếu 6 biểu cảm động. |
| Giữ chân sau 1 giờ | 5 | **7,5** | Phút 30–180 nay kín mục tiêu (Lv.12 Bậc Thầy, 30 Thử Thách, Studio, 5A–5D). Nhưng quãng Lv.32–50 vẫn quá dài (~10 giờ chơi) với ít cơ chế pha mới. |
| Động lực quay lại ngày hôm sau (D1) | 4 | **6,5** | Có Điểm danh 7 ngày không mất chuỗi, 3 Nhiệm vụ ngày thực lấy Tem, đổi Tem 2 lần/ngày, mở dần Ngày 1–4. Còn thiếu hook mạnh trên màn hình đầu (quà/tiền boa offline, thử thách hằng ngày). |
| Khả năng giữ chân sau 7 ngày (D7) | 3 | **5,5** | Tem ngày thực + 5B/5C/5D kéo dài động lực qua tuần đầu. Vẫn yếu do thiếu sự kiện theo mùa/lễ, sự kiện Tuần 7 ca chỉ lặp 4 mẫu cũ, và chưa có cạnh tranh/mục tiêu xoay vòng theo lịch thực. |
| Tiềm năng phát triển | 9 | **8,5** | Các module mới sạch, thuần HTML/JS/CSS, nhưng `game.js` đã lên 7.706 dòng và UI đã sát ngưỡng phình tính năng — cần tinh gọn/liên kết thay vì đắp thêm hệ thống mới. |

### 3.2. Phân tích theo vòng đời người chơi

| Giai đoạn | Điểm mạnh hiện tại | Ma sát / Điểm rơi (Drop-off) |
|---|---|---|
| **3 phút đầu (FTUE)** | Vào quầy nhanh (1 bấm), bàn tay dẫn từng bước, tốc độ tụt kiên nhẫn 0,7× ở ly đầu, miễn thuê Ngày 1–2. | Màn đầu còn 6 nút/thẻ cho người mới; ngay sau Ngày 1 (phút 3), Ngày 2 dội cùng lúc **7 khái niệm** (nhập kho, HSD 3 ngày/1 ngày, thời tiết, quảng bá, bánh ngọt, khách dặn riêng, 3 nút mới + chấm đỏ Điểm danh). |
| **Phiên đầu 15–30 phút** | Vòng lặp mở vị mới → R&D → Sân Vườn → Corgi → Đua/Thử Thách rất cuốn và có thưởng đều. | Nếu người chơi chạm vào Thử Thách (Ngày 4) và dính **lỗi P0 kẹt thoát**, phiên chơi bị đứt đột ngột. |
| **Quay lại ngày 2 (D1)** | Điểm danh 7 ngày + Nhiệm vụ ngày thực lấy Tem + mở khóa Đua/Thử Thách. | Quà ngày mới bị giấu trong `🎯 → 📅 Hôm nay` thay vì đón chào ngay trên màn hình đầu; không có thu nhập/hộp boa offline khi vắng mặt. |
| **Tuần đầu (D7)** | Studio 36 món, 30 Thử Thách, 5A Hành trình, 5B Truyện, 5C Chủ đề, 5D Dự án tạo đủ việc. | Quá nhiều nơi phải kiểm tra (9 tab Sổ quán + 4 tab Shop + 3 tab Sổ công thức + 2 tab Nhiệm vụ); 5B chỉ mở ở 50 tim nên đa số người chơi D1–D7 chưa từng chạm tới phần hay nhất về nhân vật. |
| **Dài hạn (D30)** | Có đích Lv.50, Lễ Tốt Nghiệp, Khách Đồng Hành và Dự án 5D có nhịp chờ 2–3 ca. | Sau khi xong 5B/5C/5D và 90⭐ Thử Thách, không còn nội dung xoay vòng theo lịch thực (Daily Challenge, sự kiện lễ/mùa, leaderboard). |

### 3.3. Chức năng thừa/rối vs Chức năng thiếu

- **Đang rối / chồng chéo (Feature Bloat):**
  1. **7 loại tài nguyên/điểm:** `🪙 Xu`, `⭐ Sao quán`, `🎟️ Tem`, `❤️ Tim`, `✨ Barista XP`, `🐾 Dấu 5A`, `🏆 Sao Thử Thách`. Trong đó *Sao quán (Hạng F–S)* và *Barista XP (Lv.1–50)* chạy song song dễ gây nhầm cho người mới.
  2. **7 hệ thống nhiệm vụ chồng nghĩa:** Nhiệm vụ Ca (`🎯`), Nhiệm vụ Ngày thực (`🎯`), Điểm danh 7 ngày (`🎯`), Sự kiện Tuần 7 ca (`📔`), Hành trình 5A (`📔`), Chuyện Tri kỷ 5B (`📔`), 12 Huy hiệu (`📔`) — nhiều mục đếm trùng hệt nhau (ly 3⭐, PERFECT, ca sạch).
  3. **Trang trí phân tán ở 3 nơi khác nhau:** Đồ tăng boa + Skin ly + Studio 36 món (ở `🏪 Shop → Trang trí`), Chủ đề tường 5 mẫu (ở `📔 Sổ quán → Trang trí`), và 4 Dự án 5D (ở `📔 Sổ quán → Dự án`).
  4. **Biến/hiển thị thừa:** `dayState.wasteCost` luôn = 0; 9 tab Sổ quán quá dày đối với game casual di động.
- **Đang thiếu cho mục tiêu giữ chân web game:**
  1. **Hook quay lại tức thì ở màn hình đầu** (thẻ quà ngày mới + Hộp tiền boa tích lũy offline).
  2. **Thử thách xoay vòng theo ngày thực (Daily Challenge)** dùng chung seed ngày (để D7/D30 luôn có đề mới 5 phút/ngày).
  3. **Mạch truyện/gắn kết nhân vật sớm** (từ Ngày 2–10 thay vì khóa sau 50 tim).
  4. **Sự kiện không khí lễ/cuối tuần tự động** theo lịch máy và **QC thưởng đúng điểm đau** (cứu 1 mạng Đua / tiếp tế khẩn giữa ca).

---

## 4. Tham khảo game thành công cùng thể loại

*(Các nhận định về game tham khảo dựa theo hiểu biết chung về thiết kế đã kiểm chứng của từng tựa game, không bịa số liệu doanh thu/tỷ lệ.)*

| Game tham khảo | Cơ chế giữ chân / hứng thú cốt lõi | So sánh với Boba Paws Barista |
|---|---|---|
| **Good Pizza, Great Pizza** & **Good Coffee, Great Coffee** *(TapBlaze)* | (1) Bản tin sáng & khách có cốt truyện nối tiếp ngay từ những ngày đầu; (2) Khách gọi ẩn dụ vui nhưng đọc hiểu được; (3) Sự kiện theo mùa/lễ ngắn xoay vòng. | (1) **Có nhưng yếu** (5B mở rất muộn ở 50❤️, chưa có bản tin/câu chuyện đầu game); (2) **Đã có** (Đơn Ẩn Ý); (3) **Chưa có**. |
| **Papa's Freezeria / Papa's Gameria** *(Flipline — huyền thoại web/Poki/CrazyGames)* | (1) Chấm điểm trực quan theo từng trạm (Order/Build/Mix/Top %) ngay khi giao; (2) **Closer** — khách khó tính cố định cuối ca tạo cao trào; (3) Mở đều nguyên liệu mới theo từng cấp & mini-game đổi đồ trang trí cuối ngày. | (1) **Có nhưng yếu** (chỉ hiện 1 dòng chữ khi giao, bảng 50/25/25 ẩn trong Luyện pha/Đánh giá); (2) **Có nhưng yếu** (Phê bình xuất hiện ngẫu nhiên từ Ngày 5, chưa là nhịp cố định cuối ca); (3) **Có nhưng yếu** (7 vị mở hết trong ~15p đầu). |
| **Boba Story** *(indie cozy boba, không thuộc TapBlaze)* | (1) Thử nghiệm ghép nguyên liệu mở topping/nắp đặc biệt mang trực tiếp vào thực đơn bán; (2) Trang trí quán tự do nhìn thấy rõ toàn không gian. | (1) **Có nhưng yếu** (R&D dừng sau 6 món, biến thể 5C không vào menu); (2) **Đã có nhưng hiệu ứng thị giác còn nhẹ** (nhiều kỷ vật chỉ là icon nhỏ trên `.counter-ledge`). |
| **Cooking Fever / Cooking Diary / Cooking Madness** | (1) Nhịp combo tốc độ liên hoàn & nâng cấp tăng tốc thao tác rõ rệt; (2) Màn chơi 3⭐ theo bản đồ + nhiệm vụ ngày + thưởng QC cứu thua/thêm giờ. | (1) **Đã có** (FEVER ×1,6, Mèo Phụ Bếp); (2) **Đã có** (30 Thử Thách, Daily Meta) nhưng **chưa có** QC cứu mạng trong Đua / cứu hàng giữa ca. |
| **Bear's Restaurant** *(Odencat)* | Kể câu chuyện ấm áp của từng khách gắn trực tiếp với món yêu thích ngay từ 10 phút đầu, tạo liên kết cảm xúc mạnh. | **Có nhưng yếu** (truyện 5B viết tốt nhưng khóa sau 50❤️ + Lv.25/32 nên người chơi mới không tiếp cận được). |
| **Coffee Inc 2** | Quản trị quán dễ hiểu (marketing, chi nhánh, lãi/lỗ), quyết định kinh tế mang tính đầu tư thay vì rủi ro vụn. | **Đã có** (Marketing, 3 chi nhánh, báo cáo 30 ca), nhưng nhập kho FIFO hiện thiên về áp lực tránh hết hàng hơn là tối ưu biên lãi. |
| **Animal Restaurant / Cat Snack Bar** *(Kawaii Cozy)* | (1) **Hộp tiền boa tích lũy offline** kéo người chơi quay lại mở app mỗi sáng; (2) Bộ sưu tập khách đa dạng kèm thư từ. | (1) **Chưa có**; (2) **Có nhưng yếu** (chỉ 6 khách, 2 khách cuối thiếu bộ biểu cảm). |
| **Web game thành công trên CrazyGames / Poki** *(Papa's, Penguin Diner, Cafe Panic…)* | (1) Chơi ngay trong vài giây, không kẹt UI; (2) Thử thách hằng ngày / phá kỷ lục có thưởng; (3) Đồng bộ cloud rõ ràng & quảng cáo đúng thời điểm tự nhiên. | (1) **Đã có** (nhưng vướng soft-lock Thử Thách); (2) **Chưa có** Daily Challenge xoay vòng; (3) **Có nhưng yếu** (chưa nạp SDK thật trên `index.html`). |

---

## 5. Đề xuất ưu tiên (Xếp theo Giá trị giữ chân / Chi phí)

### (a) Sửa lỗi bắt buộc

| Mã | Hạng mục (Cỡ) | Mô tả & Lý do (gắn mục 2–4) | File sẽ sửa | Rủi ro | Cách đo / Kiểm thử |
|---|---|---|---|---|---|
| **A1** | **Sửa soft-lock Thử Thách & chồng modal** *(S)* | Thêm nút `🏠 Thoát` ở `#challengeResultModal`, cho `btnCloseChallenges` gọi `exitChallenge()` khi `!challengeState.active`, và thêm `closeAllModals()` trong `finishChallenge()` / `finishEndlessMode()`. Chặn đứt phiên chơi trên cổng web. | `index.html`, `js/game.js`, `docs/browser-test.cjs` | Thấp (không đụng schema save). | Browser test: thắng/thua Màn 1 → `Danh sách 30 màn` → `Đóng` phải về được màn đầu/Sự nghiệp; bấm `⚙️` trong 420ms cuối màn không bị chồng 2 modal. |
| **A2** | **Chặn trần `elapsed ≤ 1s`, vá vượt rào Ngày 1, sửa `Escape` & bàn tay GĐ6** *(S)* | Chặn `elapsed = Math.min(1, ...)` và reset `lastTs` ở `blur`; khóa `#goalStrip` / `Luyện` / `journalLink` khi `!isFeatureOpen()`; gọi lại `updateChecklistAndHints()` khi đóng modal; không gọi `markUnlockSeen('endless')` lúc bấm `↩ Thoát`; thêm phím `Escape`. Bảo vệ FTUE 3 phút đầu và ngăn mất khách oan khi chuyển tab. | `js/game.js`, `docs/browser-test.cjs` | Thấp (kiểm tra kỹ `Escape` không đóng ngang `#restockModal` hoặc gọi `restoreUnderlyingModal()`). | Test Node/Chrome: giả lập nhảy clock 30s chỉ trừ tối đa 1s; Ngày 1 bấm `#goalStrip`/`📖` không mở được Shop/Luyện/Sổ; mở rồi đóng `📖` bàn tay vẫn hiện. |
| **A3** | **Sửa `goals.js` sau Lv.50, toast trên modal, lưu `celebrated` & lưới điểm danh** *(S)* | Không trả `complete` khi còn truyện 5B chưa xong; đưa mốc tốt nghiệp Lv.45–49 lên trước khi cày 90⭐/36 Studio; cho toast chúc mừng/phản hồi nổi trên `.modal-overlay` (`z-index > 100`) và gọi `saveProfile()` sau `markCelebrated()`; chỉ tô `.today` ở lưới Điểm danh khi `canCheckin === true`. | `js/goals.js`, `js/game.js`, `style.css`, `docs/goals-test.cjs`, `docs/graduation-test.cjs` | Thấp (không thay đổi số xu/XP). | Unit test `goals-test.cjs` cho hồ sơ Lv.47 & Lv.50 còn truyện 5B `active`; browser test xác nhận chúc mừng Lv.50 hiển thị rõ & chỉ hiện 1 lần sau F5. |

### (b) Cải thiện nhỏ chi phí thấp, giá trị cao (Polish, Juice, Giảm rối)

| Mã | Hạng mục (Cỡ) | Mô tả & Lý do (gắn mục 3–4) | File sẽ sửa | Rủi ro | Cách đo / Kiểm thử |
|---|---|---|---|---|---|
| **B1** | **Thẻ "Chào mừng quay lại & Điểm danh 1 chạm" trên màn đầu** *(S)* | Từ Ngày 2, nếu `canCheckin === true`, hiện 1 thẻ gọn ngay trên `#startScreen` ("🎁 Quà hôm nay: +1 🎟️ · Bấm nhận") + hé lộ quà ngày mai. Giải quyết điểm yếu D1 khi quà đang bị giấu sâu trong `🎯 → Hôm nay`. | `index.html`, `js/game.js`, `style.css` | Thấp (dùng lại `claimCheckin()`, chú ý không tràn màn 320×568). | Test UI trên 320×568, 390×844, 1366×768; nhận quà trên màn đầu cập nhật ngay Tem/Xu và đồng bộ với tab `🎯 Hôm nay`. |
| **B2** | **Thẻ chấm điểm 3 trạm + Huy hiệu `100/100 Hoàn Mỹ` & tối ưu 5C 24s** *(S)* | Nâng `#cupReport` thành 3 huy hiệu trực quan `💧50 🧊25 ✨25` (kiểu Papa's) và thêm hiệu ứng/nhãn `💎 100/100` (+2 XP nhỏ) khi pha chuẩn tuyệt đối mà không siết ngưỡng 3⭐; tách cập nhật đồng hồ 24s khỏi `updateTopResources()`. | `js/game.js`, `style.css` | Rất thấp (không đổi kinh tế xu, không làm vỡ `economy.cjs`/`audit.cjs`). | Chạy `economy.cjs`, `audit.cjs`; kiểm tra 100/100 vs 91/100 trên browser test; đo số lần DOM write trong chế độ 24s. |
| **B3** | **Đưa câu chuyện nhân vật & "Bản tin Sáng" ra sớm từ Ngày 2–10** *(S)* | Hiển thị 1 câu thoại cá tính/mẩu chuyện nhỏ của khách (tận dụng `STORIES` sẵn có + thêm 1 dòng mốc 3❤️) ngay trên Báo cáo cuối ngày khi khách vừa lên cấp Khách quen/Bạn bè, kèm 1 dòng "Bản tin sáng" ngắn về thời tiết/món hot ở màn Nhập kho (kiểu Good Pizza / Bear's Restaurant). | `js/friendship.js`, `js/game.js`, `style.css` | Thấp (chỉ thêm text hiển thị, không đổi logic tim hay save). | Chơi thử Ngày 1–5; kiểm tra không làm tràn chiều cao `#dayModal` và `#restockModal`. |
| **B4** | **Giảm rối điều hướng & sửa trải nghiệm OOS topping / phiếu Thử Thách** *(S–M)* | (1) Trong Sổ quán, gom/nhóm 9 tab rõ ràng hơn (hoặc dùng 2 nhóm: *Quán* vs *Hành trình*) và hiển thị chấm báo tab nào đang có việc làm được; (2) Ẩn giá xu & khóa nút gợi ý trên phiếu Thử Thách; (3) Khi chỉ thiếu 1 topping nhưng đủ nước 95%, hiện cảnh báo mềm thay vì ẩn nút Pha lại và ép bấm Hết hàng. | `index.html`, `js/game.js`, `js/journal-view.js`, `style.css` | Trung bình về regression selector trong `browser-test.cjs` nếu đổi DOM tab (nên giữ `data-journal` cũ). | Chạy full `browser-test.cjs` 3 kích thước; kiểm tra người chơi mới vẫn pha & giao được khi thiếu kem tươi. |

### (c) Tính năng mới (HTML/JS/CSS thuần, không cần vẽ asset mới)

| Mã | Hạng mục (Cỡ) | Mô tả & Lý do (gắn mục 3–4) | File sẽ sửa | Rủi ro | Cách đo / Kiểm thử |
|---|---|---|---|---|---|
| **C1** | **Hộp Tiền Boa Qua Đêm (Offline Tip Jar)** *(M)* | Dựa trên `Date.now() - profile.updatedAt` (chặn ≥ 2 giờ, tối đa 12 giờ, bỏ qua nếu âm để chống lùi đồng hồ), tích lũy `15–60 🪙` (và `+1 🎟️` nếu nghỉ ≥ 8 giờ, tối đa 1 lần/ngày thực) đặt ngay trên `#startScreen`. Đây là hook D1/D7 hiệu quả nhất của dòng *Animal Restaurant/Idle Café*. | `js/daily-meta.js`, `js/save-manager.js`, `js/game.js`, `index.html`, `style.css` | **Rủi ro save/kinh tế:** phải kiểm tra `updatedAt` hợp lệ, tách khỏi `lastSavedAt`, giới hạn 1 lần/ngày lịch để tránh lạm dụng đổi giờ; tương thích save v9 cũ (`lastTipJarDate: ''`). | Unit test qua `daily-meta-test.cjs` & `save-test.cjs` (0h, 1h, 4h, 12h, đồng hồ lùi, reload, BP3). Đo tỷ lệ mở lại D1 qua `activeDates`. |
| **C2** | **Thử Thách Hằng Ngày (Daily Seeded Special)** *(M)* | Dùng `hashDate(isoDate)` sẵn có để tạo 1 màn 5 khách cố định theo ngày thực (luân phiên 6 kiểu luật của `challenges.js` + 3 tầng) trong tab `📅 Hôm nay` hoặc nút trên màn đầu; thưởng `+1 🎟️` + `+50 XP` lần đầu trong ngày và lưu điểm cao nhất của ngày đó. Tạo lý do chơi 3–5 phút mỗi ngày cho D7/D30. | `js/daily-meta.js`, `js/challenges.js`, `js/game.js`, `index.html` | **Rủi ro chế độ giao nhau:** phải tách hẳn khỏi kho/ca Sự nghiệp giống `challenge`, không làm hỏng `profile.career` đang dở. | Unit test sinh đề deterministically theo ngày + không thưởng trùng; browser test vào Daily Special giữa ca Sự nghiệp đang rót 35% rồi quay về đúng ly. |
| **C3** | **Khách "Closer" cuối ca & Không khí Lễ/Cuối tuần tự động** *(M)* | Từ Ngày 5+, khách cuối ca (không đè Phê bình/Thiệp mời) là khách quen chấm kỹ hơn nhưng thưởng `+15%` boa nếu đạt 3⭐ (nhịp cao trào cố định kiểu *Papa's*). Vào Thứ 7/CN hoặc dịp lễ tính từ `Date` (Tết, Valentine, Hè, Halloween, Giáng Sinh), tự bật dây cờ/khung màu CSS + 1 lời chúc đặc biệt và `+10%` boa. | `js/game.js`, `style.css` | **Rủi ro kinh tế/audit:** không thay đổi RNG của `buildDayQueue()` khi `sampleRandom` chạy, kiểm tra `economy.cjs` lệch dưới 2%. | Chạy `audit.cjs` & `economy.cjs`; test đổi ngày giả lập vào T7/CN & dịp lễ thấy UI lễ hội bật đúng. |
| **C4** | **QC thưởng đúng điểm đau (Cứu mạng Đua / Giao hàng khẩn) & Xem trước nhập mã BP3** *(S–M)* | (1) Thêm 1 nút QC thưởng tự nguyện khi hết mạng trong Đua Điểm (hồi 1 ❤️, tối đa 1 lần/lượt) hoặc khi hết hàng giữa ca (+2 bình vị đang thiếu) — đúng chuẩn monetization Poki/CrazyGames; (2) Hộp xác nhận xem trước Ngày/Lv/Xu/Sao trước khi `importCode()` ghi đè save. | `js/save-manager.js`, `js/game.js`, `index.html` | **Rủi ro save/ad:** dùng chung `runAd(true)` + cờ 1 lần/lượt/ca; không tự thưởng khi SDK báo lỗi/hủy. | Test `save-test.cjs` với BP3 hợp lệ/lỗi; browser test hủy quảng cáo giữa chừng không cấp thưởng và mở lại UI sạch sẽ. |

### Những thứ KHÔNG nên làm lúc này

| Không nên làm | Lý do |
|---|---|
| **Thêm tiền tệ / hệ thống nhiệm vụ song song mới** | Game đã có 7 loại tài nguyên và 7 hàng đợi nhiệm vụ; thêm nữa sẽ làm người chơi mới ngợp và tăng chi phí bảo trì. |
| **Thêm nguyên liệu nước mới vào thực đơn chính** | Làm phình phân trang bình ủ trà (Khay 2–3), tăng tỷ lệ thiếu hàng FIFO và loãng xác suất gặp món yêu thích. |
| **Nâng trần Barista Lv.50 → Lv.100 hoặc thêm Chi nhánh 4** | Quãng Lv.32–50 hiện đã kéo dài ~10 giờ chơi; nâng trần lúc này biến game thành cày cuốc thay vì tăng D1/D7. |
| **Thêm cơ chế Gacha / mở hộp ngẫu nhiên** | Trái tinh thần cozy, lặp lại chính nỗi ức chế RNG mà GĐ4 vừa vất vả gỡ bỏ ở bưu thiếp. |
| **Đưa build tool / framework lớn hoặc viết lại toàn bộ `game.js`** | Tốn công lớn, rủi ro hồi quy cao trên 739 kiểm tra hiện có; chỉ cần tách helper thuần dần dần ở những chỗ sửa. |


---

# Khảo sát lần 2: nhịp mở khóa, khách mới, phát hành Poki (nguyên văn)

Lệnh: `agy -p "$(cat agy-poki.txt)" < /dev/null` — 2026-12-31, commit 21b7d66. Prompt nêu đánh giá (a)–(d) của tech lead, mục tiêu phát hành Poki, hỏi 6 mục: lịch mở khóa, lịch 20 ngày, khách mới, Poki, thu gọn, phản biện.

---

Dưới đây là đánh giá độc lập (Game Design + Web Publishing / Poki) dựa trên đọc trực tiếp mã nguồn và tài liệu tại commit `21b7d66` (nhánh `nguoi-moi-onboarding`). Không sửa file, không chạy lệnh ghi git.

---

## 1. Lịch mở khóa hiện tại (theo code & mô phỏng)

Nguồn số liệu thời gian: [thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md#L15-L27) (500 lượt bình thường), [giai-doan-5-de-xuat.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L13-L23) (36 lượt cơ sở), và chạy trực tiếp `node docs/economy.cjs` (`540`/`422` xu/phút) + `node docs/journey-balance.cjs` (`849` phút nền / `791` phút có 5A lên Lv.50).

| Nhóm | Nội dung | Điều kiện mở (code) | Trích dẫn | Đạt thực tế (nhóm bình thường) |
|---|---|---|---|---|
| **Nguyên liệu (7)** | Cà phê, Sữa, Matcha (3 vị gốc) | Có sẵn (`defaultOwned: true`) | [recipes.js:11-31](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L11-L31) | Ngày 1 · 0 phút |
| | Sữa Dâu / Đào Cam / Khoai Môn / Soda | Mở Shop từ Ngày 2 + mua `85 / 130 / 210 / 310 🪙` (không khóa ngày/sao) | [recipes.js:33-59](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L33-L59), [game.js:570](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L570) | Ngày 2–7 · **~4–10 phút** |
| **Topping (5)** | Đá (miễn phí), Trân châu, Kem tươi, Lát dâu, Cam/Chanh | Đá + 3 Kem sẵn Ngày 1; đủ 4 topping nhập kho từ sáng Ngày 2 (`6 🪙`/gói 3) | [recipes.js:62-68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L62-L68), [save-manager.js:40](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L40) | Ngày 1–2 · **0–3 phút** |
| **Bánh (3)** | Croissant, Mochi, Macaron | Nhập kho từ sáng Ngày 2 (`18 / 24 / 30 🪙`/3 cái); khách gọi nếu có tồn kho | [recipes.js:378-392](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L378-L392), [game.js:2112](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2112) | Ngày 2 · **~3 phút** |
| **Công thức (27)** | 12 món thường (5 món gốc + 7 món theo vị mới) | Sở hữu đủ `reqLiquids` | [recipes.js:126-222](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L126-L222), [game.js:1882](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1882) | Ngày 1–7 · **0–10 phút** |
| | 6 món **Signature (R&D)** | Tab R&D mở từ Ngày 1 (chưa chặn ngày!), ghép 2 vị có sẵn + `80 🪙`/lần | [recipes.js:394-437](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L394-L437), [game.js:6783-6860](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6783-L6860) | Ngày 2–8 · **~5–10 phút** |
| | 3 món **3 Tầng Rooftop** | Mở Chi nhánh 2 (Rooftop) + đủ `reqLiquids` | [recipes.js:481-502](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L481-L502), [game.js:1889](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1889) | Ngày ~9–11 · **~15 phút** |
| | 6 món **Bạn Thân** | Đạt `25 ❤️` với khách chủ + đủ `reqLiquids` | [recipes.js:439-479](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L439-L479), [friendship.js:111-118](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L111-L118) | Ngày ~25–45 · **~60–110 phút** |
| **Chi nhánh (3)** | Tiệm Nhỏ / Sân Vườn / Rooftop | Sẵn / `680 🪙 + 24 ⭐` / `1.650 🪙 + 55 ⭐` | [recipes.js:285-318](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L285-L318) | Ngày 1 / ~4–5 (**6p**) / ~9–11 (**15p**) |
| **Thiết bị (5×5)** | Cơ bản Lv.1–3 (15 cấp, `4.210 🪙`) | Mở Shop Ngày 2 + đủ xu | [recipes.js:224-275](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L224-L275), [game.js:6467](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6467) | Ngày 2–16 · **~4–32 phút** |
| | Bậc Thầy Lv.4–5 (10 cấp, `22.200 🪙`) | `Barista Lv.12` + đủ xu | [barista-xp.js:4](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L4), [game.js:6476](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6476) | Ngày ~20–30 · **~50–75 phút** |
| **Trang trí & Skin** | 5 đồ tăng boa (`1.200 🪙`) + 4 skin ly trả phí (`5.010 🪙`) | Mở Shop Ngày 2 + đủ xu | [recipes.js:277-283,504-532](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L277-L283) | Ngày 2–18 · xong toàn bộ cơ bản **~32 phút** |
| | 5 chủ đề tường Sổ quán (miễn phí) | Sẵn / 1 ca / 2 bưu thiếp / 1 thắng tuần / 50 ly | [journal.js:19-25](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L19-L25) | Ngày 1 → ~10 · **~2–20 phút** |
| | Studio 36 món (24 món `32.650 🪙` + 12 món `54 🎟️`) | Mở Shop Ngày 2 (không khóa cấp/ngày) | [decor-studio.js:22-45](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js#L22-L45), [game.js:6513](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6513) | 24 món Xu: Ngày ~38 (**96p**); 12 món Tem: **2,5–6 giờ** |
| | 4 Dự án 5D (`320.000 🪙`, nhịp chờ `0/2/3` ca) | `Lv.30` hoặc mua hết nhóm đồ Xu | [projects.js:7,125-134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L7) | Từ Ngày ~38–101 · **96–271+ phút** |
| **Khách hàng (6)** | Mèo Mochi, Gấu Bơ, Cáo Kính, Thỏ Bông | Có sẵn (`reqStars: 0`) | [recipes.js:70-111](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L70-L111) | Ngày 1 · 0 phút |
| | Corgi Phô Mai / Capybara Thư Giãn | `15 ⭐` / `35 ⭐` | [recipes.js:112-123](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L112-L123), [game.js:85-87](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L85-L87) | Ngày ~3 (**4p**) / Ngày ~6 (**9p**) |
| **Cơ chế & Khách đặc biệt** | Thời tiết + Quảng bá (khi ví ≥ `45 🪙`) + Khách dặn riêng (đá/topping) | Từ Ngày 2 (`dayNum >= 2`) | [game.js:615,1320,2047](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L615) | Ngày 2 · **~3 phút** |
| | Khách **VIP ×1,8** + Đơn **Mix riêng** | Từ Ngày 3 (`dayNum >= 3`; VIP quảng bá từ Ngày 2) | [game.js:2195,2209](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2195) | Ngày 3 · **~5 phút** |
| | Khách **Ẩn Ý (+15 🪙)** | Từ Ngày 4 (`dayNum >= 4`) | [game.js:2200](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2200) | Ngày 4 · **~6,5 phút** |
| | **Ngày Cao Điểm** (bội số 5) + **Nhà Phê Bình** (+Hot Trend) | Từ Ngày 5 (`dayNum >= 5`) | [game.js:2174,2205](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2174) | Ngày 5 · **~8 phút** |
| **Chế độ chơi** | Sự nghiệp (Career) | Ngày 1 | [game.js:2736](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2736) | Ngày 1 · 0 phút |
| | Cửa hàng, Luyện pha, Sổ quán (Tuần/Huy hiệu/Bưu thiếp/Thống kê) | Ngày 2 (`UNLOCK_GATE_DAYS`) *(hiện bị vượt rào ở Ngày 1)* | [game.js:570,827-843](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L570) | Ngày 2 · **~3 phút** |
| | Đua Điểm (3 mạng) | Ngày 3 (hoặc đã có `bestEndless > 0`) | [game.js:570,840](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L570) | Ngày 3 · **~5 phút** |
| | Thử Thách 30 Màn | Ngày 4 (hoặc đã có sao Thử Thách) | [game.js:570,841](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L570) | Ngày 4 · **~6,5 phút** |
| | Hành trình 5A / Truyện 5B / Chủ đề 5C / Tốt nghiệp 5E | 5A: `Lv.20` hoặc 1 Tri kỷ · 5B: `50 ❤️` (`Lv.1/25/32`) · 5C: `Lv.25/30/35/40/45` · 5E: `Lv.45–50` | [journey.js:39](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L39), [tales.js:68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L68), [workshop.js:5-47](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L5-L47), [graduation.js:4-9](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L4-L9) | 5A: Ngày ~43 (**109p**); 5B: Ngày ~50–61 (**130–159p**); 5C: **180–672p**; 5E: Ngày **246–311** (**672–856p**) |
| **Hạng quán F→S** | F(0) · D(15) · C(35) · B(65) · A(105) · S(160 ⭐) | Tích lũy `profile.stars` | [recipes.js:320-327](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L320-L327) | D: Ngày 3 · C: Ngày 6 · B: Ngày 9 · A: Ngày 11 · **S: Ngày ~12–13 (17p)** |
| **Barista Lv.1–50** | Lv.6 (Ánh Vàng) · Lv.12 (Bậc Thầy) · Lv.15 (Sao Đêm) · Lv.20 (5A) · Lv.25 (5C-1) · Lv.30 (Cầu Vồng, 5C-2, 5D) · Lv.32 (5B-C3) · Lv.35 (5C-3) · Lv.40 (5C-4) · Lv.45–50 (5C-5, 5E) | Công thức XP `60 + 22·lv + 8·lv^1.45` (`76.199 XP` tới Lv.50) | [barista-xp.js:15-73](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L15-L73) | Lv.6: ~Ngày 8 (**14p**) · Lv.12: ~Ngày 20 (**50p**) · Lv.19: Ngày 38 (**96p**) · Lv.20: Ngày 43 (**109p**) · Lv.30: Ngày 101 (**271p**) · Lv.32: Ngày 116 (**315p**) · Lv.40: Ngày 190 (**519p**) · Lv.45: Ngày 246 (**672p**) · Lv.50: Ngày 311 (**856p**) |

### Những khoảng "trống" nội dung lớn
1. **Dồn nghẹt Ngày 1–5 (~8 phút):** Toàn bộ cơ chế cốt lõi, 5 chế độ, thời tiết, bánh, quảng bá, VIP, Mix, Ẩn Ý, Cao điểm, Phê bình, Corgi mở hết trong 5 ngày đầu.
2. **Ngày 6–19 (~9–45 phút):** **0 cơ chế mở theo ngày** sau Ngày 5. Chỉ còn mua dần vị/đồ bằng xu và chạm Hạng S (~Ngày 12–13). Từ Ngày ~15 trở đi, báo cáo cuối ngày lặp câu chung chung `"Vào 🏪 Shop đầu tư thêm..."` ([game.js:4522](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4522)).
3. **Ngày 20–42 (~50–105 phút):** Hết đồ cơ bản, mở Bậc Thầy Lv.12 rồi lại trống kéo dài cho tới khi chạm Lv.20 (5A) hoặc đủ 50 ❤️ (5B).
4. **Ngày 62–311 (~160–856 phút):** Khoảng cách giữa các mốc 5C/5E lên tới **30–75 ca trắng** (đặc biệt Lv.32→45 tốn ~130 ca).

---

## 2. Đề xuất lịch "Mỗi ngày một thứ mới" (Ngày 1–20 & đến Ngày 40)

**Nguyên tắc giữ quyền tự chọn (không khóa tuyến tính cứng):**
- **KHÔNG** ép mua theo thứ tự cố định, và **KHÔNG** khóa cứng nguyên liệu nếu người chơi đã đủ trình (sao/hạng).
- Dùng cơ chế **"Mở bán theo ngày" (`unlockDay`) + mở sớm bằng sao (`unlockDay || reqStars`)** cho nguyên liệu/bánh/thiết bị lớn: tức là Shop hiển thị món đó với nhãn *"Mở bán từ Ngày X (hoặc sớm hơn ở Y ⭐)"*. Người chơi giỏi vẫn có thưởng bứt tốc, còn người chơi bình thường mỗi ngày đều có 1 món mới mở kệ + 1 lý do chơi ca kế tiếp.
- Các chế độ/sự kiện nhỏ (R&D, Bánh, Marketing, Studio, 2–4 khách SVG mới) rải đều ra 20 ngày để Ngày 2 không bị "ngợp 7 khái niệm".

### Bảng lịch Ngày 1–20 (và nhịp thưa Ngày 21–40)

| Ngày | Thứ mở mới | Cơ chế mở | Dòng hẹn "Ngày mai: …" (ở cuối ngày trước đó) |
|---:|---|---|---|
| **1** | Quầy cơ bản (3 vị gốc, 4 khách gốc, pha 1–2 tầng, lắc, kem) | Tự động (miễn thuê) | *(Màn đầu)* |
| **2** | Nhập kho lần đầu + **🏪 Cửa hàng (Vị Dâu 🍓 & Trang trí cơ bản)** + **📔 Sổ quán** | Tự động + mở bán Dâu (`85 🪙`) | `Ngày mai: Mở kho nguyên liệu & Cửa hàng — vị Sữa Dâu 🍓 lên kệ!` |
| **3** | **Khách dặn riêng** (thêm/bớt đá, topping) + **Thời tiết** + **🧋 Luyện pha** | Tự động theo ngày | `Ngày mai: Trời đổi gió & khách bắt đầu dặn thêm/bớt đá, topping!` |
| **4** | **Vị Trà Đào Cam 🍊** + **⚙️ Thiết bị cơ bản (Vòi/Máy/Loa/Tủ lạnh)** | Mở bán từ Ngày 4 (hoặc `12 ⭐`) | `Ngày mai: Vị Trà Đào Cam 🍊 & 4 thiết bị nâng cấp quán mở bán!` |
| **5** | **Khách VIP ×1,8** + **Ngày Cao Điểm đầu tiên** + **Corgi Phô Mai 🐶** | Tự động + `15 ⭐` (hoặc Ngày 5) | `Ngày mai: 🔥 Ngày Cao Điểm đầu tiên — VIP ×1,8 & khách mới Corgi ghé quán!` |
| **6** | **🧪 Bàn R&D Signature** (tách khỏi Ngày 1) + tặng `1` lượt thử miễn phí/giảm giá hoặc `+40 🪙` vốn R&D | Tự động theo ngày + quà nhỏ | `Ngày mai: 🧪 Mở Bàn R&D — ghép 2 vị tìm công thức bí mật Signature!` |
| **7** | **🥐 Bánh Ngọt (Croissant, Mochi, Macaron)** + **Chốt Tuần 1 Sổ quán** | Mở bán kho bánh từ Ngày 7 | `Ngày mai: 🥐 Tủ bánh ngọt mở bán kèm ly & tổng kết Tuần 1 (+40 🪙)!` |
| **8** | **⚡ Chế độ Đua Điểm** + **📢 Quảng bá (Marketing)** | Tự động theo ngày | `Ngày mai: ⚡ Mở Đua Điểm 3 mạng & gói Quảng bá kéo thêm khách!` |
| **9** | **Vị Khoai Môn 🟣** + **🐾 Mèo Phụ Bếp** mở thuê trong Shop | Mở bán từ Ngày 9 (hoặc `30 ⭐`) | `Ngày mai: Vị Khoai Môn 🟣 lên kệ & 🐾 Mèo Phụ Bếp sẵn sàng tuyển dụng!` |
| **10** | **🕵️ Khách Ẩn Ý (+15 🪙)** + **Khách mới #1 (SVG: Shiba/Rái cá)** | Tự động (Ẩn Ý) + mở ở Ngày 10 | `Ngày mai: 🕵️ Khách Ẩn Ý xuất hiện (+15 🪙) cùng vị khách mới toanh!` |
| **11** | **Quán Sân Vườn Xanh** (nhắc mốc `24 ⭐ / 680 🪙`) + **Đơn Mix Riêng** | Tự động (Mix) + mua Chi nhánh | `Ngày mai: Khách bắt đầu đặt 🎨 Mix Riêng & Sân Vườn đã sẵn sàng mở rộng!` |
| **12** | **🏆 Thử Thách 30 Màn** + **Capybara Thư Giãn 🦫** | Tự động (Thử Thách) + `35 ⭐`/Ngày 12 | `Ngày mai: 🏆 Mở 30 Màn Thử Thách (nhận 🎟️ Tem) & Capybara ghé tiệm!` |
| **13** | **Vị Soda Biển 🫧** + **✨ Bộ Skin Ly** (4 skin mở bán) | Mở bán từ Ngày 13 (hoặc `45 ⭐`) | `Ngày mai: Vị Soda Biển 🫧 pha Ngân Hà & bộ sưu tập Skin Ly lên kệ!` |
| **14** | **🎩 Nhà Phê Bình (Hot Trend +30%)** + **Chốt Tuần 2** | Tự động theo ngày | `Ngày mai: 🎩 Nhà Phê Bình ẩm thực ghé chấm điểm — đạt 3⭐ lên báo Hot Trend!` |
| **15** | **🔥 Cao Điểm lần 3** + **Khách mới #2 (SVG: Gấu Trúc/Mèo Tam Thể)** | Tự động theo ngày | `Ngày mai: 🔥 Ngày Cao Điểm & vị khách mới #2 mang sở thích độc lạ!` |
| **16** | **🏡 Studio Phối Tự Do (36 món)** mở tab riêng trong Shop Trang trí | Mở bán từ Ngày 16 (hoặc `55 ⭐`) | `Ngày mai: 🏡 Khai trương Studio Trang Trí 36 món (+8% XP khi đủ 4/6 bộ)!` |
| **17** | **Rooftop Phố Đêm ✨** + **Đơn 3 Tầng** (nhắc/mở khóa ở `55 ⭐`) | Mua Chi nhánh (`55 ⭐ / 1.650 🪙`) | `Ngày mai: ✨ Chạm mốc Rooftop Phố Đêm — mở Đơn 3 Tầng & Giờ Vàng!` |
| **18** | **Quà Tặng Khách Quen** (mở hạ mốc thử `1` bánh miễn phí hoặc nhắc mốc `10 ❤️`) + **Thiệp mời 💌** | Nhắc tự động / quà `1` Mochi | `Ngày mai: 🎁 Tặng quà cho bạn bè tăng tim nhanh & gửi Thiệp mời sưu tập thư!` |
| **19** | **Khách mới #3 (SVG)** | Tự động theo ngày | `Ngày mai: 🐾 Một vị khách đặc biệt mới nghe tiếng quán sẽ ghé thử!` |
| **20** | **🏅 Bậc Thầy Thiết Bị Lv.4–5** (nhắc mốc `Lv.12`) + **🔥 Cao Điểm ngày 20** | Theo `Lv.12` (thường trùng ~Ngày 20) | `Ngày mai: 🏅 Mốc Barista Lv.12 mở Nâng Cấp Bậc Thầy Lv.4–5 & Cao Điểm!` |
| **22–40** *(thưa 3–5 ngày/mốc)* | **N24:** Khách mới #4 (SVG) · **N28:** Chốt Tuần 4 (Huy hiệu Bốn Mùa) · **N32:** Món Bạn Thân đầu tiên (`25 ❤️`) · **N36:** Cận mốc **Hành trình 5A** (`Lv.20`) · **N40:** Mở **Dự án 5D** / **Ca Chủ Đề 5C** (`Lv.25–30`) | Kết hợp Ngày + Cấp/Tim (đọc động từ `BaristaGoals` để viết dòng hẹn thật) | Sinh động theo mốc gần nhất (`Ngày mai: chỉ còn X⭐/Y XP tới ...` hoặc `Cao điểm Ngày 25/30/35/40`) |

### Tác động kỹ thuật & cách Migrate an toàn

| Hệ thống / Test | Ảnh hưởng nếu áp dụng lịch trên | Cách xử lý để không vỡ |
|---|---|---|
| **`docs/audit.cjs`** | [audit.cjs:26-44](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/audit.cjs#L26-L44) test `[1,2,3,5,10,30]` với `profile.snackStock.mochi = day > 1 ? 3 : 0` và `serve_special` (CustomMix / ToppingMod). Nếu đẩy CustomMix sang Ngày 11 hoặc ToppingMod sang Ngày 3 thì `day=2` không còn `assigned` cho `serve_special`, và `snackStock` Ngày 2 cần giữ tương thích khi đã có sẵn bánh trong kho. | Giữ quy tắc: nếu `snackStock > 0` (đã có bánh trong kho hoặc save cũ) thì khách vẫn gọi được bánh; chỉ khóa **nút nhập bánh mới** tới Ngày 7. Cập nhật mảng ngày test trong `audit.cjs` khớp ngày mở cơ chế mới. |
| **`docs/economy.cjs`** | [economy.cjs:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/economy.cjs#L17) mô phỏng ở `profile.day = 7` với profile mặc định (3 vị gốc). Nếu đẩy Mix sang Ngày 11 hoặc VIP sang Ngày 5, doanh thu/phút tại `day=7` sẽ giảm nhẹ (mất Mix). | Hoặc giữ Mix ở Ngày 5–6 (để `day=7` không lệch baseline), hoặc cập nhật `economy.cjs` đo ở ngày chuẩn mới và ghi lại mốc baseline mới. |
| **`docs/journey-balance.cjs`** | [journey-balance.cjs:40-90](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L40-L90) mua Dâu/Đào Cam/Khoai Môn/Soda ngay khi đủ xu (không kiểm ngày). Nếu Shop mở bán Dâu N2, Đào Cam N4, Khoai Môn N9, Soda N13, `journey-balance` sẽ lệch nhẹ ~2–5 ca đầu nhưng cặp đối chứng `(false vs true)` vẫn **bằng nhau tuyệt đối** (`coins`/`stars`/`served`). | Thêm check điều kiện `day >= unlockDay` vào kế hoạch mua `purchases()` của `journey-balance.cjs` để phản ánh đúng nhịp mới. |
| **RNG sinh khách (`buildDayQueue`)** | Thêm `reqDay` vào `getUnlockedCustomers()` và dời ngày bật VIP/Mix/Ẩn Ý/Phê bình sẽ đổi chuỗi số `Math.random()` trong Ngày 2–14. | Chấp nhận đổi RNG cho profile mới (vì đây là thay đổi pacing có chủ đích), nhưng đảm bảo `forecastStock()` vẫn dùng RNG tách biệt như hiện tại ([audit.cjs:102](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/audit.cjs#L102)). |
| **Save cũ (Migration)** | Người chơi cũ đang ở Ngày 5 nhưng đã mua Khoai Môn/Soda, đã mở R&D/Studio, hoặc đã chơi Đua/Thử Thách. | **Quy tắc bất biến:** (1) Mọi thứ đã có trong `ownedLiquids`, `equip`, `decors`, `ownedSkins`, `unlockedSignatures`, `decorStudio.owned`, `bestEndless > 0`, `challenges.stars` **không bao giờ bị khóa lại**. (2) Trong `isShopItemAvailable(item)`: trả `true` nếu `alreadyOwned || profile.day >= item.unlockDay || profile.stars >= item.earlyStars || profile.schemaVersion_legacy_flag`. (3) Không đổi `SCHEMA_VERSION` v9 / `BP3.`; chỉ bổ sung helper thuần. |

---

## 3. Thêm 4 khách SVG mới — Phân tích mã nguồn & Điểm dễ vỡ

### 3.1. Cách hoạt động hiện tại của khách SVG vs PNG
- [cust_corgi.svg](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/cust_corgi.svg) (`1.86 KB`) và [cust_capybara.svg](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/cust_capybara.svg) (`1.77 KB`) là vector đơn `128×128`, chỉ khai báo `expressions: { idle }` ([recipes.js:112-123](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L112-L123)). Trong khi 4 khách PNG (`cat/bear/fox/bunny`) có đủ **7 file ảnh** (`idle`, `sip`, `star3`, `star2`, `star1`, `angry`, `impatient`), nặng tổng `2,12 MB`.
- Hàm `setCustomerExpression(expr, animate)` ([game.js:2885-2923](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2885-L2923)) và `updatePartnerGuest(expr)` ([game.js:2875-2883](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2875-L2883)) đã có fallback về `order.customer.img` khi thiếu key trong `expressions`.
- **Lợi thế lớn của SVG:** Tạo thêm 3 biểu cảm cốt lõi (`star3` cười mắt híp/sao, `angry` nhíu mày, `impatient` đổ mồ hôi) cho mỗi khách SVG chỉ tốn thêm **~5 KB/khách** (tổng 4 khách mới × 4 trạng thái ≈ **~25 KB**, bằng 1/3 một tấm PNG!). Đồng thời có thể bổ sung 3 biểu cảm SVG đó cho cả Corgi và Capybara.

### 3.2. Danh sách file / hàm cần đụng khi thêm 4 khách SVG

| File | Hàm / Cấu trúc cần sửa | Mục đích |
|---|---|---|
| `assets/cust_<id>*.svg` | Tạo 4 bộ file SVG mới (nên có `idle`, `star3`, `angry`, `impatient`) | Hình vẽ nhân vật + biểu cảm |
| [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L70-L124) | `CUSTOMERS` (và tùy chọn `CHARACTER_RECIPES` nếu cho món Bạn thân) | Thêm `id`, `name`, `img`, `fav`, `reqDay` (hoặc `reqStars`), `tipBonus`, `patienceMult`, `expressions` |
| [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L85-L87) | `getUnlockedCustomers()`, `openRecipesModal('customers')` ([game.js:6885](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6885)) | Hỗ trợ điều kiện `reqDay` bên cạnh `reqStars` |
| [js/save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L62) | `createDefaultState()`, `migrateAndSanitize()` ([save-manager.js:199-243](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L199-L243)) | Lấy danh sách `validCustIds` động từ `BARISTA_DATA.CUSTOMERS` cho `hearts`, `pendingInviteCustId`, `giftedCustIds` |
| [js/friendship.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L14-L54) | `STORIES`, `SOULMATE_MASCOTS`, `canGift()` ([friendship.js:90](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L90)) | Thêm câu chuyện cấp 2–4, linh vật 50 ❤️, và check `reqDay` trong `canGift` |
| [js/journal.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L11-L163) | `letters`, `likes()`, `canInvite()`, `badges()`, `updateCardStreak()` | Thêm gu yêu thích & thư bưu thiếp (hoặc tách khỏi bộ 6 lá gốc), check `reqDay` trong `canInvite` |
| [js/journal-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L48-L141) | `cards()`, `renderTelemetrySummary()`, `renderStage5Metrics()` | Bỏ chữ cứng `/6`, thay bằng số động |
| [js/tales-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L24-L31) | `list()`, `detail()` | **Bắt buộc lọc** chỉ render khách có trong `BaristaTales.catalog` |
| [js/graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L19-L157) | `PARTNER_QUOTES`, `setPartner()`, `render()` | Thêm lời thoại đồng hành, check `reqDay`, bỏ `/6` cứng |
| [js/workshop.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L214-L217) | `festivalPhoto()` + CSS `.festival-photo` | Đảm bảo hiển thị đẹp khi > 6 ảnh (wrap 2 hàng hoặc chỉ 6 khách lễ hội) |

### 3.3. Các giả định cứng "6 khách" sẽ VỠ nếu thêm thẳng vào `CUSTOMERS`

| Hệ thống | Vị trí trong code | Chuyện gì sẽ vỡ? |
|---|---|---|
| **Truyện 5B (CRASH!)** | [tales-view.js:24-31](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L24-L31) | Duyệt toàn bộ `CUSTOMERS.map()` rồi đọc `t = T.catalog[id]; t.title` → **ném lỗi `TypeError: Cannot read properties of undefined (reading 'title')`** làm trắng tab Tri kỷ! |
| **Save Manager (Mất dữ liệu!)** | [save-manager.js:62,199,206,237-243](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L199-L243) | Hardcode mảng `['cat','bear','fox','bunny','corgi','capybara']` → mọi tim, quà tặng, thiệp mời của 4 khách mới **bị xóa sạch mỗi lần lưu/nạp**! |
| **Bưu thiếp & Pity & Thiệp mời** | [journal.js:11-18,50,84,150-151](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L50), [journal-view.js:48,113](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L48) | `letters` chỉ có 6 key nên `clean()` lọc mất bưu thiếp mới; `cards.length === 5` cho `stuckAt5CardsDays` sai nghĩa; text cứng `/6 bưu thiếp`; `canInvite` chưa check `reqDay`. |
| **Huy hiệu & Dự án 5D** | [journal.js:163](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L163), [projects.js:53-54](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L53-L54) | Huy hiệu `Hội bạn thân` chốt mốc `6` và Dự án 5D `photo_corner` chốt `>= 6` (dễ hơn khi có 10 khách, hoặc nếu đổi lên 10 sẽ phá tiến độ save cũ đang 6/6). |
| **Tốt nghiệp 5E & Hành trình 5A** | [graduation.js:148](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L148), [journey.js:47](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L47), [journey-view.js:77](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey-view.js#L77) | `graduation.js` in cứng `soulmates/6` và `cards/6`; `journey.js:47` dùng `CUSTOMERS.every(c => p.hearts[c.id] >= 50)` làm mốc `friends` nhảy từ 6 lên 10 Tri kỷ (~300+ ca thay vì 61 ca!). |
| **Goal Director** | [goals.js:74-86,246-259](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L74-L86) | Duyệt `CUSTOMERS` để tìm bưu thiếp thiếu — nếu khách mới không có `letters[id]` thì `goals` vẫn hiện nút mời rồi báo lỗi không mời được! |
| **Thử Thách & Audit / Tests** | [game.js:2620](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2620), [audit.cjs:134-149](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/audit.cjs#L134-L149), [browser-test.cjs:504,1040](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L504) | `browser-test.cjs:504` assert cứng `tale-cover === 6`; `audit.cjs:134` set 5 lá để test pity Gấu Bơ sẽ hỏng nếu 4 khách mới có lá chưa sở hữu và rơi vào pool pity! |

### 3.4. Cách thêm khách mới an toàn nhất
1. **Tách vai trò dữ liệu rõ ràng:** Khách mới có `reqDay` (mở Ngày 10, 15, 19, 24), `expressions` (4 SVG nhỏ), `likes()` + `letters[id]` (có bưu thiếp để tạo động lực sưu tập ngay!), `STORIES` cấp 1–2, `SOULMATE_MASCOTS` và `PARTNER_QUOTES` — **chưa cần truyện 5B** và **chưa cần `CHARACTER_RECIPES`** ở đợt đầu.
2. **Bảo toàn mọi mốc 6 cũ:**
   - `TalesView.list()` chỉ lọc `CUSTOMERS.filter(c => Object.hasOwn(T.catalog, c.id))` (tự động giữ nguyên 6 tuyến truyện 5B, không crash, không vỡ `browser-test.cjs:504`).
   - Huy hiệu `Hội bạn thân`, Dự án 5D `photo_corner`, và mốc `friends` trong `journey.js` giữ điều kiện `>= 6` (không phá save cũ đã hoàn thành, không kéo dài vô lý grind 50 ❤️).
   - `goals.js` chỉ gợi ý bưu thiếp với khách có `Object.hasOwn(book.letters, c.id)` và đã mở khóa (`isCustomerUnlocked(c)`).
   - `save-manager.js` đọc danh sách ID hợp lệ từ `window.BARISTA_DATA?.CUSTOMERS` (fallback mảng 6 gốc khi unit test nạp độc lập).

---

## 4. Đánh giá phát hành trên POKI (`poki.com`)

### 4.1. Kiểm tra kỹ thuật `js/sdk.js` & `js/game.js` theo yêu cầu Poki

| Hạng mục Poki | Hiện trạng trong code | Mức độ nghiêm trọng & Đánh giá | Mức chắc chắn |
|---|---|---|---|
| **Nạp Poki SDK & `PokiSDK.init()`** | [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) **chưa có** `<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>`. [sdk.js:17-24](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L17-L24) có gọi `PokiSDK.init()` nhưng bắt lỗi im lặng mà không đặt cờ `adBlocked`. | **Bắt buộc (Blocker):** Cần nạp SDK trên bản build Poki và bắt trạng thái `adBlocked` khi `init()` reject để ẩn/tắt các nút thưởng quảng cáo (tránh nút bấm không hoạt động). | **Chắc chắn** |
| **`PokiSDK.gameLoadingFinished()`** | **THIẾU HOÀN TOÀN** trong cả [sdk.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js) lẫn [game.js:7688-7705](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7688-L7705). | **Bắt buộc (Blocker):** Poki yêu cầu gọi `PokiSDK.gameLoadingFinished()` ngay khi tài nguyên tối thiểu sẵn sàng và người chơi thấy được màn đầu, để Poki đo Load Time và gỡ màn hình chờ của cổng. | **Chắc chắn** |
| **`gameplayStart()` / `gameplayStop()`** | Gọi ở `startDay` ([game.js:2806](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2806)), `startEndlessMode`, `startPractice`, `startChallenge`; dừng ở `finishDay`, `finishEndlessMode`, `finishChallenge`, `showStartScreen`. **NHƯNG CÓ 2 LỖI:** (1) [sdk.js:66-68,88-90](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L66-L68) luôn gọi `gameplayStart()` sau mọi quảng cáo, kể cả quảng cáo bấm trong `#dayModal` hay `#shopModal` (lúc đang đứng ở menu, **không** chơi!). (2) Mở modal tạm dừng giữa ca (`Shop/Quests/Recipes/Journal/Settings/Help`) dừng đồng hồ nhưng không gọi `gameplayStop()` / `gameplayStart()` khi đóng. | **Nghiêm trọng (QA Reject):** Poki kiểm tra rất kỹ cặp `gameplayStart`/`gameplayStop` (dùng để đo Active Gameplay & tránh hiện pop-up sai lúc). Phải dùng biến `isPlaying` để chỉ resume `gameplayStart()` nếu trước quảng cáo/modal đang thật sự trong gameplay. | **Chắc chắn** |
| **`commercialBreak()` ở điểm nghỉ tự nhiên** | Chỉ gọi tại `btnStartNextDay` từ Ngày 2 ([game.js:7579](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7579)) với cooldown 3 phút ([sdk.js:59](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L59)). **Lỗi:** `runAd()` ([game.js:7644](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7644)) mở `#adOverlay` che màn hình kể cả trên Poki thật, trong khi Poki tự hiển thị overlay riêng; thêm nữa không nên tự đặt cooldown cứng quá chặt nếu Poki SDK đã tự quản lý tần suất (Poki khuyến nghị gọi ở **mọi** điểm chuyển màn/chơi lại tự nhiên, SDK của Poki sẽ tự quyết định có hiện hay bỏ qua). | **Cao:** Gỡ `#adOverlay` khi `platform === 'poki'`; cân nhắc gọi thêm `commercialBreak()` khi bấm `Chơi lại` ở Đua/Thử Thách; bỏ cooldown 180s phía client khi chạy trên Poki (hoặc để Poki điều tiết). | **Chắc chắn** |
| **`rewardedBreak()` & Branding đối thủ** | Có 2 chỗ dùng: x2 boa cuối ngày (`btnDoubleCoinsAd`) và tài trợ nguyên liệu (`btnSponsorAd`). **LỖI CẤM KỴ:** [game.js:7059](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7059) ghi chữ `"☁️ CrazyGames Cloud + Local"` và [index.html:789](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L789) ghi `"(Mô phỏng Poki / CrazyGames SDK trên local)"`. | **Bắt buộc (Blocker):** Poki **cấm tuyệt đối** mọi chuỗi/nhắc tới tên cổng đối thủ (`CrazyGames`) trong bản nộp. Nên ẩn luôn nút Rewarded nếu `adBlocked === true`. | **Chắc chắn** |
| **Tắt âm tuyệt đối khi QC / ẩn tab** | [sdk.js:63,85](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L63) và [game.js:7476](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7476) gọi `BaristaAudio.setMasterMuted(true)`. Tuy nhiên [audio.js:155-166](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L155-L166) chỉ giảm `musicMasterGain` và dừng tiếng rót, **KHÔNG gọi `ctx.suspend()`** — các tiếng SFX đã đặt lịch (nối thẳng `c.destination`) vẫn có thể kêu đè vào đầu quảng cáo. | **Cao:** Gọi `ctx.suspend()` khi `masterMuted = true` và `ctx.resume()` khi bỏ mute; truyền callback mute vào `PokiSDK.commercialBreak(() => mute())` và `rewardedBreak(() => mute())` theo chuẩn SDK v2. | **Chắc chắn** |
| **Không link ngoài / Điều hướng** | Không có `<a href="http...">` hay link mạng xã hội nào trong `index.html`/`js/*.js`. Đã chặn `contextmenu`, `selectstart`, `dragstart` ([game.js:7090-7097](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7090-L7097)). | **Đạt** (tốt). Chú ý: trên Poki cần `e.preventDefault()` cho `Space` và `ArrowUp/Down/Left/Right` ở mọi trạng thái (trừ input) để khung trang Poki không bị cuộn giật ([game.js:7217](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7217) hiện chỉ chặn khi `!modalOpen && !onStartScreen`). | **Chắc chắn** |
| **Kích thước tải & Thời gian vào chơi** | Tổng gói deploy: **3,65 MB** (`79` file), gồm `assets/` **3,02 MB** (riêng 28 ảnh PNG biểu cảm khách = **2,12 MB**), JS `535 KB`, CSS `101 KB`, HTML `48 KB`. Không dùng engine nặng nên khởi chạy rất nhanh. | **Tốt**, nhưng tối ưu 28 PNG khách sang WebP/PNG nén có thể hạ tổng gói xuống **~1,5–1,8 MB**, cải thiện tỷ lệ load→play trên 4G mobile (rất quan trọng cho chỉ số Conversion của Poki). | **Chắc chắn** |
| **Mobile & Desktop (Khung hình)** | [game.js:4580-4610](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4580-L4610) ép khung dọc `430×840` nằm giữa màn hình Desktop (`1366×768`), để trống 2 mảng lớn hai bên. Phím tắt Desktop đã có (`1–5, Q–T, Z–C, Space, Enter, H, [ ]`), thiếu `Escape`. | **Trung bình–Cao (Khuyến nghị):** Poki có tỷ lệ người chơi **Desktop rất lớn** (đặc biệt học sinh/giờ giải lao). Khung dọc giữa màn hình vẫn được Poki chấp nhận nếu có nền café ấm áp/chủ đích (không phải khoảng đen chết), nhưng cần thêm `Escape` và thử trải nghiệm chuột + phím trên khung iframe 16:9 của Poki. | **Khuyến nghị cao** |
| **Lưu tiến độ (Cloud vs Local)** | [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js) dùng `localStorage` + RAM fallback + mã xuất/nhập `BP3.` + CrazyGames Cloud. | **Poki KHÔNG có API Cloud Save** trong PokiSDK v2 chuẩn (theo hiểu biết hiện tại, cần xác nhận lại với contact Poki nếu họ mở tính năng account mới). Do đó `localStorage` + fallback RAM khi iframe chặn cookie + giữ mã `BP3.` là đúng hướng; chỉ cần ẩn chữ "CrazyGames" khi chạy trên Poki. | **Khá chắc (cần kiểm chứng nếu Poki ra API mới)** |

### 4.2. Ngôn ngữ (Tiếng Việt → Tiếng Anh / i18n) — Đánh giá & Phương án

- **Mức độ nghiêm trọng: CỰC KỲ NGHIÊM TRỌNG (Blocker #1 cho Poki).**
  - Khán giả Poki chủ yếu là quốc tế (Mỹ, Châu Âu, Mỹ Latinh, Đông Nam Á đa ngôn ngữ). Một game simulation có phiếu gọi món, đơn ẩn ý, nhiệm vụ, nhập kho HSD mà **100% tiếng Việt** (`<html lang="vi">`) sẽ **không thể vượt qua vòng Poki Playtest** (playtester không hiểu đề bài trong 30 giây đầu → thoát ngay).
  - Đo trực tiếp trên code: hiện có **1.191 dòng chuỗi tiếng Việt** (đã loại comment) trải rộng trên **20 file**, tập trung mạnh nhất ở: [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`429` dòng), [recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js) (`172`), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) (`147`), [projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js) (`62`), [workshop.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js) (`59`), [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js) (`41`), [journal-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js) (`40`), [friendship.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js) (`36`), [journal.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js) (`35`), [tales.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js) (`31`), và 10 file nhỏ khác (`139` dòng tổng).
- **Cách làm i18n khả thi nhất (thuần JS, không cần build tool, không vỡ save):**
  1. Tạo `js/i18n.js` (nạp ngay sau `sdk.js`) cung cấp `window.I18N.t(key, vars)` (nội suy `{name}`, `{n}`), `setLang('en'|'vi')`, `applyDom()` (quét thuộc tính `data-i18n` và `data-i18n-title` trên `index.html`). Tự phát hiện `navigator.language` (mặc định `'en'` trên Poki nếu không phải `vi*`), lưu lựa chọn vào `profile.settings.lang` (mặc định `'en'` hoặc `'auto'`).
  2. Tách chuỗi làm **2 tầng** để làm cuốn chiếu, dễ kiểm thử:
     - **Tầng 1 (Bắt buộc cho Poki Playtest — cỡ L, ~2–3 ngày công):** `index.html` (Start, HUD, Controls, Help, Modals chính) + `recipes.js` (tên vị/công thức/lời thoại/ẩn ý) + cốt lõi `game.js` (FTUE, hướng dẫn rót, phiếu món, chấm điểm, báo cáo ngày, nhập kho, Shop cơ bản, Nhiệm vụ, Đua, Thử Thách, `goals.js`, `daily-meta.js`, `challenges.js`, `save-manager.js`).
     - **Tầng 2 (Endgame — cỡ M, ~1–1,5 ngày công):** `friendship.js`, `journal.js`/`journal-view.js`, `barista-xp.js`, `decor-studio.js`, `journey*`, `tales*`, `workshop.js`, `projects.js`, `graduation.js`.
  3. **Lưu ý thiết kế dịch thuật:** Không dịch word-by-word câu dài tiếng Việt; viết lại câu tiếng Anh **ngắn hơn 30–40%** (đặc biệt trên phiếu gọi món, bong bóng hướng dẫn và nút ở màn `320×568`), và đảm bảo các câu **Đơn Ẩn Ý (`riddle`)** rõ màu sắc/đá/lắc để người chơi quốc tế đoán được ngay. Chú ý `toLocaleString('vi-VN')` ở `projects.js`/`journal-view.js`/`game.js` cần đổi theo locale hiện hành.

### 4.3. Chỉ số Poki cung cấp cho nhà phát triển & Yêu cầu FTUE khi Playtest
- **Poki đo sẵn những chỉ số gì (thay cho tự dựng server telemetry):**
  - **Poki Playtest (trước khi ra mắt):** Video quay màn hình người chơi thật + ghi âm/bình luận cảm nhận (nhìn thấy ngay chỗ họ bị bối rối trong 60 giây đầu).
  - **Poki for Developers Dashboard (sau khi soft-launch/live):** Load time & Load-to-Play conversion, **Average Playtime (thời lượng phiên trung bình)**, **Retention (D1 / D7 / Returning players)**, tỷ lệ **Desktop vs Mobile**, tần suất & tỷ lệ hoàn tất **Commercial Break / Rewarded Break**, và tỷ lệ thoát theo mốc thời gian (funnel sớm). *(Mức chắc chắn: Khá chắc dựa trên mô hình cổng Poki for Developers chuẩn; chi tiết biểu đồ cụ thể xem trên dashboard sau khi có tài khoản dev).*
- **Màn đầu / FTUE cần thế nào để đạt điểm cao ở Poki Playtest:**
  1. **Vào pha ly đầu trong ≤ 5 giây:** Màn đầu tối giản tối đa (Logo + nhân vật + 1 nút lớn `▶ PLAY`), không hiện bảng chữ dài, không khóa danh sách dài `🔒 Coming soon...` gây cảm giác "bị cắt tính năng".
  2. **Không bao giờ dính soft-lock hoặc lỗi hiển thị:** Vá dứt điểm lỗi P0 kẹt Thử Thách (`rt-exit`), lỗi toast bị modal che (`rt-toast`), và lỗi vượt rào Ngày 1 (`rt-gate`).
  3. **Ngày 2 không "dội gáo nước lạnh":** Hiện tại vừa xong Ngày 1 (3 phút), sáng Ngày 2 người chơi gặp ngay modal Nhập kho dài đầy khái niệm (HSD 3 ngày, HSD 1 ngày, Thời tiết, Marketing, Bánh, Bảo trì, Dự báo). Trên Poki, đây là **điểm rơi (drop-off) số 1** → nên làm sáng Ngày 2 siêu gọn (chỉ có 1 nút `⚡ Auto-Stock` nổi bật + danh sách 3 bình nước cơ bản; đẩy Bánh/Marketing/Thời tiết sang Ngày 3–8 theo mục 2).
  4. **Phản hồi chấm điểm tức thì kiểu Papa's:** Thêm 3 chip điểm `💧50 🧊25 ✨25` + `💎 PERFECT 100/100` để mỗi ly giao xong tạo dopamine mạnh trong 10 phút playtest đầu.

---

## 5. Thu gọn giao diện (Màn đầu · HUD · Báo cáo cuối ngày)

### 5.1. Kiểm đếm hiện trạng từ code (`index.html` & `js/game.js`)

| Màn hình | Thành phần hiện có (trích dẫn) | Số lượng nút / thẻ / chỉ số | Vấn đề với người chơi Poki |
|---|---|---:|---|
| **Màn đầu** `#startScreen` | Top bar (`#startBranchTag`, `#btnStartMusic`), `#startSaveSummary` (4 chỉ số: Ngày, Lv, Xu, Sao, Kỷ lục Đua), 7 nút hành động (`#btnStartPlay`, `#btnStartJournal`, `#btnStartChallenges`, `#btnStartEndless`, `#btnPractice`, `#btnStartHelp`, `#btnStartSettings`), dòng `#startLocked` ([index.html:21-60](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L21-L60)) | **9 nút + 3 thẻ thông tin** (7 nút ở dưới ngay khi mở hết từ Ngày 4) | Quá nhiều chế độ cạnh tranh với nút `PLAY`; 4 chỉ số lưu + dòng khóa dài làm màn đầu trông như menu game hardcore thay vì cozy casual. |
| **HUD trong ca** | Hàng trên: 4 viên trạng thái (`#dayText`, `#custProgress`, `#coinText`, `#starText`) + 5 nút (`#btnEndless`, `#btnQuests`, `#btnShop`, `#btnRecipes`, `#btnSettings`) ([index.html:63-77](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L63-L77)). Dưới đó: `#goalStrip` gồm `#goalText` + `#journeyPin` + thanh tiến độ ([index.html:80-84](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L80-L84)). Trên cảnh quầy: `#comboPill`, `#dayBuffBar`, `#helperBadge`, `#snackTrayBar` + tới **7 huy hiệu kỷ vật** trên `.counter-ledge` ([index.html:289-299](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L289-L299)). | **9 cụm trên HUD + 2 dòng mục tiêu + 4 thanh nổi** | Hai dòng mục tiêu chạy song song (`#goalText` + `#journeyPin`), 5 nút icon trên góc phải chật chội, quá nhiều badge phụ trên quầy. |
| **Báo cáo cuối ngày** `#dayModal` | Tiêu đề + `#dayUnlockNote` + `#dayUnlockNews` + `#dayBreakdown` (tới 12 dòng thu/chi/hết hạn) + **tới 10 nút/khối tương tác**: `#btnDayNextGoal`, `#dayTale`, `#dayWorkshop`, `#dayGraduation`, `#dayJourney` (3 nút chọn + 1 link album), `#btnDayJournal`, `#btnDayReviews`, `#btnDoubleCoinsAd`, `#btnStartNextDay`, `#btnDayOpenShop` ([index.html:465-483](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L465-L483)) | **Tới 10 nút/thẻ hành động + 12 dòng sổ sách** | Ngợp chữ, phải cuộn dài giữa 2 ca, làm đứt mạch "chơi thêm 1 ca nữa" của web game. |

### 5.2. Đề xuất thu gọn còn "1 mục tiêu chính + 1 việc hôm nay" (không xóa hệ thống, không vỡ save)

| Màn hình | Ẩn / Gộp cụ thể | Còn lại trên màn hình | Bảo toàn hệ thống & Save |
|---|---|---|---|
| **Màn đầu** `#startScreen` | • Gộp `Sổ quán`, `Thử Thách`, `Đua Điểm`, `Luyện pha` thành **1 nút phụ `🎮 Chế độ & Sổ`** (mở drawer gọn) hoặc chỉ giữ 2 nút phụ (`🏆 Chế độ`, `📔 Sổ quán`) khi đã mở.<br>• Chuyển `❓ Cách chơi` vào trong `⚙️ Cài đặt` (đã có sẵn `#btnSettingsHelp` ở [index.html:727](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L727)!).<br>• Bỏ dòng `#startLocked` liệt kê dài; thay `#startSaveSummary` bằng 1 dòng cực gọn `Ngày X · Lv.Y · Z 🪙` + **1 thẻ "Việc hôm nay"** (điểm danh 1 chạm / Thử thách ngày từ Ngày 2). | **1 nút chính `▶ MỞ QUÁN`** + **1 thẻ Việc hôm nay** (từ N2) + hàng icon nhỏ (`📔`, `🏆`, `⚙️`, `🎵`). | Giữ nguyên ID DOM cũ (chỉ ẩn bằng `[hidden]` hoặc chuyển vị trí vào sub-sheet) để không xóa tính năng nào và dễ cập nhật selector test. |
| **HUD trong ca** | • **Bỏ nút `#btnEndless` khỏi HUD khi đang ở Sự nghiệp** (vào Đua từ Màn đầu / Drawer; chỉ hiện `#btnEndless` khi nó đóng vai trò nút `🏠 Thoát` ở Luyện/Đua/Thử Thách).<br>• Trong `#goalStrip`: **chỉ hiện 1 dòng duy nhất** (mặc định là `1 mục tiêu chính` từ `BaristaGoals`; nếu người chơi chủ động ghim 5A/5B thì thay thế dòng đó bằng tab chuyển nhỏ, không xếp 2 dòng chồng lên nhau).<br>• Gộp 4 thanh nổi: chỉ hiện `#dayBuffBar` khi có buff thật, ẩn `#helperBadge` khi chưa mua Phụ bếp. | **4 viên số** (`Ngày`, `Khách`, `🪙`, `⭐`) + **4 nút** (`🎯`, `🏪`, `📖`, `⚙️`) + **1 thanh mục tiêu đơn**. | 100% logic `BaristaGoals`, `BaristaJourney`, `BaristaTales`, `Endless` giữ nguyên; không đổi trường save nào. |
| **Báo cáo cuối ngày** `#dayModal` | • **Rút gọn `#dayBreakdown` mặc định còn 3 dòng tóm tắt:** `Doanh thu & Thưởng`, `Chi phí ca`, `📈 Lãi ròng` — kèm 1 nút `<details>` `"Xem chi tiết thu chi & đánh giá"` (gộp luôn `#btnDayReviews` vào đây!).<br>• **Gộp cụm 5 nút điều hướng (`#btnDayNextGoal`, `#dayTale`, `#dayWorkshop`, `#dayGraduation`, `#btnDayJournal`) thành ĐÚNG 2 THẺ:**<br>  1. **Thẻ "🎯 Mục tiêu chính"** (từ `BaristaGoals` — tự trỏ tới Chi nhánh / Hạng / R&D / 5B / 5C / 5E tùy giai đoạn).<br>  2. **Thẻ "✨ Ngày mai: …"** (dòng hẹn nội dung mở khóa ngày kế tiếp ở mục 2).<br>• Chuyển `#dayJourney` (chọn 3 việc 5A) thành 1 dòng rút gọn chỉ hiện khi vừa xong dấu 5A (còn lại đổi trong Sổ quán). | **3 dòng lãi/lỗ** + **1 thẻ Mục tiêu chính** + **1 thẻ Hẹn ngày mai** + **3 nút đáy** (`▶ Ngày tiếp theo`, `🏪 Nâng cấp`, `🎬 QC thưởng`). | Tất cả modal con (`dayReviewsModal`, `journalModal`, `shopModal`) vẫn mở được y nguyên, không mất tính năng hay dữ liệu lịch sử 30 ca. |

---

## 6. Phản biện Tech Lead & Lộ trình ưu tiên cho Poki

### 6.1. Phản biện đánh giá (a)–(d) và hướng mới của Tech Lead

| Điểm của Tech Lead | Quan điểm | Lý do cụ thể theo mục tiêu **PHÁT HÀNH POKI** |
|---|---|---|
| **(a) Nội dung mới dồn ở đầu rồi tắt (phút 8–10 xong cơ chế, phút 32 hết đồ, 10 giờ Lv.32→50 lặp)** | **Đồng ý 1 nửa, phản biện trọng tâm** | **Đúng** là Ngày 1–5 dồn quá dày rồi Ngày 6–15 hẫng — rải nội dung ra Ngày 1–20 là rất tốt. **NHƯNG sai nếu coi "10 giờ Lv.32→50" là nguyên nhân gốc cho Poki:** 90% người chơi web game trên Poki chơi phiên **10–25 phút**, rất ít người chạm tới giờ thứ 3 chứ đừng nói giờ thứ 10. Thứ quyết định thành bại trên Poki là **3 phút đầu (Playtest conversion)** và **phút 10–40 (Avg Playtime & D1)**. |
| **(b) Chỉ 6 khách nên bão hòa nhanh → thêm 4 khách SVG** | **Đồng ý về lâu dài, phản biện thời điểm** | Thêm 4 khách SVG ngay bây giờ **tốn công sửa ~10 file có giả định cứng 6 khách** và làm loãng nhịp sưu tập bưu thiếp/tim nếu mở sớm. Trong 30 phút đầu (đúng tầm phiên Poki), 6 khách đã đủ đa dạng nếu **Corgi & Capybara có đủ biểu cảm động** và **câu thoại khách quen xuất hiện từ Ngày 2–5** (`rt-friend`). Nên ưu tiên sửa biểu cảm SVG trước; thêm **2–4 khách SVG** nên để ở **Đợt 3 (sau khi qua Poki Playtest)**. |
| **(c) 7 loại điểm & 7 nơi nhận nhiệm vụ; dư xu sau Lv.30** | **Đồng ý hoàn toàn phần rối UI; không lo dư xu Lv.30 ở đợt Poki** | Rối UI ở Màn đầu/HUD/Báo cáo cuối ngày làm người chơi mới trên Poki bị choáng ngay phút 3–5 → **phải thu gọn ngay**. Còn việc dư hàng trăm nghìn xu sau Lv.30 (giờ thứ 4+) gần như vô hình với phần lớn người chơi Poki; không nên tốn công thiết kế thêm sink xu giai đoạn này. |
| **(d) Không có số liệu người chơi thật** | **Đồng ý hoàn toàn — và Poki chính là lời giải** | Thay vì tốn sức đoán trong bóng tối hoặc tự xây backend telemetry, **đưa bản tiếng Anh + Poki SDK sạch lên Poki Playtest càng sớm càng tốt** để có video hành vi người chơi thật và chỉ số Avg Playtime / D1 từ Poki Dashboard! |
| **Hướng mới của Tech Lead** *(giữ sửa lỗi + rải Ngày 1–20 + thêm khách SVG + thu gọn UI)* | **Thiếu 2 điều kiện sinh tử cho Poki** | Trong đề xuất mới của tech lead **chưa thấy đặt i18n (Tiếng Anh) và Poki SDK compliance lên hàng P0**. Dù rải lịch 20 ngày hay thêm 4 khách hay đến mấy, bản tiếng Việt thiếu `gameLoadingFinished()`, còn chữ `CrazyGames`, và gọi sai `gameplayStart()` sau QC menu sẽ **không thể lên sóng Poki**. |

### 6.2. Lộ trình 3 đợt đúng thứ tự ưu tiên cho mục tiêu POKI

| Đợt | Mã & Hạng mục | File chính | Cỡ | Rủi ro (Save / Kinh tế / Test) | Cách kiểm thử |
|---|---|---|---:|---|---|
| **Đợt 1: Sẵn sàng Poki Playtest** *(Blocker + FTUE sạch)* | **P1.1 Vá lỗi bắt buộc (`rt-exit`, `rt-gate`, `rt-ftue`, `rt-toast`, `rt-oos`)** | `index.html`, `js/game.js`, `style.css` | **M** | Thấp — không đổi schema/kinh tế; chỉ sửa assert `browser-test.cjs` | `node --test docs/*-test.cjs` + `browser-test.cjs` (3 viewport) kiểm thoát Thử Thách, chặn Ngày 1, toast trên modal, Esc |
| | **P1.2 Poki SDK Compliance đầy đủ** (`gameLoadingFinished`, fix `gameplayStart/Stop` khi mở modal & sau QC, `ctx.suspend()` audio, ẩn chữ CrazyGames, `adBlocked` flag, preventDefault `Space/Arrows`) | `js/sdk.js`, `js/audio.js`, `js/game.js`, `index.html` | **M** | Thấp — không đụng save/kinh tế; cần mock `window.PokiSDK` để test | Viết unit test mock `PokiSDK` kiểm thứ tự gọi `init → gameLoadingFinished → gameplayStart/Stop → commercialBreak/rewardedBreak`; grep không còn chữ `CrazyGames` khi `platform==='poki'` |
| | **P1.3 i18n Tiếng Anh (Tầng 1 — đủ toàn bộ 30–60p đầu)** + `lang` switcher `en/vi` | `js/i18n.js` (mới), `index.html`, `js/recipes.js`, `js/game.js`, `js/goals.js`, `js/challenges.js`, `js/daily-meta.js`, `js/save-manager.js` | **XL** | Trung bình — dễ tràn chữ ở `320×568` & lệch selector text trong `browser-test.cjs` | Chạy `browser-test.cjs` ở `lang=vi` (giữ xanh 100%) + lượt quét tràn layout/chữ tiếng Việt sót ở `lang=en` trên `320×568`, `390×844`, `1366×768` |
| | **P1.4 Thu gọn Màn đầu, HUD & Báo cáo cuối ngày** (mục 5) + **3 chip điểm & `💎 100/100`** (`rt-score`) + **Nén ảnh PNG→WebP** | `index.html`, `js/game.js`, `style.css`, `assets/*.png` | **M** | Trung bình — đụng DOM của `browser-test.cjs` | Kiểm tra không rớt `economy`/`audit`, ảnh hiển thị đủ trên Chrome, màn `320×568` thấy ngay nút Play & 3 dòng báo cáo không tràn |
| **Đợt 2: Giữ chân phiên & D1** *(Rải nhịp 20 ngày + Hook quay lại)* | **P2.1 Lịch "Mỗi ngày một thứ mới" Ngày 1–20 + dòng hẹn "Ngày mai: …"** (mở bán theo ngày + mở sớm bằng sao, tách Bánh/R&D/Marketing khỏi Ngày 2) | `js/recipes.js`, `js/game.js`, `docs/audit.cjs`, `docs/journey-balance.cjs` | **M** | **Cao (kinh tế/test/save)** — đổi nhịp mở đồ & RNG Ngày 2–14; phải kiểm migration save cũ không khóa lại đồ đã mua | Chạy `save-test.cjs` (thêm case save cũ Ngày 3 đã có Khoai Môn/R&D), `audit.cjs`, `economy.cjs`, `journey-balance.cjs` |
| | **P2.2 Hook quay lại D1 & gắn kết sớm:** `rt-welcome` (thẻ Quà hôm nay trên màn đầu), `rt-friend` (thoại khách quen từ `3 ❤️`), `rt-daily` (Thử Thách Hằng Ngày seed ngày) | `js/friendship.js`, `js/challenges.js`, `js/daily-meta.js`, `js/game.js`, `index.html` | **M** | Thấp — chỉ thêm trường mới có mặc định trong `clean()`, không đụng `economy.cjs` | `challenges-test.cjs`, `daily-meta-test.cjs`, `save-test.cjs` (save cũ tải bình thường), `browser-test.cjs` |
| | **P2.3 i18n Tiếng Anh (Tầng 2 — Endgame 5A–5E & Sổ quán)** + `rt-goals` + `rt-bp3` | `js/i18n.js`, `js/journal*.js`, `js/tales*.js`, `js/workshop.js`, `js/projects.js`, `js/graduation.js`, `js/barista-xp.js`, `js/decor-studio.js` | **L** | Thấp — thuần text & UI; lưu ý không để chuỗi tiếng Việt lọt ở màn muộn | Kiểm tra tự động không còn ký tự tiếng Việt khi `lang==='en'`; chạy đủ bộ `docs/*-test.cjs` |
| **Đợt 3: Mở rộng chiều sâu** *(Sau khi có feedback Poki Playtest)* | **P3.1 Bổ sung 3 biểu cảm SVG cho Corgi/Capybara + Thêm 4 khách SVG mới** (mở Ngày 10/15/19/24, tháo toàn bộ hardcode "6 khách", chưa gắn 5B) | `assets/cust_*.svg`, `js/recipes.js`, `js/save-manager.js`, `js/friendship.js`, `js/journal*.js`, `js/tales-view.js`, `js/graduation.js`, `js/goals.js`, `js/game.js` | **L** | **Cao (nhiều điểm hardcode `6`)** — dễ vỡ `tales-view`, `save-manager`, `audit` pity, `journey` | Test Node riêng cho 10 khách: lưu/nạp `hearts` & `invite`, mở tab Tri kỷ không crash, pity/bưu thiếp & `audit.cjs` đạt 100% |
| | **P3.2 Điều chỉnh theo số liệu Poki Playtest** (tinh chỉnh độ khó/tốc độ rót, nâng trải nghiệm nền Desktop 16:9 nếu tỷ lệ thoát Desktop cao) | Tùy dữ liệu Playtest | **S–M** | Thấp (dựa trên dữ liệu thật) | So sánh Avg Playtime & Conversion trước/sau trên Poki Dashboard |

### 6.3. Những việc KHÔNG NÊN LÀM

| Không nên làm | Lý do |
|---|---|
| **KHÔNG thêm tiền tệ, thanh điểm, hay hệ nhiệm vụ mới** | Game đã có 7 loại điểm và 7 nơi nhận nhiệm vụ; thêm nữa sẽ giết FTUE trên Poki. |
| **KHÔNG viết lại/refactor lớn `js/game.js` hay đổi `SCHEMA_VERSION` / `BP3.`** | `game.js` dài 7.706 dòng nhưng đang được phủ bởi 89 test Node + 739 test Chrome; đập đi viết lại tốn hàng tuần, tạo bug mới mà không tăng 1 giây playtime nào. |
| **KHÔNG làm thêm nội dung endgame sau Lv.30 (truyện 5B mới, dự án 5D mới, nâng trần Lv.60, sink xu)** | Đã có sẵn >10 giờ nội dung cuối game; bài toán Poki nằm ở **30 phút đầu và D1–D7**. |
| **KHÔNG khóa cứng tuyến tính mua đồ (bắt mua đúng món A mới cho mua món B)** | Phá cảm giác tự do xây quán của thể loại tycoon/barista; chỉ nên dùng "mở bán theo ngày + mở sớm bằng sao". |
| **KHÔNG giữ nguyên 100% tiếng Việt hoặc để sót tên `CrazyGames` khi nộp Poki** | Chắc chắn bị loại ở vòng QA/Playtest, lãng phí lượt đánh giá của Poki. |
| **KHÔNG làm `rt-season` (trang trí ngày lễ) hay Hộp tiền boa offline trước Đợt 1–2** | Tác động thấp so với i18n, Poki SDK, thu gọn UI và lịch 20 ngày; dễ gây loãng ưu tiên. |


---

# Review Đợt 2 của Gemini (nguyên văn)

Lệnh: `agy -p "$(cat agy-review2.txt)" < /dev/null` — 2026-12-31, chỉ đọc. Tech lead đã kiểm chứng và sửa: #1–#7, #9, #10, phần biên của #11 (`importArmedCode` trống), LCG (#8), thêm test save cho pk-pace. Không làm: fallback BaristaGoals cho dòng "Ngày mai" sau Ngày 20 (thẻ Mục tiêu chính trong báo cáo ngày đã làm việc này), lưu shiftHearts qua reload (cần thêm trường save, lợi ích nhỏ).

---

Dưới đây là báo cáo review độc lập (chỉ đọc) cho 6 task Đợt 2.

---

### 1. Lỗi thực sự phát hiện

#### P1 — Chắc chắn

1. **`#dayUnlockNews` ("🔜 Ngày mai: …") bị mất sạch mọi chế độ và món mở bán trong Báo cáo cuối ngày (`pk-pace`)**
   - **Vị trí:** [js/game.js:4788](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4788), [js/game.js:4883-4885](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4883-L4885), [js/game.js:897-906](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L897-L906)
   - **Nguyên nhân:** Trong `finishDay()`, dòng 4788 tăng `profile.day = dayState.day + 1` **trước**, rồi dòng 4884 mới gọi `tomorrowLabel(dayState.day)`. Bên trong `tomorrowItems(day)`, các bộ lọc `!isFeatureOpen(g.key)` (dòng 899) và `!onSale(k)` (dòng 903) lại so sánh với **`profile.day`** (lúc này đã bằng `next = day + 1`) thay vì `day`. Kết quả là mọi cổng chế độ (`FEATURE_GATES`) và mọi món shop (`SALE_ITEMS`) đều bị lọc bỏ hết; chỉ còn `PACE_MECHANICS` và `rush`.
   - **Tái hiện:** Chơi hồ sơ mới (`v2`) xong **Ngày 1** → mở `#dayModal`. `profile.day` đã thành `2`, nên `isFeatureOpen('shop')`, `isFeatureOpen('journal')`, `onSale('strawberry')` đều là `true` → `tomorrowLabel(1)` trả về `""` → `#dayUnlockNews` bị `hidden` hoàn toàn! Tương tự, `#dayUnlockNews` trắng trơn cuối các Ngày **1, 3, 5, 8, 11, 13** (mất 🏪 Cửa hàng, 📔 Sổ quán, 🍓 Sữa Dâu, 🍊 Trà Đào Cam, ⚡ Đua Điểm, 🧪 R&D, 🏆 Thử Thách, 🟣 Khoai Môn, 🫧 Soda Biển, ✨ Mẫu ly, 🎨 Studio), và bị thiếu 🧋 Luyện pha cuối Ngày 2, 🐾 Mèo phụ bếp cuối Ngày 9. (Lịch `legacy` cũng mất ⚡ Đua Điểm cuối Ngày 2 và 🏆 Thử Thách cuối Ngày 3).

2. **`#dayUnlockNote` trong Báo cáo cuối ngày vẫn báo sai lịch cũ (GĐ6) cho hồ sơ mới (`pk-pace`)**
   - **Vị trí:** [js/game.js:4835-4844](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4835-L4844), [js/i18n.js:804-806](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L804-L806), [js/i18n.js:1762-1764](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1762-L1764)
   - **Nguyên nhân:** Hardcode `dayState.day === 1 / 2 / 3` thay vì `dayState.day + 1 === paceDay('custom' / 'vip' / 'mystery')`.
   - **Tái hiện:** Hồ sơ mới (`v2`), mở `<details>` ở cuối Ngày 1 / 2 / 3 → báo ngày mai có Khách dặn riêng (thực tế Ngày 3), VIP (thực tế Ngày 5), Khách Ẩn Ý (thực tế Ngày 10), mâu thuẫn trực tiếp với lịch `PACE.v2`.

3. **Xác nhận 2 chạm `btnImportSave` không reset khi đóng/mở lại Cài đặt, bấm Xuất mã hoặc Đổi ngôn ngữ — có thể ghi đè save chỉ với 1 chạm (`rt-bp3`)**
   - **Vị trí:** [js/game.js:7455-7462](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7455-L7462), [js/game.js:7483-7488](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7483-L7488), [js/game.js:7969-8008](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7969-L8008)
   - **Tái hiện A (ghi đè 1 chạm không cảnh báo):** Mở Cài đặt → dán mã `BP3.xxx` → chạm **Khôi phục mã** lần 1 (`importArmedCode = 'BP3.xxx'`). Bấm **Đổi ngôn ngữ** (`btnToggleLang`): `I18N.setLang()` vẽ lại chữ nút về bình thường `"Restore code"` và dòng 7485 xóa trắng `#saveMsg`, nhưng **`importArmedCode` vẫn giữ `'BP3.xxx'`**. Chạm `#btnImportSave` 1 lần nữa khi không còn dòng preview → ghi đè toàn bộ save ngay lập tức.
   - **Tái hiện B (nút cảnh báo treo sẵn):** Chạm **Khôi phục mã** lần 1 → bấm **Đóng** Cài đặt → mở lại Cài đặt (hoặc bấm **Xuất mã** `btnExportSave`, vì gán `.value` không phát event `input`): ô mã đã trống hoặc đổi sang mã hiện tại nhưng nút `#btnImportSave` vẫn giữ chữ `⚠️ Chạm lần nữa để thay`.

4. **Thẻ `#startToday` và `#startSaveSummary` trên màn đầu bị cũ sau khi nhận quà/đổi tem từ `#questsModal` hoặc mời khách từ Sổ quán (`rt-welcome`)**
   - **Vị trí:** [js/game.js:7396](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7396), [js/game.js:378-381](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L378-L381), [js/game.js:8070-8075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8070-L8075)
   - **Nguyên nhân:** Đóng modal (`[data-close-modal]`) khi `onStartScreen === true` không gọi lại `renderStartLabels()`.
   - **Tái hiện:** Màn đầu Ngày 2 (chưa điểm danh) → chạm `📅 Nhiệm vụ hôm nay 0/3 →` → bấm Điểm danh trong tab Hôm nay → bấm **Đóng**. Màn đầu vẫn hiện nút `Nhận` (bấm vào im lặng vì đã nhận) và số xu trên `#startSaveSummary` chưa cập nhật (không thưởng trùng, nhưng UI kẹt trạng thái cũ).

---

#### P2 — Chắc chắn

5. **`shiftHearts` không được xóa khi nhập mã `BP3` (`rt-friend` + `rt-bp3`)**
   - **Vị trí:** [js/game.js:2942](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2942), [js/game.js:8019-8040](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8019-L8040)
   - **Tái hiện:** Đang ở giữa ca Ngày 5 (`cat: 0❤️`, `shiftHearts.day === 5`), nhập mã `BP3` của một hồ sơ khác cũng đang giữa ca Ngày 5 (`cat: 50❤️`). `btnImportSave` không gán `shiftHearts = null`; khi vào lại `startDay(5)`, điều kiện `!resumed || shiftHearts?.day !== 5` là `false` nên giữ nguyên tim của hồ sơ cũ → cuối ca báo giả khách vừa lên Tri kỷ.

6. **Cờ `tutorials.u_rnd` là nhánh chết — không bao giờ chuyển `true` (`pk-pace`)**
   - **Vị trí:** [js/save-manager.js:55](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L55), [js/game.js:888-891](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L888-L891), [js/game.js:7069](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7069)
   - **Chi tiết:** `u_rnd` có trong `GATE_KEYS` và `save-manager.js`, nhưng `rnd` không nằm trong `FEATURE_BUTTONS` và `markUnlockSeen('rnd')` không được gọi ở đâu (kể cả trong `openRecipesModal('rnd')`). Ngoài ra, nếu một save `v2` thiếu trường `u_endless`/`u_challenges`, [js/save-manager.js:221](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L221) dùng mốc ngày legacy (`3, 4`) để điền mặc định thay vì mốc `v2` (`6, 9`) — dù save mới bình thường không gặp vì `createDefaultState()` đã khởi tạo `false`.

7. **Kết quả Thử thách hằng ngày thiếu dòng số lần đổ bỏ khi gặp luật `zero_waste` (`rt-daily`)**
   - **Vị trí:** [js/game.js:2789-2799](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2789-L2799) (so với [js/game.js:2881](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2881))
   - **Chi tiết:** Khi đề hằng ngày rơi vào `zero_waste` và người chơi đổ bỏ 1 ly rồi pha đạt 4/4 ly 3⭐, `evaluateRun` hạ xuống `1⭐` (không được quà), nhưng bảng kết quả không hiện dòng `Số lần đổ bỏ: 1` để giải thích lý do.

8. **LCG trong `dailyStage()` lấy trực tiếp bit thấp nên luật chơi bị khóa cặp với bộ công thức & khách (`rt-daily`)**
   - **Vị trí:** [js/challenges.js:61-76](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/challenges.js#L61-L76)
   - **Chi tiết:** `next()` có hệ số lẻ + hằng lẻ nên bit cuối luôn đảo chẵn/lẻ liên tục. Vì `TYPES.length = 6`, `2`, `MID_RECIPES.length = 8`, `HARD_RECIPES.length = 12`, `CUSTOMERS.length = 6` đều chẵn: các luật `precision`/`no_helper`/`vip_rush` **luôn luôn** dùng `HARD_RECIPES` và khách chẵn, còn `speed`/`mystery`/`zero_waste` **luôn luôn** dùng `MID_RECIPES` và khách lẻ; vị trí ly 1 & 3 chỉ rút một nửa pool, ly 2 & 4 rút nửa còn lại. Chỉ cần dịch bit `(next() >>> 16) % n`.

9. **Lặp 2 icon 🎨 ở dòng khóa Studio trong Shop (`pk-pace`)**
   - **Vị trí:** [js/game.js:6842](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6842), [js/i18n.js:480](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L480), [js/i18n.js:1438](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1438)
   - **Chi tiết:** `saleLockRow('🎨', t('pace.studioName'), 'studio')` vừa đặt `🎨` vào `.shop-ico` vừa in `"🎨 Studio trang trí (36 món)"` / `"🎨 Décor Studio (36 items)"` trong `.t`.

10. **Vào Thử thách hằng ngày từ giữa Đua Điểm mở từ Màn đầu sẽ thoát nhầm sang Sự nghiệp (`rt-daily`)**
    - **Vị trí:** [js/game.js:2730](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2730), [js/game.js:2827-2831](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2827-L2831)
    - **Tái hiện:** Từ Màn đầu → mở `⚡ Đua Điểm` (`endlessFromTitle = true`, `onStartScreen = false`) → bấm `🎯` → chọn Thử thách hôm nay → `challengeFromTitle` bị gán `false` → bấm Thoát sẽ vào thẳng Sự nghiệp thay vì Màn đầu.

11. **Đường biên nhỏ ở `btnImportSave` với ô trống & `forecastStock` trên Ngày 2 (`rt-bp3` / `pk-pace`)**
    - [js/game.js:7993](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7993): `importArmedCode` khởi tạo `''`, nên khi ô trống `'' !== ''` là `false`, nhảy qua `previewCode` sang thẳng `importCode('')` (chưa gây hỏng vì `decodeCode` trả lỗi trước khi ghi, nhưng nên kiểm tra `!importArmedCode || importArmedCode !== code.trim()`).
    - [js/game.js:1176](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1176): `forecastStock` dùng thẳng `profile.nextWeather` không chặn `day < paceDay('weather')` (thực tế `finishDay` đã gán `'sunny'` cho Ngày 2, chỉ lệch nếu save bị sửa tay).

---

### 2. Kiểm tra các điểm yêu cầu riêng

- **Save cũ (Ngày 2–8, chưa có `tutorials.pace`) & save mới qua `migrateAndSanitize`:**
  - **Đạt.** [js/save-manager.js:224-225](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L224-L225) gán `'legacy'` khi thiếu `pace` và `day > 1`, giữ nguyên `'v2'` khi đã có `'v2'`. Với `'legacy'`, `PACE.legacy` trùng lịch GĐ6 và `onSale()` luôn trả `true`, nên không khóa lại chế độ, món hay cơ chế nào đã thấy. (Chú ý [js/save-manager.js:69](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L69) fallback khi thiếu `BaristaDailyMeta` chưa có `dailyChallenge`, không ảnh hưởng thực tế vì script load trước.)
- **Thử thách hằng ngày (`rt-daily`):**
  - Vào từ Màn đầu và giữa ca Sự nghiệp, thoát giữ nguyên ca dở: **Đạt** (trừ cạnh nhỏ từ Đua Điểm ở mục #10).
  - Chơi lại: [js/game.js:7723-7729](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7723-L7729) nhận `dataset.retryStage === 'daily'`, có gọi `await runAd(false)` trước `startChallenge('daily')`: **Đạt.**
  - Qua nửa đêm giữa lượt chơi: `st.date` chụp lúc `startChallenge('daily')` và truyền vào `settleDaily(profile.dailyMeta, st.date, ...)`, không ghi đè ngày mới và không trả thưởng trùng: **Đạt.**
  - Không ghi vào `challenges.stars`, nút Màn kế ẩn: **Đạt** ([js/game.js:2855](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2855), [js/game.js:2800](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2800)).
  - Các nơi dùng `challengeState.stage.id` như số: đã rà toàn bộ `js/game.js` ([L2742-2743](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2742-L2743), [L2764](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2764), [L2855](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2855), [L7500](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7500), [L7725](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7725)) — đều đã rẽ nhánh theo `stage.daily` hoặc `'daily'`, **không phát sinh `NaN`**.
- **`shiftHearts` (`rt-friend`):**
  - **Vào Đua / Thử Thách / Luyện pha giữa ca rồi quay lại:** `resumed` là truthy và `shiftHearts.day === dayNum` nên **giữ nguyên** snapshot đầu ca → hoạt động đúng.
  - **Reload giữa ca:** `shiftHearts` chỉ nằm trong RAM ([js/game.js:2916](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2916)), nên sau F5 giữa ca bị đặt lại theo tim tại lúc reload → **mất khoảnh khắc lên cấp** của các khách đã phục vụ trước khi F5 (đây là đánh đổi có chủ đích vì plan không muốn thêm trường save, nhưng nếu lưu trong `dayState`/`profile.career` hiện có thì giữ được mà không đổi schema).
  - **Import save cùng ngày:** dính lỗi #5 ở trên.
- **`renderStartToday` (`rt-welcome`):**
  - Được gọi qua `renderStartLabels()` ở `showStartScreen`, sau khi bấm `#btnStartCheckin`, và khi đổi ngôn ngữ. Thiếu gọi lại khi đóng modal từ Màn đầu (lỗi #4) và không tự cập nhật nếu qua nửa đêm lúc đang treo Màn đầu.
  - **Ghi save thừa (`syncDate`):** Không. `syncDate` ở [js/game.js:7359](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7359) chỉ đổi trạng thái trong bộ nhớ; `claimDailyCheckin()` ([js/game.js:7345](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7345)) chỉ lưu đúng 1 lần khi nhận quà.
  - **Tràn màn 320×568:** Theo [js/game.js:4909-4914](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4909-L4914) (`320 / 430 = 0.744`, chiều cao khung thiết kế `764px`, vùng trong `720px`) và [style.css:1585-1761](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1585-L1761), [style.css:3646-3653](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3646-L3653): ngay cả trường hợp nặng nhất (Ngày 9+, có đủ quà + nhiệm vụ + thử thách hôm nay + dòng Ngày mai), tổng phần ngoài hero ~456–480px, còn ~240–264px cho `.start-hero` (vốn có `min-height: 0` nên tự co được) → **không tràn dọc/ngang** và nút Mở quán vẫn trên fold. Lưu ý nhỏ: `.start-today-quests` (`padding: 0`) có vùng chạm hơi mảnh (~16px).
- **`goals.js`: `levelGoal(45)` đặt sau `stageFiveNow` (`rt-goals`):**
  - **Không chặn mục tiêu quan trọng hơn.** Chi nhánh, Hạng quán, R&D, Bưu thiếp, Shop, Quà hôm nay (5.5), Bậc Thầy Lv.12 (6), và mọi việc làm ngay của GĐ5 (`stageFiveNow`: đơn riêng chưa ghim, mở truyện mới, ca chủ đề 5C, bước dự án 5D xây được ngay) đều đứng trước. Chỉ đứng trước Thử Thách 90⭐, Studio 36 món, Huy hiệu và cày 25/50 tim — đúng thiết kế của `plan.md`.
  - Điểm nhỏ (P2): ở Lv.50 khi mọi thứ khác đã xong và đang theo truyện **có ghim** (`pinned: true`) nhưng đơn riêng đã sẵn sàng (`tales.ticket(...)` truthy), `stageFiveNow` bỏ qua vì đang ghim nên rơi xuống `activeTaleGoal` ở [js/goals.js:312](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L312) — vẫn không báo `complete`, nhưng hiện nhãn "Đang theo truyện… Chương X/3" (`ready: false`) thay vì "Đơn riêng đã sẵn sàng!".
- **Khóa `vi`/`en` trong 6 task:** Tất cả 52 khóa mới đều đủ ở cả `vi` và `en`, khớp biến nội suy. (Duy có khóa cũ `start.week` ở [js/i18n.js:710](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L710) vs [js/i18n.js:1668](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1668) bỏ `{name}` ở bản `en`, chủ ý rút gọn.)

---

### 3. Những thứ còn thiếu so với `docs/agent/plan.md` mục 5

1. **`tomorrowLabel` sau Ngày 20 không fallback về `BaristaGoals`:** Plan yêu cầu *"Sau Ngày 20 thì lấy mốc gần nhất từ BaristaGoals"*; hiện [js/game.js:897-911](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L897-L911) trả về chuỗi rỗng từ Ngày 14 trở đi (trừ các ngày bội số của 5) và bỏ trống Ngày 11, 15–19.
2. **Thiết bị cơ bản (Ngày 4) và mốc nhắc Ngày 11 / 15–20:** Plan ghi Ngày 4 mở thiết bị cơ bản, Ngày 11 nhắc Sân Vườn/Capybara, Ngày 15–20 nhắc Rooftop/3 tầng/quà tặng/Bậc Thầy; bản triển khai hiện mở thiết bị cơ bản ngay từ Ngày 2 (chỉ khóa Mèo phụ bếp ở Ngày 10) và bỏ hẳn Ngày 11, 15–20 (đã cập nhật lại trong `docs/giai-doan-7-poki.md` §3, nên chỉ là lệch so với `plan.md`).
3. **Thiếu unit test bắt buộc trong `docs/save-test.cjs` và `docs/progression-test.cjs`:**
   - `plan.md` (`pk-pace`): yêu cầu `docs/save-test.cjs` có case *"save cũ Ngày 3 đã có Khoai Môn và R&D không bị khóa lại"* — hiện chỉ kiểm tra trong `browser-test.cjs`, chưa có trong [docs/save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs).
   - `plan.md` (`rt-goals`): yêu cầu thêm test trong [docs/progression-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs) — file này chưa có case nào cho `levelGoal(45)` và `activeTaleGoal` (mới kiểm tra ở `browser-test.cjs`).
4. **Metadata theo plan:** `js/recipes.js` không thêm `unlockDay`/`earlyStars`/`reqDay` (tech lead gom hết vào `PACE`/`SALE` trong `js/game.js` — thiết kế gọn hơn, không phải lỗi, chỉ khác plan). `docs/giai-doan-7-poki.md:79` còn `KQ_TEST_PLACEHOLDER` (chắc chờ chạy bộ test cuối).

---

### 4. Danh sách sửa đề xuất theo ưu tiên

1. **[P1] Sửa `tomorrowItems(day)` trong `js/game.js`:**
   - Cho `isFeatureOpen(key, atDay = profile.day)` và `onSale(key, owned = false, atDay = profile.day)` nhận tham số `atDay`, rồi trong `tomorrowItems(day)` truyền `day` (hoặc gọi `tomorrowLabel(dayState.day)` trước khi tăng `profile.day = dayState.day + 1`, nhưng truyền `atDay` an toàn hơn cho mọi nơi gọi). Thêm assert kiểm tra `#dayUnlockNews` ngay sau `finishDay()` Ngày 1, 3, 5, 8 trong `browser-test.cjs`.
2. **[P1] Sửa `dayUnlockNote` trong `finishDay()` (`js/game.js:4835-4844`):**
   - Đổi điều kiện `dayState.day === 1 / 2 / 3` thành so sánh `dayState.day + 1 === paceDay('custom')` / `paceDay('vip')` / `paceDay('mystery')` (và giữ lời nhắc nhập kho riêng cho đêm Ngày 1).
3. **[P1] Tạo helper `disarmImport()` cho `rt-bp3` (`js/game.js`):**
   - Gọi `disarmImport()` (đặt `importArmedCode = ''` và `btnImportSave.textContent = t('save.import')`) trong `openSettingsModal()`, `btnToggleLang.onclick`, `btnExportSave.onclick`, và đổi điều kiện dòng 7993 thành `if (!importArmedCode || importArmedCode !== code.trim())`.
4. **[P1] Làm mới Màn đầu khi đóng modal (`rt-welcome`):**
   - Trong `restoreUnderlyingModal()` (hoặc handler `[data-close-modal]` / `#btnCloseJournal`), nếu `onStartScreen` đang `true`, gọi `renderStartLabels()`.
5. **[P2] Xóa `shiftHearts = null` trong `btnImportSave` và `btnResetSave` (`js/game.js:8020, 8059`).**
6. **[P2] Hoàn thiện `rt-daily` & `pk-pace` nhỏ:**
   - Hiện thêm dòng `challenge.trash` trong `finishDailyChallenge` khi `st.zeroWaste` là `true`.
   - Đổi `dailyStage()` trong `js/challenges.js` sang dùng `(next() >>> 16) % n` để bỏ lệch chẵn/lẻ LCG.
   - Bỏ `🎨` đầu chuỗi `pace.studioName` (hoặc bỏ icon ở `saleLockRow` dòng 6842).
   - Gọi `markUnlockSeen('rnd')` trong `openRecipesModal('rnd')` (hoặc bỏ `u_rnd` nếu không hiển thị đèn glow).
   - Khi mở Thử thách hằng ngày từ Đua Điểm, giữ `challengeFromTitle = onStartScreen || (gameMode === 'endless' && endlessFromTitle)`.
7. **[P2] Bổ sung test còn thiếu so với `plan.md`:**
   - Thêm unit test `pk-pace` (`tutorials.pace` legacy vs v2 + save Ngày 3 có Khoai Môn/R&D) vào `docs/save-test.cjs` và unit test `rt-goals` (`levelGoal(45)`, `activeTaleGoal`) vào `docs/progression-test.cjs`; cân nhắc thêm fallback `BaristaGoals` cho `tomorrowLabel` sau Ngày 20.


# Khảo sát lần 3: nút Dự báo hiện sớm, Nhập theo gợi ý thiếu hướng dẫn (nguyên văn)

Lệnh: `agy -p "$(cat docs/agent/agy-nhapkho.txt)" < /dev/null` — 2026-12-31, nhánh `nguoi-moi-onboarding`, commit e03a50c. Prompt kèm trích đoạn PACE, `createQuickRestockCard`, `openRestockModal`, HTML màn nhập kho, chuỗi i18n và đoạn test onboarding.

---

### 1. Nguyên nhân gốc

1. **Nút `📊 Dự báo chi tiết & tự chọn ngân sách` (`#btnForecast`) hiện ngay ở Ngày 2:**
   - Trong [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1331), `openRestockModal(targetDay)` gán text cho `#btnForecast` mà **không kiểm tra `PACE`** (khác với `weather`, `snacks`, `marketing`). `PACE` cũng chưa có khóa `forecast`.
   - Trong [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L541), `#btnForecast` nằm sẵn ngoài danh sách và luôn hiển thị từ buổi nhập kho đầu tiên (Ngày 2), đúng lúc người chơi đang phải tiếp nhận hộp quy tắc HSD + Shop + Nhật ký + Sữa Dâu.

2. **Nút `⚡ Nhập theo gợi ý` (`#btnQuickRestock`) không có hướng dẫn:**
   - Hộp `#restockTutBox` trong [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L527-L536) chỉ nêu 3 quy tắc HSD/khóa kho, không nhắc gì đến nhập nhanh.
   - `createQuickRestockCard()` trong [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1314-L1318) chỉ render nút + dòng tóm tắt nguyên liệu/số khách/tiền dư; không có lời giải thích 1 chạm hay highlight lần đầu. Hệ thống `#guide` trong ca không dùng ở màn nhập kho.

---

### 2. Đề xuất thiết kế & cách sửa cụ thể

#### A. Lịch mở nút `📊 Dự báo chi tiết & tự chọn ngân sách`
- **Đề xuất mở ở Ngày 4 (`PACE.v2.forecast = 4`, `PACE.legacy.forecast = 2`):**
  - **Ngày 2** (chưa có tiền thuê, chưa thời tiết): chỉ giữ `⚡ Nhập theo gợi ý` + nhập tay, giảm tải nhận thức lần đầu gặp kho.
  - **Ngày 3** đã dày tính năng (`practice`, `weather`, `custom` + bắt đầu thu tiền thuê mặt bằng).
  - **Ngày 4** đang **trống mechanic** trong `PACE.v2` (chỉ có vị `mango` ở shop, có thể mở sớm bằng 12⭐). Mở `forecast` ở Ngày 4 giúp người chơi làm quen thanh trượt ngân sách ngay sau khi vừa cảm nhận biến động thời tiết/tiền thuê ở Ngày 3, và **kịp trước Ngày 5 (Ngày cao điểm đầu tiên + Khách VIP)**.
- **Cách hiển thị:**
  - Trong `openRestockModal(targetDay)`: ẩn hoàn toàn nút khi `targetDay < paceDay('forecast')` bằng `btnForecast.hidden = !forecastOpen` (đã có `[hidden] { display:none !important; }` ở [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2)). Không cần dòng khóa mờ để màn Ngày 2–3 gọn.
  - Thêm guard trong `showForecast()` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1224)): `if (pendingRestockDay < paceDay('forecast')) return;`.
  - Thêm `'forecast'` vào `PACE_MECHANICS` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L892)) + key `pace.k.forecast` (`📊 Dự báo nhập kho` / `📊 Stock forecast`) để cuối Ngày 3 báo teaser "Ngày mai".
  - (Tùy chọn) Gắn class `.just-unlocked` cho `#btnForecast` ở lần đầu mở (cờ `u_forecast`) nếu muốn đồng bộ hiệu ứng mở khóa.

#### B. Hướng dẫn cho nút `⚡ Nhập theo gợi ý`
- **Trông thế nào & đặt ở đâu:**
  - Đặt **ngay bên trong thẻ `.quick-restock`, phía trên nút `#btnQuickRestock`** (nguyên tắc gần kề không gian, không làm `#restockTutBox` phình to đẩy nút xuống khỏi màn hình điện thoại 320×568):
    - 1 dòng callout nhỏ `.quick-restock-tip`:
      - VI: `💡 Lần đầu nhập kho? Bấm 1 chạm để tự mua đủ hàng cho ca hôm nay — không cần tính tay.`
      - EN: `💡 New to stocking? Tap once to buy enough for today's shift—no math needed.`
    - Gắn class `.just-unlocked` (đã có sẵn trong [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3450-L3460), sẵn hỗ trợ `reduced-motion`) lên `#btnQuickRestock`.
- **Trạng thái & khi nào tắt:**
  - Dùng cờ riêng `profile.tutorials.quickRestock` (boolean, mặc định `false`) thay vì dùng chung `tutorials.restock`:
    - Tránh việc bấm `Đã hiểu ✓` đóng hộp quy tắc HSD làm tắt oan tip trên nút nhập nhanh; ngược lại bấm nhập nhanh cũng không đóng đột ngột hộp quy tắc HSD trước khi người chơi kịp đọc.
  - **Tự tắt (`profile.tutorials.quickRestock = true`) khi xảy ra 1 trong 3 hành động:**
    1. Bấm `#btnQuickRestock` (đã dùng xong, lưu ngay trong `applyStockPlan`).
    2. Bấm `#btnConfirmOpenDay` khi `targetDay >= 2` (đã tự nhập tay & mở ca thành công, giống `tutorials.restock`).
    3. Bấm `#btnBuyPlan` trong bảng Dự báo (nếu người chơi `legacy` hoặc bỏ qua sang dùng Dự báo).

---

### 3. Rủi ro cần lưu ý

- **Save cũ (`tutorials.pace === 'legacy'`):**
  - Đặt `PACE.legacy.forecast = 2` → người chơi cũ từ Ngày 2 trở đi vẫn thấy `#btnForecast`, không bị khóa lại tính năng đã thấy.
  - Trong [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L211-L224), migrate `quickRestock` theo đúng chuẩn các tutorial khác:
    `quickRestock: typeof rawTutorials.quickRestock === 'boolean' ? rawTutorials.quickRestock : clampInt(raw.day, 1, 9999, 1) > 2`
    → Save kỳ cựu (`day > 2`) không bị hiện lại tip tân thủ; save Ngày 2 vẫn giữ tip.
- **Tương thích [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs):**
  - **Pass `?lang=en` ([browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1974-L1982)):** Ở `day === 2` test bấm `click('btnForecast')` rồi `scan(el('forecastModal'))`. Pass này chạy với `profile.tutorials.pace = 'legacy'` ([browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L126)), nên với `PACE.legacy.forecast = 2` test vẫn pass. Tuy nhiên nếu ai chạy pass EN bằng `v2` sẽ fail ở `day === 2` — nên lưu ý giữ `legacy` hoặc chỉ click `btnForecast` khi `!el('btnForecast').hidden`.
  - **Suite forecast ([browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1808-L1842)):** Chạy ở `day = 5`, `pace = 'legacy'` → không bị ảnh hưởng.
  - **Suite `testOnboarding` & `testPace` ([browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L911-L968)):** Chạy `pace = 'v2'`.
    - Check `vet` / `fresh` ([browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L911-L914)) tương thích hoàn toàn với quy tắc migration `day > 2`.
    - Check `startLocked` ở `day = 3` ([browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L958-L959)) chỉ assert `!includes('Trà Đào Cam')` → thêm `forecast` vào `PACE_MECHANICS` không làm vỡ check này.
    - Check `scan()` ở pass EN kiểm tra `scrollWidth <= clientWidth + 1` và regex không sót tiếng Việt → text `.quick-restock-tip` bắt buộc có bản dịch EN và `white-space: normal` để không tràn ở viewport 320px.
- **Trùng key i18n sẵn có:** [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L570-L573) và [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L752-L760) đang có key trùng `plan.quick`, `plan.left`, `plan.buy`. Cần đặt tên key mới hoàn toàn (vd. `plan.quickTip`, `pace.k.forecast`).

---

### 4. Các trường hợp biên (Edge cases)

1. **Ví không đủ tiền mua gói gợi ý (`!plan.spent`, `short === true`):**
   - Nhánh `if (!plan.spent)` trong `createQuickRestockCard` return sớm, không có `#btnQuickRestock`.
   - Phải render `.quick-restock-tip` **sau** nhánh `if (!plan.spent)` để không hiện hướng dẫn trỏ vào nút không tồn tại; đồng thời **không** set `quickRestock = true` ở nhánh này.
2. **Kho đã đủ theo dự báo (`!plan.spent`, `short === false`):**
   - Tương tự, vào nhánh `if (!plan.spent)` nên tự động **không** hiện tip hay glow thừa.
3. **Bug biên phát hiện thêm — Ví = 0 🪙 và kho rỗng (lúc hiện `#restockBailout`):**
   - Tại [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1309): `const short = planStock(forecast, Infinity).spent > 0 && profile.coins > 0;`.
   - Khi `profile.coins === 0` và kho rỗng, `short` thành `false`, khiến thẻ hiển thị sai `✅ Kho đủ theo dự báo` ngay dưới banner cứu trợ hết nguyên liệu. Nên sửa thành `const short = planStock(forecast, Infinity).spent > 0;` (hoặc ẩn `.quick-restock` khi đang hiển thị `#restockBailout`).
4. **Mua đồ ở Shop hoặc đổi gói Quảng bá rồi quay lại màn nhập kho:**
   - `openRestockModal` vẽ lại toàn bộ `#restockList`, nên tip/glow tự đồng bộ theo số dư và trạng thái `quickRestock` mới nhất.

---

### 5. Danh sách thay đổi đề xuất

| File | Thay đổi |
| --- | --- |
| [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) | • Thêm `forecast: 4` vào `PACE.v2` và `forecast: 2` vào `PACE.legacy`; thêm `'forecast'` vào `PACE_MECHANICS`.<br>• `openRestockModal(targetDay)`: ẩn `#btnForecast` khi `targetDay < paceDay('forecast')`.<br>• `showForecast()`: thêm guard `pendingRestockDay < paceDay('forecast')`.<br>• `createQuickRestockCard(targetDay)`: sửa điều kiện `short` khi `coins === 0`; trong nhánh `plan.spent > 0`, nếu `!profile.tutorials.quickRestock` thì render `<div class="quick-restock-tip">${t('plan.quickTip')}</div>` và gắn `.just-unlocked` cho `#btnQuickRestock`; khi bấm nút thì set `profile.tutorials.quickRestock = true`.<br>• `#btnConfirmOpenDay` & `buyPlan()`: set `profile.tutorials.quickRestock = true` (với `#btnConfirmOpenDay` khi `targetDay >= 2`). |
| [js/save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js) | • Thêm `quickRestock: false` vào `createDefaultState().tutorials`.<br>• Migrate trong `migrateAndSanitize()`: `quickRestock` giữ boolean nếu có, ngược lại `day > 2`. |
| [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js) | • Thêm `plan.quickTip` và `pace.k.forecast` cho cả `vi` và `en`. |
| [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css) | • Thêm style `.quick-restock-tip` (nền vàng nhạt/viền gọn, chữ nhỏ rõ ràng, `margin-bottom: 6px`, cho phép wrap ở màn 320px). |
| [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) | • Trong `testOnboarding` (`paceV2 = true`): thêm check `#btnForecast` ẩn ở Ngày 2–3 và hiện ở Ngày 4; check `.quick-restock-tip` + `.just-unlocked` hiện ở Ngày 2 khi có nút, tắt sau khi bấm `#btnQuickRestock`, và không hiện khi ví thiếu tiền (`coins = 5`) hoặc kho đã đủ.<br>• Check `vet.quickRestock === true` và `fresh.quickRestock === false`; check `legacy` save vẫn mở `#btnForecast` ở Ngày 2. |


# Khảo sát lần 4: kiểm kê toàn bộ nút, lịch mở khóa và hệ thống hướng dẫn (nguyên văn)

Lệnh: `agy -p "$(cat docs/agent/agy-huongdan.txt)" < /dev/null` — 2026-12-31, nhánh `nguoi-moi-onboarding`, commit e03a50c. Gemini tự đọc code trong workspace.

---

Dưới đây là kết quả kiểm kê toàn bộ nút/điều khiển tương tác và phương án thiết kế lại hệ thống mở khóa + hướng dẫn người mới cho **Boba Paws Barista** (chỉ phân tích, chưa sửa file nào).

---

## A. Bảng kiểm kê đầy đủ mọi nút & điều khiển tương tác

> Ký hiệu cột **Hiện từ ngày (v2)**: ghi rõ **(KHÔNG QUA PACE/GATE)** với nút hiện ngay lập tức mà không đi qua `PACE` / `FEATURE_GATES` ([game.js:569-586](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L569-L586), [892-938](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L892-L938)).
> Lưu ý quy ước: trong `finishDay()` ([game.js:4806](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4806)), `profile.day` tăng lên `2` **trước** khi mở `#dayModal` cuối Ngày 1, nên mọi nút kiểm tra `profile.day >= 2` đều đã mở ngay ở báo cáo cuối Ngày 1.

### 1. Màn bắt đầu (`#startScreen` & `#modesModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `#btnStartMusic` ([index.html:25](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L25), [game.js:7795](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7795)) | Bật/tắt nhạc nền | Luôn `hidden` trong HTML | Không có | Nút thừa sau `pk-slim`, vẫn còn listener và cập nhật label ở `refreshAudioLabels`. |
| `#btnStartPlay` ([index.html:48](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L48), [game.js:7896](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7896)) | Mở quán / vào ca Sự nghiệp | Ngày 1 (chính) | Chữ tự giải thích | Ổn, là CTA duy nhất ở Ngày 1. |
| `#btnModes` ([index.html:50](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L50), [game.js:929-933](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L929-L933)) | Mở `#modesModal` (Chế độ phụ) | Ngày 3 (khi Luyện pha mở) | Viền sáng `.just-unlocked` khi có chế độ con mới mở | Chỉ sáng viền, không nói bên trong vừa mở chế độ nào và khác Sự nghiệp ra sao. |
| `#btnStartJournal` ([index.html:51](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L51), [game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) | Mở Sổ quán (tab Tuần) | Ngày 2 (`FEATURE_GATES.journal`) | Viền sáng `.just-unlocked` + `title` chuột | Mobile không thấy `title`, chỉ thấy icon `📔` nên người mới không biết là sổ sự kiện/thống kê. |
| `#btnStartSettings` ([index.html:52](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L52), [game.js:7911](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7911)) | Mở Cài đặt, Cách chơi, Đổi ngôn ngữ | Ngày 1 **(KHÔNG QUA GATE)** | Icon `⚙️` | Nơi duy nhất chứa Cách chơi & đổi ngôn ngữ ở màn đầu, nhưng không có chỉ dẫn. |
| `#btnStartCheckin` ([game.js:7381](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7381)) | Nhận quà Điểm danh hôm nay (1 chạm) | Ngày 2 (`profile.day >= 2`) | Nhãn quà ngay bên trái | Không giải thích chuỗi 7 ngày nghỉ không mất tiến độ & Tem 🎟️ dùng để làm gì. |
| `#btnStartDailyQuests` ([game.js:7397](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7397)) | Mở tab Nhiệm vụ Hôm nay | Ngày 2 (`profile.day >= 2`) | Nhãn `📅 Nhiệm vụ hôm nay a/3` | Không phân biệt với nhiệm vụ ca; mở ra gặp ngay mục "Đổi Xu lấy Tem trang trí Studio" dù Studio tới Ngày 14. |
| `#btnStartDailyChallenge` ([game.js:2815](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2815), [7404](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7404)) | Chơi Thử thách Hằng ngày | Ngày 9 (`challenges`) | Nhãn thưởng `🎟️ + XP` | Không có giải thích ngắn rằng mỗi ngày thực chỉ thưởng 1 lần khi đạt ≥ 2⭐ và không tốn kho. |
| `#btnStartEndless` ([index.html:61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L61), [game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) | Bắt đầu Đua Điểm (Endless Rush) | Ngày 6 (`PACE.v2.endless`) | Viền sáng `.just-unlocked` + dòng Help #4 | Chưa giải thích luật 3 mạng, không tốn nguyên liệu kho, kiếm xu & kỷ lục. |
| `#btnStartChallenges` ([index.html:62](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L62), [game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) | Mở 30 Màn Thử Thách | Ngày 9 (`PACE.v2.challenges`) | Viền sáng `.just-unlocked` | Chỉ thấy số sao `(0/90 ⭐)`, không có giải thích 1 câu ở lần mở đầu. |
| `#btnPractice` ([index.html:63](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L63), [game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) | Mở Luyện pha tự do | Ngày 3 (`PACE.v2.practice`) | Viền sáng `.just-unlocked` | Chưa nêu lợi ích ngay ở nút (luyện pha không tốn kho, không giới hạn thời gian). |
| `[data-close-modal]` trong `#modesModal` ([index.html:64](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L64)) | Đóng sheet Chế độ | Khi mở `#modesModal` | Tự giải thích | Ổn. |

### 2. HUD trong ca (`.hud-bar` & `#goalStrip`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `#btnEndless` ([index.html:77](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L77), [game.js:925](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L925)) | Ẩn trong Sự nghiệp; nút `🏠 Thoát` ở Luyện/Đua/Thử thách | Khi vào chế độ phụ (Ngày 3+) | Nhãn `🏠 Thoát` | Trên màn hẹp chỉ còn icon `🏠` ([game.js:1726](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1726)); lần đầu vào Luyện/Đua nên nhắc có thể thoát về ca đang dở bất cứ lúc nào. |
| `#btnQuests` (`🎯`, [index.html:78](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L78), [game.js:268](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L268)) | Mở Nhiệm vụ Ca / Hôm nay + Hạng quán + XP | Ngày 1 **(KHÔNG QUA GATE)** | Chấm đỏ khi có quà (tắt chấm đỏ `daily` ở Ngày 1) | Hiện từ Ngày 1 nhưng không có hướng dẫn; mở ra thấy tab "Hôm nay" (điểm danh, Tem Studio) và 2 thanh tiến độ (Hạng F–S + Barista Lv) gây ngợp ở 3 phút đầu. |
| `#btnShop` (`🏪`, [index.html:79](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L79), [game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) | Mở Cửa hàng (4 tab) | Ngày 2 (`FEATURE_GATES.shop`) | Viền sáng `.just-unlocked` + Help #4 | Chỉ sáng viền; không giải thích khác biệt giữa "Cửa hàng (mở khóa vĩnh viễn)" và "Nhập kho (mua nguyên liệu tiêu hao)". |
| `#btnRecipes` (`📖`, [index.html:80](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L80), [game.js:7701](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7701)) | Mở Sổ Công thức / R&D / Khách quen | Ngày 1 **(KHÔNG QUA GATE)** | Không có | Hiện từ Ngày 1 nhưng bên trong lại lộ 3 nút khóa: tab `🧪 R&D` (Ngày 6), nút `🧋 Luyện` (Ngày 3), nút `💌 Album bưu thiếp` (Ngày 2). Khi R&D mở ở Ngày 6, `#btnRecipes` cũng **không hề phát sáng** (`rnd` thiếu trong `FEATURE_BUTTONS`). |
| `#btnSettings` (`⚙️`, [index.html:81](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L81), [game.js:7756](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7756)) | Cài đặt, Tạm dừng/Cách chơi, Lưu mã BP3 | Ngày 1 **(KHÔNG QUA GATE)** | Không có | Người mới không biết mở modal giữa ca sẽ tự tạm dừng thanh kiên nhẫn của khách, và có thể bật lại bàn tay hướng dẫn ở đây. |
| `#goalStrip` ([index.html:86](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L86), [game.js:7598](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7598)) | Thanh mục tiêu tiếp theo (bấm để nhảy thẳng tới nơi làm) | Ngày 1 **(KHÔNG QUA GATE)** | Không có | **LỖI NGHIÊM TRỌNG:** Trên Ngày 1, thanh hiện mục tiêu Chi nhánh Sân Vườn; bấm vào gọi `openShopModal('branches')` → bị chặn `"🔒 Cửa hàng mở từ Ngày 2"`. Ở chế độ Luyện pha, bấm thanh này để đổi món nhưng không có chỉ dẫn. |
| `#journeyPin` ([index.html:88](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L88), [game.js:1685](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1685)) | Ghim mục tiêu Hành trình 5A / Truyện Tri kỷ 5B | Barista Lv.20 (`journey.unlocked`) | Không có | Tự thay thế dòng mục tiêu chính mà không giới thiệu lần đầu. |
| `#btnSwapGoal` (`⇄`, [index.html:89](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L89), [game.js:7797](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7797)) | Đổi qua lại giữa Ghim 5A/5B và Mục tiêu chính | Barista Lv.20 (khi có ghim) | `title` chuột | Icon `⇄` nhỏ, không có gợi ý lần đầu trên mobile. |

### 3. Điều khiển pha chế (Canvas, `.side-controls`, `.ingredients-dock`, `#snackTrayBar`, phiếu món)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `.liquid-btn` (tạo động, [game.js:6357](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6357)) | Nhấn giữ để rót nước (phím `1–5`) | Ngày 1 | Bàn tay `#tutPointer` + `#pourGuide` + viền `.needed-hint` | Tốt cho cơ chế rót; chưa giải thích thanh mực tồn kho + số ly trên bình khi sang Ngày 2. |
| `.top-btn` (tạo động, [game.js:6391](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6391)) | Chạm để thêm Đá / Topping (phím `Q–T`) | Ngày 1 | Bàn tay `#tutPointer` + `#pourGuide` + `.needed-hint` | Khá tốt. Trên Ngày 1, 3 topping chưa có hàng (trừ Kem tặng & Đá ∞) hiện số `0` xám; nên rõ ràng hơn khi sang Ngày 2 bắt đầu tiêu kho. |
| `#liquidTrayPager .tray-tab` & `#toppingTrayPager .tray-tab` ([game.js:6331](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6331)) | Chuyển khay 1 / 2 khi sở hữu > 5 loại (phím `[ ]`) | Khi mua vị thứ 6 (từ Ngày 9–12+) | Chấm sáng `.has-needed`; bàn tay chỉ hiện nếu hand đang bật | Đến lúc mua vị thứ 6 thì đã qua Ngày 5 (bàn tay & bong bóng cơ bản đã tắt), người mới dễ lúng túng không thấy bình mới mua ở khay 1. |
| `#cupCanvas` chạm trực tiếp ([game.js:7572](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7572)) | Chạm vào ly để lắc khi món cần lắc | Ngày 1 (khi món cần lắc) | Nhắc trong `#pourGuide` (`hoặc chạm vào ly`) | Đã có hướng dẫn. |
| `#btnShake` ([index.html:474](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L474), [game.js:3713](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3713)) | Lắc ly 3 lần (phím `Space`) | Ngày 1 (hiện khi đổ ≥ 25% và cần lắc/Ẩn Ý) | Bàn tay `#tutPointer` + `#pourGuide` (cờ `tutorials.shake`) | Đã tốt. |
| `#btnServe` ([index.html:478](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L478), [game.js:3733](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3733)) | Giao ly cho khách (khóa dưới 95%, phím `Enter`) | Ngày 1 | Bàn tay `#tutPointer` + `#pourGuide` + `.ready-pulse` | Đã tốt. |
| `#btnOutOfStock` ([index.html:482](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L482), [game.js:1087](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1087)) | Xin lỗi & từ chối khách khi thiếu hàng | Khi thiếu nguyên liệu (Ngày 1+) | Bàn tay `#tutPointer` + `#pourGuide` (cờ `tutorials.outOfStock`) | Đã tốt cho cả trường hợp thiếu nước và thiếu topping. |
| `#btnTrash` ([index.html:486](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L486), [game.js:4006](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4006)) | Đổ bỏ ly đang pha để pha lại | Ngày 1 **(KHÔNG QUA GATE)** | **Không có** | Không nhắc người chơi biết đổ bỏ sẽ mất lượng nước/topping đã dùng trong kho (từ Ngày 2) và bị phạt ở màn Thử thách Không Đổ Bỏ. |
| `.snack-btn` trong `#snackTrayBar` ([game.js:752](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L752)) | Thêm bánh ngọt bán kèm ly (phím `Z–C`) | Ngày 7 (khi có bánh trong kho / đơn) | Viền `.needed-hint` | **THIẾU HƯỚNG DẪN + LỖI NHỎ:** `#pourGuide` hoàn toàn không nhắc chạm bánh (`updateChecklistAndHints` [game.js:3510-3535](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3510-L3535) nhảy thẳng sang `GIAO LY` dù khách gọi bánh). |
| `.hint-reveal-btn` ([game.js:3410](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3410)) | Mở gợi ý cho Đơn Ẩn Ý (`-5 🪙` hoặc miễn phí, phím `H`) | Ngày 10 (`PACE.v2.mystery`) | `#pourGuide` nói "Đọc kỹ lời thoại..." | Lần đầu gặp Đơn Ẩn Ý không có hộp/dòng "✨ Mới!" giải thích trade-off: tự đoán đúng thưởng `+15 🪙`, bấm Gợi ý tốn `5 🪙` và mất thưởng đoán. |

### 4. Báo cáo cuối ngày (`#dayModal` & `#dayReviewsModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `<summary>` trong `#dayDetails` ([index.html:518](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L518)) | Mở rộng bảng sổ sách chi tiết | Cuối Ngày 1 | Nhãn "Xem chi tiết" | Ổn, gọn. |
| `#btnDayReviews` ([index.html:521](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L521), [game.js:4877](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4877)) | Xem đánh giá từng ly trong ca (`#dayReviewsModal`) | Cuối Ngày 1 (bên trong `<details>`) | Không có | Nằm sau `<details>` nên ổn, không làm rối màn chính; mở ra có nút Đóng ([index.html:634](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L634)). |
| `#btnDayJournal` ([index.html:522](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L522), [game.js:4831](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4831)) | Mở Sổ quán (tab Thống kê) | Cuối Ngày 1 (vì `profile.day` đã thành 2) **(KHÔNG QUA `FEATURE_BUTTONS`)** | Không có | Không gắn `.just-unlocked` và không có hướng dẫn dù đây có thể là lần đầu người chơi thấy Sổ quán. |
| `#btnDayNextGoal` ([index.html:524](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L524), [game.js:4825](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4825)) | Chạm để nhảy tới nơi làm Mục tiêu tiếp theo | Cuối Ngày 1 **(KHÔNG QUA GATE)** | Không có | Cuối Ngày 1 mục tiêu lại chỉ tới Chi nhánh Sân Vườn (680 🪙, 24 ⭐ — quá xa) thay vì hướng dẫn mua Sữa Dâu / thiết bị cơ bản; không nói rõ là nút bấm được. |
| `.friend-moment` trong `#dayFriends` ([game.js:2926](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2926)) | Thẻ khách lên cấp thân thiết (bấm mở tab Khách quen) | Khi khách vượt mốc 3/10/25/50 ❤️ | Có câu thoại khách | Không có mũi tên `→` hay gợi ý chạm để xem bảng quyền lợi tình bạn. |
| `#dayTale` ([index.html:527](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L527), [game.js:6440](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6440)) | Lối tắt mở Truyện Tri kỷ 5B | Khi đạt 50 ❤️ | Nhãn tự mô tả | Ổn (chỉ hiện khi có việc làm ngay). |
| `#dayWorkshop` ([index.html:528](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L528), [game.js:6453](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6453)) | Lối tắt mở Ca chủ đề 5C | Barista Lv.25+ | Nhãn tự mô tả | Ổn (chỉ hiện khi có ca mở). |
| `#dayGraduation` ([index.html:529](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L529), [game.js:6462](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6462)) | Lối tắt mở Tốt nghiệp 5E | Barista Lv.47+ | Nhãn tự mô tả | Ổn. |
| `.trip-task` & `.trip-album-link` trong `#dayJourney` ([journey-view.js:42-50](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey-view.js#L42-L50)) | Chọn nhiệm vụ Hành trình 5A / mở Album | Barista Lv.20+ | Có dòng `hint` nhỏ bên dưới | Lần đầu mở Lv.20 nên có coach mark ngắn. |
| `#btnStartNextDay` ([index.html:533](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L533), [game.js:8092](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8092)) | Chuyển sang màn Nhập kho sáng hôm sau | Cuối Ngày 1+ | Tự giải thích | Ổn. |
| `#btnDayOpenShop` ([index.html:534](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L534), [game.js:8143](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8143)) | Mở Cửa hàng & Nâng cấp | Cuối Ngày 1 (`profile.day` đã thành 2) **(KHÔNG QUA `FEATURE_BUTTONS`)** | **Không có** | Không gắn `.just-unlocked` và không có hướng dẫn dù cuối Ngày 1 chính là thời điểm tốt nhất để giới thiệu Cửa hàng & Sữa Dâu! |
| `#btnDoubleCoinsAd` ([index.html:535](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L535), [game.js:8195](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8195)) | Xem QC thưởng xu (`max(35, boa)`) | Cuối Ngày 1+ (ẩn nếu `adBlocked`) | Nhãn `+N 🪙` | Không cần coach mark (tự giải thích), chỉ cần giữ gọn. |

### 5. Nhập kho buổi sáng (`#restockModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `#btnDismissRestockTut` ([index.html:548](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L548), [game.js:8106](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8106)) | Đóng hộp quy tắc kho `#restockTutBox` | Sáng Ngày 2 (cờ `tutorials.restock`) | Chính là hộp chữ 3 gạch đầu dòng | Hộp chữ khá dài, chiếm chỗ trên 320×568, nhưng lại **không nói gì** về nút `⚡ Nhập theo gợi ý`. |
| `#btnForecast` ([index.html:560](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L560), [game.js:1321](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1321)) | Mở `#forecastModal` (Dự báo chi tiết & chọn ngân sách) | Sáng Ngày 2 **(KHÔNG QUA PACE)** | **Không có** | **LỖI (a) CHỦ DỰ ÁN PHÁT HIỆN:** Hiện ngay Ngày 2 dù không có trong lịch mở dần và trùng chức năng với nút Nhập gợi ý. |
| `#btnClaimBailout` ([game.js:1355](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1355)) | Nhận gói tiếp tế khẩn cấp miễn phí (+3 cà phê, +3 sữa) | Khi kho cạn & ví < 14 🪙 | Dòng giải thích đi kèm | Ổn, tự giải thích rõ ràng. |
| Nút Sửa máy trong `#restockMaintBox` ([game.js:546](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L546), [1371](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1371)) | Sửa máy pha khi độ bền < 70% | Khi độ bền < 70% (khoảng Ngày 3–4) | Dòng trạng thái trong thẻ | Không có hướng dẫn lần đầu giải thích máy mòn làm hẹp vạch rót PERFECT. |
| `#btnQuickRestock` ([game.js:1307](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1307)) | Mua 1 chạm gói nguyên liệu vừa đủ theo dự báo | Sáng Ngày 2+ (khi cần mua & đủ tiền) | **Không có** | **LỖI (b) CHỦ DỰ ÁN PHÁT HIỆN:** Không có hướng dẫn nào. Ngoài ra khi ví `0 🪙` và kho trống, dòng ghi chú báo sai `"✅ Kho đủ theo dự báo"` ([game.js:1299](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1299)). |
| `.mkt-card` (4 gói quảng bá, [game.js:1405](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1405)) | Chọn gói quảng bá cho ca hôm nay | Ngày 8 (`PACE.v2.marketing`) khi ví ≥ 45 🪙 | Mô tả nhỏ trong từng thẻ | Không có coach mark lần đầu ở Ngày 8 giải thích tiền quảng bá trừ ngay và tác dụng chỉ trong ca hôm nay. |
| Nút `+N ly (X🪙)` từng bình nước ([game.js:1464](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1464)) | Nhập tay từng bình nước (FIFO, HSD 3+ ngày) | Sáng Ngày 2+ | Hộp `#restockTutBox` + nhãn HSD | Ổn khi kết hợp coach mark Nhập theo gợi ý. |
| Nút `+N (X🪙)` từng topping ([game.js:1513](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1513)) | Nhập tay từng topping (hết hạn cuối ngày) | Sáng Ngày 2+ | Hộp `#restockTutBox` | Ổn. |
| Nút `+N (X🪙)` từng bánh ngọt ([game.js:1560](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1560)) | Nhập bánh ngọt bán kèm | Ngày 7 (`PACE.v2.snacks`) | Nhãn giá bán trong thẻ | Không có hướng dẫn lần đầu ở Ngày 7 nói bánh không nằm trong gói gợi ý tự động, phải nhập tay và chạm khay bánh trong ca để bán kèm. |
| `#btnConfirmOpenDay` ([index.html:564](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L564), [game.js:8114](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8114)) | Xác nhận mở quán ngày mới | Sáng Ngày 2+ | Đổi chữ khi bị khóa vì thiếu hàng | Ổn. |
| `#btnRestockOpenShop` ([index.html:565](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L565), [game.js:8133](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8133)) | Mở Cửa hàng ngay từ màn Nhập kho | Sáng Ngày 2+ **(KHÔNG QUA `FEATURE_BUTTONS`)** | **Không có** | Nếu người chơi bỏ qua Shop ở báo cáo cuối Ngày 1, vào Nhập kho cũng không có chỉ dẫn nút này mở hương vị/thiết bị mới. |

### 6. Dự báo chi tiết (`#forecastModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `#stockBudget` (`<input type="range">`, [index.html:578](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L578)) | Kéo chọn mức ngân sách tối đa muốn chi | Sáng Ngày 2 **(KHÔNG QUA PACE)** | Nhãn + `#planNote` ngắn | Không có hướng dẫn lần đầu giải thích kéo thanh trượt để giữ lại tiền thuê/mua nâng cấp, hệ thống tự ưu tiên nguyên liệu dễ thiếu nhất. |
| `#btnBuyPlan` ([index.html:583](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L583), [game.js:1265](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1265)) | Mua trọn gói theo ngân sách đang kéo | Khi mở `#forecastModal` | Tự giải thích | Ổn. |
| `#btnCancelPlan` ([index.html:584](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L584)) | Quay lại màn Nhập kho không mua | Khi mở `#forecastModal` | Tự giải thích | Ổn. |

### 7. Cửa hàng (`#shopModal` — 4 tab)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `[data-shop-tab="ingredients"]` ([index.html:643](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L643)) | Tab Nguyên liệu (4 vị mở thêm) | Ngày 2 | Tên tab | Mua vị mới được tặng sẵn 1 bình 4 ly nhưng không có dòng nhắc cho người mới. |
| Nút mua từng vị `.shop-buy` ([game.js:6769](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6769)) | Mở khóa vị mới (Sữa Dâu N2, Đào N4/12⭐, Khoai Môn N9/30⭐, Soda N12/45⭐) | Theo `SALE` | Dòng khóa mờ cho vị chưa mở bán | Ổn, có `showShortfall`. |
| `[data-shop-tab="equipment"]` ([index.html:644](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L644)) | Tab Thiết bị (sửa máy + 5 thiết bị) | Ngày 2 **(toàn bộ thiết bị trừ Mèo phụ bếp bán ngay Ngày 2)** | Không có | `plan.md` dự kiến thiết bị cơ bản mở Ngày 4, nhưng code hiện bán luôn từ Ngày 2 (cùng lúc với Sữa Dâu, Trang trí, Chi nhánh). Nút Sửa máy 100% vẫn hiện ở trên cùng dù máy mới tinh. |
| Nút Sửa máy & nâng cấp thiết bị `.shop-buy` ([game.js:546](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L546), [6823](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6823)) | Sửa máy / nâng cấp Lv.1–3 (+ Bậc Thầy Lv.4–5 ở Barista Lv.12) | Ngày 2 (Mèo phụ bếp: Ngày 10) | Mô tả buff từng cấp | Lần đầu mở Mèo phụ bếp (Ngày 10) nên nhắc rõ có lương mỗi ngày. |
| `[data-shop-tab="decors"]` ([index.html:645](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L645)) | Tab Trang trí + Studio + Mẫu ly + Lối sang Màu tường | Ngày 2 | Không có | Ngày 2 mở tab này thấy **quá nhiều thứ khóa/lẫn lộn**: nút nhảy sang Sổ quán (`themes`), dòng khóa Studio (Ngày 14/55⭐), 5 đồ trang trí tăng boa (200–350🪙), và **4 dòng khóa Skin ly** (Ngày 12/45⭐). |
| Nút `journalLink('themes', ...)` ([game.js:6838](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6838)) | Nhảy sang Sổ quán tab Trang trí tường miễn phí | Ngày 2 | Nhãn chữ | Nhảy xuyên modal khá đột ngột nếu chưa biết Sổ quán. |
| `.studio-slot-btn` (6 vị trí), nút "Mặc định", nút mua/gắn `.shop-buy` Studio ([game.js:6867-6915](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6867-L6915)) | Chọn 6 vị trí trang trí Studio (36 món, mua bằng Xu/Tem 🎟️, 4/6 cùng bộ +8% XP) | Ngày 14 hoặc 55 ⭐ (`SALE.studio`) | Banner Set Bonus chỉ hiện sau khi đã đủ bộ | Không có coach mark khi Studio mở bán giải thích quy tắc 4/6 món cùng bộ +8% XP và dùng Tem 🎟️ từ Điểm danh/Nhiệm vụ hôm nay. |
| Nút mua 5 đồ Decor cơ bản & 5 Skin ly `.shop-buy` ([game.js:6964](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6964), [7005](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7005)) | Mua đồ tăng boa / mua & đeo mẫu ly | Decor: Ngày 2; Skin: Ngày 12/45⭐ | Mô tả buff trong thẻ | Skin ly mở ở Ngày 12 chưa có thông báo/coach mark. |
| `[data-shop-tab="branches"]` ([index.html:646](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L646)) & nút mở rộng ([game.js:7045](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7045)) | Mở Chi nhánh Sân Vườn (680🪙, 24⭐) & Rooftop (1650🪙, 55⭐) | Ngày 2 | Mô tả tiền thuê & giá bán | Không giải thích khi lên chi nhánh mới thì **tiền thuê mỗi ngày tăng** nhưng giữ nguyên toàn bộ đồ đã mua. |
| `#btnSponsorAd` ([index.html:649](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L649), [game.js:8206](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8206)) | Xem QC nhận tài trợ +45 🪙 (1 lần/ngày game) | Ngày 2 (ẩn khi `adBlocked`) | Nhãn chữ | Tự giải thích, ổn. |
| `[data-close-modal]` ([index.html:650](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L650)) | Đóng Cửa hàng | Luôn có | Tự giải thích | Ổn. |

### 8. Nhiệm vụ (`#questsModal` — 2 tab)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `[data-quest-tab="shift"]` ([index.html:678](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L678)) & nút Nhận thưởng nhiệm vụ ca ([game.js:507](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L507)) | Xem Hạng quán F–S, Barista Lv/XP, 3 nhiệm vụ ca hiện tại | Ngày 1 **(KHÔNG QUA GATE)** | Không có | Không giải thích nhiệm vụ hoàn thành nếu quên bấm Nhận sẽ tự cộng khi hết ca; 2 thanh Hạng quán và Barista Lv đặt chồng lên nhau không giải thích sự khác biệt. |
| `[data-quest-tab="daily"]` ([index.html:679](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L679)) | Tab Hôm nay (theo ngày thực): Thử thách ngày, Điểm danh 7 ngày, 3 nhiệm vụ ngày, Đổi Xu lấy Tem | Ngày 1 **(KHÔNG QUA GATE — dù màn đầu ẩn tới Ngày 2!)** | Không có | **LỖI LỆCH LỊCH:** Hiện ngay Ngày 1, giới thiệu sớm Tem Barista 🎟️ và Studio (Ngày 14) ngay lúc người mới còn chưa rót xong ly đầu tiên. |
| `#btnDailyChallenge` ([game.js:2815](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2815)) | Chơi Thử thách hằng ngày từ tab Hôm nay | Ngày 9 (`challenges`) | Nhãn thưởng | Thiếu hướng dẫn ngắn ở lần đầu. |
| `#btnDailyCheckin` ([game.js:372](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L372)) | Bấm điểm danh nhận quà ngày thực | Ngày 1 **(nên từ Ngày 2)** | Nhãn quà | Nên đồng bộ mở từ Ngày 2 cùng `startToday`. |
| `[data-claim-real-quest]` ([game.js:402](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L402)) | Nhận thưởng Tem 🎟️ + XP nhiệm vụ ngày thực | Ngày 1 **(nên từ Ngày 2)** | Nhãn thưởng | Không giải thích Tem 🎟️ dùng làm gì trước Ngày 14. |
| `#btnExchangeTicket` ([game.js:433](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L433)) | Đổi 180 🪙 lấy 1 Tem 🎟️ (tối đa 3 lần/ngày) | Ngày 1 **(KHÔNG QUA GATE, trong khi Studio mở Ngày 14!)** | Dòng chữ nhỏ "Dùng Xu dư đổi Tem Studio" | **BẪY NGƯỜI MỚI:** Người chơi Ngày 2–5 có thể tiêu nhầm 180 🪙 đổi Tem mà tới Ngày 14 mới có chỗ xài! |
| `#btnQuestJournal` ([index.html:681](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L681), [game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) | Mở Sổ quán (tab Tuần) | Ngày 2 (`FEATURE_BUTTONS.journal`) | Viền sáng `.just-unlocked` | Ổn về gate, cần 1 câu giải thích ngắn cho Sổ quán. |
| `[data-close-modal]` ([index.html:685](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L685)) | Đóng Nhiệm vụ | Luôn có | Tự giải thích | Ổn. |

### 9. Sổ Công thức / R&D / Khách quen (`#recipesModal` — 3 tab)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `[data-book-tab="recipes"]` ([index.html:694](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L694)) | Xem danh sách công thức, tỷ lệ, giá bán | Ngày 1 **(KHÔNG QUA GATE)** | Không có | Chưa có hướng dẫn ngắn (tra nhanh công thức & nguyên liệu cần mua để mở món mới). |
| `.practice-small` (`🧋 Luyện`, [game.js:7116](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7116)) | Luyện pha ngay 1 công thức cụ thể giữa ca | Ngày 1 **(KHÔNG QUA GATE hiển thị!)** | Không có | **LỖI LỚN:** Nút hiện ngay Ngày 1–2 trong ca, bấm vào bị chặn `"🔒 Luyện pha mở từ Ngày 3"`. Sau Ngày 3, cần nhắc nhẹ: luyện pha sẽ tạm giữ nguyên ca đang dở. |
| `[data-book-tab="rnd"]` ([index.html:695](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L695), [game.js:7075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7075)) | Tab Bàn Nghiên cứu R&D (ghép 2 vị tìm 6 món Signature) | **Tab luôn hiện từ Ngày 1** (bấm bị chặn tới Ngày 6) | Có hướng dẫn chữ bên trong khi mở được | **2 LỖI:** (1) Tab hiện từ Ngày 1–5 gây bấm vào ăn thông báo khóa; (2) Ngày 6 mở khóa nhưng `rnd` **thiếu khỏi `FEATURE_BUTTONS`** nên cả `#btnRecipes` lẫn tab `rnd` đều không phát sáng! |
| `.rnd-liq-btn` & nút `Thử ghép (80🪙)` ([game.js:7140-7168](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7140-L7168)) | Chọn 2 vị đang có và trả 80🪙 để thử nghiệm (sai hoàn 50%) | Ngày 6 (`PACE.v2.rnd`) | Đoạn `lab.how` + icon gợi ý bên dưới | Đã có văn bản giải thích bên trong, thêm 1 coach mark ngắn khi R&D mở lần đầu là đủ rõ. |
| `[data-book-tab="customers"]` ([index.html:696](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L696)) | Xem 6 khách hàng, tim ❤️, cấp tình bạn, món thích 💌 | Ngày 1 **(KHÔNG QUA GATE)** | Không có | Chưa giải thích ngắn làm sao tăng tim (giao ly ngon) và lợi ích của tim (tăng boa, truyện, món riêng). |
| `journalLink('cards', ...)` trong tab Khách quen ([game.js:7221](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7221)) | Mở Album Bưu Thiếp & Mời khách trong Sổ quán | Ngày 1 **(KHÔNG QUA GATE hiển thị!)** | Không có | **LỖI LỚN:** Hiện ngay Ngày 1, bấm vào bị chặn `"🔒 Sổ quán mở từ Ngày 2"`. |
| `.gift-btn` (`🎁 +2❤️ (40🪙)`) & `.snack-gift` (`🥐 Tặng bánh`, [game.js:7295-7315](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7295-L7315)) | Tặng quà hoặc tặng bánh tồn kho để +2 ❤️ (1 lần/khách/ngày) | Khi khách đạt ≥ 10 ❤️ (Bạn bè) | Nhãn nút | Không có coach mark lần đầu đạt 10 ❤️ giải thích tặng quà lên tim nhanh + +15 XP, có thể dùng bánh thừa trong kho. |
| Nút `📖 Truyện Tri kỷ` trong thẻ khách ([game.js:7254](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7254)) | Mở truyện 3 chương của khách Tri kỷ | Khi khách đạt ≥ 50 ❤️ | Nhãn nút | Ổn, gắn với mốc 50 ❤️. |
| `[data-close-modal]` ([index.html:699](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L699)) | Đóng Sổ Công thức | Luôn có | Tự giải thích | Ổn. |

### 10. Sổ quán (`#journalModal` — 9 tab!)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `[data-journal="week"]` ([index.html:658](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L658)) | Sự kiện Tuần (chu kỳ 7 ngày game, thưởng 40🪙 + mở chủ đề Đêm) | Ngày 2 | Dòng `week.rules` | Đã có quy tắc chữ bên trong. |
| `[data-journal="badges"]` ([index.html:659](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L659)) | 12 Huy hiệu thành tích | Ngày 2 | Dòng `badge.rules` | Ổn. |
| `[data-journal="cards"]` ([index.html:660](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L660)) & nút `[data-invite]` (`💌 Mời (70🪙)`, [journal-view.js:59](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L59)) | Album 6 Bưu thiếp + Gửi thiệp mời khách ghé ca sau | Ngày 2 | Dòng `invite.rules` | Ngày 2 ví còn ít xu, nút `Mời (70🪙)` xuất hiện ngay cạnh khách chưa có nguyên liệu/sao; cần giải thích ngắn ở lần đầu đủ tiền/có thể mời. |
| `[data-journal="stats"]` ([index.html:661](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L661)) + `[data-range]` (`7/14/30 ca`, [journal-view.js:81](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L81)) + `[data-copy-metrics]` ([journal-view.js:118](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L118)) | Lãi/lỗ từng ca, lọc 7/14/30 ca, bảng mốc tiến độ, nút sao chép JSON telemetry | Ngày 2 | Dòng `stats.costs` | **NÚT DEBUG RÒ RỈ:** `[data-copy-metrics]` ("📋 Sao chép chỉ số") chép chuỗi JSON dev ra clipboard — vô nghĩa với người chơi Poki! |
| `[data-journal="themes"]` ([index.html:662](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L662)) & `[data-theme]` ([journal-view.js:129](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L129)) | Đổi miễn phí 5 chủ đề tường & họa tiết quầy | Ngày 2 | Dòng `theme.rules` | Tốt, nhưng ngày 2 người chơi đã mở sẵn `Hoa Nở` (sau 1 ca) mà không được báo vào đây đổi miễn phí. |
| `[data-journal="journey"]` ([index.html:663](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L663)) + `[data-trip]`, `[data-label]`, `[data-trip-page]` ([journey-view.js:42-74](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey-view.js#L42-L74)) + `[data-grad-*]` ([graduation.js:151-178](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L151-L178)) | Hành trình 5A (chọn thẻ mục tiêu lấy dấu & nhãn ly) + Tốt nghiệp 5E (Lv.45–50) | **Tab hiện từ Ngày 2 (khóa cứng tới Lv.20!)** | Có `trip.rules` sau khi mở | **HIỆN QUÁ SỚM:** Hiện tab ở Ngày 2 (phút thứ 3) trong khi Lv.20 là phút ~60+. Làm thanh tab Sổ quán phình thành 9 tab! |
| `[data-journal="tales"]` ([index.html:664](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L664)) + `[data-tale]` (`read/list/style/guest/follow/brew/display/pin`, [tales-view.js:15-30](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L15-L30)) | Truyện Tri kỷ 5B (6 khách × 3 chương, mở ở 50 ❤️) | **Tab hiện từ Ngày 2 (khóa tới 50 ❤️!)** | Có `tale.intro` bên trong | **LỖI SPOILER + HIỆN SỚM:** Mở ở Ngày 2 làm lộ rõ hình & tên **Corgi** và **Capybara** dù ở tab Khách quen đang giấu bóng đen `❓ ???` ([tales-view.js:23-31](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L23-L31))! |
| `[data-journal="workshop"]` ([index.html:665](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L665)) + `[data-workshop]`, `[data-workshop-pace]`, `[data-display]`, `[data-lab-sign]` ([workshop.js:192-228](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L192-L228)) | Ca chủ đề 5C (5 chuỗi, mở ở Barista Lv.25–45) | **Tab hiện từ Ngày 2 (khóa tới Lv.25!)** | Có mô tả bên trong | **HIỆN QUÁ SỚM:** Gây choáng ngợp cho người mới Ngày 2. |
| `[data-journal="projects"]` ([index.html:666](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L666)) + `[data-proj-build]`, `[data-proj-tint]`, `[data-proj-toggle]`, `[data-proj-preview]` ([projects.js:340-369](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L340-L369)) | Dự án lớn 5D (4 góc tường, 3 bước/góc, mở ở Barista Lv.30) | **Tab hiện từ Ngày 2 (khóa tới Lv.30!)** | Có hướng dẫn trong tab | **HIỆN QUÁ SỚM:** Gây choáng ngợp cho người mới Ngày 2. |
| `#btnCloseJournal` ([index.html:669](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L669)) | Quay lại màn trước | Khi mở `#journalModal` | Tự giải thích | Ổn. |

### 11. Luyện tập (`#practiceModal` & `#practiceResult`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `.practice-choice` ([game.js:2588](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2588)) | Chọn 1 món đã mở để tập pha | Ngày 3 (`PACE.v2.practice`) | Dòng `practice.rules` trên đầu modal | Ổn. |
| `#btnClosePractice` ([index.html:593](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L593)) | Đóng danh sách luyện | Ngày 3+ | Tự giải thích | Ổn. |
| `#btnRepeatPractice`, `#btnChangePractice`, `#btnFinishPractice` ([index.html:601-603](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L601-L603)) | Pha lại món này / Đổi món / Thoát luyện | Sau khi giao ly luyện | Tự giải thích | Ổn. |

### 12. Đua Điểm (`#endlessModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `#btnRetryEndless`, `#btnExitEndless` ([index.html:709-710](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L709-L710)) | Chơi lại Đua Điểm / Về màn đầu hoặc ca dở | Ngày 6 (`PACE.v2.endless`) | Tự giải thích (`rush.note` bên trên) | Ổn; chỉ cần coach mark khi nút Đua mới mở ở Ngày 6. |

### 13. Thử Thách 30 Màn (`#challengesModal` & `#challengeResultModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `[data-challenge-stage]` ([game.js:2708](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2708)) | Bắt đầu / Chơi lại từng màn 1–30 | Ngày 9 (`PACE.v2.challenges`) | Dòng `challenge.rules` + mô tả luật từng màn | Ổn; thêm coach mark khi mới mở Ngày 9 để giải thích thưởng lần đầu & 3⭐ lấy Tem 🎟️. |
| `#btnCloseChallenges`, `#btnNextChallenge`, `#btnRetryChallenge`, `#btnBackChallenges`, `#btnExitChallengeResult` ([index.html:613, 622-625](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L613)) | Điều hướng danh sách / màn tiếp / thử lại / thoát | Ngày 9+ | Tự giải thích | Ổn. |

### 14. Cài đặt (`#settingsModal`) & Hướng dẫn (`#helpModal`)

| ID / Nút (file:dòng) | Tính năng | Hiện từ ngày (v2) | Hướng dẫn hiện có | Vấn đề |
|---|---|---|---|---|
| `#btnToggleMusic`, `#btnToggleSound`, `#btnToggleMotion`, `#btnToggleLang` ([index.html:725-729](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L725-L729)) | Nhạc, SFX, Giảm chuyển động, Đổi ngôn ngữ VI/EN | Ngày 1 | Nhãn động rõ ràng | Ổn. |
| `#btnStartHelp` ([index.html:730](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L730), [game.js:7926](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7926)) | Nút Cách chơi cũ | Luôn `hidden` trong HTML | Không có | Nút thừa sau `pk-slim`, chỉ giữ lại để không vỡ script cũ (nên xác minh rồi dọn gọn nếu không test nào gọi). |
| `#btnSettingsHelp` ([index.html:731](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L731)) | Mở `#helpModal` (Cách chơi & bật bàn tay chỉ dẫn) | Ngày 1 | Nhãn chữ | Nên nhắc nhẹ trong nút/coach rằng có thể bật lại bàn tay hướng dẫn ở đây. |
| `#btnExportSave`, `#btnImportSave` ([index.html:738-739](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L738-L739)) | Xuất / Khôi phục mã lưu `BP3.` (2 chạm xem trước) | Ngày 1 | Tiêu đề + xác nhận 2 chạm | Chưa có 1 dòng ngắn giải thích dùng để chuyển tiến độ sang máy/trình duyệt khác. |
| `#btnResetSave` ([index.html:742](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L742)) | Xóa tiến độ chơi lại từ Ngày 1 (2 chạm xác nhận) | Ngày 1 | Xác nhận 2 chạm | Ổn. |
| `#btnBackToTitle`, `[data-close-modal]` ([index.html:743-744](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L743-L744)) | Về màn đầu (ẩn khi đang ở màn đầu) / Đóng | Ngày 1 | Tự giải thích | Ổn. |
| `#btnHelpPractice`, `#btnHelpGotIt` ([index.html:796-797](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L796-L797)) | Bật/tắt bàn tay chỉ dẫn cả ca / Đóng Help | Ngày 1 | 5–6 bước chữ trong `#helpModal` | Bước 4 trong `#helpModal` nhắc sẵn Đua Điểm / Mèo phụ bếp ngay cả ở Ngày 1; ổn nếu coi là tổng quan, nhưng `#btnHelpPractice` nên có nhãn rõ hơn ("Bật bàn tay hướng dẫn pha"). |

---

## B. Các lỗi nghiêm trọng kiểu "nút Dự báo"

### 1. Nút hiện sớm hơn lịch mở dần (`PACE`)
1. **`#btnForecast` (`index.html:560`, `game.js:1321`)**: Hiện ngay sáng Ngày 2 dù không nằm trong `PACE`.
2. **Tab `Hôm nay` (`[data-quest-tab="daily"]`, `index.html:679`) & toàn bộ nút Điểm danh / Nhiệm vụ ngày / Đổi Xu lấy Tem**: Hiện ngay **Ngày 1** trong `#questsModal`, dù màn đầu đã chủ đích ẩn `startToday` tới Ngày 2 và tắt chấm đỏ `daily` ở Ngày 1.
3. **`#btnExchangeTicket` (`game.js:433`)**: Cho người chơi đổi `180 🪙 → 1 🎟️` ngay từ **Ngày 1**, trong khi **Studio trang trí** (nơi duy nhất tiêu Tem 🎟️) tới **Ngày 14 / 55 ⭐** mới mở! Người mới rất dễ đốt nhầm toàn bộ tiền vốn đầu game.
4. **4 tab cuối game của Sổ quán (`journey` Lv.20, `tales` 50❤️, `workshop` Lv.25, `projects` Lv.30)** ([index.html:663-666](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L663-L666)): Đều hiện đầy đủ ngay sáng Ngày 2, biến Sổ quán thành 9 tab rối mắt ở phút thứ 3.
5. **Tab Thiết bị (`equipment`) & Trang trí (`decors`) & Chi nhánh (`branches`) trong Shop**: Đều mở toang ở Ngày 2 (dù `plan.md` từng định thiết bị cơ bản ở Ngày 4); riêng tab Trang trí hiện sẵn 5 dòng khóa (1 Studio + 4 Skin ly) làm người mới rối mắt.

### 2. Nút đang hiện nhưng bấm vào lại dẫn tới tính năng CHƯA MỞ (dead-end / "tự vả")
1. **`#goalStrip` trong ca Ngày 1** ([game.js:7598](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7598)): Hiện trên HUD Ngày 1, bấm vào gọi `openShopModal('branches')` → báo `"🔒 Cửa hàng mở từ Ngày 2"`.
2. **Nút `.practice-small` (`🧋 Luyện`) trong Sổ Công thức** ([game.js:7116](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7116)): Hiện ở Ngày 1–2, bấm vào báo `"🔒 Luyện pha mở từ Ngày 3"`.
3. **Tab `[data-book-tab="rnd"]` (`🧪 R&D`) trong Sổ Công thức** ([index.html:695](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L695)): Hiện từ Ngày 1–5, bấm vào báo `"🔒 R&D mở từ Ngày 6"`.
4. **Nút `journalLink('cards', ...)` (`💌 Album Bưu Thiếp & Mời khách`) trong tab Khách quen** ([game.js:7221](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7221)): Hiện ở Ngày 1, bấm vào báo `"🔒 Sổ quán mở từ Ngày 2"`.

### 3. Nút xuất hiện nhưng KHÔNG có hướng dẫn / bị sót chỉ dẫn mở khóa
1. **`#btnQuickRestock` (`⚡ Nhập theo gợi ý`, `game.js:1307`)**: Không có hướng dẫn nào; cộng thêm lỗi biên ví `0 🪙` + kho thiếu lại in `"✅ Kho đủ theo dự báo"`.
2. **R&D ở Ngày 6 (`u_rnd`)**: Cờ `tutorials.u_rnd` tồn tại trong `save-manager.js`, nhưng `'rnd'` **không có trong `FEATURE_BUTTONS`** ([game.js:907](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L907)) nên khi Ngày 6 tới, **không nút nào phát sáng** để báo R&D vừa mở!
3. **`#btnDayOpenShop`, `#btnRestockOpenShop`, `#btnDayJournal`**: Không nằm trong `FEATURE_BUTTONS` nên không có viền sáng hay gợi ý khi mở lần đầu.
4. **`.snack-btn` (`#snackTrayBar`, Ngày 7)**: `#pourGuide` quên không nhắc chạm bánh trước khi giao ly; không có hướng dẫn lúc bánh mở bán.
5. **`.tray-tab` (khay nước 1/2, Ngày 9+)**: Mở sau Ngày 5 (lúc bàn tay & bong bóng cơ bản đã tự tắt) nên người chơi mới mua vị thứ 6 dễ tưởng mất bình.
6. **`.mkt-card` (Quảng bá, Ngày 8)**, **`.hint-reveal-btn` (Ẩn Ý, Ngày 10)**, **Sửa máy (độ bền < 70%)**, **`#btnTrash` (Pha lại)**, **`.gift-btn` (Tặng quà 10❤️)**, **`#btnQuests`**, **`#btnRecipes`**, **`#btnShop`**, **`#btnModes`**, **`#btnStartJournal`**, **`#journeyPin` / `#btnSwapGoal`**: Tất cả đều thiếu câu hướng dẫn 1 dòng ngắn "bấm để làm gì, có lợi gì" ở lần đầu xuất hiện.

### 4. Nút thừa / rò rỉ dev / lộ spoiler
1. **`tales-view.js:23-31` lộ spoiler khách ẩn**: Tab Tri kỷ (mở ngay Ngày 2) in thẳng ảnh + tên thật của **Corgi** và **Capybara**, phá vỡ bóng đen `❓ ???` ở tab Khách quen.
2. **`[data-copy-metrics="1"]` (`journal-view.js:118`)**: Nút dev xuất JSON telemetry nằm công khai trong Sổ quán → Thống kê.
3. **`#btnStartMusic` (`index.html:25`) & `#btnStartHelp` (`index.html:730`)**: 2 nút `hidden` chết còn sót lại sau `pk-slim`.

---

## C. Thiết kế lại toàn diện

### C.1. Lịch mở khóa đề xuất cho từng nút (hồ sơ mới `v2`)

Nguyên tắc: **Ngày 1 chỉ học pha & giao ly** (tối thiểu nút, không dead-end); **từ Ngày 2 mỗi ngày mở 1–2 thứ liên kết tự nhiên**, không dồn hết vào Ngày 2; **save `legacy` hoặc đã sở hữu/đã dùng luôn mở như cũ**.

| Mốc mở | Nút / Tính năng mở mới | Ghi chú giữ nhịp "mỗi ngày một thứ" |
|---:|---|---|
| **Ngày 1** | `#btnStartPlay`, `#btnStartSettings`, `#btnSettings`, `#btnHelpPractice`, các bình nước/topping gốc, `#btnShake`, `#btnServe`, `#btnTrash`, `#btnOutOfStock` (khi thiếu hàng), `#btnQuests` (**chỉ tab Ca này**), `#btnRecipes` (**chỉ tab Công thức & Khách quen** — ẩn `.practice-small`, ẩn tab `R&D`, ẩn nút `Album Bưu thiếp`), `#goalStrip` (**không bấm sang Shop ở Ngày 1**, hoặc hiện tiến độ ngày 1 `"☕ Phục vụ 4 khách khai trương"` rồi từ Ngày 2 mới nối sang `BaristaGoals`) | 3 phút đầu tuyệt đối sạch, không một nút nào bấm vào bị báo `"🔒 mở từ Ngày..."`! |
| **Cuối Ngày 1 / Sáng Ngày 2** | **Nhập kho** (`#btnQuickRestock`, bình nước + topping, `#btnConfirmOpenDay`), **🏪 Cửa hàng** (`#btnShop`, `#btnDayOpenShop`, `#btnRestockOpenShop` — tab **Nguyên liệu: Sữa Dâu** + tab **Trang trí cơ bản** + tab **Chi nhánh**; ẩn dòng khóa Studio/Skin khỏi Ngày 2 hoặc gom thành 1 dòng ngắn), **📔 Sổ quán** (`#btnStartJournal`, `#btnDayJournal`, `#btnQuestJournal` — chỉ 5 tab cốt lõi: `Tuần`, `Huy hiệu`, `Bưu thiếp`, `Thống kê`, `Màu tường`), **Điểm danh & Nhiệm vụ Hôm nay** (`#btnStartCheckin`, `#btnStartDailyQuests`, tab `[data-quest-tab="daily"]` — **chưa hiện nút Đổi Xu lấy Tem**), nút `💌 Album Bưu thiếp` trong tab Khách quen | Ngày 2 chỉ xoay quanh: *Nhập kho (1 chạm) → Mua vị mới → Điểm danh*. Không có Dự báo, không có 4 tab endgame, không có bẫy Đổi Tem. |
| **Ngày 3** | **🎮 Chế độ → 🧋 Luyện pha** (`#btnModes`, `#btnPractice`, `.practice-small` trong Công thức), **🌦️ Thời tiết**, **📝 Khách dặn riêng**, **Tiền thuê quán** (hết miễn phí khai trương) | Ngày 3 nhẹ, mở lối tập luyện không tốn kho đúng lúc xuất hiện Khách dặn riêng. |
| **Ngày 4** | **📊 Dự báo chi tiết & tự chọn ngân sách** (`#btnForecast` → `#forecastModal`), **🍊 Trà Đào Cam** (hoặc 12⭐), **🔧 Bảo trì / Sửa máy** (hiện khi độ bền < 70%, ưu tiên sửa trước Ngày Cao Điểm) | Ngày 4 chuẩn bị hoàn hảo ngay trước Ngày Cao Điểm đầu tiên (Ngày 5). *(Thiết bị cơ bản giữ mở bán từ Ngày 2 hoặc dời sang Ngày 3/4 nếu muốn giảm tải Shop Ngày 2 — đề xuất giữ Thiết bị ở **Ngày 3** hoặc **Ngày 4**, trừ save đã mua).* |
| **Ngày 5** | **👑 Khách VIP**, **🔥 Ngày Cao Điểm đầu tiên** | Nhịp cao trào đầu tiên sau 5 phút chơi. |
| **Ngày 6** | **⚡ Đua Điểm** (`#btnStartEndless`), **🧪 R&D Signature** (mở tab `[data-book-tab="rnd"]` + gắn chấm/coach mark lên `#btnRecipes` và tab `rnd`) | Mở chế độ chơi lại ngắn & khám phá công thức bí mật. |
| **Ngày 7** | **🥐 Bánh ngọt** (mục Bánh trong Nhập kho + khay `.snack-btn` trong ca), tổng kết Tuần 1 | Thêm cơ chế upsell đơn giản. |
| **Ngày 8** | **📢 Quảng bá** (`.mkt-card` trong Nhập kho khi ví ≥ 45🪙), **🎨 Món Mix** | Tầng chiến thuật doanh thu. |
| **Ngày 9** | **🏆 Thử Thách 30 Màn** (`#btnStartChallenges`) + **Thử thách hằng ngày** (`#btnStartDailyChallenge`, `#btnDailyChallenge`), **🟣 Khoai Môn** (hoặc 30⭐), **Khay bình 1/2** (`.tray-tab` khi sở hữu ≥ 6 vị) | Nội dung trung hạn cho phiên 15–25 phút. |
| **Ngày 10** | **🕵️ Khách Ẩn Ý** (`.hint-reveal-btn`), **🐾 Mèo phụ bếp** (tab Thiết bị) | Cơ chế đoán món + tự động hóa. |
| **Ngày 12** | **🫧 Soda Biển** (hoặc 45⭐), **✨ Mẫu ly** (tab Trang trí) | Tùy biến trực quan. |
| **Ngày 13** | **🎩 Nhà phê bình** (kích hoạt HOT TREND) | Cao trào giữa game. |
| **Ngày 14** (hoặc **55⭐**) | **🎨 Studio trang trí** (`.studio-slot-btn`, 36 món) + **🎟️ Đổi Xu lấy Tem** (`#btnExchangeTicket` mở cùng Studio!) | Nút Đổi Tem chỉ xuất hiện khi người chơi thực sự có chỗ tiêu Tem. |
| **Mốc tiến độ dài hạn** | **10 ❤️**: nút Tặng quà `.gift-btn` / `.snack-gift`; **Lv.20**: tab `Hành trình`, `#journeyPin`, `#btnSwapGoal`; **Lv.25**: tab `Ca chủ đề`; **Lv.30**: tab `Dự án`; **50 ❤️** (bất kỳ khách nào): tab `Tri kỷ` (trong đó vẫn ẩn mặt khách chưa mở khóa); **Lv.47–50**: `#dayGraduation` & thẻ Tốt nghiệp | Người chơi mới không bao giờ thấy 4 tab Lv.20–50 ở Ngày 2! |

---

### C.2. Hệ thống hướng dẫn thống nhất: **Coach Mark (`CoachGuide`)**

Thay vì 6 cơ chế rời rạc như hiện tại (`.just-unlocked` không chữ + `#restockTutBox` hộp dài + bàn tay chỉ chạy trong ca + nhiều nút bỏ trống), gom tất cả hướng dẫn nút/tính năng ngoài thao tác rót cơ bản về **MỘT hệ thống Coach Mark duy nhất** song hành với `#tutPointer` / `#pourGuide` (giữ nguyên `#tutPointer` + `#pourGuide` cho nhịp pha chế 1–2 giây trong ca vì thao tác cầm-giữ cần phản hồi thời gian thực).

#### 1. Cơ chế hiển thị & UX (an toàn cho 320×568 và Poki)
- **Thành phần DOM duy nhất** trong `#gameFrame` (ngay trên `#tutPointer`, `z-index: 140`):
  ```html
  <div class="coach-bubble" id="coachBubble" role="dialog" aria-live="polite" hidden>
    <div class="coach-arrow" id="coachArrow"></div>
    <div class="coach-text" id="coachText"></div>
    <button type="button" class="coach-ok" id="btnCoachOk" data-i18n="coach.ok"></button>
  </div>
  ```
- **Không dùng backdrop chặn click!**
  - Nút mục tiêu được gắn class `.coach-target` (viền sáng + nhịp nhẹ, tôn trọng `reduced-motion`), **vẫn bấm được trực tiếp bình thường**.
  - Bong bóng `#coachBubble` gắn `pointer-events: auto` riêng cho nó (không phủ màn hình), luôn đặt **phía trên hoặc phía dưới** nút mục tiêu tùy khoảng trống trong `#gameFrame`, tự kẹp ngang `left` cách mép khung ≥ 8px, chiều rộng tối đa `260px` (vừa đẹp trong 320px).
  - **Không bao giờ che nút chính** (`#btnStartPlay`, `#btnStartNextDay`, `#btnConfirmOpenDay`, `#btnServe`) — kiểm tra giao cắt với hộp `avoid` nếu cần; nếu không còn chỗ thì đặt ngược phía.
- **Cách tắt (auto-dismiss & lưu cờ):**
  1. Bấm thẳng vào **chính nút mục tiêu** → vừa chạy chức năng của nút, vừa đánh dấu `tutorials['c_' + key] = true` (đây là trải nghiệm mượt nhất trên Poki: người chơi không bị bắt bấm thêm nút thừa!).
  2. Hoặc bấm nút nhỏ `"Đã hiểu"` (`#btnCoachOk`) / phím `Esc` → tắt bong bóng, lưu `tutorials['c_' + key] = true`, rồi tự hiện mục kế tiếp trong hàng đợi (nếu có trong cùng màn hình).
- **Quy tắc chống làm phiền trong ca (CRITICAL cho Poki):**
  - **Hàng đợi (`queue`)**: tại mọi thời điểm chỉ hiển thị **tối đa 1 bong bóng** theo độ ưu tiên (`priority`).
  - **Không bung giữa lúc khách đang đếm ngược kiên nhẫn**: trong ca đang chạy (`isSessionActive() && !modalOpen && !onStartScreen`), Coach Mark **KHÔNG** bật lên trên các nút HUD (`#btnShop`, `#btnQuests`, `#btnRecipes`, `#btnSettings`) khi khách đang chờ — chỉ hiện ở **Màn bắt đầu**, **Modal đang mở** (`#restockModal`, `#dayModal`, `#shopModal`, `#questsModal`, `#recipesModal`, `#journalModal`, `#modesModal`, `#forecastModal`, `#settingsModal`), hoặc ở **đầu ca / giữa lúc không có `#tutPointer`** cho các nút thuộc trực tiếp quầy pha mới xuất hiện lần đầu (`.snack-btn`, `.tray-tab`, `.hint-reveal-btn`, `#btnTrash` chỉ nhắc khi ly đang pha hỏng hoặc mở ở lần đầu vào ca Ngày 2). Tốt hơn nữa: khi coach mark của nút quầy pha hiện ra trong ca, **tạm dừng thanh kiên nhẫn** giống modal, hoặc chỉ hiển thị kiểu non-blocking gọn 1 dòng ở `#pourGuide` (xem phân tách rõ bên dưới).
  - **Phân tách sạch giữa 2 lớp:**
    - **Lớp 1 — Trong ca (thao tác pha chế thời gian thực)**: tiếp tục dùng `#tutPointer` + `#pourGuide` (gồm cả bổ sung dòng `"✨ Mới!"` cho **Bánh ngọt**, **Đơn Ẩn Ý**, **Khay bình 2**, và cảnh báo **Pha lại**). Không làm gián đoạn nhịp pha.
    - **Lớp 2 — Nút tính năng & Modal (`CoachGuide`)**: 1 bảng cấu hình duy nhất quản lý toàn bộ nút trên Màn đầu, Báo cáo ngày, Nhập kho, Dự báo, Shop, Nhiệm vụ, Sổ Công thức, Sổ quán, Chế độ, Cài đặt.

#### 2. Thiết kế API & Bảng cấu hình duy nhất (`COACH_MARKS`)

Đặt toàn bộ metadata vào **1 mảng cấu hình duy nhất** (ví dụ trong `js/game.js` hoặc tách nhẹ `js/coach.js` ~120 dòng để dễ test bằng `node --test`):

```js
// Một bảng duy nhất định nghĩa: id cờ, màn hình/ngữ cảnh, selector nút, ngày/điều kiện mở, khóa i18n, độ ưu tiên
const COACH_MARKS = [
  // { id, scope, target, when, textKey, priority, avoid, legacyDay, autoMarkSelectors }
  {
    id: 'quick_restock',
    scope: 'restockModal',
    target: '#btnQuickRestock',
    when: (ctx) => ctx.targetDay >= 2 && ctx.targetDay < paceDay('forecast'),
    textKey: 'coach.quickRestock',
    priority: 100,
    avoid: '#btnConfirmOpenDay',
    legacyDay: 2,
    autoMarkSelectors: ['#btnQuickRestock', '#btnBuyPlan']
  },
  {
    id: 'forecast',
    scope: 'restockModal',
    target: '#btnForecast',
    when: (ctx) => ctx.targetDay >= paceDay('forecast'),
    textKey: 'coach.forecast',
    priority: 95,
    avoid: '#btnConfirmOpenDay',
    legacyDay: 4
  },
  // ... mỗi nút 1 dòng cấu hình
];
```

**4 hàm API cốt lõi:**
1. `syncCoach(scope, ctx)`:
   - Gọi ở cuối các hàm mở/render màn hình (`showStartScreen`, `openRestockModal`, `showForecast`, `finishDay`, `openShopModal`, `openQuestsModal`, `openRecipesModal`, `renderJournal`, `openChallengesModal`, `practicePicker`, `openSettingsModal`, và sau `closeAllModals` khi về màn đầu).
   - Lọc các mục khớp `scope`, chưa có `profile.tutorials['c_' + m.id] === true`, thỏa `m.when(ctx)`, phần tử `target` tồn tại & đang hiển thị (`offsetParent !== null` và không `disabled`).
   - Sắp xếp theo `priority` giảm dần → chọn mục đầu tiên → gọi `showCoach(item, el)`. Nếu không có mục nào hợp lệ → `hideCoach()`.
2. `positionCoach()`:
   - Gọi khi hiện và khi `resize` / cuộn `.modal-box` (`scroll` listener gắn passive, throttle `requestAnimationFrame`).
   - Chuyển tọa độ `getBoundingClientRect()` về tọa độ nội bộ `#gameFrame` chia `currentFrameScale` (y hệt `updateTutorialPointer` ở [game.js:3685](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3685)).
   - Tự chọn đặt trên hay dưới sao cho nằm trọn trong khung và không đè lên `avoid`.
3. `dismissCoach(id, save = true)`:
   - Gỡ `.coach-target`, ẩn `#coachBubble`, đặt `profile.tutorials['c_' + id] = true`.
   - Chỉ gọi `saveProfile()` nếu không đang ở chế độ Luyện/Đua (giữ đúng quy tắc Luyện tập không chạm save như `testJourney` kiểm tra!).
   - Gọi lại `syncCoach(activeScope, activeCtx)` để hiện mục tiếp theo trong hàng đợi (nếu có).
4. **Tích hợp `FEATURE_GATES` + `.just-unlocked`**:
   - Giữ `tutorials.u_<key>` để tương thích ngược toàn bộ save & test cũ (`isFeatureOpen` vẫn đọc `u_<key>`).
   - Khi `CoachGuide` chỉ vào nút có gate `key` và người chơi bấm nút đó → gọi cả `dismissCoach(id)` lẫn `markUnlockSeen(key)`.

#### 3. Cách lưu & migrate save cũ (giữ schema v9, khóa `boba_paws_barista_save_v3`)
- Lưu tất cả cờ coach mark trong `profile.tutorials` với tiền tố **`c_<id>`** (boolean, mặc định `false` cho hồ sơ mới).
- Trong `SaveManager.migrateAndSanitize(raw)` ([save-manager.js:187-205](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L187-L205)):
  - Tính `isLegacy = rawTutorials.pace === 'legacy' || (rawTutorials.pace !== 'v2' && day > 1)`.
  - Với mỗi `c_<id>` có mốc `legacyDay` (hoặc điều kiện đã sở hữu/đã dùng như `ownedLiquids.length > 3`, `bestEndless > 0`, `challenges.stars`, `baristaXp`, `hearts`):
    - Nếu `typeof rawTutorials['c_' + id] === 'boolean'` → **giữ nguyên** giá trị đã lưu.
    - Ngược lại: nếu `isLegacy` **hoặc** `day > legacyDay` **hoặc** người chơi đã từng sở hữu/dùng tính năng đó → đặt `true` (coi như đã biết, **không bao giờ hiện lại hướng dẫn tân thủ cho người chơi cũ**).
    - Nếu hồ sơ mới (`day === 1`, chưa có cờ) → `false`.
- Với các nút mở theo mốc dài hạn (Lv.20, 10❤️, Lv.25, Lv.30, 50❤️): save cũ đã vượt mốc đó (ví dụ đã có `journey.stamps > 0` hoặc `day > 30`) cũng tự động `true`.
- **Không tăng `SCHEMA_VERSION`** (vẫn là `9`), không đổi `STORAGE_KEY`, mã `BP3.` hoàn toàn tương thích ngược.

---

### C.3. Bảng câu hướng dẫn cụ thể (VI + EN) cho TỪNG nút

> Nguyên tắc viết: **1 câu ngắn (≤ 14–18 từ), cấu trúc "Làm gì → Được lợi gì"**, khóa mới dạng `coach.*` (không đụng các khóa `plan.*` đã tồn tại).

| Khóa `coach.*` | Nút mục tiêu | Tiếng Việt (`vi`) | Tiếng Anh (`en`) |
|---|---|---|---|
| `coach.ok` | `#btnCoachOk` | Đã hiểu | Got it |
| `coach.quickRestock` | `#btnQuickRestock` | ⚡ Bấm 1 chạm để quán tự nhập vừa đủ nguyên liệu cho khách hôm nay. | ⚡ Tap once to auto-buy just enough stock for today's guests. |
| `coach.forecast` | `#btnForecast` | 📊 Xem dự báo từng món và kéo thanh ngân sách để tự kiểm soát chi tiêu. | 📊 See demand per item and slide your budget to control spending. |
| `coach.budgetSlider` | `#stockBudget` | 🎚️ Kéo thanh này để giới hạn tiền nhập kho, hệ thống tự ưu tiên món dễ thiếu. | 🎚️ Slide to cap stock spend—most-needed items are bought first. |
| `coach.restockShop` | `#btnRestockOpenShop` | 🏪 Ghé Cửa hàng để mua thêm vị mới, thiết bị và trang trí vĩnh viễn. | 🏪 Visit the Shop for permanent new flavors, gear, and décor. |
| `coach.repair` | `.maint-card .shop-buy` | 🔧 Máy pha bị mòn sẽ thu hẹp vạch rót chuẩn—sửa máy để rót dễ đạt 3⭐. | 🔧 Worn gear narrows the perfect pour zone—repair it for easier 3⭐. |
| `coach.snacks` | `#restockList .snack-first-btn` | 🥐 Nhập bánh bán kèm (hết hạn cuối ngày) để kiếm thêm xu khi khách gọi! | 🥐 Stock side pastries (1-day shelf life) for bonus combo coins! |
| `coach.marketing` | `.mkt-card` | 📢 Chạy quảng bá cho ca hôm nay để kéo thêm khách và khách VIP ×1.8 xu. | 📢 Run a 1-day promo to bring more guests and ×1.8 coin VIPs. |
| `coach.dayShop` | `#btnDayOpenShop` | 🏪 Dùng xu vừa kiếm mua vị mới hoặc nâng cấp để bán ly giá cao hơn! | 🏪 Spend earned coins on new flavors or upgrades for higher payouts! |
| `coach.dayGoal` | `#btnDayNextGoal` | 🎯 Bấm thẻ mục tiêu để nhảy thẳng tới nơi mở khóa mốc tiếp theo. | 🎯 Tap your goal card to jump straight to your next milestone. |
| `coach.shop` | `#btnShop` | 🏪 Cửa hàng đã mở! Mua vị mới và nâng cấp quán vĩnh viễn tại đây. | 🏪 Shop is open! Buy new flavors and permanent upgrades here. |
| `coach.shopEquip` | `[data-shop-tab="equipment"]` | ⚙️ Nâng cấp thiết bị giúp rót dễ chuẩn hơn, tăng giá bán và giữ kho lâu hơn. | ⚙️ Upgrade gear for easier pours, higher prices, and longer shelf life. |
| `coach.shopDecor` | `[data-shop-tab="decors"]` | 🪴 Trang trí quán tăng tiền boa mỗi ly và làm đẹp quầy pha chế. | 🪴 Café décor boosts tips on every cup and brightens your counter. |
| `coach.shopBranches` | `[data-shop-tab="branches"]` | 🏬 Mở chi nhánh mới để bán giá cao hơn và đón thêm khách (tiền thuê cũng tăng). | 🏬 Expand to new branches for higher prices and more guests (higher rent too). |
| `coach.studio` | `.studio-slot-btn` | 🎨 Studio đã mở! Ghép 4/6 món cùng bộ để nhận thêm +8% Barista XP. | 🎨 Studio unlocked! Equip 4/6 items from one set for +8% Barista XP. |
| `coach.skins` | `.skin-first-btn` | ✨ Đổi mẫu ly để làm đẹp quầy và nhận thêm phần trăm tiền boa! | ✨ Equip new cup styles to look great and earn extra tips! |
| `coach.helper` | `.helper-buy-btn` | 🐾 Mèo phụ bếp tự thêm đá & topping sau khi bạn rót xong (trả lương mỗi ngày). | 🐾 Helper Cat auto-adds ice & toppings after you pour (daily wage). |
| `coach.quests` | `#btnQuests` | 🎯 Xem nhiệm vụ ca, Hạng quán và nhận thưởng Xu + Sao + XP tại đây. | 🎯 Check shift quests, Café Rank, and claim Coin, Star & XP rewards here. |
| `coach.dailyTab` | `[data-quest-tab="daily"]` | 📅 Điểm danh 7 ngày & làm nhiệm vụ hôm nay để nhận xu và Tem trang trí 🎟️. | 📅 Check in and clear daily quests for coins and Studio Tickets 🎟️. |
| `coach.checkin` | `#btnStartCheckin` | 🎁 Quà mỗi ngày! Nhận miễn phí 1 chạm—nghỉ chơi không mất chuỗi 7 ngày. | 🎁 Free daily gift! Tap to claim—missing a day never breaks your streak. |
| `coach.exchange` | `#btnExchangeTicket` | 🎟️ Đổi xu dư lấy Tem Barista để mua đồ trong Studio trang trí. | 🎟️ Trade spare coins for Tickets to unlock Studio décor. |
| `coach.recipes` | `#btnRecipes` | 📖 Tra nhanh công thức mọi món và xem danh sách Khách quen tại đây. | 📖 Look up drink recipes and check your Regulars' favorites here. |
| `coach.rnd` | `[data-book-tab="rnd"]` | 🧪 Bàn R&D đã mở! Ghép 2 vị đang có để khám phá 6 món Signature giá cao. | 🧪 R&D Lab is open! Combine 2 owned flavors to discover 6 high-value Signatures. |
| `coach.customers` | `[data-book-tab="customers"]` | ❤️ Phục vụ ngon để tăng tim khách—mở tăng boa, câu chuyện và món riêng. | ❤️ Serve great drinks to raise Hearts—unlock tips, stories & signature drinks. |
| `coach.gift` | `.gift-btn` | 🎁 Tặng quà hoặc bánh tồn kho 1 lần/ngày để tăng nhanh +2 ❤️ và +15 XP. | 🎁 Gift coins or spare pastries once a day for +2 ❤️ and +15 XP. |
| `coach.journal` | `#btnStartJournal` | 📔 Sổ quán lưu Sự kiện tuần, Huy hiệu, Bưu thiếp, Thống kê lãi và Màu tường miễn phí. | 📔 Your Journal tracks Weekly Events, Badges, Postcards, Profits & free Wall Themes. |
| `coach.themes` | `[data-journal="themes"]` | 🎨 Bạn có thể đổi màu tường & họa tiết quầy miễn phí tại đây! | 🎨 Switch your café wall colors & counter motifs for free here! |
| `coach.invite` | `.invite-btn[data-invite]` | 💌 Gửi thiệp mời để chắc chắn khách ghé ca sau—dễ sưu tập đủ bưu thiếp! | 💌 Send an invite so this guest visits next shift—great for collecting postcards! |
| `coach.modes` | `#btnModes` | 🎮 Chế độ phụ đã mở! Vào đây chơi Luyện pha, Đua Điểm hoặc Thử Thách. | 🎮 Extra Modes unlocked! Play Practice, Endless Rush, or Challenges here. |
| `coach.practice` | `#btnPractice` | 🧋 Tập pha mọi món đã mở—không tốn nguyên liệu kho, không giới hạn giờ. | 🧋 Practice any unlocked drink—zero stock used and no timer! |
| `coach.practiceBook` | `.practice-small` | 🧋 Tập pha riêng món này ngay mà không mất ca đang chơi dở. | 🧋 Practice this drink right away without losing your current shift. |
| `coach.endless` | `#btnStartEndless` | ⚡ Đua Điểm: 3 mạng, không tốn kho—phục vụ liên tiếp kiếm xu & phá kỷ lục! | ⚡ Endless Rush: 3 lives, free stock—serve fast for coins & high scores! |
| `coach.challenges` | `#btnStartChallenges` | 🏆 30 màn thử thách luật đặc biệt—đạt sao lần đầu nhận Xu, XP và Tem 🎟️. | 🏆 30 special-rule stages—earn Coins, XP & Tickets 🎟️ on first clear! |
| `coach.dailyChallenge` | `#btnStartDailyChallenge` | 🌟 Đề thử thách mới mỗi ngày—đạt từ 2⭐ nhận ngay +1 🎟️ và +40 XP! | 🌟 Fresh daily stage—score 2⭐+ once a day for +1 🎟️ and +40 XP! |
| `coach.settings` | `#btnSettings` | ⚙️ Bật/tắt nhạc, đổi ngôn ngữ, xem Cách chơi hoặc xuất mã lưu BP3 tại đây. | ⚙️ Toggle audio, switch language, reopen How to Play, or back up your save here. |
| `coach.backup` | `#btnExportSave` | 💾 Xuất mã BP3 để sao lưu hoặc chuyển tiến độ sang thiết bị khác. | 💾 Export a BP3 code to back up or move your café to another device. |
| `coach.trash` | *(nhắc trong `#pourGuide` hoặc coach khi lỡ rót sai lần đầu)* | 🗑️ Đổ bỏ ly để pha lại từ đầu (từ Ngày 2 sẽ mất lượng nước đã rót). | 🗑️ Discard and restart this cup (uses poured stock from Day 2). |
| `coach.snackTray` | *(nhắc trong `#pourGuide` dòng `✨ Mới!`)* | 🥐 Khách gọi thêm bánh! Chạm vào bánh ở khay bên trái trước khi GIAO LY. | 🥐 Guest wants a pastry! Tap the left snack tray before SERVE. |
| `coach.trayPager` | *(nhắc trong `#pourGuide` dòng `✨ Mới!`)* | 📑 Bình nước mới nằm ở Khay 2—chạm nút Khay 1 / 2 (hoặc phím [ ]) để chuyển. | 📑 Your new flavor is on Tray 2—tap Tray 1 / 2 (or [ ]) to switch. |
| `coach.mysteryHint` | *(nhắc trong `#pourGuide` dòng `✨ Mới!`)* | 🕵️ Đơn Ẩn Ý: tự đoán đúng thưởng +15 🪙, hoặc bấm Gợi ý (-5 🪙) để xem công thức. | 🕵️ Mystery Order: guess right for +15 🪙, or tap Hint (-5 🪙) to reveal. |
| `coach.journeyPin` | `#btnSwapGoal` | ⇄ Chạm nút này để đổi qua lại giữa mục tiêu Hành trình đang ghim và Mục tiêu chính. | ⇄ Tap to toggle between your pinned Journey goal and your Main Goal. |
| `coach.journeyTab` | `[data-journal="journey"]` | 🗺️ Hành trình Lv.20 đã mở! Chọn 1 thẻ mục tiêu để tích dấu và mở nhãn ly riêng. | 🗺️ Lv.20 Journey unlocked! Pick a task to earn stamps and custom cup labels. |
| `coach.talesTab` | `[data-journal="tales"]` | 📖 Truyện Tri kỷ đã mở! Hoàn thành 3 chương để nhận quà kỷ niệm trưng tại quầy. | 📖 Soulmate Tales unlocked! Clear 3 chapters for a counter keepsake. |
| `coach.workshopTab` | `[data-journal="workshop"]` | 🎭 Ca chủ đề đã mở! Hoàn thành các ca đặc biệt để mở vật phẩm trưng bày. | 🎭 Themed Shifts unlocked! Clear special rounds for showcase rewards. |
| `coach.projectsTab` | `[data-journal="projects"]` | 🏗️ Dự án Quán đã mở! Xây dần 3 bước để trang hoàng bức tường phía sau quầy. | 🏗️ Café Projects unlocked! Build 3-stage murals for your back wall. |

*(Lưu ý: các nút hoàn toàn tự giải thích như Đóng, Hủy, Chơi lại, Thoát, Bật/Tắt nhạc/SFX/Chuyển động/Ngôn ngữ, Xem QC nhận xu **không** cần bật coach mark tự động làm phiền người chơi — chỉ cần nhãn rõ ràng, tránh mệt mỏi hướng dẫn.)*

---

### C.4. Nút nên gộp / bỏ / ẩn để màn hình gọn hơn

1. **Ẩn 4 tab endgame của Sổ quán cho tới khi mở khóa** (`[data-journal="journey"]` ẩn tới Lv.20, `tales` ẩn tới khi có khách ≥ 50❤️ hoặc đã có bản ghi truyện, `workshop` ẩn tới Lv.25, `projects` ẩn tới Lv.30 — hoặc có cờ `legacy` chưa cần lộ).
   - **Tác động:** Sổ quán Ngày 2 giảm từ **9 tab** xuống **5 tab** vừa 1 hàng gọn đẹp trên 320px, đồng thời **chặn luôn lỗi lộ spoiler Corgi/Capybara** (và vẫn nên che bóng đen trong `tales-view.js` cho khách chưa đủ `reqStars`).
2. **Ẩn các nút dẫn tới tính năng chưa mở thay vì hiện rồi báo khóa:**
   - Ẩn `#btnForecast` ở Ngày 2–3 (mở Ngày 4).
   - Ẩn `[data-book-tab="rnd"]` ở Ngày 1–5 (mở Ngày 6) — khi mở Ngày 6, gắn `.just-unlocked` cho cả `#btnRecipes` và tab `rnd` (thêm `'rnd'` vào `FEATURE_BUTTONS` / logic highlight).
   - Ẩn `.practice-small` trong Công thức ở Ngày 1–2 (mở Ngày 3).
   - Ẩn `journalLink('cards', ...)` trong tab Khách quen ở Ngày 1 (mở Ngày 2).
   - Ẩn `[data-quest-tab="daily"]` ở Ngày 1 (mở Ngày 2 cùng `startToday`).
   - Ẩn `#btnExchangeTicket` trong tab Hôm nay cho tới khi Studio mở bán (`onSale('studio')` — Ngày 14 hoặc 55⭐).
   - Trong Ngày 1, `#goalStrip` chỉ hiển thị tiến độ ca khai trương (`☕ Ngày khai trương · Phục vụ X/4 khách`) và **không** gọi `openShopModal` khi bấm.
3. **Ẩn nút debug `[data-copy-metrics="1"]` khỏi người chơi thường** (`journal-view.js:118`): chỉ hiện khi URL có `?debug=1` (hoặc giữ hàm nội bộ cho dev/test) để người chơi Poki không thấy nút kỹ thuật lạ.
4. **Dọn gọn tab Trang trí Ngày 2**: Thay vì vẽ 4 dòng `pace-locked` liên tiếp cho 4 Skin ly (đẩy danh sách dài ra ở Ngày 2), gộp thành **1 dòng khóa duy nhất** `"✨ Mẫu ly (4 mẫu) · 🔒 Mở bán từ Ngày 12 / 45 ⭐"` (giống cách Studio đang gộp 36 món thành 1 dòng!).
5. **Xử lý 2 nút chết `#btnStartMusic` (`index.html:25`) và `#btnStartHelp` (`index.html:730`)**: Kiểm tra không có test ngoài phụ thuộc; nếu không dùng thì xóa hẳn khỏi HTML/JS (hoặc nếu muốn giữ Cách chơi dễ tìm ở Ngày 1 thì chỉ cần 1 nút icon `❓` nhỏ cạnh `⚙️`, nhưng theo `pk-slim` hiện màn đầu đã gọn 3 nút phụ nên giữ Cách chơi trong `⚙️` + xóa 2 nút chết `hidden` là sạch nhất).
6. **Gộp `#restockTutBox` vào hệ thống gọn hơn**: Trên 320×568, `#restockTutBox` (3 gạch đầu dòng) + `#btnQuickRestock` + coach bubble cùng xuất hiện sáng Ngày 2 sẽ khá chật. Có thể thu gọn `#restockTutBox` thành 1 hộp gấp `<details>` (hoặc giữ 2 dòng cực ngắn) và ưu tiên Coach Mark trỏ thẳng vào `#btnQuickRestock` ngay từ giây đầu tiên!

---

## D. Chia việc thành các task nhỏ, độc lập (ID `hd-*`)

> Quy tắc: làm lần lượt từng task, mỗi task độc lập và để test xanh. Không trùng các tiền tố `nk-*`, `pk-*`, `rt-*`, `ft-*`. Task `hd-core` **thay thế hoàn toàn** `nk-forecast` và `nk-tip` trong [plan.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/plan.md).

### `hd-core` · P0 · M · Khung Coach Mark + Sửa nút Dự báo (Ngày 4) + Hướng dẫn Nhập theo gợi ý
- **File:** `js/coach.js` (mới, nạp trước `game.js` trong `index.html`), `index.html`, `style.css`, `js/game.js`, `js/save-manager.js`, `js/i18n.js`, `docs/save-test.cjs`, `docs/i18n-test.cjs`, `docs/browser-test.cjs`.
- **Việc cụ thể:**
  1. Dựng `window.CoachGuide` (`COACH_MARKS`, `syncCoach`, `positionCoach`, `dismissCoach`, `hideCoach`) + DOM `#coachBubble` + CSS `.coach-bubble`, `.coach-target` (hỗ trợ 320×568, `reduced-motion`, non-blocking, tránh đè nút chính).
  2. `save-manager.js`: hỗ trợ lưu & migrate các cờ `tutorials.c_*` (giữ schema v9; save `legacy` hoặc đã qua mốc/đã dùng tự động đặt `true`).
  3. Sửa nút Dự báo: thêm `forecast` vào `PACE` (`v2: 4`, `legacy: 2`) và `PACE_MECHANICS`, ẩn `#btnForecast` khi `targetDay < paceDay('forecast')`, chặn sớm trong `showForecast()`, thêm `pace.k.forecast` để báo cáo Ngày 3 hẹn "Ngày mai".
  4. Gắn Coach Mark cho `#btnQuickRestock` (`c_quick_restock`, tắt khi bấm nút hoặc bấm `buyPlan` hoặc "Đã hiểu") và `#btnForecast` (`c_forecast`, hiện từ Ngày 4) và `#stockBudget` (`c_budget_slider`).
  5. Sửa lỗi biên `createQuickRestockCard` khi `coins === 0` & kho thiếu không in sai `"✅ Kho đủ theo dự báo"`.
- **Tiêu chí xong:** Sáng Ngày 2 (v2) không thấy `#btnForecast`, thấy bong bóng Coach Mark trỏ vào `#btnQuickRestock`, bấm nút vừa mua vừa tắt coach mark; Ngày 4 thấy `#btnForecast` kèm coach mark; save `legacy` vẫn thấy `#btnForecast` ở Ngày 2 và không thấy coach mark tân thủ.
- **Kiểm tra:**
  - `node --check js/coach.js js/game.js js/save-manager.js js/i18n.js docs/browser-test.cjs`
  - `node --test docs/save-test.cjs docs/i18n-test.cjs docs/progression-test.cjs`
  - `node docs/browser-test.cjs` (ở `390,844` và `320,568`).

### `hd-day1-clean` · P0 · S · Dọn sạch dead-end Ngày 1 & khóa lệch lịch
- **File:** `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.
- **Việc cụ thể:**
  1. `#goalStrip` ở Ngày 1 (v2): hiện tiến độ ca khai trương (`X/4 khách`), không gọi `openShopModal` khi bấm.
  2. Ẩn `.practice-small` khi `!isFeatureOpen('practice')`, ẩn `[data-book-tab="rnd"]` khi `!isFeatureOpen('rnd')`, ẩn `journalLink('cards', ...)` khi `!isFeatureOpen('journal')`, ẩn `[data-quest-tab="daily"]` khi `profile.day < 2 && !isLegacyPace()`.
  3. Ẩn `#btnExchangeTicket` khi `!onSale('studio')` (Ngày 14 / 55⭐).
  4. Thêm `'rnd'` vào cơ chế phát sáng mở khóa (khi Ngày 6 tới, `#btnRecipes` và tab `[data-book-tab="rnd"]` sáng viền tới khi bấm vào R&D).
  5. Cập nhật các assert cũ trong `testOnboarding` ([browser-test.cjs:835-855](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L835-L855)) từ "bấm nút bị khóa hiện toast" sang kiểm tra nút bị ẩn + gọi thẳng `requireFeature(...)` vẫn chặn.
- **Tiêu chí xong:** Chơi Ngày 1 (v2) bấm mọi nút nhìn thấy trên màn hình không bao giờ gặp thông báo `"🔒 mở từ Ngày..."`; Ngày 6 `#btnRecipes` phát sáng báo R&D mở.
- **Kiểm tra:**
  - `node --check js/game.js js/i18n.js docs/browser-test.cjs`
  - `node --test docs/i18n-test.cjs`
  - `node docs/browser-test.cjs`.

### `hd-shift-guides` · P1 · S · Hoàn thiện hướng dẫn trong ca (Bánh ngọt, Khay 2, Ẩn Ý, Pha lại)
- **File:** `js/game.js`, `js/save-manager.js`, `js/i18n.js`, `docs/save-test.cjs`, `docs/browser-test.cjs`.
- **Việc cụ thể:**
  1. Bổ sung `updateChecklistAndHints()` & `updateServeButton()` nhận diện `order.snack && cup.snack !== order.snack` → nhắc trong `#pourGuide` chạm khay bánh trước khi `GIAO LY`.
  2. Thêm cơ chế `"✨ Mới!"` trong `#pourGuide` (kèm cờ `tutorials.c_snack_tray`, `c_tray_pager`, `c_mystery_hint`, `c_trash`) cho lần đầu gặp: (a) đơn có Bánh ngọt (Ngày 7), (b) có Khay bình 2 khi mua vị thứ 6, (c) Đơn Ẩn Ý đầu tiên (giải thích `+15 🪙` vs nút Gợi ý `-5 🪙`), (d) lần đầu rót nhầm/đổ bỏ nhắc `#btnTrash` tốn nước từ Ngày 2.
- **Tiêu chí xong:** Gặp lần đầu từng cơ chế đều hiện dòng giải thích đúng lúc, không che ly, không lặp lại sau khi hoàn thành; save cũ quá mốc không bị hiện lại.
- **Kiểm tra:**
  - `node --check js/game.js js/save-manager.js js/i18n.js docs/browser-test.cjs`
  - `node --test docs/save-test.cjs docs/i18n-test.cjs`
  - `node docs/browser-test.cjs`.

### `hd-restock-day` · P1 · S · Coach Mark cho Nhập kho nâng cao & Báo cáo cuối ngày
- **File:** `js/coach.js`, `js/game.js`, `js/i18n.js`, `style.css`, `docs/browser-test.cjs`.
- **Việc cụ thể:**
  1. Gắn Coach Mark cho: nút Sửa máy (lần đầu máy < 70%), Bánh ngọt (Ngày 7), Quảng bá (Ngày 8), `#btnRestockOpenShop` (khi chưa xem Shop), `#btnDayOpenShop` (cuối Ngày 1), `#btnDayNextGoal` (Ngày 2+).
  2. Thêm `#btnDayOpenShop`, `#btnRestockOpenShop`, `#btnDayJournal` đồng bộ với trạng thái `u_shop` / `u_journal`.
  3. Thu gọn `#restockTutBox` để không đẩy nút chính xuống ngoài khung 320×568 khi có Coach Mark.
- **Tiêu chí xong:** Báo cáo cuối Ngày 1 và Nhập kho Ngày 2/7/8 đều giữ nút chính nhìn thấy ngay trên 320×568 không cần cuộn, mỗi tính năng mới chỉ hiện đúng 1 bong bóng ở lần đầu.
- **Kiểm tra:**
  - `node --check js/coach.js js/game.js js/i18n.js docs/browser-test.cjs`
  - `node --test docs/i18n-test.cjs`
  - `$env:VIEWPORT='320,568'; node docs/browser-test.cjs`.

### `hd-shop-quests-book` · P1 · M · Coach Mark cho Cửa hàng, Nhiệm vụ & Sổ Công thức
- **File:** `js/coach.js`, `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.
- **Việc cụ thể:**
  1. Gắn Coach Mark cho các tab Shop (`equipment`, `decors`, `branches`), Mèo phụ bếp (Ngày 10), Skin ly (Ngày 12), Studio (Ngày 14).
  2. Gộp 4 dòng khóa Skin ly ở tab Trang trí thành 1 dòng khóa gọn giống Studio (khi chưa mở bán).
  3. Gắn Coach Mark cho `#btnQuests` (khi có nhiệm vụ ca hoàn thành đầu tiên hoặc mở lần đầu), tab `daily` (Ngày 2), `#btnExchangeTicket` (khi Studio mở), `#btnRecipes`, tab `rnd` (Ngày 6), `.practice-small` (Ngày 3), tab `customers`, nút `.gift-btn` (lần đầu đạt 10 ❤️).
- **Tiêu chí xong:** Mọi nút/tab trong 3 modal này có hướng dẫn 1 câu rõ lợi ích ở lần mở đầu; tab Trang trí Ngày 2 không còn 4 dòng khóa dài.
- **Kiểm tra:**
  - `node --check js/coach.js js/game.js js/i18n.js docs/browser-test.cjs`
  - `node --test docs/i18n-test.cjs`
  - `node docs/browser-test.cjs`.

### `hd-journal-clean` · P1 · M · Thu gọn 9 tab Sổ quán, sửa spoiler Tri kỷ & Coach Mark Sổ quán
- **File:** `js/journal-view.js`, `js/tales-view.js`, `js/coach.js`, `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`, `docs/journal-test.cjs`.
- **Việc cụ thể:**
  1. Trong `openJournal` / `renderJournal`: ẩn 4 tab endgame (`journey` < Lv.20, `tales` chưa có khách ≥ 50❤️ & chưa có record, `workshop` < Lv.25, `projects` < Lv.30) trừ khi người chơi đã mở/có dữ liệu.
  2. Sửa `tales-view.js` không lộ mặt/tên khách chưa đủ `reqStars` (hiện bóng đen `❓ ???` đồng nhất với tab Khách quen).
  3. Ẩn nút dev `[data-copy-metrics="1"]` trừ khi có `?debug=1` (cập nhật test nếu có test bấm nút này).
  4. Gắn Coach Mark cho `#btnStartJournal` (Ngày 2), tab `themes` (khi mở chủ đề đầu tiên), nút `[data-invite]` (lần đầu đủ điều kiện mời), và 4 tab endgame + `#btnSwapGoal` ở đúng thời điểm mở khóa Lv.20/25/30/50❤️.
- **Tiêu chí xong:** Sổ quán Ngày 2 chỉ hiện 5 tab gọn đẹp, không lộ Corgi/Capybara, không lộ nút dev; các tab endgame hiện lại đầy đủ kèm coach mark ngay khi đạt mốc Lv/tim.
- **Kiểm tra:**
  - `node --check js/journal-view.js js/tales-view.js js/coach.js js/game.js`
  - `node --test docs/journal-test.cjs docs/tales-test.cjs docs/journey-test.cjs docs/workshop-test.cjs docs/projects-test.cjs`
  - `node docs/browser-test.cjs`.

### `hd-modes-settings` · P2 · S · Coach Mark Màn đầu, Chế độ phụ, Cài đặt & dọn nút chết
- **File:** `index.html`, `js/coach.js`, `js/game.js`, `js/i18n.js`, `docs/browser-test.cjs`.
- **Việc cụ thể:**
  1. Gắn Coach Mark cho `#btnStartCheckin` (Ngày 2), `#btnModes` + `#btnPractice` (Ngày 3), `#btnStartEndless` (Ngày 6), `#btnStartChallenges` + `#btnStartDailyChallenge` (Ngày 9), `#btnSettings` / `#btnExportSave` (khi người chơi mở Cài đặt lần đầu).
  2. Gỡ 2 nút `hidden` chết `#btnStartMusic` (`index.html:25`) và `#btnStartHelp` (`index.html:730`) cùng listener thừa (xác minh `grep` không còn file/test nào tham chiếu).
  3. Kiểm tra lại toàn bộ lượt quét `LANG=en` ở cả 3 viewport (`390,844`, `320,568`, `1366,768`) để đảm bảo không sót chữ Việt, không tràn chữ trong `#coachBubble`.
- **Tiêu chí xong:** Mọi chế độ phụ và màn đầu có hướng dẫn ngắn, không còn nút chết; quét EN sạch 0 lỗi tràn chữ.
- **Kiểm tra:**
  - `node --check js/coach.js js/game.js js/i18n.js docs/browser-test.cjs`
  - `node --test docs/*-test.cjs`
  - `node docs/audit.cjs; node docs/economy.cjs; node docs/journey-balance.cjs`
  - Chrome VI + EN ở `390,844`, `320,568`, `1366,768` và `PROBE_RETENTION=1`.

---

## E. Rủi ro cần kiểm soát

### 1. Các test sẽ vỡ (và cách phòng tránh)
- **`docs/browser-test.cjs` — `testOnboarding` ([L835-855](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L835-L855)):**
  - Hiện đang click vào `.practice-small`, `[data-book-tab="rnd"]`, `.journal-link` ở Ngày 1 và assert xuất hiện toast khóa. Khi `hd-day1-clean` ẩn các nút này ở Ngày 1, `querySelector(...).click()` sẽ ném lỗi `null` → **cần sửa test** kiểm tra nút bị ẩn/không tồn tại + gọi thẳng `requireFeature(...)` để giữ lớp bảo vệ.
- **`docs/browser-test.cjs` — `reachable(...)` ([L140-146](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L140-L146)):**
  - Dùng `document.elementFromPoint` để kiểm tra nút chính (`btnStartPlay`, `btnStartNextDay`, `btnConfirmOpenDay`) không bị che. Nếu `#coachBubble` đặt sai vị trí đè lên nút chính, test sẽ vỡ ngay → **bắt buộc** dùng cơ chế `avoid` và non-blocking (không overlay toàn màn hình).
- **`docs/browser-test.cjs` — `testPace` ([L950](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L950)):**
  - Assert `el('shopList').querySelectorAll('.pace-locked').length === CUP_SKINS.length` ở Ngày 2 (1 Studio + 4 Skin = 5). Nếu `hd-shop-quests-book` gộp 4 dòng khóa Skin thành 1 dòng thì số `.pace-locked` sẽ là `2` → **phải cập nhật assert này trong cùng task**.
- **`docs/browser-test.cjs` — lượt quét EN ([L1975-2020](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1975-L2020)):**
  - Chạy với `pace = 'legacy'` ([L127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L127)), bấm `btnForecast` ở Ngày 2 và `[data-book-tab="rnd"]` ở Ngày 3. Nhờ giữ `PACE.legacy.forecast = 2` và `PACE.legacy.rnd = 2`, lượt EN **không vỡ**; đồng thời `scan()` sẽ tự động quét mọi `#coachBubble` xem có sót tiếng Việt hay tràn chữ không!
- **`docs/browser-test.cjs` — `testJourney`, `testWorkshop`, `testTales` ([L291, 377, 437, 476, 546, 1122](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L291)):**
  - Cần kiểm tra xem trước khi bấm `[data-journal="journey"|"workshop"|"projects"|"tales"]`, các test này đã set `baristaXp` / `hearts` lên đủ Lv.20/25/30/50❤️ chưa; nếu test có bước bấm tab trước khi mở khóa để kiểm tra chữ "Khóa ở Lv.20", cần điều chỉnh test khi ẩn 4 tab endgame.
- **`docs/browser-test.cjs` — `testJourney` ([L1796](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1796)) & `practice` không chạm save ([L1875](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1875)):**
  - Khẳng định chơi Luyện pha không được ghi đè `localStorage`. `dismissCoach()` **tuyệt đối không gọi `saveProfile()`** khi `gameMode === 'practice' || gameMode === 'endless'`!
- **`docs/i18n-test.cjs`:**
  - Kiểm tra tập khóa `vi` và `en` phải khớp 100%, không rỗng → mọi khóa `coach.*` thêm mới phải có đủ cả `vi` và `en` ngay trong cùng task.
- **`docs/save-test.cjs`:**
  - Kiểm tra bảo toàn trường cũ của `barista56–60` và không tự ghi lại `localStorage` khi mới `init()`. Thêm `c_*` vào `tutorials` trong `createDefaultState()` và `migrateAndSanitize()` an toàn với mọi test này, nhưng cần thêm test mới kiểm tra migrate save cũ (`day: 12`, `day: 2`, `pace: 'legacy'`, đã có vị/skin/tim).

### 2. Rủi ro ảnh hưởng save cũ
- **Tuyệt đối không khóa lại thứ đã sở hữu / đã dùng**: mọi điều kiện ẩn tab/nút mới (như tab `daily`, `#btnExchangeTicket`, 4 tab Sổ quán, `#btnForecast`) phải kiểm tra thêm `isLegacyPace()` hoặc đã có dữ liệu/tiến độ liên quan (`profile.dailyMeta.tickets > 0`, `profile.journey.stamps > 0`, `Object.keys(profile.tales.records).length > 0`...).
- **Không làm phiền người chơi kỳ cựu**: migrate tự đánh dấu `c_* = true` với save `legacy` hoặc đã vượt mốc ngày/Lv/tim tương ứng.
- **Kích thước mã xuất `BP3.`**: khoảng ~35 cờ `c_*` ngắn gọn (~450 byte trước base64, hoặc lưu gọn dạng mảng `tutorials.seen: [...]` / bitmask thì chỉ tốn vài chục byte). **Gợi ý tối ưu:** nếu dùng `tutorials.c_<key>` boolean theo đúng quy ước `u_<key>` thì rất dễ đọc/debug (~400 byte tăng thêm là hoàn toàn nhỏ so với save ~4–6 KB hiện tại).

### 3. Rủi ro hiệu năng & bố cục (320×568)
- **Không gọi `getBoundingClientRect()` trong vòng lặp 60fps `tick()`**: `positionCoach()` chỉ chạy theo sự kiện (`syncCoach`, `resize`, `scroll` qua `requestAnimationFrame`), không bao giờ đặt trong `tick()`.
- **Cuộn modal trên 320×568**: khi người chơi cuộn `#restockModal` hoặc `#shopModal`, nút mục tiêu di chuyển theo scroll → cần lắng nghe `scroll` (capture/passive) trên `.modal-box` đang mở để cập nhật vị trí `#coachBubble`, và tự ẩn tạm nếu nút mục tiêu cuộn ra khỏi vùng nhìn thấy của modal.

### 4. Rủi ro phát hành Poki
- **3 phút đầu quyết định**: trên Poki người chơi bỏ game rất nhanh nếu bị "tường chữ" chặn tay. Coach Mark **không khóa màn hình**, chỉ dài 1 câu, biến mất ngay khi người chơi bấm nút (không ép bấm "Tiếp theo → Tiếp theo → Tiếp theo").
- **Tương tác `gameplayStart/Stop` & Quảng cáo**: Coach Mark không phải modal nên không gọi lặp `gameplayStop/Start`, không làm loạn chuỗi `PokiSDK`, và không bung đè lên `#adOverlay` khi `adBusy === true`.
- **Chiều dài chuỗi tiếng Anh**: phải chạy `LANG=en` ở `320,568` cho mọi Coach Mark mới để chắc chắn không vượt chiều cao khung và không cắt chữ.
