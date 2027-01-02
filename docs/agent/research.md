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


---

## Khảo sát lần 5 · Giữ chân người mới (giai đoạn 8), 2026-12-31

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-giuchan.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

Dưới đây là phản biện thiết kế dựa trên đối chiếu trực tiếp mã nguồn (không chỉnh sửa file nào).

---

### 1. Kiểm chứng điểm yếu Y1–Y7 trên code

- **Y1 (Ngày 2 quá tải) · Đúng, nhưng đọc thiếu 2 chỗ quan trọng:**
  - Số coach `day: 2` thực tế là **11** (10 đang bật), không phải 9: thiếu `backup` ([coach.js:68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L68)) và `trash` đang tắt ([coach.js:78](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L78)). Ngược lại, 3 coach tab Cửa hàng ([coach.js:31-36](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L31-L36)) đều có `when: (ctx) => ctx.tab === '...'` nên không tự bắn dồn trừ khi người chơi bấm từng tab; `checkin`/`settings` chỉ nổ nếu về màn đầu.
  - **Chỗ đọc thiếu lớn nhất:** không chỉ [goals.js:18-43](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L18-L43) ưu tiên Chi nhánh 2, mà thanh mục tiêu trên HUD trong `updateTopResources()` ([game.js:1880-1906](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1880-L1906)) **bỏ qua `BaristaGoals` hoàn toàn** miễn là còn `nextBranch` hoặc `nextRank`, và tự hard-code hiện Chi nhánh 2. Trong khi bấm vào `#goalStrip` ([game.js:7826-7837](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7826-L7837)) lại chạy `BaristaGoals`.

- **Y2 (Tiền thuê Ngày 3) · Đúng bản chất, nhưng đọc sai chỗ hiển thị báo cáo:**
  - Đúng: tiền thuê 22 🪙 ([recipes.js:343](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L343)), miễn 2 ngày đầu ([game.js:880-883](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L880-L883)), `addCoins` chặn âm ([game.js:1735-1738](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1735-L1738)).
  - **Đọc thiếu/sai:**
    1. Sáng Ngày 3 thực ra **đã có dòng báo giữ tiền thuê** `(giữ 22 🪙 tiền thuê)` ngay dưới nút Nhập nhanh ([game.js:1354-1371](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1354-L1371), [i18n.js:766](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L766)).
    2. Báo cáo Ngày 3 **không hiện dòng `−22 🪙` ngay trước mặt**: `#dayBreakdown` nằm bên trong `<details id="dayDetails">` mặc định **đang đóng** ([index.html:506-511](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L506-L511), [game.js:4988](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4988), [game.js:5040-5059](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5040-L5059)). Người chơi chỉ thấy tổng `Chi phí` trong `#daySummary`.

- **Y3 (Thiếu lời hẹn + Tem + lỗi nhiệm vụ) · Đúng, kèm 2 chi tiết bổ sung:**
  - Toán học 80% lỗi ở Ngày 2 đúng ([daily-meta.js:40-57](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L40-L57)): `real_vip` mở Ngày 5 ([game.js:585](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L585), [game.js:2419](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2419)); ở Ngày 3–4 xác suất dính `real_vip` bất khả thi vẫn là **50%**.
  - Lưu ý nhỏ: Tem thực tế còn dùng để tô màu Dự án ở Lv.30 ([projects.js:225-227](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L225-L227)), nhưng Studio (Ngày 14 / 55 ⭐, [game.js:596-598](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L596-L598)) vẫn là nơi tiêu sớm nhất.

- **Y4 (Thử thách ngày mở Ngày 9) · Đúng hoàn toàn:**
  - `dailyStage` dùng `MID_RECIPES`/`HARD_RECIPES`, `level: 24`, các kiểu gồm `mystery` và `vip_rush` ([challenges.js:56-77](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/challenges.js#L56-L77)), `level: 24` đẩy độ khó kiên nhẫn tương đương Ngày 8 ([game.js:2849](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2849)), thưởng chỉ là Tem + XP ([daily-meta.js:59](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L59)).

- **Y5 (Mốc cảm xúc đến muộn) · Đúng cơ chế, nhưng ước lượng "1–2 ngày đầu" là quá lạc quan:**
  - Cơ chế `tierMoments` ở 3 ❤️ và việc thẻ chỉ có chữ không có ảnh là đúng ([friendship.js:8-9, 82-91](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L8-L91), [game.js:3022-3039](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3022-L3039)).
  - **Sai nhịp thời gian:** Ngày 1 có 4 khách, Ngày 2 trung bình 4 khách ([game.js:2390-2398](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2390-L2398)), chia đều ngẫu nhiên cho 4 khách đầu và tránh lặp liên tiếp ([game.js:2498-2501](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2498-L2501)). Để **một khách** lên 3 ❤️ cần 3 ly 3⭐ cho đúng khách đó — với tỷ lệ 3⭐ ~65%, mốc này thường rơi vào **Ngày 3–5**, không phải 1–2 ngày đầu. Ngoài ra `getStory()` chặn `tier.level < 2` ([friendship.js:74-79](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L74-L79)), nên câu thoại Khách quen không xem lại được trong Sổ Khách quen.

- **Y6 (Phút 30–45) · Đúng về danh sách mục tiêu dài trong [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js), nhưng thiếu ngữ cảnh:**
  - Do [game.js:1880](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1880), toàn bộ chuỗi mục tiêu của `goals.js` thực chất chỉ bắt đầu xuất hiện trên HUD **sau khi đã mua xong Rooftop và đạt Hạng S** (~phút 17+). Quyết định chờ dữ liệu Playtest vẫn hợp lý.

- **Y7 (Bong bóng nhiều chữ) · Đúng:**
  - Coach hiện chỉ có `#coachText` + nút `#btnCoachOk`, không có icon ([index.html:821-825](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L821-L825), [coach.js:409-413](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L409-L413)).

---

### 2. Phản biện các hướng xử lý `gc-*`

| Task | Đồng ý? | Rủi ro (save cũ, test, 320×568, kinh tế) | Cách tốt hơn |
|---|---|---|---|
| `gc-quests` | **Đồng ý một phần** | - Nếu chỉ bốc lại khi *cả 3 nhiệm vụ đều 0 tiến độ*, người chơi Ngày 2 chơi xong 1 ca (nhảy `real_shifts`) sẽ bị kẹt vĩnh viễn với `real_vip` cả ngày.<br>- Đổi chữ ký `syncDate` / `generateQuestsForDate` dễ vỡ [daily-meta-test.cjs:36](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/daily-meta-test.cjs#L36), [i18n-test.cjs:112](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L112), [save-test.cjs:160](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs#L160) nếu tham số mới không optional.<br>- Giữ thưởng thuần Tem+XP vẫn không tạo động lực ngay cho người chưa mở Studio. | Thay **riêng từng nhiệm vụ không làm được có `progress === 0`**, giữ nguyên các nhiệm vụ đã có tiến độ. Giữ tham số `allowedIds` optional. Nên kèm thưởng nhỏ Xu (+20–30 🪙) cho quest hằng ngày (hoặc sửa `isShiftSpecialOrder` ở [game.js:183-185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L183-L185) để tính cả đơn đổi đá). |
| `gc-shop` | **Đồng ý, nhưng cần vá 3 chỗ** | - **Lệch HUD vs `goals.js`**: nếu không bỏ nhánh hard-code `nextBranch` trong `updateTopResources()` ([game.js:1880-1906](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1880-L1906)), HUD Ngày 2–4 vẫn ghi "Chi nhánh 2" nhưng bấm vào mở tab Nguyên liệu.<br>- **320×568 & CSS**: `.shop-tabs-4` dùng `grid-template-columns: repeat(4, 1fr)` ([style.css:2185-2188](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2185-L2188)); ẩn 3 tab sẽ để trống 75% hàng tab.<br>- **Save cũ v2**: người chơi đang ở Ngày 2–4 đã mua Thiết bị/Trang trí sẽ bị khóa tab nếu không kiểm tra `owned`.<br>- **Test vỡ**: [browser-test.cjs:1121-1143](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1121-L1143) test 3 tab ngay cuối Ngày 1; [journal-test.cjs:159](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journal-test.cjs#L159) assert mục tiêu đầu là `branch`.<br>- **Kinh tế**: Ngày 2 sau khi mua Sữa Dâu (85 🪙) là hết đồ mua trong ngày. | Thống nhất HUD dùng trực tiếp `BaristaGoals.getNextGoal()`. Đổi thanh tab Cửa hàng sang `.shop-tabs-flex` ([style.css:324-330](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L324-L330)) hoặc ẩn thanh tab khi chỉ có 1 tab. Luôn mở tab nếu `isLegacyPace()` hoặc hồ sơ đã sở hữu đồ trong tab đó. |
| `gc-rent` | **Không đồng ý phần coach trên dòng tiền thuê** | - **Hỏng trên code hiện tại**: dòng tiền thuê nằm trong `#dayBreakdown` thuộc `<details id="dayDetails">` mặc định đóng ([game.js:4988](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4988)), `CoachGuide.isElementVisible` ([coach.js:158-164](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L158-L164)) sẽ bỏ qua target ẩn -> coach **không bao giờ hiện**.<br>- Nếu ép mở `#dayDetails` sẽ phá thiết kế báo cáo gọn và làm fail `checkReport()` ([browser-test.cjs:151-159](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L151-L159)), đồng thời chật trên 320×568. | Giữ phần báo trước ở dòng "Ngày mai" của Ngày 2. Tại báo cáo Ngày 3, chỉ hiển thị ghi chú gọn ngay trên dòng **Chi phí** của `#daySummary` (vd: `Chi phí (gồm thuê 22 🪙)`) hoặc trỏ coach vào chính dòng Chi phí đó, không ép mở `<details>`. |
| `gc-comeback` | **Đồng ý mục tiêu, phản biện cách làm** | - **320×568**: `.day-body` ([index.html:503-520](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L503-L520), [style.css:3540-3548](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3540-L3548)) đã có sẵn nhiều khối xếp dọc; nhồi thêm 1 card lớn sẽ đẩy trang cuộn và có thể làm fail kiểm tra `!day-body.scrollTop` ở [browser-test.cjs:157](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L157).<br>- **Timer**: `sessionBuffer` ([game.js:1741, 6352](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6352-L6358)) chỉ là bộ đệm cộng vào `sessionSec` lũy kế toàn đời, không phải bộ đếm phiên; phải tạo biến đếm riêng trong RAM.<br>- **Động lực yếu**: ghi "để dành cho Studio" chỉ giải thích, không tạo hứng thú quay lại ngày mai khi quà Ngày 2 thật chỉ là `+1 🎟️` ([daily-meta.js:10](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L10)) đóng băng tới Ngày 14. | Đưa lời mời nhận điểm danh Ngày 1 thật (+40 🪙) thành **thanh 1 dòng gọn** ngay trong báo cáo Ngày 2 (đừng đợi tới báo cáo thứ 3/phút 8 vì người mới có thể thoát sau Ngày 2). Quan trọng hơn: thêm một khoản Xu nhỏ (+40–50 🪙) vào quà điểm danh Ngày 2 thật để lời hẹn "Mai ghé quán" có giá trị dùng ngay. |
| `gc-moment` | **Đồng ý mạnh** | - **320×568**: 4 khách đầu dùng `.png`, Corgi/Capybara dùng `.svg` ([recipes.js:78-127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L78-L127)); nếu không khóa kích thước khung tròn + `object-fit` sẽ lệch tỉ lệ. Tối đa 2 thẻ/ca ([friendship.js:82](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L82)) nên cần layout ngang gọn (`row`). | Dùng ảnh biểu cảm `expressions.star3 || img` (4 khách đầu đã có sẵn `cust_*_star3.png`) để thẻ sống động hơn ảnh idle. Đồng thời mở `getStory()` ([friendship.js:76](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L76)) từ `tier.level >= 1` để đọc lại được trong Sổ Khách quen. |
| `gc-icon` | **Đồng ý, cần chú ý kích thước** | - **320×568**: `.coach-bubble` có `max-width: 292px` ([style.css:3687](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3687)); thêm icon "lớn" bên trái rút ~35px chiều rộng chữ -> câu dài dễ rớt thêm 1–2 dòng, tăng nguy cơ kẹp mép trong `positionCoach()` ([coach.js:343-348](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L343-L348)).<br>- Nhiều target không có icon để trích (vd: `#stockBudget` là slider, `.studio-slot-tabs` là div, [coach.js:15, 41](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L15-L41)). | Khai báo trường `icon` tĩnh trong `MARKS` ([coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js)), giữ cỡ vừa (~20px) để không làm cao bong bóng trên 320×568. |

---

### 3. Đánh giá các quyết định "không làm"

- **Không dời Thử thách ngày lên sớm: Hợp lý.** Đề hiện tại khóa cứng ở `level: 24`, trộn công thức MID/HARD và luật `mystery`/`vip_rush` ([challenges.js:56-77](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/challenges.js#L56-L77)); dời lên Ngày 5 chỉ làm người mới thua oan. Tuy nhiên, về sau nên cân nhắc một hoạt động hằng ngày *nhẹ* riêng cho người mới thay vì để trống từ Ngày 2–8.
- **Không giảm tiền thuê: Hợp lý.** 22 🪙 rất nhỏ so với doanh thu Ngày 3 (~130–180 🪙), lại có `addCoins` chặn âm, gói cứu trợ miễn phí khi cạn kho ([game.js:1430-1444](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1430-L1444)) và Nhập nhanh tự giữ tiền thuê. Vấn đề là truyền thông, không phải số học.
- **Không sửa mục tiêu phút 30–45: Hợp lý.** Chưa có telemetry từ Poki Playtest thì tối ưu mù ở khúc late-game rất rủi ro. Ngoại lệ duy nhất nên làm ngay trong `gc-shop` là bỏ hard-code ở [game.js:1880](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1880) để HUD và `BaristaGoals` đồng nhất ngay từ Ngày 2.

---

### 4. Điểm yếu giữ chân bị bỏ sót (có bằng chứng trong code)

1. **Hộp "Đổi Xu lấy Tem" (`600 🪙 → 1 🎟️`) bị lộ sớm ngay Ngày 2 dù Studio mở ở Ngày 14:** [game.js:433-435](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L433-L435) bật `showExchange` ngay khi `(profile.dailyMeta.tickets || 0) > 0`. Chỉ cần hoàn thành 1 nhiệm vụ hôm nay ở Ngày 2, người mới lập tức thấy nút đổi 600 🪙 lấy 1 Tem chưa dùng được — trái với [lo-trinh-mo-khoa-va-huong-dan.md:62](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/lo-trinh-mo-khoa-va-huong-dan.md#L62) (và đang bị chốt nhầm trong [browser-test.cjs:1721-1723](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1721-L1723)).
2. **Hố trống phần thưởng ngay Ngày 2 thật (mốc D1 Retention):** `CHECKIN_REWARDS` ([daily-meta.js:8-16](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L8-L16)) cho Ngày 1 là `+40 🪙`, nhưng Ngày 2, 4, 6 chỉ trả **Tem thuần (0 Xu, 0 XP)**. Người chơi mới quay lại ngày hôm sau nhận phần thưởng bị đóng băng thêm ~12 ngày game.
3. **Luồng chơi liền mạch không đi qua Màn đầu -> bỏ sót Điểm danh:** Người chơi bấm `Nhập kho ngày mai` liên tục từ Ngày 1 → 2 → 3 sẽ không bao giờ thấy `#startToday` ([game.js:7562-7605](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7562-L7605)) hay coach `checkin` ([coach.js:46](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L46)). Nếu họ rời game sau Ngày 2 (~4–5 phút), họ rời đi mà chưa biết có hệ thống quà 7 ngày.
4. **Lệch định nghĩa "Khách dặn riêng" làm nhiệm vụ `real_special` có vẻ bị lỗi:** [game.js:3748](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3748) (`isCustomizedOrder`) gắn badge "Khách dặn riêng" cho cả đơn đổi đá (`ice !== recipe.ice`), nhưng `isShiftSpecialOrder` ([game.js:183-185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L183-L185)) chỉ đếm `isCustomMix || hasToppingMod`. Ở Ngày 3–4, phục vụ khách đổi đá có badge "Khách dặn riêng" nhưng tiến độ `real_special` không tăng.
5. **Mất save trên trình duyệt ẩn danh / chặn storage không được cảnh báo trong lúc chơi:** Trên Poki không có CrazyGames Cloud ([save-manager.js:343-345, 396-411](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L343-L411)), nên 100% phụ thuộc `localStorage`. Khi rơi về `memory`, cảnh báo chỉ hiện một dòng nhỏ ở màn đầu ([game.js:7644-7648](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7644-L7648)), còn coach `backup` ([coach.js:68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L68)) chỉ hiện nếu tự mở Cài đặt — người chơi quay lại hôm sau mất sạch dữ liệu sẽ bỏ game ngay.
6. **Không có móc chờ theo ngày thật gắn với cốt lõi vận hành quán:** Mời khách bưu thiếp, thời tiết, sự kiện tuần đều chạy theo `profile.day` (cày hết trong 1 phiên được), chỉ có `dailyMeta` chạy theo `YYYY-MM-DD`.

---

### 5. Cơ chế quay lại hằng ngày hợp với Poki (so với Papa's, Good Pizza Great Pizza, Cooking Fever...)

Trên web Poki (không push notification, không server đồng bộ, save trong trình duyệt, phiên chơi ngắn 5–15 phút), cơ chế giữ chân D1–D7 hiệu quả nhất là **lợi ích tiêu dùng ngay + nội dung biến hóa theo lịch thật (client-side `YYYY-MM-DD`)**:

1. **Quà đăng nhập "dùng ngay cho ca đầu tiên" + mốc hữu hình ngắn (học từ Cooking Fever / Good Coffee):**
   - Ngày 1–3 thật luôn kèm **Xu dùng ngay** hoặc **1 lượt nhập kho miễn phí cho ca đầu ngày** (thay vì thuần Tem đóng băng).
   - Đặt 1 phần thưởng hữu hình ở mốc ngắn (**Ngày 3 thật**: tặng 1 nắp ly/món trang trí nhỏ dùng được ngay mà không cần đợi Studio Ngày 14) để tạo hiệu ứng "còn 1–2 ngày nữa là lấy được".
2. **"Món Hot Hôm Nay" / "Khách May Mắn Hôm Nay" theo `YYYY-MM-DD` (học từ Good Pizza & Papa's Daily Specials):**
   - Dùng chính hàm hash ngày giống `dailyStage` nhưng **mở ngay từ Ngày 2**, lọc trong danh sách vị/khách người chơi *đã mở*: mỗi ngày thật chọn 1 món (+30% giá bán trong 2 ca đầu) hoặc 1 khách quen (ghé chắc chắn ca đầu và thưởng thêm Xu/❤️).
   - Chạy 100% client-side, người chơi quay lại thấy ngay sự khác biệt ở chính vòng lặp pha chế chứ không phải menu phụ.
3. **Lời hẹn có nhân vật & bối cảnh cụ thể cuối phiên (học từ Good Pizza):**
   - Thay vì chỉ báo số ("Ngày mai: +1 🎟️"), gắn lời hẹn vào nhân vật quen: *"Mai Mèo Mochi ghé sớm mang +50 🪙 & Món Hot mới"* — tạo gắn kết cảm xúc thay vì giao dịch khô.
4. **Hiệu ứng cuối tuần / theo mùa dương lịch thuần client (`new Date()`):**
   - Cuối tuần (T7–CN) tự bật **Lễ Hội Cuối Tuần** (+20% boa/XP), hoặc đổi 1 chi tiết trang trí/huy hiệu nhỏ theo tháng/mùa — rất hợp thói quen quay lại theo tuần của người chơi Poki mà không cần backend.


---

## Khảo sát lần 6 · Mục tiêu giữa game và cảnh báo mất save (giai đoạn 9), 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-giuagame.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

### 1. Đánh giá số đo & kết luận "phút 30–45 không còn trống, khoảng trống thật là Lv.12 → Lv.20"

**Kết luận tổng thể:** Đúng hướng nhưng **lập luận phóng đại khoảng trống** và có **3 chỗ đọc sai / lệch so với code thật**.

- **Đúng:** Lịch mở dần `PACE`/`SALE` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L589-L605)) thực sự đã lấp tốt phút 30–45 (Ngày 12–18 có Soda/Mẫu ly, Nhà phê bình, Studio, Lv.12 Bậc Thầy). Khoảng sau Lv.12 đúng là thiếu một vòng mục tiêu ngắn 2–4 ca ngay trong chế độ Sự nghiệp.
- **Chỗ đọc sai / lệch code:**
  1. **Đọc sai điều kiện mở Dự án 5D (`"phút 100 mua hết đồ, xu dồn không có chỗ tiêu"` — [giai-doan-9-giua-game-va-save.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-9-giua-game-va-save.md#L36-L46)):**
     - [projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L138-L147) mở Dự án (bể tiêu 320.000 🪙, bước 1 giá 15.000 🪙) ở `Lv.30` **HOẶC** `allShopDay && masterShopDay` **HOẶC** mua hết 24 món Studio xu. [journal-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L130) và [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L203-L205) cũng mở tab và đẩy Dự án lên thanh ngay khi thỏa điều kiện này. Vì vậy tại phút ~98 (Ngày 39, mua hết đồ xu), **chỗ tiêu xu đã tự mở**, không phải chờ Lv.30.
  2. **Mô phỏng [journey-balance.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L40-L108) làm méo số đo giữa game:**
     - `plan` **không kiểm tra `onSale()`** ([journey-balance.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L102-L108)), bỏ qua 12 món Studio mua bằng 🎟️ Tem, không chơi 30 màn Thử Thách, không nhận Daily Check-in / Daily Quests / Daily Challenge (làm mất hàng trăm XP thưởng và kéo dài thời gian từ Lv.12 → Lv.20 so với người chơi thật quay lại nhiều phiên).
     - Bảng [giai-doan-9-giua-game-va-save.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-9-giua-game-va-save.md#L25-L27) ghi mục tiêu trên thanh là `Thử Thách` ở Ngày 26–39 dù còn 20 món Studio xu chỉ vì trong [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L211-L243) `challenges` (6.5) đứng trước `studio` (6.8) và bot không bao giờ đánh Thử Thách; còn Ngày 44 nhảy sang `Tri kỷ` thực chất là `tale_start` trong `stageFiveNow` ([goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L338-L347)) vì bot đã chạm 50 ❤️ đầu tiên.
  3. **Bỏ sót mốc mở sớm & chi tiết nhỏ:**
     - Studio mở ở Ngày 14 **hoặc sớm hơn ở 55 ⭐** ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L601)) — người chơi 75% 3⭐ chạm 55 ⭐ cùng lúc mở Rooftop, sớm hơn Ngày 14.
     - Hành trình mở ở `Lv.20` **hoặc 1 Tri kỷ (50 ❤️)** ([journey.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L45-L46)).
     - Mốc Lv.15 trong [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L917) là **"Sao Đêm 🌟"** (bản EN là `"Starlight pour"`), không phải "Ánh sao"; còn Lv.20 trong [barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L11) có danh hiệu **Nghệ Nhân Trà Sữa 🧋**.
     - Trong 72 phút Lv.12 → Lv.20 không hề "trống trơn": người chơi vẫn nâng 10 cấp Thiết bị Bậc Thầy, mua 24 món Studio xu, mở 6 công thức riêng (25 ❤️) và đánh 30 màn Thử Thách. Thứ thiếu thật sự là **vòng lặp mục tiêu ngắn 2–4 ca có nhịp chốt ngay trong Sự nghiệp** sau khi xong Thiết bị Bậc Thầy (~phút 55–65).

---

### 2. `mt-journey` (Hành trình Lv.20 → Lv.15)

#### Mọi chỗ cần đổi để nhất quán (`file:dòng`)
- **Code logic:**
  - [journey.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L45): `level >= 20` → `>= 15` (nên export hằng `UNLOCK_LEVEL = 15` để các file khác dùng chung).
  - [journey.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L16): `levels = [20,25,...]` → **thêm `15`, giữ `20`**: `[15,20,25,30,32,35,40,45,50]`.
  - [journal-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L121): `lv >= 20` → `lv >= 15` (hoặc gọi `BaristaJourney.unlocked(profile)`).
  - [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L912): trong `isFeatureOpen('journal')`, `level >= 20` → `>= 15`.
  - [coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L68-L69): `journey_tab` và `swap_goal` đổi `lv: 20` → `lv: 15`.
- **i18n / câu chữ:**
  - [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L992) & [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2275): `trip.locked` đổi `Lv.20` → `Lv.15`.
  - [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L917) & [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2200): `rank.milestone.15` bổ sung `& Hành trình` / `& Journey` (bắt buộc giữ tiền tố `"Lv.15"` vì [progression-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L95) assert `startsWith('Lv.' + m.level)`).
  - `rank.milestone.20` ([i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L918), [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2201)) vốn chỉ ghi danh hiệu Nghệ Nhân Trà Sữa, giữ nguyên.
- **Test & tài liệu:**
  - [journey-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs#L11): `baristaXp: 10046` → `5436` (`sumTo(15)`), [L15](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs#L15) sửa tên test, [L123-L125](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs#L123-L125) kiểm tra `lv15` (`existing: true`) và `lv20` (vào danh sách `continued: true`).
  - [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L936-L937), [L1485-L1496](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1485-L1496), [L1570-L1597](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1570-L1597): đổi `xpAt(20)` → `xpAt(15)`.
  - [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2133-L2142): đổi `10045`/`10046` → `5435`/`5436`.
  - [save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs#L131): **giữ nguyên** `lv20` để khóa tương thích ngược, có thể thêm `lv15`.
  - [lo-trinh-mo-khoa-va-huong-dan.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/lo-trinh-mo-khoa-va-huong-dan.md#L37): cập nhật `Barista Lv.20` → `Lv.15`.

#### Rủi ro
- **Save cũ & `metrics.first.lv20`:** Nếu thay `20` bằng `15` trong `levels` ([journey.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L16)), `clean()` ([L29-L35](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L29-L35)) sẽ **xóa sạch `metrics.first.lv20`** của save cũ và làm gãy [save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs#L131). Giữ cả `15` và `20` sẽ an toàn tuyệt đối.
- **Coach cũ ở Lv.16–19:** Save v2 hiện tại đã lưu sẵn `c_journey_tab: false` nên vẫn thấy coach; nhưng save trước `hd-core` ở Lv.16–19 sẽ bị `seenByDefault` ([coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L103)) đánh dấu đã xem (`level > 15`) dù chưa từng mở Hành trình.
- **Phụ thuộc `graduation`/`workshop`/`tales`/`projects`:** Đều an toàn. `workshop` và `tales` độc lập; `graduation` chỉ đọc `stamps` từ Lv.46+; `projects` bước 2 của `gallery` ([projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L123)) cần `4 dấu hoặc Lv.38` nên chỉ dễ đạt sớm hơn.
- **Cân bằng XP (`journey-balance`):** Từ Lv.15 (5.436 XP) → Lv.20 (10.046 XP) cần 4.610 XP (~18 ca). Mở sớm cho thêm ~4–5 dấu = `+240–325 XP` (~5–7% đoạn đó), tổng thời gian lên Lv.50 chỉ giảm thêm ~4–6 phút (so với ~794 phút) — không phá cân bằng hay assert của [journey-balance.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L125-L128).
- **Thiếu thông báo khi lên Lv.15 & che thanh mục tiêu chính:** `awardBaristaXp` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L116-L130)) khi lên Lv.15 chỉ bắn toast nhắc lại danh hiệu Lv.12 (`Chuyên Gia Phân Tầng`), không báo mở Hành trình. Ngoài ra, ghim Hành trình ở Lv.15 sẽ **ẩn thanh mục tiêu chính** ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1798-L1800)) trong khi người chơi vẫn còn đồ Shop/Studio/Bậc Thầy để mua — phụ thuộc nhiều vào coach `swap_goal`.

#### Có mốc nào tốt hơn Lv.15 không?
- **Giữ Lv.15 là lựa chọn tốt nhất.**
  - **Lv.13 (~46p)** quá sát Lv.12 (~38p, vừa mở Bậc Thầy được 2–3 ca) và tạo mốc lẻ ngoài `MILESTONES` ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L61)).
  - **Lv.14 (~54p)** chỉ sớm hơn Lv.15 khoảng 2–3 ca (~6–8 phút) nhưng phá cấu trúc mốc tròn `12 → 15 → 20 → 25 → 30` và để mốc Lv.15 rỗng (chỉ còn hiệu ứng rót). Gộp vào Lv.15 biến mốc trang trí thành mốc cơ chế đúng lúc nhịp mua Bậc Thầy bắt đầu chững lại.

---

### 3. Đánh giá `sv-warn` và `sv-nudge`

**Nhận định:**
- **Đồng ý với `sv-warn` (và đổi `__bp_test__` → `poki_ignore_bp_test`), nhưng cần đổi cách đặt UI.** Người chơi chơi liên tục không quay lại màn đầu sẽ không bao giờ thấy `startSaveSummary` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7744-L7750)), nên báo lỗi lưu trong báo cáo ngày là cần thiết — không bị thừa với `startSaveSummary`.
- **KHÔNG đồng ý với `sv-nudge` theo thiết kế hiện tại:**
  1. **Bắn nhầm 100% người chơi đã đăng nhập Poki:** Trong bản build Poki ([build-poki.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs#L26-L32)), `hasCrazyCloud()` bị ép `return false` nên `storageMode` **luôn là `'local'`** kể cả khi người chơi đã đăng nhập Poki Accounts và đang có cloud sync tự động. Hiện gợi ý "lấy mã sao lưu" cho chế độ `local` ở Ngày 7 dễ gây hoang mang rằng Poki không lưu tiến độ.
  2. **Rủi ro tràn bố cục báo cáo ngày trên 320×568:**
     - `#dayModal .day-body` ([index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L513-L534), [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3542-L3555)) vốn đã chứa: `#daySummary` + `#dayComeback` + `#dayDetails` + `#btnDayNextGoal` + `#dayUnlockNews` + tối đa 2 thẻ `.friend-moment` ([style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3679-L3687)) + `#dayJourney` (từ Lv.15).
     - Ngay tại Ngày 7, `#dayUnlockNews` đã có tin Ngày 8 (`Quảng bá, Món Mix`), `#dayComeback` có quà/lời hẹn ngày mai, và rất hay trùng thẻ `.friend-moment` (3 ❤️ / 10 ❤️). Nhét thêm 1 hàng cảnh báo + nút sẽ đẩy nội dung xuống dưới vùng cuộn trên khung 740–763px (320×568).
     - Với `sv-warn` hiện ở **mọi báo cáo**, khi kết hợp `#dayJourney` (3 thẻ) từ Lv.15 trở đi, báo cáo ngày sẽ rất chật.
  3. **Trùng & lệch quy ước với `CoachGuide`:**
     - Đã có coach `backup` ([coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L66)). Nếu người chơi đã tự xuất mã BP3 trước Ngày 7 (tức `c_backup === true`), `sv-nudge` vẫn hiện là thừa.
     - Dùng cờ `tutorials.c_backup_nudge` mà không khai báo trong `CoachGuide.MARKS` ([coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L8-L77)) thì `seenByDefault` không xử lý cho save cũ đã qua Ngày 7 (`migrateCoachFlags` ở [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L35-L48) giữ nguyên nếu có, nhưng không sinh mặc định `true` cho save cũ Ngày 50).
  4. **Lưu ý kỹ thuật khi bấm nút từ báo cáo ngày:** `openSettingsModal()` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7771)) không gọi `closeAllModals()`, nên nếu gọi trực tiếp từ `#dayModal` sẽ chồng 2 overlay (cần `closeAllModals()` trước; khi đóng Settings, `restoreUnderlyingModal()` ở [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8050-L8055) sẽ tự mở lại `#dayModal`).

#### Cách tốt hơn
- **`sv-warn` (chỉ khi `mode === 'memory' || localError || cloudError`):**
  - Tái sử dụng **1 dòng compact** đặt ngay trên `#daySummary` (hoặc thay thế slot `#dayComeback` khi đang lỗi lưu vì giữ save quan trọng hơn quà ngày mai), dạng 1 dòng chữ + nút nhỏ `"Sao lưu"` mở Cài đặt (đóng `#dayModal` trước để không chồng modal) — tránh tăng thêm 1 khối riêng đè `.friend-moment` và `#dayJourney`.
  - Bổ sung chấm cảnh báo `⚠️` nhỏ trên nút `⚙️` (`#btnSettings`, `#btnStartSettings`) chừng nào còn lỗi ghi.
- **Thay `sv-nudge` bằng 1 trong 2 phương án ít làm phiền hơn:**
  - Nếu vẫn giữ gợi ý Ngày 7: **chỉ hiện 1 lần** khi `day === 7` (không dùng `>= 7` để khỏi bật trên save legacy), **bỏ qua nếu `tutorials.c_backup === true`**, không hiện cùng báo cáo đang có `.friend-moment` hoặc `#dayComeback` đang hiện (nhường sang ngày kế tiếp để không phá 320×568), và viết câu trung lập (*"Muốn chơi trên máy khác? Tạo mã BP3 trong Cài đặt"*) thay vì ám chỉ game không tự lưu.
  - Đổi tên cờ thành không đụng tiền tố `c_` của `MARKS` (hoặc đăng ký hẳn vào `MARKS` nếu muốn `seenByDefault` tự xử lý).

---

### 4. Điểm còn bỏ sót về mất save trên Poki (có bằng chứng trong code/tài liệu)

1. **Nhiều khóa phụ trong `localStorage` vẫn KHÔNG có tiền tố `poki_ignore`:**
   - Tài liệu [giai-doan-9-giua-game-va-save.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-9-giua-game-va-save.md#L64-L72) chỉ xử lý `__bp_test__`, nhưng [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L445-L446) (`_pre_journal`, `_pre_v9`), [L535](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L535) (`_before_import`) và khóa cũ `boba_paws_barista_save_v1` ([L14](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L14)) đều không có tiền tố `poki_ignore`, nên vẫn bị Poki Accounts đồng bộ lên cloud và ăn vào hạn mức 1MB gzip.
2. **Mất save "âm thầm" khi `localOk === true` (Safari ITP / ẩn danh / WebView / khách chưa đăng nhập Poki):**
   - [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L409-L414) chỉ thử ghi 1 byte `'1'` rồi xóa. Trong chế độ ẩn danh, in-app WebView, hoặc cross-origin iframe trên Safari (WebKit ITP xóa storage sau 7 ngày không tương tác trực tiếp với origin iframe), `localStorage.setItem` **vẫn thành công** → `mode === 'local'`, `localError === false` → cả `startSaveSummary` lẫn `sv-warn` đều **không hề cảnh báo**, người chơi vẫn mất sạch save khi đóng tab hoặc sau 7 ngày.
   - Ngoài ra, kiểm tra 1 byte lúc `init()` cũng không bắt được trường hợp quota sắp đầy (chỉ phát sinh `localError = true` khi `save()` ghi gói ~9KB ở [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L476), và giữa ca không có cảnh báo tức thì).
3. **Tần suất ghi `localStorage` rất dày giữa ca chơi:**
   - [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L54-L75) gọi `SaveManager.save()` (chạy `migrateAndSanitize` + `JSON.stringify` + FNV-1a + `localStorage.setItem`) ở gần như mọi thao tác nhỏ trong ca (rót xong, chạm đá, topping, giao ly — [L744](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L744), [L4057](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4057), [L4090](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4090), [L4201](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4201), [L4224](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4224), [L4761](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4761)). Trong khi tài liệu lo 1 lần ghi `__bp_test__` làm Poki thấy thay đổi, thực tế mỗi ca game ghi đè `localStorage` hàng chục lần liên tiếp.
4. **Hành vi sao chép mã BP3 trong cross-origin iframe và trên di động:**
   - [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8349-L8353) dùng `navigator.clipboard.writeText(code)`. Trong iframe Poki không cấp quyền `clipboard-write`, lệnh này thất bại và rơi về fallback `save.manual` bắt người chơi tự copy chuỗi Base64 dài hàng nghìn ký tự (~12KB ở cuối game) từ ô textarea nhỏ trên màn 320×568.
5. **UI Cài đặt trên Poki luôn hiển thị sai ngữ cảnh cloud & không có bảo vệ ghi đè 2 tab:**
   - [build-poki.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs#L26-L32) cắt sạch đường `cloud`, nên [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7788-L7789) luôn hiện `"Trình duyệt (LocalStorage)"` dù người chơi đã đăng nhập Poki Accounts.
   - [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L472-L476) ghi đè thẳng `STORAGE_KEY` không đối chiếu `updatedAt` hiện có trong `localStorage` (nếu người chơi mở 2 tab cùng lúc, tab cũ hơn vẫn ghi đè mất tiến độ tab mới).
   - Điểm tích cực có bằng chứng trong code: thứ tự khởi động ở [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8588-L8589) đã chờ `GameSDK.init()` hoàn tất trước khi gọi `SaveManager.init()`, đúng với yêu cầu nạp save của Poki Accounts (chỉ lưu ý ở [sdk.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L31-L34) nếu `PokiSDK.init()` ném lỗi thì `adBlocked = true` nhưng không tách biệt trạng thái lỗi init SDK với trạng thái chặn quảng cáo).


---

## Khảo sát lần 7 · Đoạn Lv.20 → Lv.25 (giai đoạn 10), 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-lv20.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

Dưới đây là phản biện đối chiếu [giai-doan-10-lv20-25.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-10-lv20-25.md) trực tiếp với code hiện tại (không sửa file nào).

---

### 1. Số đo và kết luận có đúng với code không? Chỗ đọc sai / đọc thiếu

Kết luận chính (**Lv.20 đang là mốc rỗng, Lv.25 dồn 2 thứ, khoảng Lv.15→25 dài 125 phút không có mốc Lv mở cơ chế mới**) là **đúng**, nhưng tài liệu có **4 chỗ đọc sai hoặc thiếu** so với code:

1. **Điều kiện mở Dự án và mốc phút 98 bị sai lệch:**
   - Tài liệu ghi Dự án tự mở ở **phút 98** khi mua hết Cửa hàng + bậc thầy ([giai-doan-10-lv20-25.md:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-10-lv20-25.md#L17)).
   - **Đọc thiếu nhánh mở thứ 3:** [projects.js:145-154](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L145-L154) mở Dự án theo **3 điều kiện OR**: `Lv >= 30`, **HOẶC** `allShopDay && masterShopDay` ([journal.js:121-133](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L121-L133)), **HOẶC** sở hữu hết **24 món Studio bán bằng Xu** (không cần xong bậc thầy).
   - **Sai mốc thời gian (~phút 55–58, không phải phút 98):** Trong [journey-balance.cjs:56-61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L56-L61), 24 món Studio Xu nằm cuối danh sách mua; đối chiếu [giai-doan-9-giua-game-va-save.md:26-27](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-9-giua-game-va-save.md#L26-L27), ở **Ngày 26 (phút 62, Lv.15)** chỉ còn 20 món phải mua → `allShopDay && masterShopDay` đã đạt **trước phút 62** (khoảng Lv.14–15). Phút 98 (Ngày 39, Lv.19) là lúc mua hết cả 24 món Studio Xu.
   - Tuy mở sớm, nhưng tại Lv.15–25 người chơi chỉ xây được tối đa **4/12 bước** (`terrace` B1–B2, `photo_corner` B1–B2); 8 bước còn lại bị khóa theo Lv.32–42 hoặc số Tri kỷ ([projects.js:23-129](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L23-L129)).

2. **Điều kiện chương Tri kỷ đọc thiếu cổng kép:**
   - [tales.js:20, 29, 54-58, 75-78](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L20-L78): `levels = [1, 25, 32]` **không tự mở chương 2 khi lên Lv.25**. Để vào Ch.2 cần đồng thời: `hearts[id] >= 50` **VÀ** đã hoàn thành Ch.1 (`chapter === 1`, tốn tối thiểu 3 ca Sự nghiệp + đạt chỉ tiêu `good:8 / served:16 / excellent:8`). Tương tự, Ch.3 (Lv.32) cần xong Ch.2 (3 ca + 1 đơn pha riêng ≥2⭐ — [tales.js:97-113](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L97-L113)) và chọn khách mời đã gặp (`stars >= reqStars`, [tales.js:68-69](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L68-L69)).
   - Ngoài ra, mô phỏng [journey-balance.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs) không tặng quà (`gift`, +2 ❤️/ngày/khách), không chơi Thử Thách hay Daily Quests nên mốc 50 ❤️ (phút 112) và mốc Lv ngoài đời thực có thể lệch đáng kể so với bảng.

3. **Bảng tóm tắt thiếu chi tiết ở Lv.45 và tên món Sân Vườn:**
   - [giai-doan-10-lv20-25.md:24](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-10-lv20-25.md#L24) chỉ ghi Lv.45 là "bước đầu Tốt nghiệp", thiếu **Ca chủ đề thứ 5 (`week` · Tuần lễ Barista)** ([workshop.js:44](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L44)) và danh hiệu **Huyền Thoại Boba 👑** ([barista-xp.js:13](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L13)).
   - [giai-doan-10-lv20-25.md:54](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-10-lv20-25.md#L54) ghi "Sữa dâu" (chính xác trong [workshop.js:12](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L12) là `strawberry_boba` — Trà Sữa Dâu Trân Châu; còn có `iced_coffee` làm lựa chọn nhiễu).

4. **Những gì thật sự mở ở Lv.20 và Lv.25 trong code hiện tại:**
   - **Lv.20:** Chỉ mở danh hiệu `Nghệ Nhân Trà Sữa 🧋` ([barista-xp.js:11, 61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L11-L61)) và ghi mốc telemetry `journey.metrics.first.lv20` ([journey.js:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L17)). **Không mở cơ chế/tab/nút nào.**
   - **Lv.25:** Mở series `garden` ([workshop.js:8](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L8)), hiện tab `workshop` trong Sổ quán ([journal-view.js:124](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L124)), kích hoạt coach `workshop_tab` ([coach.js:70](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L70)), hiện nút `#dayWorkshop` cuối ngày ([game.js:6758-6765](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6758-L6765)), hiện mục tiêu `workshop` ở thanh Mục tiêu ([goals.js:358-364](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L358-L364)), mở cổng Lv cho Ch.2 Tri kỷ ([tales.js:20](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L20)), và ghi telemetry `lv25` ([journey.js:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L17)). Lưu ý `rank.milestone.25` hiện chưa hề nhắc Ch.2 Tri kỷ.

---

### 2. `lv-garden`: Mọi chỗ phải đổi & đánh giá rủi ro

#### A. Danh sách đầy đủ file:dòng phải đổi

> **Cảnh báo quan trọng:** Tài liệu nói *"Không đổi tên khóa chuỗi (`unlock.shift.25`, `goal.reward.25`)"* ([giai-doan-10-lv20-25.md:63](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-10-lv20-25.md#L63)). Nếu giữ nguyên tên khóa `.25` mà **không sửa** [goals.js:361](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L361) và [game.js:127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L127), game sẽ **in thẳng raw key `unlock.shift.20` và `goal.reward.20` ra UI**!

**Code:**
- [js/workshop.js:1, 8](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L1-L8): đổi comment `Lv.25..45` → `Lv.20..45`; đổi `garden.level: 25` → `20`; nên export thêm `FIRST_LEVEL` (ví dụ `Math.min(...Object.values(series).map(s => s.level))`) làm nguồn duy nhất.
- [js/goals.js:361](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L361): **bắt buộc đổi** `t('unlock.shift.' + next.series.level)` và `t('goal.reward.' + next.series.level)` → dùng trực tiếp `next.series.title` và `next.series.reward` (như [game.js:6764](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6764) đang làm).
- [js/game.js:122-132](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L122-L132): **bắt buộc sửa dòng 127** đang gọi `t('unlock.shift.' + unlockedTheme.level)` → dùng `unlockedTheme.title`, hoặc tốt hơn là bỏ nhánh `unlockedTheme` để ưu tiên `milestone?.text` (xem mục rủi ro bên dưới).
- [js/journal-view.js:124](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L124): đổi `lv >= 25` → `lv >= (window.BaristaWorkshop?.FIRST_LEVEL ?? 20)`.
- [js/coach.js:70](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L70): đổi `lv: 25` → `lv: window.BaristaWorkshop?.FIRST_LEVEL ?? 20` (giữ fallback `?? 20` vì [save-test.cjs:510](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs#L510) nạp `coach.js` độc lập không có `workshop.js`).
- [index.html:835-856](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L835-L856): nâng `?v=barista*` cho các file JS đã sửa (`i18n.js`, `goals.js`, `workshop.js`, `coach.js`, `journal-view.js`, `game.js`).

**i18n ([js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js) — cả `vi` và `en`):**
- [js/i18n.js:920](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L920) & [js/i18n.js:2205](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2205) (`rank.milestone.20`): bổ sung Tiệc trà Sân Vườn (bắt buộc giữ tiền tố `Lv.20` vì [progression-test.cjs:94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L94) assert `startsWith('Lv.' + m.level)`).
- [js/i18n.js:921](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L921) & [js/i18n.js:2206](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2206) (`rank.milestone.25`): đổi sang Chương 2 Tri kỷ (giữ tiền tố `Lv.25`).
- [js/i18n.js:1175](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1175) & [js/i18n.js:2460](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2460) (`ws.title`): **tài liệu quên nhắc** — đang ghi cứng `Lv.25–45`, phải sửa thành `Lv.20–45`.

**Test:**
- [docs/browser-test.cjs:977-979](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L977-L979): sửa mốc kiểm tra ẩn/hiện tab `workshop` từ `xpAt(25)` sang `xpAt(20) - 1` (ẩn) và `xpAt(20)` (hiện, vẫn ẩn `projects`).
- [docs/browser-test.cjs:1611, 1642-1648](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1611-L1648): đổi `xpAt(25)` → `xpAt(20)` để kiểm tra coach `workshop_tab` ở đúng mốc mới (và cập nhật nhãn dòng 578 `Lv.25+` → `Lv.20+`).
- Nên bổ sung test mới: (1) toast `awardBaristaXp` khi chạm Lv.20 & Lv.25 (giống [browser-test.cjs:2182](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2182)), (2) `BaristaGoals.getNextGoal` trả nhãn hợp lệ không chứa `unlock.shift.20` / `goal.reward.20` ở Lv.20, (3) `assert.equal(W.series.garden.level, 20)` trong [docs/workshop-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/workshop-test.cjs), (4) thêm `20` vào danh sách ở [docs/progression-test.cjs:90](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L90), (5) test `c_workshop_tab` tại Lv.20/21 trong [docs/save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs).
- [docs/journey-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs): **không cần đổi**.

#### B. Đánh giá các rủi ro cụ thể

- **Save cũ:** An toàn. [workshop.js:76-94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L76-L94) chỉ lưu mảng `done` và `show`, không lưu số level. Save `v2` hiện đang ở Lv.21–24 đã có `tutorials.c_workshop_tab: false` nên vẫn nhận được coach bình thường (chỉ save rất cũ chưa từng có field `c_workshop_tab` đang ở Lv.21–24 bị `seenByDefault` ở [coach.js:119](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L119) đánh `true`, nhưng tab và `#dayWorkshop` vẫn mở).
- **Workshop metrics & thứ tự series:** Không có code nào giả định các series cách đều 5 Lv. `nextOpen` ([workshop.js:99-105](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L99-L105)) và `render` ([workshop.js:186-213](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L186-L213)) chỉ phụ thuộc thứ tự khai báo (`garden` vẫn là phần tử đầu tiên với Lv.20 < 30 < 35 < 40 < 45). Hai chỗ duy nhất "ngầm" giả định khóa trùng `level` là [goals.js:361](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L361) và [game.js:127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L127).
- **`goals.js` `stageFiveNow`:** Ngoài bug raw-key dòng 361, lưu ý `stageFiveNow` nằm ở ưu tiên `6.4` ([goals.js:211](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L211)), trên Thử Thách (`6.5`), Studio (`6.8`), Huy hiệu (`7`) và Tim (`25/50 ❤️`). Từ Lv.20, nếu người chơi bỏ dở Sân Vườn, thanh Mục tiêu sẽ ghim `workshop` thay vì các mục tiêu dưới (giống hành vi hiện có ở Lv.25, chỉ đến sớm hơn).
- **Thông báo lên cấp (`unlock.theme` vs `milestone`):** Ở [game.js:122-132](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L122-L132), nhánh `unlockedTheme` thắng `milestone?.text`. Khi đưa Sân Vườn về Lv.20, toast lên Lv.20 sẽ chỉ báo mở Ca chủ đề và **nuốt mất danh hiệu Nghệ Nhân Trà Sữa** (hiện tượng tương tự đang xảy ra ở Lv.30 bị nuốt Tia rót Cầu Vồng và Lv.45 bị nuốt Huyền Thoại Boba). Vì mọi cấp mở Ca chủ đề (`20, 30, 35, 40, 45`) đều đã có mặt trong `MILESTONES`, nên ưu tiên `milestone?.text` trước (hoặc bỏ hẳn nhánh `unlockedTheme`) để hiển thị đủ nội dung mốc. Đồng thời, ở **Lv.25** toast sẽ rơi vào `rank.milestone.25` (Chương 2 Tri kỷ): câu chữ cần ghi rõ điều kiện *(khi có Tri kỷ / xong Ch.1)* để tránh người chơi chưa đủ 50 ❤️ tưởng game lỗi khi không thấy tab Truyện Tri kỷ ([journal-view.js:130](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L130)).
- **`journey.js` metrics `lv25`:** **Phải giữ nguyên** cả `20` và `25` trong `levels` ([journey.js:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L17)) vì xóa `25` sẽ làm `journey.clean` xóa dữ liệu `metrics.first.lv25` của save cũ và làm fail [journey-test.cjs:130](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs#L130).
- **Món/bánh cho Sân Vườn ở Lv.20:** **Không có rủi ro khóa/softlock.**
  - *Về kỹ thuật:* Ca chủ đề chạy qua `startPractice` với `privateOrder`, nên `getOwnedLiquidsList()` ([game.js:6599-6602](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6599-L6602)) tự cấp miễn phí đúng các vị của món, và `renderSnackTrayButtons()` ([game.js:766-795](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L766-L795)) đặt `tasting = true` cấp `∞` cả 3 loại bánh, không trừ kho (`isInventoryActive() === false`).
  - *Về trải nghiệm:* Trong `PACE.v2` / `SALE` ([game.js:591, 601-603](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L591-L603)), Dâu mở Ngày 2, Đào Cam mở Ngày 4 (hoặc 12 ⭐), Bánh mở Ngày 7 — còn Lv.20 cần 10.046 XP (thường qua Ngày 25–44), nên người chơi đã quen mọi món và bánh từ rất sớm.

---

### 3. Có phương án tốt hơn cho đoạn Lv.15 → Lv.25 không?

`lv-garden` là phương án **đúng hướng và rẻ nhất để làm trước**, nhưng xét thuần game design có 2 điểm hở ngay trong code:
1. Sân Vườn chỉ dài **4 ly miễn phí (~2–3 phút)**, không cộng XP/xu, nên chỉ tạo được một nhịp ngắn tại Lv.20 rồi đẩy khoảng cách tới series 2 (`night`, Lv.30) giãn ra **10 cấp (~164 phút)**.
2. Khi rút Sân Vườn khỏi Lv.25, **Lv.25 trở thành mốc rỗng với người chơi chưa có khách 50 ❤️ / chưa xong Ch.1** (vì Ch.2 bị khóa kép bởi [tales.js:54-58](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L54-L58) và tab `tales` còn ẩn ở [journal-view.js:130](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L130)).

Hai phương án tốt hơn có cơ sở trực tiếp trong code (tùy mức độ muốn can thiệp):

- **Phương án 1 (Khuyên dùng — mở rộng nhẹ từ `lv-garden`): `lv-garden` (Lv.20) + hạ ngưỡng mở Dự án từ Lv.30 xuống Lv.25** ([projects.js:147](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L147), [journal-view.js:127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L127), [coach.js:71](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L71)):
  - *Cơ sở trong code:* Người mua đều thực tế đã mở Dự án từ ~Lv.14–15 rồi (`allShopDay && masterShopDay`), còn 2 dự án đầu (`terrace` B1–2, `photo_corner` B1–2) vốn không hề yêu cầu Lv.30 (chỉ cần 5 ca, 20 ly 3⭐, 6 bưu thiếp, 3 Signature — [projects.js:23-69](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L23-L69)), trong khi `roastery`/`gallery` vẫn tự khóa ở Lv.32/35.
  - *Lợi ích:* Lv.20 mở Sân Vườn; **Lv.25 chắc chắn mở thứ chơi được ngay cho cả người chơi chậm** (Dự án cho người chưa mở sớm + Ch.2 Tri kỷ cho người đã xong Ch.1), không dồn ở Lv.30 (Lv.30 hiện đang gánh 3 thứ: Tia rót Cầu Vồng + Ca Đêm + Dự án), và không phá gì của save cũ.

- **Phương án 2 (Nếu muốn nhịp Ca chủ đề đều 5 Lv): Dời cả chuỗi 5C xuống 1 bậc (20 / 25 / 30 / 35 / 40) thay vì chỉ dời `garden`:**
  - *Cơ sở trong code:* Ca Đêm (`night`) dùng món 3 tầng Rooftop (nhưng `workshop` mượn nguyên liệu miễn phí và Rooftop vốn mở từ ~Ngày 10–15, rất lâu trước Lv.25). Lv.45 hiện bị dồn 3 thứ (Huyền Thoại Boba + Tuần lễ Barista + bước đầu Tốt nghiệp `PREVIEW_LV=45`).
  - *Đánh đổi:* Dải Lv.20→40 rất đều (mỗi 5 Lv 1 chủ đề, Lv.25 không bao giờ rỗng), nhưng phạm vi sửa lớn hơn và `week` (Lv.40) tách khỏi lễ Tốt nghiệp (Lv.45–50) nên không gọn bằng Phương án 1.


---

## Khảo sát lần 8 · Đoạn Lv.30 → Lv.35 (giai đoạn 11), 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-lv30.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

### 1. Đối chiếu nhận định với code & các kênh báo mở khóa

**Phần đúng:**
- Lv.30 mở Ca Đêm ([workshop.js:17-18](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L17-L18)) + tia rót Cầu Vồng ([barista-xp.js:40](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L40)).
- Lv.32 mở danh hiệu Bậc Thầy Pha Chế ([barista-xp.js:12](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L12)), chương 3 Tri kỷ ([tales.js:20](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L20), cần cổng kép: khách đạt 50 ❤️ và đã xong chương 2 ở [tales.js:29,52-56](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L29-L56)), bước 1 `roastery` ([projects.js:84](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L84)).
- Lv.35 mở Ca Lab ([workshop.js:26-27](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L26-L27)) + bước 1 `gallery` ([projects.js:116](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L116)).
- Câu [rank.milestone.32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L923) và [rank.milestone.35](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L924) đúng là không nhắc Tri kỷ hay Dự án.

**Các chỗ đọc sai / hiểu nhầm trong nhận định:**
1. **"Lv.32 mở bước 3 `terrace`, Lv.35 mở bước 3 `photo_corner`" — đọc thiếu nhánh `||`:**
   - [projects.js:39](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L39): `getLevel(p) >= 32 || soulmateCount(p) >= 1`
   - [projects.js:68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L68): `getLevel(p) >= 35 || soulmateCount(p) >= 3`
   - Theo chính bảng mô phỏng của tech lead ([giai-doan-10-lv20-25.md:21-22](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-10-lv20-25.md#L21-L22)), người chơi đã có Tri kỷ đầu ở phút ~112 (~Lv.20) và đủ 6/6 Tri kỷ từ phút ~168 (~Lv.24). Do đó 2 bước này **đã mở từ rất lâu trước Lv.32/35**; mốc Lv chỉ là cổng dự phòng. Vì vậy đoạn Lv.30→35 **mỏng hơn nhận định** (không nên xem là "dày nhất").
2. **"Lv.38/42 không có trong `MILESTONES` nên lên cấp không báo gì" — sai cơ chế:**
   - [game.js:125-131](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L125-L131): khi `milestone` là `undefined`, `awardBaristaXp` **vẫn gọi `popFeedback(t('unlock.level', ...))`** = `"🎉 BARISTA Lv.38 · Bậc Thầy Pha Chế!"` ([i18n.js:435](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L435)). Tức là không im lặng, mà báo lặp lại danh hiệu cũ của Lv.32.
   - Ngoài ra ở Lv.38: chỉ `roastery` bước 3 khóa cứng Lv.38 ([projects.js:96](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L96)); còn `gallery` bước 2 là `(p.journey?.stamps || 0) >= 4 || getLevel(p) >= 38` ([projects.js:122](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L122)) nên gần như ai chơi Hành trình cũng đã vượt 4 dấu từ Lv.20.

**Ngoài thông báo lên cấp, game có báo nơi nào khác không?**
- **Chương Tri kỷ mới — CÓ 2 chỗ:**
  - Nút `#dayTale` ở Báo cáo ngày ([game.js:6745-6756](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6745-L6756)): hiện `"📚 Chuyện Tri kỷ →"` khi không đang theo truyện nào và có khách thỏa `tales.available()`.
  - Thanh Mục tiêu HUD (`#goalText`) & nút `#btnDayNextGoal`: [goals.js:334-357](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L334-L357) ưu tiên `tale_start` đứng đầu trong `stageFiveNow()` (trước cả Ca chủ đề, Thử Thách, Studio). *(Lưu ý: `#goalText` bị ẩn khi đang ghim `#journeyPin` ở [game.js:1798-1804](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1798-L1804), nhưng `#btnDayNextGoal` vẫn hiện ở Báo cáo ngày.)*
- **Bước Dự án mới có thể xây — RẤT YẾU (chỉ 1 chỗ gián tiếp và dễ bị che):**
  - **Không có nút riêng ở Báo cáo ngày** ([index.html:534-536](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L534-L536), [game.js:5113-5115](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5113-L5115) chỉ có `#dayTale`, `#dayWorkshop`, `#dayGraduation`).
  - **Không có chấm đỏ / badge** trên tab Dự án; coach `projects_tab` ([coach.js:71](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L71)) chỉ chạy 1 lần lúc mở tab lần đầu (Lv.25).
  - Kênh duy nhất là `projectGoal(profile, true)` ở **cuối cùng** của `stageFiveNow()` ([goals.js:366-383](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L366-L383)), nên tại đúng Lv.32 (vướng `tale_start`) và Lv.35 (vướng Ca Lab `workshop`), gợi ý xây Dự án **bị che hoàn toàn** cho tới khi người chơi xử lý xong Tri kỷ và Ca chủ đề.

---

### 2. Rủi ro khi sửa mốc 32/35 & thêm 38/42 vào `MILESTONES` — và danh sách chỗ phải đổi

**Nơi dùng `MILESTONES` / `nextMilestone*`:**
- [barista-xp.js:61-71](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L61-L71): nguồn duy nhất.
- [game.js:125-126](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L125-L126): toast lên cấp `popFeedback`.
- [game.js:503](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L503): dòng phụ trong thẻ Barista XP (`questsModal`).
- [goals.js:312-316](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L312-L316): mục tiêu `barista_lv` (tính `pct = info.level / next` và label `Barista Lv.X → ...`).
- [progression-test.cjs:88-98](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L88-L98) & [browser-test.cjs:2495-2501](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2495-L2501).

**Rủi ro cần tránh:**
1. **Ràng buộc test chuỗi cứng:** [progression-test.cjs:94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L94) assert `nextMilestoneReward(lv).startsWith('Lv.' + m.level)`, và [i18n-test.cjs:14](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L14) đòi `vi` và `en` khớp 100% key. Quên tiền tố `Lv.38`/`Lv.42` hoặc thiếu bản EN sẽ fail ngay.
2. **Tràn/cắt chữ ở UI hẹp:** `#goalText` dùng `white-space: nowrap; text-overflow: ellipsis` ([style.css:155-157](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L155-L157)) kèm tiền tố `"Barista Lv.30 → "`; còn `#feedbackFloat.long` chỉ sống **1,6 giây** ([style.css:3651](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3651)). Câu `32`/`35` nếu liệt kê dài (nhất là nhồi thêm `terrace`/`photo_corner` vốn đã mở sớm nhờ Tri kỷ) sẽ vừa bị cắt cụt đuôi ở 320px/390px vừa gây hiểu nhầm cho người đã xây xong.
3. **`nextMilestoneReward` & `barista_lv` chuyển đích sang bước Dự án tùy chọn:** Từ Lv.35→37 thẻ XP và thanh `barista_lv` sẽ trỏ vào Lv.38 (bước 3 `roastery`) thay vì Ca Lễ hội Lv.40; từ Lv.40→41 trỏ vào Lv.42 (bước 3 `gallery`) thay vì Huyền Thoại Lv.45. Với người không mặn mà Dự án hoặc chưa xây bước 1–2, mốc hiển thị kém hấp dẫn hơn (và `pct = 35/38 = 92%`, `40/42 = 95%` trông gần đầy ngay lập tức — giống hiện tượng đang có ở `30/32`).
4. **`journey.js` `levels` tách rời (`[UNLOCK_LEVEL,20,25,30,32,35,40,45,50]` ở [journey.js:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L17)):** **Không nên tự ý thêm 38/42 vào `journey.js`** nếu không thật sự cần telemetry, vì save cũ đang ở Lv.40+ sẽ bị `observe(..., existing=true)` ghi ngày hiện tại vào `lv38`, làm nhiễu số liệu và buộc sửa [journey-test.cjs:129](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs#L129).

**Mọi chỗ phải đổi nếu triển khai:**
1. [js/barista-xp.js:61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L61): chèn `38`, `42` vào `MILESTONES`.
2. [js/i18n.js:923-926](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L923-L926) (VI) và [js/i18n.js:2208-2211](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2208-L2211) (EN): sửa ngắn `rank.milestone.32`, `.35`; thêm `rank.milestone.38`, `.42` (đều bắt đầu bằng `Lv.<n>`).
3. [index.html:835,838](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L835-L838): nâng `?v=` cho `i18n.js` và `barista-xp.js`.
4. [docs/progression-test.cjs:90](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L90): thêm `32, 38, 42` vào mảng assert mốc (và tùy chọn thêm test `awardBaristaXp(1)` trong [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs)).
5. *(Chỉ khi muốn đo telemetry mới sửa)* [js/journey.js:17](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L17), [index.html:843](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L843), [docs/journey-test.cjs:129](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-test.cjs#L129).

---

### 3. Vấn đề thật sự đáng sửa ở đoạn Lv.30→35 mà nhận định bỏ sót (có bằng chứng trong code)

1. **Thông báo lên cấp (`popFeedback`) bị nuốt / chôn dưới modal ở phần lớn nguồn XP lớn — sửa câu `rank.milestone.*` mà không sửa lỗi này thì người chơi vẫn không thấy:**
   - **Bị chôn sau Báo cáo ngày:** trong `finishDay()`, `awardBaristaXp` chạy ở [game.js:5038](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5038) (nhiệm vụ ca), [game.js:5047](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5047) (sự kiện tuần +80 XP), [game.js:5073](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5073) (Hành trình +60 XP) — lúc đó `dayModal` chưa mở nên `popFeedback` ([game.js:3981](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3981)) không gắn `.above-modal` (`z-index: 20`, [style.css:3512](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3512)). Ngay cùng tick, [game.js:5195](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5195) mở `#dayModal` (`z-index: 100`, [style.css:1197](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1197)), **che kín hoàn toàn toast lên cấp**.
   - **Bị ghi đè ngay trong cùng frame:** 4 chỗ gọi `awardBaristaXp` rồi vài dòng sau gọi `popFeedback` khác lên cùng 1 phần tử `#feedbackFloat` (không có hàng đợi): `claimQuest` ([game.js:319→323](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L319-L323)), nhận nhiệm vụ hằng ngày ([game.js:429→433](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L429-L433)), tặng quà ([game.js:7604→7613](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7604-L7613)), điểm danh ([game.js:7671→7676](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7671-L7676)) — và trong `serveDrink` ([game.js:4704→4740](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4704-L4740)) nếu ly đó hoàn thành nhiệm vụ `earn_coins` thì `popFeedback(t('play.quest'))` ([game.js:307](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L307)) cũng ghi đè mất toast lên cấp.

2. **Xu tích lũy vượt xa toàn bộ "bể tiêu xu" Dự án từ rất sớm (đo trực tiếp từ mô phỏng `journey-balance.cjs` + `projects.js`, 5 seed, trung vị):**
   - Tổng giá 12 bước Dự án = **320.000 🪙** ([projects.js:1](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L1)).
   - Số dư sau khi đã mua sạch Cửa hàng, Bậc thầy, 24 món Studio xu (xong trước Lv.20):
     - Lv.25: **~68k 🪙** | Lv.30: **~153k 🪙** | Lv.32: **~197k 🪙** | Lv.35: **~269k 🪙** | **Lv.38: ~353k 🪙** (đã vượt tổng 320k của cả 4 Dự án khi mới đi nửa đường thời gian tới Lv.50) | Lv.50: **~865k 🪙** (thừa ~545k 🪙).
   - Ở Lv.32 và Lv.35, người chơi mua ngay `roastery` bước 1–2 / `gallery` bước 1–2 không cần tích góp; Dự án ở đoạn này mất hẳn vai trò tạo mục tiêu kinh tế, chỉ còn chờ `STEP_WAIT` 2–3 ca ([projects.js:11](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L11)).

3. **Các bước Dự án trung gian ở Lv.32–38 có điều kiện gameplay "rỗng" (auto-pass):**
   - `roastery` bước 2 yêu cầu `served >= 100` ([projects.js:90](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L90)), nhưng tới Lv.32 người chơi đã phục vụ **~904 ly**.
   - `gallery` bước 2 yêu cầu `stamps >= 4 || Lv.38` ([projects.js:122](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L122)), nhưng tới Lv.35 đã có **~37 dấu Hành trình**.
   - Cộng với `terrace` bước 3 và `photo_corner` bước 3 đã qua nhờ Tri kỷ, các mốc Dự án không tạo ra việc làm mới mà chỉ là cổng thời gian `STEP_WAIT`.

4. **Báo cáo ngày thiếu nút nhắc Dự án sẵn sàng xây:**
   - Tri kỷ (`#dayTale`), Ca chủ đề (`#dayWorkshop`), Tốt nghiệp (`#dayGraduation`) đều có nút riêng cuối ngày ([index.html:534-536](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L534-L536)), còn Dự án không có; đồng thời bị xếp đáy trong `stageFiveNow()` ([goals.js:366](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L366)). Người chơi vừa hết 2–3 ca `STEP_WAIT` hoặc vừa chạm Lv.32/35/38/42 không hề được nhắc quay lại tab Dự án.

5. **Ca chủ đề (Ca Đêm Lv.30, Ca Lab Lv.35) và Tri kỷ không cộng XP hay xu:**
   - Cả hai chạy trong `gameMode === 'practice'` ([game.js:2739-2783,4572-4595](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4572-L4595)), bị `awardBaristaXp` chặn ở [game.js:111](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L111). Mỗi Ca chủ đề chỉ dài 4 ly (~2–3 phút), chơi xong không đóng góp gì vào chặng ~110 phút cày Lv.30→35 hay Lv.35→40; cảm giác bị tách khỏi vòng tiến độ chính. *(Thưởng một khoản XP cố định 1 lần khi xong mỗi series Ca chủ đề hoặc xong chương Tri kỷ — không lặp vô hạn — sẽ gắn trực tiếp nội dung phụ vào nhịp lên cấp.)*


---

## Khảo sát lần 9 · Đoạn Lv.35 → Lv.40 (giai đoạn 12), 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-lv35.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

### 1. Kết luận của [giai-doan-12-lv35-40.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-12-lv35-40.md) có đúng với code không?

Nhìn chung **đúng bản chất**, nhưng có **3 chỗ đọc chưa sát code / số liệu**:

1. **Nhánh báo cáo ngày dùng `report.level`, không phải `unlock.level`** ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L110-L119), [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L436-L437)):
   - Tài liệu ghi Lv.36–39 báo `"🎉 BARISTA Lv.N · Bậc Thầy Pha Chế"` (`unlock.level`). Câu đó chỉ chạy khi lên cấp **ngoài** `finishDay()` (và có dấu `!`).
   - Lên cấp phổ biến nhất là trong `finishDay()` (`inReport = true`), lúc đó chạy `report.level`: `"🎉 Lên Lv.{n} · Bậc Thầy Pha Chế"` — vẫn lặp danh hiệu cũ nên kết luận không sai, nhưng khi sửa `lv-next` phải đụng cả 2 nhánh/khóa.
2. **"Từ khoảng Lv.25, bước nào mở là mua được ngay" là chưa đúng với người chơi xây Dự án đều từ khi mở** ([projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L22-L130)):
   - Đo lại bằng mô phỏng `journey-balance.cjs` (người chơi khá, 5 seed trung vị, mua hết Shop + Master + Studio ~68,8k rồi mua Dự án ngay khi mở):
     - Đến **Lv.25**, tổng xu dư nếu chưa xây Dự án mới chỉ **~66,3k**, trong khi 6 bước đầu của Sân thượng + Góc chụp ảnh (mở dần từ Lv.19–24 nhờ mua hết Shop/Studio và 1–3 Tri kỷ) cần **160k**.
     - Khi xây dần giá x1: ở Lv.25 mới xây được **3/12 bước** (còn 11,3k), Lv.30 xây **5/12** (31,5k — chưa đủ 40k cho bước 3), Lv.32 xây **7/12** (19k — chưa đủ 25k cho bước 2 Xưởng rang).
     - Phải từ khoảng **Lv.33–35** trở đi (dư 52k ở Lv.35, 72k ở Lv.38, 175k ở Lv.42, 550k ở Lv.50) xu mới thực sự "bước nào mở là mua được ngay".
3. **"Nút `📐 Dự án` thường hiện" bỏ sót trường hợp bị ẩn trên màn nhỏ** ([index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L535-L540), [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3549-L3551)):
   - `#dayProject` đứng **cuối** trong `.day-links` (sau `#dayGraduation`, `#dayTale`, `#dayWorkshop`). Trên màn `≤360px` hoặc `≤600px`, CSS ẩn từ nút thứ 3 trở đi (`:nth-child(n+3 of :not([hidden]))`). Ở Lv.38, nếu còn Tri kỷ và Ca Bàn thử vị Lv.35 chưa xong thì `#dayProject` bị `display:none` dù đủ xu & hết chờ.
   - Ngoài ra, ở Lv.38 bước 3 Xưởng rang (`projects.js:100`) chỉ vào `readySteps()` nếu người chơi **đã xây bước 2 từ ≥3 ca trước**.

---

### 2. Phản biện `lv-next`

**Đồng ý làm**, vì giải quyết đúng cảm giác "lên cấp vô nghĩa" ở mọi khoảng đệm (không riêng 36–39), chi phí code nhỏ. Nhưng **không nên gộp câu nguyên văn từ `rank.milestone.*` + nối thêm câu Dự án một cách cơ học**.

**Chỗ phải đổi trong code:**
- [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L110-L119) (`levelNotice`): thêm nhánh non-milestone dùng `baristaXp.nextMilestone(level)` (và dọn luôn biến `theme` ở L113–116 vì mọi cấp `workshop.series` đều đã nằm trong `MILESTONES` — `unlock.theme` đang là dead code).
- [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L131-L147) (`applyBaristaXp`) và [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5071-L5144) (`finishDay`): muốn biết "lần lên cấp này làm có thêm bước Dự án xây được" phải snapshot `projects.readySteps(profile)` **trước/sau** khi cộng XP.
  - **Cạm bẫy trong `finishDay()`**: 4 chỗ cộng XP ([L5084](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5084), [L5093](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5093), [L5116](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5116), [L5120](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5120)) xen kẽ với `journal.closeDay` (tăng `days` -> giảm `waitLeft`), `addCoins` (L5098), và `journey.settle` (tăng `stamps`). Nếu so `readySteps` tại L5084 thì chưa có xu/ngày mới; nếu so đầu–cuối `finishDay()` thì lẫn cả mở do hết chờ/đủ xu. Ngoài ra, **nếu làm `lv-sink` x2/x3 thì đến Lv.38 người chơi thường chưa đủ xu/chưa xây bước 2**, nên `readySteps` sẽ **không tăng** và thông báo `"📐 Dự án có bước mới"` gần như không bao giờ bật — 2 task tự triệt tiêu nhau.
  - Trong báo cáo ngày đã có sẵn nút `#dayProject`, nên chỉ cần ghi `"📐 Dự án có bước mới"` ở thông báo nổi, hoặc tách khỏi điều kiện "đủ xu" (chỉ kiểm tra có bước nào mới **đạt điều kiện `step.check`** nhờ lên cấp: Lv.38, Lv.42).
- [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L436-L438) & [L1724-L1726](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1724-L1726): thêm khóa cho câu mốc kế (lưu ý tiếng Anh cần xử lý số ít/nhiều `1 level` vs `2 levels`, hoặc dùng câu trung tính như `Lv.{n} · {left} to Lv.{next} · {goal}` để khỏi chia số nhiều).
- [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L230-L275): kiểm tra `testLevelNotice()` (hiện assert Lv.15/16/32 là mốc nên không vỡ; [L645](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L645) gọi `levelNotice(48, 49)` trực tiếp để tự so sánh nên phải giữ chữ ký tương thích hoặc cập nhật test).

**Các rủi ro cụ thể cần chặn:**
1. **Độ dài chữ ở toast 1,6s & `#dayLevelNotice` trên 320px**:
   - Toast `.feedback-float.long` chỉ hiện **1,6s**, `max-width: 82%`, `13px` ([style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3510-L3525), [L3660](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3660)). Ở `320px` (scale `0.744` từ `DESIGN_W=430`), mỗi dòng chỉ vừa ~32–36 ký tự.
   - Đo thực tế từ [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L919-L932) & [L2207-L2220](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2207-L2220):
     - Lv.24 ghép `rank.milestone.25` dài **87 ký tự (VI) / 95 ký tự (EN)** — cộng thêm `" · 📐 Dự án có bước mới"` thành **110 / 117 ký tự** (3–4 dòng)! Người chơi **không thể đọc kịp trong 1,6s**, và trên 320×568 `#dayLevelNotice` 3–4 dòng sẽ đẩy `.day-body` tràn chiều cao (`scrollHeight > clientHeight`), làm vỡ check fit ở `browser-test.cjs`!
     - Lv.19 cũng 84ch (VI) / 77ch (EN); Lv.31 là 83ch (VI) / 79ch (EN).
   - **Cách sửa**: dùng nhãn **ngắn** cho mốc kế (hoặc rút gọn tối đa ~45–55 ký tự, không bê nguyên `rank.milestone.25` dài dòng kèm ngoặc `(khi đã xong chương 1)` vào dòng đếm ngược).
2. **Câu khi đã Lv.50**:
   - `baristaXp.nextMilestone(50)` trả về `null` ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L64-L66)). Trong gameplay bình thường `afterInfo.level > before` không đúng ở 50→50, và 49→50 vào nhánh `milestone` (vì 50 nằm trong `MILESTONES`), nhưng `levelNotice` **bắt buộc phải null-guard `const next = baristaXp.nextMilestone(level)`** (fallback về danh hiệu hoặc `rank.milestone.max`) để không crash nếu gọi trực tiếp.
3. **Khi mốc kế là Tốt nghiệp 45–50**:
   - `MILESTONES` có sẵn `[45, 46, 47, 48, 50]` ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L61)), nên trong 45–50 chỉ có duy nhất **Lv.49** là cấp không phải mốc (`nextMilestone(49)` = Lv.50, `diff = 1`, câu `Lễ Tốt Nghiệp & Cúp Huyền Thoại 🏆` khớp với `READY_LV = 49` ở [graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L8)).
   - Ở **Lv.41–44**, `nextMilestone` là Lv.45 (`"Lv.45: Huyền Thoại Boba 👑 · Tuần lễ Barista"` — chú ý dấu `:` ở VI khác `·` ở EN, và chưa nhắc tới chuỗi Tốt nghiệp bắt đầu từ Lv.45).

---

### 3. Phản biện `lv-sink` (nhân 3 giá bước Dự án)

**Khuyến nghị: KHÔNG nên nhân 3 (960k 🪙).** Nếu muốn chỉnh giá nhẹ thì tối đa **~x1,8–x2** (hoặc tăng dần theo tầng sau, không nhân đều x3), nhưng **tốt hơn là không đụng giá bước Dự án cũ mà giữ nguyên hoặc làm cách khác** — lý do có số đo trực tiếp:

#### A. Số đo mô phỏng (5 seed trung vị, trên code hiện tại)

| Kịch bản | Xong 12/12 Dự án | Tiến độ Dự án ở Lv.35 / Lv.38 / Lv.42 / Lv.50 | Xu còn ở Lv.50 |
|---|---:|---|---:|
| **Khá** (65% 3★, 10% walkout, có Hành trình) · **x1 (320k)** | **Lv.42** · Ngày 198 · **544 phút** | 9 / 11 / 12 / 12 | 550,5k |
| **Khá · x2 (640k)** | **Lv.45** · Ngày 236 · **648 phút** | 6 / 8 / 10 / 12 | 230,5k |
| **Khá · x3 (960k)** | **Lv.50** · Ngày 311 · **854 phút** *(sau Lv.50 20 ca / +54 phút!)* | 5 / 6 / 8 / **11** | 30,5k (thiếu ~90k) |
| **Khá + Influencer mỗi ngày + tặng hết quà · x3** | **Lv.50** · Ngày 261 · **740 phút** *(sau Lv.50 2 ca)* | 5 / 7 / 8 / **11** | 113,4k (thiếu ~7k) |
| **Chậm** (35% 3★, 20% walkout, không Hành trình) · **x1 (320k)** | **Lv.42** · Ngày 320 · **1.214 phút** | 9 / 11 / 12 / 12 | 801,7k |
| **Chậm · x2 (640k)** | **Lv.42** · Ngày 323 · **1.224 phút** | 8 / 9 / 11 / 12 | 481,7k |
| **Chậm · x3 (960k)** | **Lv.47** · Ngày 431 · **1.637 phút (~27 giờ)** | 6 / 7 / 9 / 12 | 161,7k |

**Nhận xét quan trọng từ số đo:**
1. **Với x3 (960k), người chơi khá vượt luôn ngưỡng thu nhập đến Lv.50 (~870k)**: họ tốt nghiệp Lv.50 ở phút **800** (Ngày 291) nhưng mới xây được **11/12 bước** và phải cày thêm **~20 ca (~54 phút) sau Lv.50** mới đủ mua bước cuối 120k.
2. **Nghịch lý người chơi chậm**: do 2★ vẫn ăn 100% giá ly ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4741)) nhưng chỉ nhận 10 XP thay vì 18+4 XP, người chơi chậm kiếm **nhiều xu hơn tại cùng một Lv** (1,12M ở Lv.50) nhưng mất **gấp >2 lần thời gian thực**. Với x3, lãi ròng ~2,3k–3,5k/ca nghĩa là 1 bước **120k = 35–50 ca (~1,5–3 giờ chơi)** chỉ để đổi lấy 1 ngôi sao vàng + nền mờ trên khung SVG 44×34px trên tường ([projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L257-L266)). Tỷ lệ công sức/phần thưởng bị gãy nặng ở game Poki.
3. **Ở Lv.25–32 vốn đang cân bằng ở x1**, nhân 3 ngay từ bước 1 (15k → 45k) bóp nghẹt đầu chuỗi: đến Lv.25 người chơi khá mới xây được đúng 1 bước (thay vì 3).

#### B. Các chỗ tiêu xu khác cuối game — có đáng kể không?
**Không.** Toàn bộ đồ mua 1 lần ngoài Dự án chỉ tốn **68.815 🪙** (mua xong hết ở ~Lv.19 / phút 103):
- Nguyên liệu `735` + Thiết bị thường `4.210` + Bậc Thầy `22.200` + Trang trí `1.200` + Chi nhánh `2.330` + Ly `5.010` + R&D `480` + **Decor Studio (24 món xu)** `32.650` ([decor-studio.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js#L23-L29); 12 món còn lại tốn 🎟️ Tem).
- Chi tiêu lặp lại đến Lv.50:
  - **Sửa máy** ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L160-L165)): ~36–45 🪙/ca → tổng **~10,9k** cả 291 ca (~1,2% tổng thu).
  - **Tặng quà** (`GIFT_COST = 80`, [friendship.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L4)): tối đa ~6,4k–9,6k cho cả 6 khách lên 50❤️, sau đó không cần tặng nữa.
  - **Mời khách** (`INVITE_COST = 70`, [journal.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L4)): <1k cả game (xong khi đủ 6 bưu thiếp).
  - **Quảng bá** (`MARKETING_PACKS`, [recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L390-L416)): gói đắt nhất 170 🪙 (+3 khách, +2 VIP, +25% giá, +20% boa) thực chất **sinh lời ròng dương và tăng XP**, không phải sink!

#### C. Ảnh hưởng save cũ, `projectGoal`, và tests vỡ nếu đổi giá
- **Save cũ**: `projects.clean()` ([projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L158-L176)) chỉ lưu `stage`, không lưu giá cũ → không lỗi dữ liệu. Nhưng người chơi đang tích xu sắp đủ 25k/40k bỗng bị tăng lên 75k/120k (và mất nút nhắc sẵn sàng) sẽ có trải nghiệm tệ. Đồng thời [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1216) và [L2504](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2504) (`proj.lockedInfo`) đang ghi cứng `15.000 / 25.000 / 40.000 🪙`, phải sửa đồng bộ.
- **`projectGoal` trong [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L294-L296), [L353-L379](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L353-L379)**:
  - Trước Lv.50, `stageFiveNow()` chỉ gọi `projectGoal(profile, true)` (`buildableOnly = true`), nên khi thiếu xu Dự án **biến mất** khỏi thanh Next Goal (không hiện thanh gom xu).
  - **Sau Lv.50** (L295), `projectGoal(profile, false)` chặn mốc `100% Complete`. Với x3, người chơi khá xong Lv.50 vẫn bị kẹt mục tiêu "thiếu ~90.000 🪙" và buộc cày thêm 20 ca sau tốt nghiệp.
- **Test sẽ vỡ nếu đổi giá:**
  - [docs/projects-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/projects-test.cjs#L20-L31) (hardcode `15000`/`25000`), [L59-L74](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/projects-test.cjs#L59-L74) (`totalSink === 320000`, số dư `85000`/`60000`/`20000`), [L116](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/projects-test.cjs#L116) (`COSTS = [15000, 25000, 40000]`), [L221](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/projects-test.cjs#L221) (`999999 - 15000`).
  - [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L196-L225) (`profile.coins = 20000` không đủ xây bước 1 x3; `50000` ở L220 không đủ bước 2 x3 nên `#dayProject` ẩn), và [L734-L747](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L734-L747) (assert `profile.coins === 35000` sau khi trừ 15k từ 50k).

#### D. Phương án tốt hơn có cơ sở trong code
Đúng như chính [giai-doan-11-lv30-35.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-11-lv30-35.md#L38) đã ghi ("rất ít người chơi Poki đi tới đây, nên chờ số liệu"): **chưa nên vội nhân 3 giá**. Nếu vẫn muốn xử lý xu dư có cơ sở trong code:
1. **Không đánh thuế bước 1–2 (Lv.25–32 vốn đang vừa túi tiền); chỉ tạo giá bậc thang dốc dần theo Dự án muộn** (hoặc giữ nguyên 4 Dự án hiện tại để khỏi phạt save cũ và không vỡ kỳ vọng), và **chỉ tăng tối đa về quanh tổng ~550k–640k (tương đương x2)** để người chơi khá xong 12/12 đúng khoảng **Lv.44–45** (trước khi bước vào Lễ Tốt nghiệp), tuyệt đối không đẩy qua Lv.50.
2. **Tốt hơn việc tăng giá: thêm tùy chọn tiêu xu tự nguyện gắn với cơ chế có sẵn**, ví dụ:
   - Mở thêm **bảng màu Dự án / hoặc quy đổi xu sang bảng màu** (hiện `selectOrBuyTint` ở [projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L216-L231) chỉ nhận 🎟️ Tem; giữ nguyên giá gốc 320k cho 12 bước nhưng cho mở thêm màu/khung cao cấp bằng xu).
   - Hoặc **bỏ qua `STEP_WAIT` (2–3 ca)** / đầu tư sự kiện cuối game bằng xu (tự nguyện, không khóa tiến độ người chơi chậm và không làm khó save cũ).

---

### 4. Điểm đáng sửa khác ở Lv.35→40 có bằng chứng trong code mà tài liệu bỏ sót

1. **Nút `#dayProject` bị CSS ẩn mất trên màn hình nhỏ (`≤360px` / `≤600px`) đúng giai đoạn Lv.35–40** ([index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L535-L540), [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3549-L3551)):
   - Khi người chơi chưa xong Tri kỷ (`#dayTale`) và Ca chủ đề (`#dayWorkshop`), nút `#dayProject` luôn là nút bị cắt đầu tiên. Trên Poki mobile/iframe nhỏ, tính năng nhắc Dự án vừa làm ở giai đoạn 11 có thể vô hình đúng lúc Lv.35/38/42.
2. **Điều kiện bước 2 Phòng tranh (`stamps >= 4 || Lv.38`, [projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L121)) cũng bị "tụt nhịp" giống `served >= 100` của Xưởng rang ([projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L94))**:
   - Từ Lv.15 đến Lv.35 người chơi đã kiếm dư 4 dấu Hành trình từ lâu, nên bước 1→2 Phòng tranh xong trong đúng 2 ca ngay tại Lv.35, để lại khoảng trống 7 cấp (Lv.35→42, ~180 phút) chỉ chờ khóa Lv. Điều kiện này nên là mốc thực tế ở tầm Lv.36–39 (ví dụ số dấu cao hơn hoặc điều kiện hành động mới) thay vì `>= 4`.
3. **Lỗi che thông báo Tốt nghiệp Lv.50 trong `finishDay()`** ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L136-L139), [L104-L108](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L104-L108), [L2664](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2664)):
   - Khi đã sửa `applyBaristaXp` cho `lv-next`, lưu ý nhánh `graduation.sync(...)` trả sớm tại L138: nếu lên Lv.50 trong `finishDay()`, `applyBranchTheme()` gọi `celebrateGraduationIfDue()` → `popFeedback(t('play.graduate'))` **trước** khi `#dayModal` mở (bị modal che mất y hệt lỗi giai đoạn 11), đồng thời không ghi `dayLevels.level` nên `#dayLevelNotice` bị trống.
4. **Dead code `unlock.theme` trong `levelNotice()`** ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L113-L116)):
   - Mọi cấp mở `workshop.series` (`20, 30, 35, 40, 45`) đều thuộc `baristaXp.MILESTONES`, nên `milestone` luôn thắng trước; có thể dọn gọn khi triển khai `lv-next`.
5. **Độ nhất quán copy mốc Lv.45 (`:` vs `·`)** ([i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L928)):
   - `rank.milestone.45` tiếng Việt dùng dấu hai chấm `"Lv.45: ..."` (và chưa nhắc bước đầu Tốt nghiệp), trong khi 20–40 và 46–50 đều dùng `" · "`. `levelNotice` đã regex `/^Lv\.\d+\s*[:·]\s*/` nên không lỗi, nhưng nên thống nhất format nếu dùng lại chuỗi này cho `lv-next`.


---

## Khảo sát lần 10 · Đoạn Lv.40 → Lv.45 (giai đoạn 13), 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-lv40.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

Dưới đây là phản biện dựa trên code hiện tại và đo mô phỏng (5 seed, hồ sơ v2, đã tính +100 XP/chương Tri kỷ, +200 XP/series Ca chủ đề của GĐ11 và `lv-steps` của GĐ12):

---

### 1. Kiểm chứng kết luận & số đo thực tế ở Lv.40–44

**Kết luận cốt lõi của [giai-doan-13-lv40-45.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-13-lv40-45.md) là đúng về trải nghiệm** (Lv.40–44 thiếu đích đến rõ ràng, hết nội dung theo mốc và hết chỗ tiêu xu sau Lv.42), nhưng có **3 chỗ đọc code / số liệu chưa chuẩn**:

- **Chép nhầm chuỗi & đánh giá sai tần suất hiển thị của thanh mục tiêu** ([giai-doan-13-lv40-45.md:25](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-13-lv40-45.md#L25)):
  - Code thực tế trong [goals.js:295-305](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L295-L305) gọi `nextMilestoneReward()` ([barista-xp.js:68-70](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L68-L70)) → in `rank.milestone.45` (`Barista Lv.4x → Lv.45: Huyền Thoại Boba 👑 · Tuần lễ Barista`, [i18n.js:1166](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1166)), không phải chuỗi `rank.next.45` (`Huyền Thoại & Tuần lễ Barista`).
  - **Quan trọng hơn:** ở Lv.40–44 người chơi **hầu như không thấy dòng `barista_lv` này**, vì nhánh ưu tiên `levelGoal(profile, 45)` chỉ chạy từ Lv.45 ([goals.js:214](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L214)), còn nhánh `levelGoal(profile, 0)` bị đẩy xuống tận [goals.js:279](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L279) — đứng **sau** 30 Màn Thử Thách 90/90⭐ ([goals.js:218](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L218)), 36/36 Studio gồm 12 món Tem = 54 🎟️ ([goals.js:235](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L235)), toàn bộ Huy hiệu kể cả Đua 10 ly ([goals.js:251](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L251)) và 6 Tri kỷ ([goals.js:266](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L266)).
- **Số phút trích từ GĐ10 (524 → 674p) là số trước khi có XP phụ của GĐ11.** Đo lại trên code hiện tại (tổng cần **13.954 XP** từ Lv.40→45: 2.623 / 2.706 / 2.790 / 2.875 / 2.960 XP):
  - **Người chơi tích cực** (làm Hành trình + Tri kỷ + Ca chủ đề, chưa tính Thử Thách/Daily): **Lv.40 ở Ngày 170 (~463p) → Lv.45 ở Ngày 222 (~607p)** (52 ca, ~144p). Nếu có thêm +8% bộ Studio & 30 Thử Thách (+2.295 XP): **Ngày 153 (~412p) → Ngày 201 (~550p)** (48 ca, ~138p).
- **Thực tế người chơi còn gì ở Lv.40–44 (đo trên cùng 5 seed):**
  - **Tri kỷ & truyện:** 6/6 Tri kỷ xong từ **Ngày 65 (~168p, Lv.24–27)**; nếu làm liên tục, cả **18/18 chương xong ở Ngày 111–123 (~292–328p, Lv.34)** → tới Lv.40 đã hết sạch.
  - **Dự án (12 bước):** bước 12/12 (Phòng tranh bước 3) xây xong **ngay tại Lv.42** (Ngày 171–189, ~467–516p), ví còn dư ~74k–136k 🪙. Sau Lv.42 hết việc tiêu xu. *(Ghi chú: người chơi không làm Ca Đêm ba tầng sẽ kẹt vĩnh viễn ở 10/12 bước vì [projects.js:94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L94) bắt buộc xong `night`.)*
  - **Ca chủ đề:** chỉ có Lễ hội bạn bè (4 ly, +200 XP ≈ 7,6% cấp 40→41) ở Lv.40 — xong trong vài phút.
  - **Việc thực sự còn lại:** Hành trình (cày thêm ~17 dấu trong đoạn này, từ ~43–49 lên ~59–66 dấu ≈ 4 nhãn ly mới), 30 Màn Thử Thách (nếu chưa xong; 3⭐ hết cho 36 🎟️), cày thêm 18 🎟️ qua Điểm danh/Nhiệm vụ ngày/Đổi xu để đủ 54 🎟️ mua 12 món Tem Studio, và cày XP thuần.

---

### 2. Phản biện `lv-gradpeek`

**Đồng ý mục tiêu, nhưng KHÔNG đủ nếu chỉ đặt trong tab Hành trình.**

- **Vấn đề về chỗ đặt thẻ (tỷ lệ người chơi thật sự thấy):**
  - Ở cuối ngày, người chơi chọn mục tiêu Hành trình trực tiếp ngay trên `#dayJourney` của Báo cáo ngày ([game.js:6926-6938](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6926-L6938), [journey-view.js:35-48](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey-view.js#L35-L48)) chứ không cần mở tab *Sổ quán → Hành trình* (chỉ mở mỗi ~12 ca khi muốn đổi nhãn ly).
  - Trong khi đó ở Lv.40–44: nút `#dayGraduation` bị ẩn tới tận Lv.47 ([game.js:6842](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6842)), `goals.js:304` chỉ trỏ sang tab Hành trình từ Lv.45, và `rank.milestone.45` ([i18n.js:1166](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1166)) hoàn toàn không nhắc chữ "Tốt nghiệp".
  - **Đề xuất:** Vẫn đặt thẻ peek trong tab Hành trình (giữ đúng "nhà" của 5E), **kèm** sửa `rank.milestone.45` (và `rank.next.45` nếu vừa chữ) nhắc thẳng tới chặng Tốt nghiệp (vd: `Lv.45: Huyền Thoại 👑 · Tuần lễ Barista & Tốt nghiệp`) để người chơi thấy trên `#baristaXpCard` ([game.js:480-488](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L480-L488)), thông báo lên cấp và thanh mục tiêu. Không nên thêm nút mới vào `.day-links` ở Lv.40–44 để khỏi tranh 2 slot trên màn 320px.
- **Rủi ro kỹ thuật trong code:**
  1. **Side effect của `sync()`:** [graduation.js:113](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L113) gọi `sync(p)` ngay sau `if (lv < PREVIEW_LV) return '';` (khi `p.graduation` thiếu, `sync` sẽ gán `p.graduation = clean()`). Nhánh peek Lv.40–44 **bắt buộc return trước `sync(p)`**, không đọc `p.graduation`, không render bất kỳ nút `data-grad-*` nào.
  2. **Bố cục 320×568:** Thẻ được ghép trên cùng tab Hành trình ở **2 chỗ** ([journal-view.js:191](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L191) và `journeyTabHtml` ở [game.js:6941](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6941) — sửa trong `graduation.render()` là phủ cả hai). Với `.grad-card` + 5 chip `.grad-steps` ([style.css:3191-3226](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3191-L3226)), ở 320px 5 chip sẽ xuống 2–3 dòng (~105–125px), đẩy bảng chọn mục tiêu `tripView.choices()` xuống dưới. Cần giữ bản peek thật gọn (1 dòng tiêu đề, 5 chip nhỏ không `.done`, 1 dòng `<small>`).
  3. **Test sẽ gãy:** [graduation-test.cjs:33](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/graduation-test.cjs#L33) đang assert cứng `assert.equal(G.render(p, D.RECIPES), '');` ở **Lv.44**. Phải hạ mốc ẩn trong test xuống Lv.39 và bổ sung assert ở Lv.40–44 (không có `data-grad-*`, không `.done`, không mutate `p.graduation`). [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3382-L3397) không kiểm tra Lv.40–44 nên không vỡ, nhưng nên thêm 1 lần `scan(el('journalModal'), ...)` ở Lv.40 trên 320×568 (vi/en).
- **Câu chữ vi/en đề xuất** (lưu ý tách số ít/nhiều ở Lv.44 cho EN giống `grad.oneLeft`/`grad.levelsLeft` ở [graduation.js:176](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L176)):
  - **VI:**
    - Tiêu đề: `🎓 Sắp mở: Chặng Tốt Nghiệp (Lv.45–50)`
    - Mô tả: `Còn {n} cấp để bước vào chặng Tốt Nghiệp Lv.45–50.`
  - **EN:**
    - Tiêu đề: `🎓 Coming up: Graduation (Lv.45–50)`
    - Mô tả (`n === 1`): `1 level left until Graduation opens at Lv.45.`
    - Mô tả (`n > 1`): `{n} levels left until Graduation opens at Lv.45.`

---

### 3. Phản biện `lv-gate`

**Không đồng ý với cách nối `"· 📐 Dự án mới"` — không đáng so với toast 1,6 giây và có rủi ro vỡ layout/test.**

- **Quá dài cho 1,6 giây và 2 dòng:**
  - `levelNotice(41, 42)` hiện đã dài **51 ký tự (VI)** (`🎉 Lv.42 · Còn 3 cấp: Huyền Thoại & Tuần lễ Barista`) và **46 ký tự (EN)** (`🎉 Lv.42 · Boba Legend & Barista Week at Lv.45`).
  - Nối thêm ` · 📐 Dự án mới` đẩy lên **66 ký tự (VI) / ~62 ký tự (EN)**. Trên `.feedback-float.long` (`max-width: 82%`, [style.css:3510](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3510)), chuỗi xuống 2–3 dòng trong khi `popFeedLong` ([style.css:3660-3666](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3660-L3666)) chỉ giữ opacity 1 đúng **~1,04 giây** (15%–80% của 1,6s) — người chơi đọc không kịp.
  - Ở `#dayLevelNotice`, [browser-test.cjs:294](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L294) ràng buộc `scrollHeight <= 2 * lineHeight`; 66 ký tự trên 320px rất dễ vượt 2 dòng.
- **Lợi ích thực tế rất nhỏ & dễ báo sai:**
  - Phần lớn lần lên cấp xảy ra trong `finishDay()`, lúc đó Báo cáo ngày **đã hiện `#dayProject`** ([game.js:5171, 6835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6835)). Ở Lv.42 người chơi tích cực đã xong Tri kỷ & Ca Lễ hội nên `#dayProject` là nút duy nhất, không bị cắt bởi quy tắc 2 nút màn nhỏ ([style.css:3550](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3550)).
  - Nếu chỉ kiểm tra *"chưa xây bước đó"* mà không kiểm tra điều kiện xây thật (đã xong bước 2 + hết `STEP_WAIT = 3` ca + đủ xu), người chơi bấm vào sẽ thấy bước 3 vẫn khóa — phản tác dụng; đồng thời làm **đỏ ngay test Lv.38 ở [browser-test.cjs:289-293](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L289-L293)** (hồ sơ test chưa xây Dự án nào).
- **Cách làm đơn giản nhất có cơ sở trong code (nếu vẫn quyết làm):**
  - Không nối dài chuỗi. Trong `levelNotice(before, level, inReport)` ([game.js:110-125](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L110-L125)), kiểm tra bảng 2 mốc `{ 38: 'roastery', 42: 'gallery' }`: khi vượt qua mốc đó **và** `projects.canBuildNext(profile, projId).ok` (tái sử dụng hàm sẵn ở [projects.js:187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L187)), **thay thế** vế `"Còn K cấp..."` bằng câu ngắn 1 vế:
    - VI: `🎉 Lv.{n} · 📐 Mở bước cuối {name}` (~37 ký tự)
    - EN: `🎉 Lv.{n} · 📐 Final step ready: {name}` (~38 ký tự)
  - Vừa đọc kịp trong 1,6s, vừa luôn dưới 2 dòng trên 320px, vừa không làm đỏ `testLevelNotice` ở Lv.38 (vì `stage === 0` → `canBuildNext` trả về `false`), vừa đảm bảo 100% bấm vào là xây được thật.

---

### 4. Các điểm đáng sửa khác ở Lv.40→45 có bằng chứng trong code (tài liệu bỏ sót)

1. **Nút `#dayGraduation` bị ẩn nhầm ở Lv.45 và Lv.46 ([game.js:6842](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6842)):**
   - Code viết `btn.hidden = lv < graduation.DRINK_LV || profile.graduation.celebrated;` (`DRINK_LV = 47`), trái với thiết kế [giai-doan-5e.md:6](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5e.md#L6) (`PREVIEW_LV = 45`). Khi người chơi cán mốc Lv.45 (mở thẻ Tốt nghiệp) và Lv.46 (mở Sổ Tổng Kết), Báo cáo ngày vẫn không hiện nút dẫn vào thẻ Tốt nghiệp cho tới tận Lv.47.
2. **Thanh mục tiêu ở Lv.40–44 bị "kẹt" ở sưu tầm dài hạn & hiển thị % gây hiểu lầm ([goals.js:214-279, 302-304](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L214-L279)):**
   - Studio cần **54 🎟️** cho 12 món Tem ([decor-studio.js:25-33](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js#L25-L33)), trong khi 3⭐ cả 30 màn Thử Thách chỉ cho **36 🎟️** ([challenges.js:34-48](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/challenges.js#L34-L48)). Vì `goals.js:235` kiểm tra `ownedCount < 36` trước `levelGoal(profile, 0)`, người chơi chưa cày đủ 54 Tem sẽ thấy thanh mục tiêu kẹt ở Studio suốt Lv.40–44 (chỉ thoát được ở Lv.45 nhờ `goals.js:214`).
   - Ngoài ra, `levelGoal` dùng `pctOf(info.level, next)` ([goals.js:302](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L302)): ở Lv.40→45 thanh nạp sẵn `40/45 = 89%` dù vừa mới bước vào đoạn cày ~140 phút.
3. **Ca Lễ hội bạn bè (Lv.40) lặp y hệt cơ chế Sân Vườn (Lv.20) & khách đi cùng "chết đứng" ([workshop.js:30-37, 117-120, 164-180](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L30-L37); [game.js:3250-3258](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3250-L3258)):**
   - Là nội dung duy nhất ở Lv.40 nhưng luật chọn đáp án và kiểm tra hoàn thành giống 100% `garden` Lv.20 (1 ly + 1 bánh).
   - `updatePartnerGuest(expr = 'idle')` ([game.js:3250](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3250)) có tham số biểu cảm `expr` nhưng **chỉ từng được gọi không tham số** ở [game.js:2814](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2814) và [game.js:3351](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3351) — khi giao ly trong `practice` ([game.js:4608-4646](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4608-L4646)), cả khách chính lẫn khách đi cùng đều không đổi biểu cảm vui/buồn.
   - `duo_bf` lặp lại cặp `fox` + `bear` (đã xuất hiện ở `duo_cb`, `duo_fb`) thay vì ghép một cặp mới chưa dùng.
4. **Ca Tuần lễ Barista (Lv.45) copy nguyên đề Đêm ba tầng (Lv.30) và hụt phần thưởng ([workshop.js:18-21, 38-45, 187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L38-L45); [game.js:2633-2639](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2633-L2639)):**
   - Cả 4 vòng `grand_1..4` dùng **y hệt** 4 món, 4 thứ tự `seq` (`012/021/102/210`) và 4 tỷ lệ `ratio` của `night` Lv.30, chỉ thêm 1 bánh + nút chọn tốc độ 24s; câu gợi ý `ws.hint.grand_1..4` ([i18n.js:1264-1267](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1264-L1267)) đọc thẳng đáp án nên bước chọn mất tính đố; chế độ Tốc độ 24s không có thưởng/dấu hiệu ghi nhận thêm nào so với Thư giãn.
   - Phần thưởng ghi là `"Bộ vật phẩm Tốt nghiệp"` (`goal.reward.45`), nhưng khác với `lab` (có trang công thức ký tên `labSheet`) và `festival` (có cờ dây `#festivalBunting` + ảnh nhóm `festivalPhoto`), hoàn thành `week` ở [workshop.js:187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L187) không có kỷ vật hiển thị trong tab và trên quầy chỉ thêm **đúng 1 icon `🎓`** ([game.js:2637](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2637)).
5. **Xưởng rang bước 2 thiếu nhánh dự phòng theo Lv ([projects.js:94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L94)):**
   - Khác với Phòng tranh bước 2 (`seriesComplete(p, 'lab') || getLevel(p) >= 38`, [projects.js:124](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L124)), Xưởng rang bước 2 chỉ kiểm tra `seriesComplete(p, 'night')`. Nếu người chơi bỏ qua Ca chủ đề, họ bị kẹt ở 10/12 bước Dự án suốt tới Lv.50 (cả bước 3 Lv.38 cũng không thể xây). Nếu Dự án được thiết kế độc lập với Ca chủ đề, nên cân nhắc thêm `|| getLevel(p) >= 38` (hoặc ghi rõ đây là yêu cầu cứng có chủ đích).


---

## Khảo sát lần 11 · Đoạn Lv.45 → Lv.50 và sau Lv.50 (giai đoạn 14), 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json -p "$(cat docs/agent/agy-lv45.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

### 1. Phản biện nhận định ở [giai-doan-14-lv45-50.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-14-lv45-50.md)

**a) Chỗ đọc thiếu / chưa khớp code:**
- **XP & nhịp độ ([giai-doan-14-lv45-50.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-14-lv45-50.md#L18)):** Ghi *"3.000–3.300 XP/cấp, ~30 phút"* là hơi thấp ở cấp cuối. Theo `xpForLevel` ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L16-L19)): Lv.45→46 = **3.046**, 46→47 = **3.133**, 47→48 = **3.220**, 48→49 = **3.308**, 49→50 = **3.397** (tổng **16.104 XP**). Đo 5 seed người chơi khá (85% 3⭐, +8% XP Studio, +200 XP Tuần lễ Barista, Hành trình bật liên tục): trung vị **49 ca (~113 phút, ~22–25 phút/cấp)**; nếu chơi thường (~75% 3⭐ như `journey-balance.cjs`) thì ~28–32 phút/cấp.
- **Nhận định *"Lv.45 → 50 đã đủ nội dung"* ([giai-doan-14-lv45-50.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-14-lv45-50.md#L22)):** Sai về mặt trải nghiệm thực. Sau khi xong 4 ly Tuần lễ Barista ở Lv.45 (~3 phút, lặp đề Đêm ba tầng), đoạn **Lv.46→49 (~13.058 XP, ~40 ca)** không thêm bất kỳ gameplay nào: Lv.46 chỉ mở 3 dòng thống kê tĩnh (`grad-stats`), Lv.47/48 mỗi cấp mở 1 hàng nút chọn chip mất 5 giây bấm và **chưa có tác dụng gì trước Lv.50**, Lv.49 chỉ đổi 1 dòng `<small>` (`grad.oneLeft`).
- **Nhận định thanh mục tiêu sau Lv.50 ([giai-doan-14-lv45-50.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-14-lv45-50.md#L26)):** Chưa đủ. Ở [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L161-L303), trước khi rơi tới Dự án đang chờ hoặc "100% Hoàn thành", thanh mục tiêu còn bị chặn bởi **Điểm danh/NV ngày** (`#L161`), **30 Màn Thử Thách** (`#L219-L234`), **Studio Trang Trí 36 món** (`#L237-L250`), **Huy hiệu**, **Tri kỷ**.
- **Nhận định *"xu dư không có chỗ tiêu"* ([giai-doan-14-lv45-50.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-14-lv45-50.md#L27)):** Code vẫn có 1 chỗ đổi xu là **Đổi Xu lấy Tem** ([daily-meta.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L5), [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L470-L497)), nhưng trần cực nhỏ (**600 + 1.200 = 1.800 🪙/ngày thật**, tối đa 2 🎟️/ngày) — mất ~305 ngày thật mới tiêu hết 550k 🪙, trong khi toàn bộ game chỉ cần tối đa **78 🎟️** (54 Studio + 24 màu Dự án).

**b) Các bước Lv.46/47/48 người chơi có được nhắc và thật sự thấy không?**
**Rất dễ bị bỏ qua:**
- **Thanh mục tiêu HUD bị ghim Hành trình che:** Khi người chơi bật thẻ Hành trình 5A (nguồn cày XP chính ở Lv.45–50), `updateJourneyPin()` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1824-L1833)) ẩn toàn bộ `.goal-copy` và `.goal-progress-wrap` (`copy.hidden = pinned`).
- **Thanh mục tiêu nhảy mốc ngay khi vừa mở:** Vừa chạm Lv.47, `nextMilestone(47)` ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L61-L65)) lập tức trỏ sang *"Lv.48 · Chọn Khách Đồng Hành"*, không bao giờ nhắc *"bạn vừa mở Chọn Món Đại Diện, hãy vào chọn"*. Tương tự ở Lv.46 và Lv.48.
- **Nút `#dayGraduation` không báo có việc mới:** Tuy hiện đều từ Lv.45–49 và đứng đầu `.day-links` nên không bị media query `@media (max-width:360px)` ([style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3549-L3551)) ẩn, nhưng nhãn luôn là câu chung chung `"🎓 Chuẩn bị Lễ Tốt Nghiệp (Lv.{lv}/50) →"` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6853-L6855)), không chỉ ra bước mới mở ở Lv.46/47/48.
- **Toast lên cấp giữa ca không chỉ chỗ mở:** `"Lv.47 · Chọn Món Đại Diện Quán 🧋"` ([i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L931)) chỉ hiện 1,6 giây và không nói mở trong *Sổ quán → Hành trình*.

**c) Lỗi bị che / ghi đè thông báo kiểu giai đoạn 11–12:**
**CÓ — 3 lỗi rõ ràng trong code:**
1. **Toast tốt nghiệp Lv.50 bị ghi đè mất vĩnh viễn (lỗi nặng nhất):** `applyBaristaXp` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L151-L160)) khi lên Lv.50 ngoài `finishDay()` đi vào nhánh `else if (graduated) applyBranchTheme()`, gọi `celebrateGraduationIfDue()` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L104-L108)). Hàm này dùng **`popFeedback(t('play.graduate'))`** thay vì `showLevelFeedback(...)`, nên `levelTimer` vẫn `null` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4010-L4025)):
   - Lên Lv.50 lúc giao ly (`serveDrink`, [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4763) → `#L4896`): sau **825ms** (45+360+420ms), `popFeedback('+... 🪙')` ghi đè ngay giữa chừng.
   - Lên Lv.50 lúc nhận NV ca (`claimQuest`, [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L348) → `#L352`), NV ngày ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L458) → `#L462`), tặng quà ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7683) → `#L7692`), điểm danh ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7750) → `#L7755`): `popFeedback` kế tiếp chạy đồng bộ **ghi đè trong 0ms**.
   - Vì `markCelebrated(profile)` đã lưu `celebrated = true` ngay lập tức, người chơi **mất hẳn lời chúc tốt nghiệp**.
2. **Báo cáo cuối ngày của chính ca lên Lv.50 không hề có nút Bằng Tốt Nghiệp nếu lên cấp giữa ca:** Trong mô phỏng, **3/5 seed** chạm Lv.50 giữa ca. Lúc `finishDay()` chạy: `dayLevels.level` rỗng nên `#dayLevelNotice` ẩn ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5157-L5158)); đồng thời `celebrated` đã là `true` nên `updateGraduationReport()` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6850)) ẩn luôn `#dayGraduation` (`btn.hidden = ... || profile.graduation.celebrated`). Nhãn `late.gradDone` gần như chỉ hiện khi may mắn lên Lv.50 đúng bằng XP cuối ngày.
3. **Lên cấp (kể cả Lv.46–50) từ Thử Thách / Thử Thách Ngày bị modal kết quả đè lên:** `finishDailyChallenge` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2951) → `#L2976`) và `finishChallenge` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3032) → `#L3063`) gọi `awardBaristaXp` **trước** khi mở `#challengeResultModal`. Lúc `showFeedback` chạy ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4032)), chưa có modal nào mở nên `above-modal = false` (`z-index: 15`, [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L927)), ngay sau đó `#challengeResultModal` (`z-index: 100`, [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1197)) đè kín.

**d) Dùng mặc định (`iced_coffee`, `cat`) có gây hụt không?**
**Có — hụt cả cảm xúc lẫn doanh thu:**
- `graduation.clean()` ([graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L53-L54)) gán sẵn `sigDrinkId = 'iced_coffee'` và `partnerId = 'cat'`, **không có cờ `picked`**. Nếu người chơi không vào chọn ở Lv.47–48, game vẫn tốt nghiệp êm ru với **Cà Phê Đá** treo lên bảng hiệu Lv.50 và Mèo Mochi làm khách đồng hành — trong khi ở giao diện picker, cả hai nút lại đã tô vàng `aria-pressed="true"` như thể người chơi tự chọn rồi.
- **Lỗ doanh thu thực tế mỗi ca sau Lv.50:** `iced_coffee` có `basePrice = 22` (rẻ nhất game; trung bình món thường = 36, Signature = 69, Bạn thân = 86, 3 tầng = 84). Khi `buildDayQueue` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2572-L2574)) thay một slot thường bằng đơn `basic: true` (không bánh kèm, không biến tấu) gọi `iced_coffee` ở Rooftop Hạng S full máy: giá ly là **125 🪙** (+11 🪙 thưởng 5E = **136 🪙**) so với trung bình một đơn thường không-VIP là **203 🪙** → **mất ~67 🪙/ca** (còn chọn món 3 tầng thì được 246 + 11 = 257 🪙).

---

### 2. Sau Lv.50: còn gì để làm, thanh mục tiêu, xu dư và đề xuất

**a) Người chơi còn gì để làm & lý do quay lại (theo code):**
- **Sưu tập còn lại:** 30 màn Thử Thách 90⭐ (36 🎟️ tổng), 12 món Tem trong Studio (54 🎟️) + 8 bảng màu Dự án (24 🎟️) = **78 🎟️** cần gom dần qua Điểm danh 7 ngày (7 🎟️/chu kỳ), 3 NV ngày thật, Thử Thách Ngày (1 🎟️/ngày) và Đổi Xu (2 🎟️/ngày).
- **Vòng lặp vô hạn:**
  - **Hành trình 5A** ([journey.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L89-L105), [journey-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey-view.js#L8-L11)): đóng dấu mở nhãn ly `#n` vô hạn (60 mẫu cố định rồi tự sinh màu HSL) — nhưng phần thưởng **+60 XP đã vô dụng ở Lv.50**.
  - **Đua Điểm (Endless)** phá kỷ lục `bestEndless`.
  - **Khách Đồng Hành ghé mỗi ca** + đếm `graduation.postShifts` ([graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L84-L90), [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2564-L2585)).
  - **Sự kiện tuần** ([journal.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L186-L195)): xoay vòng 4 mục tiêu mỗi 7 ca (+40 🪙, +80 XP — cả hai đều thừa).
- **Thiếu lý do quay lại thật sự:** Khi đủ 78 🎟️ và 90⭐ Thử Thách, cả **Xu, Tem, và XP** đều cụt hoàn toàn (thậm chí bonus bộ 4/6 Studio `+8% XP` ở [decor-studio.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js#L76) cũng chết). Nút *"🧪 Chơi lại Ca chủ đề"* trên Bằng Tốt Nghiệp cũng **không chơi lại được** (xem mục 3).

**b) Thanh mục tiêu sau Lv.50 hiện gì ([goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js)):**
Theo đúng thứ tự ưu tiên sau khi `levelGoal` trả `null` ở Lv.50:
1. Quà điểm danh / NV ngày chờ nhận (`#L161`)
2. Truyện Tri kỷ chưa mở / Ca chủ đề còn dở / Dự án xây được ngay (`stageFiveNow`, `#L209`)
3. 30 Màn Thử Thách chưa đủ 90⭐ (`#L219`)
4. Studio Trang Trí chưa đủ 36/36 món (`#L237`) — vẫn ghi *"4/6 cùng bộ +8% XP"* dù XP đã tối đa
5. Huy hiệu chưa xong (`#L253`) → Tri kỷ (`#L270`) → Dự án đang kẹt điều kiện/chờ ca (`#L288`) → Truyện đang theo dõi (`#L292`)
6. Khi xong 100%: `id: 'complete'` ([goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L296-L303)) hiện *"👑 Hạng S (...) • Kỷ lục Đua: N 🏆"* (nút cuối ngày ghi *"Phá kỷ lục Đua Điểm"*), **nhưng bấm vào lại mở tab Sổ quán → Thống kê** (`action: { type: 'journal', tab: 'stats' }`) vì `runGoalAction` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1806-L1817)) không có nhánh `endless`!

**c) Xu dư dùng vào đâu:**
Chỉ còn nhập kho/quảng bá/lương mèo/tặng quà (~vài trăm 🪙/ca, nhỏ hơn lãi ròng một ca nhiều lần) và Đổi Xu lấy Tem tối đa **1.800 🪙/ngày thật** (vốn tự dừng tác dụng sau khi đủ 78 🎟️).

**d) Đề xuất tối đa 2 việc nhỏ, có cơ sở sẵn trong code, đáng làm nhất cho sau Lv.50:**
1. **Biến nút *"🧪 Chơi lại Ca chủ đề"* thành chơi lại thật (không cần hệ thống mới):** Hiện nút `data-grad-replay="workshop"` ([graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L182)) đã có sẵn và `workshop.js` đã có sẵn 5 bộ đề + bộ đếm `speedSec` 24s ở `week`. Chỉ cần cho phép chọn chơi lại 1 ca bất kỳ (hoặc ca cuối / 4 ca) của chủ đề đã xong trong `workshop.js` (không cộng lại 200 XP) — đặc biệt giữ chế độ **Tốc độ 24s** ở Tuần lễ Barista làm bài luyện kỹ năng thực sự sau Lv.50.
2. **Mở trần đổi Xu → Tem cho người đã Lv.50 (hoặc thêm nút đổi 10.000 🪙 → 1 🎟️ không giới hạn ngày khi `graduated`) + sửa `complete` goal trỏ thẳng sang Đua Điểm:** Người chơi Lv.50 thường còn kẹt 54 🎟️ Studio + 24 🎟️ màu Dự án (bị khóa theo ngày thật trong khi đang thừa ~550k 🪙). Cho phép người đã tốt nghiệp dùng xu dư đổi nốt Tem để hoàn thiện 100% Studio & màu Dự án ngay, rồi khi xong 100% thì thanh mục tiêu `complete` ([goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L302)) bấm vào mở thẳng Đua Điểm (thay vì tab Thống kê) để giữ đúng lời hứa *"Phá kỷ lục Đua Điểm"*.

---

### 3. Lỗi / điểm đáng sửa khác ở đoạn Lv.45→50 (có bằng chứng code)

1. **Đổi Món Đại Diện sau Lv.50 không cập nhật Bảng hiệu trên quầy:** `graduationAction` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7069-L7074)) khi đổi `data-grad-drink` chỉ gọi `saveProfile(true)` và `renderJournal('journey')`, **quên gọi `applyBranchTheme()`** (khác với `data-grad-trophy` ở `#L7084`). Kết quả là `#gradSignboard .grad-board-drink` ([game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2674-L2680)) vẫn treo tên món cũ cho tới khi tải lại game hoặc tắt/bật cúp.
2. **Nút *"🧪 Chơi lại Ca chủ đề"* trên Bằng Tốt Nghiệp là nút rỗng với người đã xong 5C:** [graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L182) + [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1139) hứa *"Chơi lại Ca chủ đề"*, nhưng `workshop.current()` ([workshop.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L99-L102)) trả `null` khi `done.length === 4`, và `workshop.render()` ([workshop.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L193)) chỉ hiện nút *Gỡ/Trưng*, hoàn toàn không có nút chơi lại.
3. **Lọt mã nội bộ `5A`, `5D` ra giao diện tiếng Việt của Bằng Tốt Nghiệp & Sổ Tổng Kết:** [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1128-L1129) ghi `"Dấu 5A"`, `"Dự án 5D"` và [i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1140) ghi `"🏗️ Mở Dự án 5D"` (trong khi bản tiếng Anh ở `#L2434-L2446` đã dịch sạch thành `"Journey stamps"`, `"Projects"`, `"Open projects"`).
4. **Thay slot cho Khách Đồng Hành không hoàn lại `remainingSnacks`:** Ở [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2572-L2584), khi ghi đè `queue[pick.slot]` bằng đơn `basic: true` (không kèm bánh), code không hoàn `prev.snack` về `remainingSnacks` (khác với khối `hot` ngay dưới ở [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2601)). Nếu slot bị thay có bánh kèm, bánh đó bị hụt khỏi phân bổ ngày.
5. **Lỗi nút `#dayGraduation` biến mất sau ca đầu tốt nghiệp dù người chơi chưa từng mở Bằng Tốt Nghiệp:** Vì `celebrated` được bật ngay khi hiện toast (thậm chí bị ghi đè mất như mục 1c), điều kiện `profile.graduation.celebrated` ở [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6850) khiến `#dayGraduation` bị ẩn ngay cả ở báo cáo của chính ca lên Lv.50. Nếu tách riêng "đã thấy toast" với "đã mở trang tốt nghiệp" (hoặc chỉ ẩn sau khi người chơi bấm vào), người chơi sẽ không bị lỡ Bằng Tốt Nghiệp.


## Khảo sát lần 12 · Đánh giá tổng thể: người mới, đối thủ, chức năng thiếu, giữ chân, 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 540s -p "$(cat docs/agent/agy-tongquan.txt)" < /dev/null` (settings chỉ cho phép lệnh đọc; 2 lần đầu bị từ chối quyền Bash, 1 lần bị dừng do máy thiếu RAM).

Nguyên văn câu trả lời của Gemini:

I am waiting for the codebase audit subagents to finish inspecting the onboarding flow, meta systems, CSS/assets, and design docs.
Still waiting for the Onboarding & Poki and Meta & Feature Gap subagents to finish their reports.
Waiting for the final subagent (Onboarding, i18n, Audio & Poki SDK audit) to report back.
Dưới đây là đánh giá phản biện độc lập (chỉ đọc code/tài liệu, không sửa file) cho **Boba Paws Barista** trước khi phát hành Poki. Các nhận định về game đều dẫn chứng `file:dòng` hoặc số đo thực tế; chỗ suy luận ghi rõ **(phán đoán)**.

---

## 1. NGƯỜI MỚI (0–10 phút đầu trên Poki: trẻ em / không đọc chữ / mobile 320×568 & desktop)

### Hành trình từng bước

| Bước | Số thao tác / chữ phải nhìn | Điểm rối, kẹt, quá tải & lỗi cụ thể |
|---|---|---|
| **1. Màn tiêu đề** | 1 bấm (`#btnStartPlay`), 2 nút phụ (`#btnStartSettings`, tiêu đề + tóm tắt 7 từ + dòng "Ngày mai..."). | - Tốt: `#btnModes`, `#btnStartJournal`, `#startToday` đều ẩn ở Ngày 1 ([game.js:1028-1061](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1028-L1061), [game.js:7819](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7819)).<br>- Lệch kỳ vọng thương hiệu: chữ `start.welcome` bị ghi đè ngay sau boot bằng `Ngày 1 · Lv.1 · 30 🪙` ([game.js:7894-7896](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7894-L7896)), màn hình không có câu/hình gợi chuyện.<br>- Trên **desktop 1366×768**, game nằm trong cột dọc `430×752px` ([game.js:5319-5356](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5319-L5356)), ~68% màn hình là viền nâu trống (xem [day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png)). |
| **2. Hướng dẫn & Ca 1** | 4 khách cố định thứ tự 3 món đầu (`iced_coffee` → `bac_xiu` → `matcha_cream` → ngẫu nhiên 5 món, [game.js:2463](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2463), [game.js:2544-2556](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2544-L2556)). Có bàn tay `#tutPointer` + `#pourGuide`. | - **Nghịch lý tên game "Boba Paws"**: ly đầu tiên là **Cà Phê Đá** (100% cà phê + 3 đá, [recipes.js:140-147](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L140-L147)); **Trân châu (`boba`) khởi đầu = 0** ([save-manager.js:61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L61)), 3/5 khay topping (`boba`, `berry`, `citrus`) hiện số `0` xám xịt suốt Ca 1 ([game.js:1213-1214](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1213-L1214)). Trẻ em click game trà sữa trân châu nhưng ca 1 không có trân châu **(phán đoán)**.<br>- **Vẫn chạy thanh kiên nhẫn ở Ca 1**: khách 1 có ~28.6s (`20s / 0.7`, [game.js:1808](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1808), [game.js:6657-6659](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6657-L6659)), khách 2–4 chỉ 20–23s và vẫn bỏ về nếu hết giờ ([game.js:4439](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4439)) — trẻ nhỏ vừa đọc `#pourGuide` (8–13 từ, [i18n.js:274-289](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L274-L289)) vừa loay hoay 2 tầng/lắc 3 nhịp rất dễ bị khách nổi giận.<br>- Trên **320×568** (`scale = 0.744×`, [game.js:5320-5342](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5320-L5342)): nút HUD 🎯🏪📖⚙️ chỉ còn **21×22px** ([style.css:374-391](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L374-L391)), nút Pha lại **58×28px**. |
| **3. Báo cáo Ngày 1** | 1 modal tổng kết + 3 nút CTA (`Ngày tiếp theo · 2`, `Cửa hàng`, `Xem QC nhận thưởng`) + coach bubble `shop` + mục tiêu kế tiếp + thông báo mở khóa ngày mai. | - **Quá sớm cho Rewarded Ad & Coach Shop**: `profile.day` bị tăng lên 2 *trước khi* vẽ báo cáo ([game.js:5181](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5181)), nên ngay cuối Ca 1 (chưa kịp chơi 2 phút) người chơi đã gặp đồng thời: báo cáo thu-chi, coach bubble chỉ `🏪 Cửa hàng` ([game.js:5308](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5308)), banner `Ngày mai: Sữa Dâu` và nút **quảng cáo thưởng** `#btnDoubleCoinsAd` ([game.js:5287-5290](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5287-L5290)).<br>- Nút `OK` của coach bubble trên 320×568 chỉ cao **21px** ([style.css:3738-3750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3738-L3750)). |
| **4. Nhập kho Ngày 2** | 1 modal dài cuộn dọc: hộp quy tắc `stock.rules` + `stock.summary` (29 từ VI / 23 từ EN, [i18n.js:571-572](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L571-L572)) + nút `⚡ Nhập theo gợi ý` + coach bubble `quick_restock` + 7 dòng nguyên liệu + 2 mục bị khóa (`Marketing Ngày 8`, `Bánh Ngày 7`) + nút `Mở quán` + nút `Cửa hàng`. | - **Cú sốc quản trị kho ở phút thứ 2–3**: người chơi không đọc chữ đột nhiên bị đẩy vào màn bảng tính có 3 khái niệm cùng lúc: **tồn kho dạng lô HSD 3 ngày**, **topping hủy cuối ngày**, và **ví tiền trừ trước khi bán** ([game.js:1462-1750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1462-L1750)). Dù có nút 1 bấm `⚡ Nhập theo gợi ý`, hộp chữ hướng dẫn + danh sách 7 món + 2 tiêu đề khóa vẫn tạo cảm giác "ngợp bảng biểu" **(phán đoán)**.<br>- Nút đóng hộp quy tắc `.restock-tut-close` chỉ cao **13px** ở 320×568 ([style.css:2040-2049](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2040-L2049)). |
| **5. Ca 2–3** | **Ngày 2** mở đồng loạt: Cửa hàng + Vị Sữa Dâu + Tab Hôm Nay (điểm danh, nhiệm vụ ngày thực, món Hot +30%) + Coach `quests` trên HUD ([game.js:650, 657, 660, 3430](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L650)).<br>**Ngày 3** mở đồng loạt: Tab Thiết bị + Tập pha + Thời tiết + Yêu cầu tùy chỉnh + **Tiền thuê 22🪙/đêm** + Coach `recipes` + **quảng cáo commercialBreak đầu tiên** ([game.js:650, 945-947, 8625](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L650)). | - **4 hệ thống đổ vào Ngày 3 cùng lúc với tiền thuê**: vừa phải nhớ thêm/bớt đá & topping theo đơn tùy chỉnh, vừa bị trừ 22🪙/đêm, vừa lần đầu gặp quảng cáo chuyển ngày (`dayState.day >= 2`, [game.js:8625](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8625)).<br>- **Chữ lẫn Anh–Việt** xuất hiện ngay Ca 1–3: `PERFECT! ✨`, `SHAKEN PERFECT! 🌀`, `FEVER x3` ([i18n.js:266, 268, 552](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L266)), `Barista Lv.1` ([game.js:559](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L559)), `Shop` ([i18n.js:684](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L684)); bản tiếng Anh vẫn giữ tên `Cà Phê Đá & Bạc Xỉu` không chú thích ở mục yêu thích ([recipes.js:97](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L97)). |

- **Thời gian tới lần "vui" đầu tiên**: **~1–2 giây** (1 bấm `Mở quán` → giữ rót Cà phê ngay, không modal chặn, [game.js:8423, 3154](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8423)); hoàn thành & giao ly đầu tiên mất **~8–10 giây** (2.63s rót + ~1s đá + 2.35s hoạt ảnh uống & bay xu, [game.js:6618, 4864-4962](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6618)). Đây là điểm mạnh nổi bật nhất của game.
- **Chấm điểm trải nghiệm người mới (0–10 phút): 6.5 / 10** *(phán đoán — điểm cao nhờ vào chơi cực nhanh & bàn tay hướng dẫn tốt, bị kéo tụt bởi 5 rào cản dưới đây)*.

### 5 điểm cản trở lớn nhất (xếp từ hại nhất → ít hại hơn)
1. **Ca 1 không có Trân châu (Boba) & còn 3 khay topping `0` vô dụng**: ly đầu là Cà Phê Đá ([game.js:2544](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2544)), `boba = 0` ([save-manager.js:61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L61)) — làm mất "wow" của tựa game trà sữa trên Poki ngay 30 giây đầu **(phán đoán)**.
2. **Màn Nhập kho Ngày 2 chen ngang vòng lặp vui quá sớm**: vừa hết ca đầu 90 giây đã gặp quy tắc FIFO 3 ngày + hủy topping + 7 món + 2 mục khóa ([game.js:1462-1750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1462-L1750)), dễ làm trẻ em / người không đọc chữ bỏ ngang **(phán đoán)**.
3. **Bố cục cột dọc 430px bỏ trống ~68% màn desktop Poki + nút phụ siêu nhỏ trên 320×568**: desktop thấy 2 mảng nâu khổng lồ ([day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png)); mobile 320×568 co HUD còn `21×22px`, tab khay còn `14px` cao ([style.css:374, 986](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L374)); xoay ngang điện thoại bị thu về `0.41×` không bấm nổi ([game.js:5347](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5347)).
4. **Thanh kiên nhẫn vẫn chạy & đuổi khách ngay ở Ca 1 hướng dẫn**: khách 2–4 chỉ có 20–23s ([game.js:1808, 6657-6659](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1808)), dễ phạt trẻ nhỏ đang học rót 2 tầng và lắc 3 lần.
5. **Vé điểm danh `🎟️` tặng ở Ngày 2 bị "chết" suốt 12 ngày game**: Tab Hôm Nay mở từ Ngày 2 phát vé `🎟️` ([daily-meta.js:10-18](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L10-L18)), nhưng nơi tiêu vé duy nhất (Decor Studio) bị khóa tới **Ngày 14 hoặc 55⭐** ([game.js:661](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L661)) — người mới tưởng thưởng vô dụng.

---

## 2. SO SÁNH ĐỐI THỦ

| Tiêu chí | Boba Paws Barista (hiện tại) | Đối thủ tham chiếu | Đánh giá tương quan |
|---|---|---|---|
| **Hook 30 giây đầu** | 1 bấm → rót ly trong 2s, vật lý lỏng + bọt đá mượt ([game.js:8423, 6618](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8423)), nhưng ly đầu là cà phê đen không trân châu. | **Papa's Freezeria** (cutscene mở đầu lâu), **Good Pizza Great Pizza (GPGP)** (đối thoại dẫn nhập), **Boba Simulator / Poki baristas** (vào rót ngay với trân châu bắt mắt). | **Mạnh hơn** Papa's/GPGP về tốc độ vào tay; **yếu hơn** Boba Simulator/Boba Story về hình ảnh "ly trà sữa boba" gây thèm ngay giây đầu. |
| **Độ sâu thao tác pha chế** | Chỉ **3 động tác cố định từ Ngày 1 tới Lv.50**: giữ rót, chạm topping/đá/bánh, bấm lắc ×3 ([game.js:4091, 4155, 4187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4091)). 1 ly / 1 khách. | **Papa's Freezeria** (4 trạm: nhận đơn–pha–xay–phủ kem/rắc), **Cooking Mama** (hàng chục mini-game cử chỉ), **GPGP** (cán bột, phết sốt, rải nhân, nướng, cắt), **Overcooked** (đa nhiệm chuỗi bước). | **Yếu hơn rõ** Papa's, GPGP, Cooking Mama, Overcooked; **mạnh hơn** các game clicker/tap-to-fill đơn giản trên Poki nhờ vật lý tách tầng & canh vạch. |
| **Khách hàng / nhân vật** | 6 thú dễ thương; 4 thú đầu có biểu cảm PNG nhưng chỉ số kiên nhẫn/tip **y hệt nhau**; Corgi & Capybara dùng SVG chỉ có **1 biểu cảm tĩnh `idle`** ([recipes.js:70-137](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L70-L137)). Không có giọng kêu riêng ([audio.js:1-551](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L1-L551)). | **GPGP** (khách hàng trăm câu thoại hài, tính cách & đơn đố mẹo), **Papa's** (hàng chục khách + Closers khó tính có danh tính), **Boba Story** (nhiều khách tinh linh/động vật dễ thương). | **Ngang** game barista Poki phổ thông; **yếu hơn** GPGP, Papa's và Boba Story về số lượng, cá tính và độ sống động. |
| **Cốt truyện** | Không có mở đầu/cao trào; Friendship/Tales là thẻ chữ 1–3 câu + cày 3 ca/chương ([tales.js:74-103](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L74-L103)); Lv.50 là bằng tốt nghiệp tĩnh ([graduation.js:165-184](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L165-L184)). | **GPGP** (5 chương cốt truyện có đối thủ, sự kiện, biến cố, kết chương), **Boba Story** (mở khóa truyện ngắn & nguyên liệu ma thuật). | **Mạnh hơn** Cooking Fever / game arcade Poki (không có truyện); **yếu hơn xa** GPGP. |
| **Trang trí / tùy biến** | 3 chi nhánh đổi màu CSS filter, 5 decor nền, 5 skin ly, 36 món Decor Studio (đổi màu/họa tiết SVG có sẵn), 4 dự án huy hiệu tường ([decor-studio.js:23-85](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js#L23-L85), [projects.js:1-125](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L1-L125)). Không tùy biến nhân vật chủ quán hay đặt tên quán. | **Boba Story** (trang trí tự do quầy/bàn/cây/nhân viên), **Papa's** (tùy biến nhân vật + quần áo + nội thất sảnh), **GPGP** (hàng trăm món đồ đặt trực tiếp vào quán). | **Ngang** Cooking Fever (nâng cấp cố định vị trí); **yếu hơn** Boba Story, Papa's và GPGP về cảm giác "quán của riêng mình". |
| **Nhịp tiến triển** | Dày và có tính toán: mở khóa mới gần như mỗi ngày 1–14 ([game.js:650-662](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L650-L662)), cộng XP Lv.1–50, 30 màn Thử thách, R&D, Hành trình, Dự án. | **Cooking Fever** (paywall nâng cấp rất gắt), **Papa's** (đều theo Rank + nguyên liệu mới), **Poki café games** (thường cạn nội dung sau 15–30 phút). | **Mạnh hơn rõ** game Poki cùng loại và dễ thở hơn Cooking Fever; **nhưng** tiến triển nặng "tab & con số" (7 loại điểm/tiền) hơn là mở cách chơi mới. |
| **Phần thưởng ngày** | Check-in 7 ngày không phạt đứt chuỗi + 3 nhiệm vụ ngày thực + Món Hot +30% + Thử thách ngày ([daily-meta.js:10-97](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L10-L97)). | **Cooking Fever / Boba Story** (quà đăng nhập + nhiệm vụ + sự kiện tuần + rương/quay thưởng), **Poki web games** (đa số không có daily meta). | **Mạnh hơn** đa số game Poki/Papa's; **yếu hơn** mobile F2P (Cooking Fever/Boba Story) ở chỗ vé ngày 2 chưa tiêu được sớm và không có thu nhập ngoại tuyến. |
| **Độ dài phiên** | 1 ca 4–10 khách ≈ **1.5–3.5 phút**, lưu giữa ca ([game.js:55-76](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L55-L76)). Rất hợp nhịp web casual. | **Papa's** (5–8 phút/ngày, khó bỏ dở), **Cooking Fever** (2–3 phút/màn), **Kebab Chefs** (phiên PC dài 20–40 phút). | **Mạnh hơn** Papa's & Kebab Chefs trên nền tảng web ngắn phiên; **ngang** Cooking Fever. |
| **Hỗ trợ mobile** | Chơi được 1 tay bằng chạm/giữ, nhưng ép cột 430px scale `0.744×` khiến nút phụ `14–22px`, xoay ngang vỡ tỷ lệ `0.41×`, tải ~3.87 MB / ~50 request chưa nén. | **GPGP / Boba Story / Cooking Fever** (UI native linh hoạt), **game Poki top** (responsive full viewport ngang + dọc, bundle nhẹ). | **Yếu hơn** các đối thủ mobile-first và chuẩn Poki cả ở responsive desktop lẫn kích thước nút trên màn nhỏ. |
| **Âm thanh / juice** | 15 SFX Web Audio tự tổng hợp rất có cảm giác (rót tăng cao độ, leng keng đá, tiếng trân châu rơi, lắc, hút ống hút, nhạc lofi, [audio.js:29-486](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L29-L486)). Thiếu tiếng kêu thú & dễ hụt tiếng đầu trên iOS. | **Boba Story / Cooking Mama** (SFX dễ thương + giọng nhân vật + rung phản hồi), **Poki indie** (nhiều game âm thanh mỏng hoặc lặp). | **Mạnh hơn** mặt bằng Poki về xúc giác rót nước; **ngang/kém nhẹ** Cooking Mama & Boba Story vì thiếu phản hồi giọng nhân vật và hiệu ứng đóng nắp/chọc ống hút. |
| **Quảng cáo thưởng (Poki)** | Chỉ **2 điểm** (`+tip cuối ngày` và `+45🪙 cố định trong Shop`, [game.js:8695-8751](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8695-L8751)). Thiếu hồi sinh Đua Điểm, cứu kiên nhẫn, sửa máy/nhập kho nhanh. | **Game Poki/CrazyGames top** (5–7 điểm thưởng ngữ cảnh: hồi sinh, x2 phần thưởng, mở thử skin/vị, qua màn/gợi ý miễn phí). | **Yếu hơn rõ** chuẩn kiếm tiền Poki — bỏ lỡ lượng xem rewarded ad tự nguyện cao nhất (lúc sắp thua Đua Điểm hoặc thiếu xu nâng cấp). |

---

## 3. CHỨC NĂNG CÒN THIẾU (đã kiểm chứng trong code)

| Chức năng | Hiện trạng trong code (bằng chứng) | Giá trị Người mới / Giữ chân | Công sức | Rủi ro |
|---|---|---|---|---|
| **1. Tùy biến mèo chủ quán / đặt tên quán** | **Chưa có**. Không có avatar chủ quán; chỉ có 1 ô nhập chữ ký 20 ký tự ở tận Lv.35 ([workshop.js:57-66](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L57-L66)) và badge emoji tĩnh ([decor-studio.js:15-20](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js#L15-L20)). | Trung bình (NPE) / **Cao** (D1–D7, gắn bó cảm xúc & tiêu vé `🎟️` sớm). | **M** | Phình asset PNG nếu vẽ nhiều đồ; nên làm phụ kiện SVG đội lên đầu mèo (mũ, nơ, tạp dề). |
| **2. Thêm 1–2 động tác pha chế mới ở giai đoạn sau** | **Yếu/Thiếu**. Grep không có đóng nắp (`seal/lid`), chọc ống hút (`straw` chỉ là đồ họa vẽ trên canvas), đánh bọt/vẽ latte, xay đá; chỉ có 3 động tác rót–chạm–lắc ([game.js:4091, 4155, 4187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4091)). | Thấp (NPE — không nên thêm ở Ca 1) / **Rất cao** (D7, chống nhàm sau 20 ca). | **M–L** | Thêm bước bắt buộc có thể làm chậm nhịp nếu không tăng thời gian kiên nhẫn tương ứng. |
| **3. Chế độ Thư giãn (Cozy / Không đếm giờ có tiến triển)** | **Yếu**. `Practice` không có đồng hồ nhưng **0 xu, 0 sao, 0 XP** và khóa tới Ngày 3 ([game.js:139, 650, 2801-2850](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L139)). Career tụt kiên nhẫn xuống **12s gốc từ Ngày 7** ([game.js:1808](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1808)). | **Rất cao** cho trẻ em & người chơi thích game ấm cúng / **Cao** (giảm bỏ ngang Ngày 1–3). | **S** | Nếu cho full thưởng không áp lực, người chơi bỏ qua nâng cấp Loa tăng kiên nhẫn (cần giảm nhẹ tip hoặc để là tùy chọn `Thư giãn` nhận 80% thưởng). |
| **4. Điểm đặt Rewarded Ad chuẩn Poki** | **Yếu**. Chỉ 2 nút: tip cuối ngày & `+45🪙` cố định trong Shop ([game.js:8729-8751](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8729-L8751)). Grep không thấy hồi sinh Đua Điểm, cứu kiên nhẫn, mở gợi ý Ẩn Ý hay sửa máy bằng QC. | Thấp (NPE) / **Cao** (giữ phiên Đua Điểm & doanh thu Poki). | **S** | Lạm dụng quá nhiều nút QC làm game trông "rẻ tiền"; chỉ hiện đúng lúc cần (vừa thua Đua Điểm, máy hỏng <40%, đơn Ẩn Ý). |
| **5. Chụp ảnh / lưu & chia sẻ thẻ ly nước** | **Chưa có**. `captureCupSnapshot()` chỉ dùng nội bộ để bay ảnh ly tới khách ([game.js:4351, 4878-4895](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4351)), không có nút tải ảnh hay tủ trưng bày ly. | Trung bình (NPE) / Trung bình (lan truyền tự nhiên, khoe món Signature/Mix). | **S** | Thấp — đã sẵn hàm chụp canvas; chỉ cần đóng khung + nút tải PNG (lưu ý Poki iframe chặn một số API chia sẻ). |
| **6. Cốt truyện có hồi kết & nhân vật sống động hơn** | **Yếu**. Không có kịch bản chương/đối thoại; Corgi & Capybara thiếu toàn bộ 6 biểu cảm cảm xúc ([recipes.js:128, 135](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L128)); không có SFX giọng thú ([audio.js:1-551](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L1-L551)). | Trung bình / **Cao** (D1–D7, tạo lý do cày Tim & Lv.50). | **M** | Viết nhiều chữ sẽ phản tác dụng trên Poki — cần kể bằng biểu cảm, 1–2 câu thoại ngắn và âm thanh kêu đặc trưng. |
| **7. Hũ tiền boa / thu nhập thụ động khi quay lại** | **Chưa có**. Grep không có `idle/offline/tipjar`; Mèo Thần Tài chỉ cộng `+40🪙` khi xong ca ([recipes.js:294](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L294), [game.js:5123](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5123)). | Không (NPE) / **Cao** (D1 — tạo quà sẵn sàng ngay khi mở lại game hôm sau). | **S** | Có thể làm lệch kinh tế đầu game nếu không giới hạn trần tích lũy (ví dụ trần 8 giờ ≈ 40–120🪙 theo chi nhánh). |
| **8. Sự kiện theo mùa / ngày lễ thực tế** | **Chưa có**. Grep `holiday/halloween/christmas/tet/lunar` = 0 kết quả; `'festival'` chỉ là thời tiết ngẫu nhiên ([recipes.js:360](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L360)) hoặc Workshop Lv.40 ([workshop.js:35](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L35)). | Thấp / Trung bình–Cao (D7+, kéo người chơi cũ quay lại dịp lễ). | **M** | Rủi ro bảo trì thấp nếu làm theo lịch dương tự động (Tết/Xuân, Hè, Thu/Halloween, Đông/Giáng sinh) với 1 món giới hạn + 1 nền. |
| **9. Bảng xếp hạng / thi đua Thử Thách Ngày** | **Chưa có**. Grep `leaderboard/highscore/ghost` = 0; chỉ lưu `bestEndless` & `dailyBest` cục bộ ([save-manager.js:97](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L97), [daily-meta.js:99](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L99)). | Không / Trung bình (Poki không có backend mặc định, phải tự dựng server hoặc dùng mốc điểm giả lập/huy chương). | **L** (nếu online) / **S** (mốc Đồng-Bạc-Vàng) | Chi phí vận hành server & chống gian lận không đáng cho game vanilla JS trên Poki. |
| **10. Đa nhiệm nhiều ly / quầy pha chế kép** | **Chưa có**. Toàn bộ kiến trúc là biến đơn `order`, `cup` ([game.js:3348-3419](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3348-L3419)), khách kế tiếp vào sau 1.52s ([game.js:4973](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4973)). | Thấp / Trung bình (chỉ hợp người chơi hardcore). | **L** | **Rất cao** — phá vỡ hoàn toàn bố cục dọc 1 ly hiện tại và làm quá tải người chơi mobile. |

---

## 4. THU HÚT VÀ GIỮ CHÂN (trong ràng buộc Poki: không push, save trình duyệt, không tài khoản, thoát sau 1–2 phút)

Các công cụ đo chạy pass nhưng **chỉ mô phỏng trên Node**, không đo hành vi bỏ ngang thực tế:
- `node docs/economy.cjs`: `career = 503 🪙/phút` (6.002 mẫu), `endless = 422 🪙/phút` (20.000 mẫu).
- `node docs/journey-balance.cjs`: trung bình `790.25` ca (hoặc `850.27` không làm nhiệm vụ Hành trình) cho kịch bản đo cân bằng (`xpPercent = 7.66%`).
- `node docs/audit.cjs`: 60.000 ngày / 355.052 đơn hàng, không kẹt kho/nhiệm vụ.

Đánh giá theo 5 mốc:

1. **30 giây đầu (nguy cơ bỏ ngang tức thì)**
   - *Điểm mạnh*: vào rót trong 1–2 giây, vật lý chất lỏng + âm thanh rót tăng cao độ rất "đã tay".
   - **Lỗ hổng lớn nhất**: **Cú lệch kỳ vọng + khung nhìn desktop hẹp**. Người chơi Poki mở game "Boba Paws" trên PC thấy cột dọc nhỏ kẹp giữa 2 dải nâu ([day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png)), tải ~50 request / ~1.9 MB lạnh trước khi vào chơi, rồi pha... **Cà Phê Đá không trân châu** trong khi 3 khay topping hiện `0`. Rất dễ mất 20–30% người chơi ngay trước khi hết ly 1 **(phán đoán)**.

2. **Phiên đầu (5–15 phút đầu)**
   - *Điểm mạnh*: nhịp `PACE.v2` mở khóa liên tục từng ngày + dòng `Ngày mai:` tạo tò mò ([game.js:650, 1024-1036](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L650)).
   - **Lỗ hổng lớn nhất**: **Bức tường ma sát ở Ngày 2–3**. Phút thứ 2 bị chặn bởi modal Nhập kho + HSD 3 ngày + hủy topping ([game.js:1462-1750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1462-L1750)); phút thứ 5–6 (Ngày 3) lại đột ngột chịu tiền thuê 22🪙 + đơn tùy chỉnh + quảng cáo chuyển ca đầu tiên ([game.js:945-947, 8625](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L945-L947)). Người chơi casual trên Poki muốn cảm giác thư giãn dễ bị tuột hứng đúng lúc vừa hết ca 2 **(phán đoán)**.

3. **Quay lại ngày hôm sau (D1)**
   - *Điểm mạnh*: có điểm danh 7 ngày, 3 nhiệm vụ ngày thực, món Hot +30% hiện ngay ở Màn chính ([game.js:7830-7870](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7830-L7870)).
   - **Lỗ hổng lớn nhất**: **Rủi ro mất save trên iframe Poki + phần thưởng D1 chưa tiêu được**. `save-manager.js` không có cloud Poki (chỉ có CrazyGames bị xóa trong bản Poki, [save-manager.js:353-355](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L353-L355), [build-poki.cjs:27-32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs#L27-L32)); trên Safari/ẩn danh/chặn cookie bên thứ 3, `localStorage` rơi về RAM là mất sạch tiến trình, chỉ dựa vào việc người dùng tự sao chép mã `BP3.` ([game.js:5049-5079](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5049-L5079)). Thêm nữa: ai nghỉ sau Ca 1 **chưa từng thấy** hệ thống điểm danh (ẩn tới Ngày 2, [game.js:657](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L657)), còn ai tới Ngày 2 nhận vé `🎟️` thì phải chờ tới **Ngày 14 / 55⭐** mới có chỗ tiêu ([game.js:661](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L661)).

4. **Tuần đầu (D7 — giai đoạn Ngày 10–30, Lv.10–30)**
   - *Điểm mạnh*: kho nội dung meta rất phong phú (30 Thử thách, R&D, Master Lv.12, Hành trình Lv.15, Xưởng Lv.20, Dự án Lv.25, 36 món Decor Studio).
   - **Lỗ hổng lớn nhất**: **Sự lặp lại của lõi thao tác vs. độ dốc cày XP/Tim**. Cả 10 chế độ/tab trong Sổ quán đều quay về đúng 3 thao tác rót–chạm–lắc 1 ly; trong khi để lên Lv.50 cần **76.199 XP** ([barista-xp.js:16-19](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L16-L19)) — tức **~250–350+ ca** (~15–25 giờ chơi cùng một thao tác), và mở Truyện Tri Kỷ cần **50❤️/khách** ([friendship.js:5](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L5), [tales.js:27](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L27)). Người chơi web rất khó vượt qua ngưỡng lặp lại quanh Lv.15–25 **(phán đoán)**.

5. **Dài hạn sau Lv.50**
   - *Điểm mạnh*: có lễ tốt nghiệp, bảng hiệu/cúp quầy, khách danh dự ghé thăm, đổi `10.000🪙 → 1🎟️` không giới hạn ([daily-meta.js:6](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L6)) và 320.000🪙 Dự án ([projects.js:1-125](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L1-L125)).
   - **Lỗ hổng lớn nhất**: **Trần tiến triển cứng & thưởng tượng trưng**. XP ngừng tăng cấp ở `MAX Lv.50` ([barista-xp.js:28](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L28)), khách danh dự chỉ thưởng `+6🪙/+5🪙` ([graduation.js:14-15](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L14-L15), <1% thu nhập ca), không có Prestige/Chi nhánh 4/Mùa giải hay đua điểm để giữ người chơi sau khi xong Dự án.

---

## 5. CÁC LỖI / ĐIỂM XẤU KHÁC CÓ BẰNG CHỨNG TRONG CODE

1. **Gói Poki nặng và chưa tối ưu tải (`dist/poki/` = 3.87 MB / 81 file / ~50 HTTP request lạnh)**:
   - [scripts/build-poki.cjs:8-11](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs#L8-L11) chỉ `cpSync`: **24 file JS** (757 KB) + `style.css` (104 KB) hoàn toàn không gộp, không minify → 25 thẻ `<script>` chặn render nối tiếp ([index.html:838-862](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L838-L862)).
   - 28 ảnh PNG khách hàng chiếm **2.12 MB** (70–121 KB/ảnh); `DockArt.preload()` tải sẵn toàn bộ 12 PNG bình/khay (**412.5 KB**) ngay ở màn tiêu đề dù Ngày 1 chỉ dùng 3 bình + 2 khay ([dock-art.js:11-20](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js#L11-L20)); `preloadCustomerExpressions()` tải sẵn cả Corgi/Capybara đang khóa ([game.js:3287-3292](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3287-L3292)).
   - **File trùng lặp & thừa trong bản Poki**: `apple-touch-icon.png` trùng y hệt (SHA-256 giống nhau) ở gốc và `assets/` (70 KB), cộng `icon-512.png` (124.6 KB) + `icon-192.png` (38.8 KB) = **233.4 KB** icon PWA không dùng trong iframe Poki.
2. **Rò rỉ GPU & hiệu năng mobile yếu**:
   - `.start-screen.hidden` chỉ đặt `opacity: 0` chứ **không `display: none` hay `visibility: hidden`** ([style.css:1617-1621](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1617-L1621), [game.js:7924-7927](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7924-L7927)) → 5 ảnh PNG trên màn tiêu đề (`heroFloat`, `cupBob`) vẫn chạy animation vô hạn kèm `filter: drop-shadow` phía sau suốt trận chơi!
   - Nhiều animation vô hạn ép repaint `filter: drop-shadow` và `box-shadow` mỗi frame (`jarHintGlow`, `trayHintGlow`, `readyGlow`, `urgentPulse`, `coachTargetGlow`, [style.css:627, 872, 1107, 1178, 3772](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1107)) + `.modal-overlay` dùng `backdrop-filter: blur(4px)` ([style.css:1192](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1192)).
   - `drawCupScene(dt)` vẽ lại toàn bộ canvas 60 FPS kể cả khi đứng yên, tạo tới 10 gradient/frame + `ctx.shadowBlur = 8` ở chủ đề Đêm ([game.js:5540-6254](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6254)).
3. **Lỗi bố cục / hiển thị cụ thể**:
   - **Điện thoại xoay ngang (568×320, 844×390)** rơi vào nhánh desktop `vh <= vw` → game bị thu về `0.41×–0.50×`, không có nhắc xoay dọc ([game.js:5347](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5347)).
   - **Bảng hiệu `#gradSignboard`** rộng `94px` nhưng chữ `🏆 BARISTA LV.50` tràn ra ngoài khung vàng ([index.html:443-450](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L443-L450), thấy rõ ở [day1_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_320x568.png)) và bị khay bánh `#snackTrayBar` đè lên ở ca có bánh ([festival_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_320x568.png)).
   - **`.order-ticket > .checklist { overflow: hidden; }`** ([style.css:3515](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3515)) có thể cắt mất dòng chip cuối trên đơn nhiều món (3 tầng + đá + topping + bánh) mà không báo cuộn.
   - **`.shake-btn` (`min-width: 82px`, [style.css:1479](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1479))** rộng hơn khung cha `.side-controls` (`78px`, [style.css:838](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L838)).
   - **`meta viewport` khóa zoom** (`maximum-scale=1.0, user-scalable=no`, [index.html:5](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L5)), ảnh hưởng khả năng tiếp cận.
4. **Chữ sai sự thật, hardcode & thuật ngữ lập trình lộ ra UI**:
   - **Hướng dẫn sai lịch mở khóa**: `help.guests` vẫn ghi `"VIP từ Ngày 3, Khách Ẩn Ý từ Ngày 4"` cả VI lẫn EN ([i18n.js:668, 1981](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L668)), trái ngược với `PACE.v2` (`vip: 5`, `mystery: 10`, [game.js:650-651](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L650-L651)).
   - **Chuỗi tiếng Anh hardcode không qua `i18n`**: `🔥 HOT TREND +30%` ([game.js:778](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L778)), `🎨 MIX`, `👑 VIP ×1.8`, `⭐ SIGNATURE` ([game.js:3474-3489](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3474-L3489)), `Barista Lv.X`, `MAX Lv.50` ([game.js:559-560](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L559-L560)), `'Schema v' + st.schemaVersion` ([game.js:7961](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7961)).
   - **Thuật ngữ kỹ thuật trong Cài đặt**: `LocalStorage`, `Schema v9`, `SFX`, `Checksum`, `Base64`, `BP3...` ([i18n.js:41, 641-651](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L641-L651), [settings_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/settings_320x568.png)) làm người chơi phổ thông/trẻ em khó hiểu.
5. **Âm thanh & Poki SDK tinh chỉnh chưa tới**:
   - `BaristaAudio.setMusicEnabled(true)` chạy trước cử chỉ chạm ([game.js:8765](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8765)), khiến `setInterval(scheduleMusicBeat, 330)` chạy rỗng và dễ rớt tiếng chuông khách đầu tiên trên iOS Safari do không có hook mở khóa `pointerdown` toàn cục ([audio.js:97, 136](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L97)).
   - SFX đi thẳng ra `ctx.destination` không có master bus riêng (mức `startPour` 0.24 và `playShake` 0.22 hơi gắt so với nhạc nền nhẹ 0.055 khi đeo tai nghe **(phán đoán)**, [audio.js:184, 429](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L184)).
   - `GameSDK.happyTime()` gọi ở **mọi ly 3⭐** ([game.js:4925](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4925)) — Poki khuyến nghị chỉ gọi `happytime()` ở khoảnh khắc đặc biệt (lên cấp, xong ca, phá kỷ lục, chuỗi Fever) chứ không gọi mỗi 15 giây.

---

## 6. ĐỀ XUẤT ƯU TIÊN (tối đa 8 việc, xếp theo Tác động / Công sức)

| # | Việc nên làm (Tác động / Công sức) | File cần sửa | Tiêu chí xong đo được |
|---|---|---|---|
| **1** | **Sửa Ca 1 thành đúng "Boba Paws" & tắt đuổi khách ở Ca 1** *(Tác động Rất cao / Công sức S)*: Tặng sẵn `boba: 3` từ khởi tạo, cho ly đầu hoặc ly 2 là Trà Sữa Trân Châu (2 tầng + trân châu), ẩn khay topping chưa dùng ở Ca 1, và giữ thanh kiên nhẫn Ca 1 không tụt về 0 (chỉ cảnh báo ở 20%) + ẩn nút QC thưởng khỏi Báo cáo Ngày 1. | [js/save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js), [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) | Người mới rót & thả trân châu trong ≤15s đầu; 0 khay `0` vô nghĩa ở Ca 1; tỷ lệ khách bỏ về Ca 1 = 0%; 0 nút QC xuất hiện trước Ngày 2. |
| **2** | **Đẩy Nhập kho tự động (hoặc đơn giản hóa mạnh ở Ngày 2–3)** *(Tác động Rất cao / Công sức S)*: Ngày 2 tự nạp gói khởi đầu hoặc hiện duy nhất 1 thẻ "Nhập nhanh 1 bấm" (thu gọn danh sách chi tiết vào `<details>`), chỉ mở bảng nhập tay đầy đủ + HSD từ Ngày 4 cùng Dự báo. | [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js), [js/coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js), [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js) | Qua màn Nhập kho Ngày 2–3 chỉ cần **1 bấm** không cần cuộn trên 320×568; hộp chữ quy tắc ≤15 từ. |
| **3** | **Tối ưu gói Poki & hiệu năng mobile** *(Tác động Cao / Công sức S–M)*: Nén PNG sang WebP (hoặc PNG-8), bỏ icon PWA thừa/trùng trong `dist/poki`, gộp & minify 24 JS + CSS trong `build-poki.cjs`; lazy-load PNG khay/khách chưa mở khóa; đặt `display: none` cho `.start-screen.hidden` & bỏ `backdrop-filter`/animation `drop-shadow` vô hạn. | [scripts/build-poki.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs), [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css), [js/dock-art.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) | Tổng `dist/poki/` giảm từ **3.87 MB → ≤1.5 MB**; số request lạnh đầu game từ **~50 → ≤12**; 0 CSS animation chạy nền khi `.start-screen.hidden`. |
| **4** | **Chuẩn hóa Poki Rewarded Ads & `happyTime()`** *(Tác động Cao / Công sức S)*: Thêm 3 điểm thưởng đúng ngữ cảnh: (a) **Hồi sinh +1 mạng Đua Điểm** (1 lần/lượt), (b) **Sửa máy miễn phí** khi độ bền <50%, (c) đổi `+45🪙` cố định ở Shop thành **scaling theo chi nhánh/ngày** (ví dụ `max(45, rent*2.5)`). Chuyển `happyTime()` sang các mốc đặc biệt (3⭐ liên tiếp/Fever, xong ca 3⭐, lên cấp, phá kỷ lục). | [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js), [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) | Có 4–5 điểm Rewarded Ad đều hoạt động và tự ẩn khi `adBlocked`; `happyTime()` gọi tối đa 1–2 lần/ca thay vì mỗi ly. |
| **5** | **Mở chỗ tiêu vé `🎟️` sớm + Hũ tiền boa quay lại D1** *(Tác động Cao / Công sức S–M)*: Cho phép tiêu vé `🎟️` ngay từ Ngày 2–4 (ví dụ 2–3 phụ kiện mũ/nơ SVG cho mèo chủ quán hoặc 1 bộ vật phẩm quầy giá 1–2🎟️ thay vì khóa toàn bộ tới Ngày 14), đồng thời thêm Hũ tiền boa tích lũy tối đa 8 giờ ngoại tuyến (cập nhật qua `Date.now()` so với `lastSaved`) nhận ngay ở Màn chính khi quay lại D1. | [js/daily-meta.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js), [js/decor-studio.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js), [js/save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) | Người chơi Ngày 2 nhận `1🎟️` có ngay ít nhất 2 món mua được; mở lại game sau ≥1 giờ thấy quà Hũ tiền boa có thể bấm nhận 1 chạm. |
| **6** | **Sửa lỗi UX mobile 320×568, xoay ngang, audio iOS & lỗi chữ/UI** *(Tác động Cao / Công sức S–M)*: Tăng vùng bấm (hit area) các nút HUD/tab/coach lên tối thiểu 36px hiển thị (hoặc giữ tỷ lệ tối thiểu ở 320px), thêm màn nhắc xoay dọc khi mobile landscape (`vh < 430 && vw > vh`), mở khóa WebAudio trên `pointerdown` đầu tiên, sửa bảng `#gradSignboard` tràn chữ/đè khay bánh, sửa `help.guests` sai ngày, và thay các chuỗi hardcode/jargon (`LocalStorage`, `Schema`, `HOT TREND`, `MIX`). | [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html), [js/audio.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js), [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) | 0 nút chính/HUD <32px trên 320×568; 0 chữ tràn/đè trong bộ ảnh chụp `ui-shots`; 0 chuỗi hardcode EN trong bản VI; âm thanh phát ngay ly 1 trên iOS Safari. |
| **7** | **Tùy chọn Chế độ Thư giãn (Cozy Career)** *(Tác động Trung bình–Cao / Công sức S)*: Thêm nút gạt trong Cài đặt (và gợi ý nếu thua/khách bỏ về 2 lần ở Ngày 1–3) giúp kéo dài 2× hoặc tắt bỏ về vì hết kiên nhẫn (vẫn nhận xu/sao/XP đầy đủ, chỉ tắt bonus tốc độ/Fever). | [js/save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html), [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js) | Bật Chế độ Thư giãn cho phép hoàn thành ca Career không walkout, có kiểm thử trong `docs/audit.cjs` xác nhận kinh tế không bị phá. |
| **8** | **Tận dụng không gian Desktop 16:9 & thêm 1 động tác pha chế mới ở Chi nhánh 2** *(Tác động Trung bình–Cao / Công sức M)*: Trên màn ngang `vw >= 900px`, mở rộng nền quán cà phê/kệ trang trí ra hai bên (hoặc đặt bảng Công thức / Sổ mục tiêu sang cột phụ) để xóa 2 dải nâu chết; đồng thời thêm 1 động tác xúc giác mới (vd: **kéo dán nắp & chọc ống hút** ở ly đặc biệt/Chi nhánh 2) và vẽ đủ biểu cảm cho Corgi/Capybara. | [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js), [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js) | Trên 1366×768 không còn >50% nền trơn trống; 6/6 khách có đủ bộ biểu cảm; có ≥1 động tác pha chế mới kích hoạt từ giữa game. |

### Những việc KHÔNG nên làm lúc này
- **KHÔNG thêm thêm tab/tiền tệ mới vào Sổ quán**: Sổ quán đã có tới **9 tab** ([index.html:674-685](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L674-L685)) và 7 loại chỉ số/tiền — thêm nữa chỉ làm phình UI mà không cứu được độ lặp của lõi chơi.
- **KHÔNG làm đa nhiệm 2–3 ly cùng lúc (kiểu Overcooked/Cooking Fever)**: phải đập toàn bộ cấu trúc 1 ly (`cup`/`order`), hỏng trải nghiệm 1 tay trên mobile và phá bản sắc "ấm cúng, canh vạch tỉ mỉ".
- **KHÔNG tự dựng server Bảng xếp hạng / Tài khoản riêng cho Poki**: tốn công vận hành, vướng chính sách bảo mật/trẻ em trên Poki, lợi ích giữ chân thấp hơn nhiều so với tối ưu 3 phút đầu.
- **KHÔNG viết thêm cốt truyện dài chữ (visual novel) hay thêm nội dung sau Lv.50 trước khi có dữ liệu Poki**: 95%+ người chơi web chưa đi tới Lv.20 **(phán đoán)** — đầu tư tiếp vào endgame Lv.50+ lúc này có ROI gần bằng 0.


## Khảo sát lần 13 · Giai đoạn 16: sửa ngay, tải nhanh, Poki, giữ chân, 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd16.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

Báo cáo phản biện độc lập cho kế hoạch **Giai đoạn 16** (chỉ đọc code/tài liệu, không chạy lệnh terminal nên không chạy `git diff`; toàn bộ dẫn chứng đối chiếu trực tiếp trên trạng thái file hiện tại sau GĐ15, các nhận định thiết kế/người chơi chưa có telemetry ghi rõ **(phán đoán)**).

---

## 1. NHÓM SỬA NGAY

### (a) Khay topping hết hàng hiện biểu tượng thay ảnh → **Quay về ảnh khay xám + nhãn `0`/`HẾT`**
- **Vấn đề trong code**:
  - [js/game.js:6781-6783](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6781-L6783) (`renderDispensers`) render `<div class="tray-wrap tray-placeholder">${top.icon}</div>` khi hết kho; [js/game.js:1229-1232](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1229-L1232) thay lại thành ảnh khi có hàng.
  - **`.tray-placeholder` hoàn toàn không có rule CSS nào trong `style.css`**. Vì `.top-btn` có `background: transparent; border: none; height: 70px` ([style.css:1098-1109](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1098-L1109)), emoji `🍓`/`🍊` hiện ở cỡ chữ mặc định (~13px) trôi lơ lửng cạnh 3 khay inox 3D, trông như ảnh lỗi.
  - **Lệch trạng thái trong cùng ca**: nếu một khay (vd `boba`) hết hàng *giữa ca*, `refreshDispenserStockBadges()` ([js/game.js:1227-1240](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1227-L1240)) giữ ảnh PNG xám hóa (`.out-of-stock`, [style.css:1954-1958](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1954-L1958)), nhưng sang ca sau hoặc sau khi đổi ngôn ngữ thì biến thành emoji trần.
  - Sau khi nén WebP (mục 2), 2 ảnh `tray_berry` + `tray_citrus` chỉ tốn ~15–25 KB tổng — không đáng đánh đổi thẩm mỹ màn chơi đầu tiên.
- **Cách sửa**:
  - [js/game.js:6781-6783](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6781-L6783): luôn dùng `window.DockArt.createToppingTrayHTML(top)`.
  - [js/game.js:1229-1232](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1229-L1232): xóa nhánh `placeholder.outerHTML`.
  - [js/dock-art.js:32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js#L32): giữ `DockArt.preload()` có chọn lọc như hiện tại (để [docs/sdk-test.cjs:10-43](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/sdk-test.cjs#L10-L43) vẫn xanh), thêm `loading="lazy"` trên `<img class="tray-img">`.

### (b) Ảnh ly cho `boba_milk` → **Sinh file ảnh riêng từ `cup_taro.png` bằng Python PIL (không dùng CSS tint)**
- **Kiểm tra thực tế ảnh PNG**:
  - `assets/cup_coffee.png` (đang gắn tạm ở [js/recipes.js:172](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L172)) là cà phê nâu đậm **không có trân châu** → sai trực quan trong Sổ Công Thức và Tập pha.
  - `assets/cup_strawberry.png` có trân châu nhưng có thêm **kem tươi + lát dâu** (sai thành phần `boba_milk`).
  - `assets/cup_taro.png` có **đúng cấu trúc 100% của `boba_milk`**: ly nhựa trong, sữa đục + đá, hạt trân châu đen ở đáy, ống hút đơn, không kem/dâu.
- **Cách sửa**:
  - Không dùng CSS filter theo `recipe.id` vì `recipe.img` được render ở nhiều nơi ([js/game.js:2734](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2734), [js/game.js:7627](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7627), [js/tales-view.js:103](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales-view.js#L103)).
  - Chạy 1 script Python PIL 13 offline tạo `assets/cup_boba_milk.png` từ `assets/cup_taro.png`: chọn các pixel tông tím (`hue` trong vùng tím và không quá tối để chừa nguyên hạt trân châu nâu đen), hạ bão hòa & kéo sáng sang tông sữa kem ấm `#f5ead6` (ống hút đổi sang màu caramel/nâu kem `#a67449`).
  - Đổi [js/recipes.js:172](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L172) thành `img: 'assets/cup_boba_milk.png'`. Test [docs/progression-test.cjs:24](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs#L24) (`fs.existsSync(r.img)`) tự pass.

### (c) `.shake-btn` (`min-width: 82px`) tràn `.side-controls` (`78px`)
- **Bằng chứng**: `.side-controls` rộng `78px` ([style.css:832-840](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L832-L840)), `.shake-btn` đặt `min-width: 82px; padding: 8px 10px` ([style.css:1468-1481](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1468-L1481)), còn `.out-stock-btn` lại đặt `width: 68px` ([style.css:1966](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1966)).
- **Cách sửa**:
  - [style.css:1472-1479](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1472-L1479): đổi `.shake-btn` sang `width: 100%; min-width: 0; padding: 8px 5px; font-size: 11px;` (khớp `.serve-btn` ở [style.css:842-855](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L842-L855), đủ chứa `SHAKE (0/3)` không xuống dòng).
  - [style.css:1966](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1966): đổi `.out-stock-btn` từ `width: 68px` → `width: 100%` cho thẳng mép cột nút.

### (d) `.order-ticket > .checklist { overflow: hidden; }` cắt dòng chip
- **Nguyên nhân sâu**: `.order-ticket` có `max-height: calc(100% - 8px)` và `.order-ticket > .checklist` có `min-height: 0; overflow: hidden; flex-shrink: 1` ([style.css:3509-3515](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3509-L3515)). Khi đơn nhiều món (3 tầng + đá + topping + bánh), **chính `.checklist` tự co lại và cắt ẩn dòng chip cuối** nên `t.scrollHeight <= t.clientHeight` → `fitOrderTicket()` ([js/game.js:3552-3557](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3552-L3557)) **không phát hiện tràn để bật `.compact`**!
- **Cách sửa**:
  - [style.css:3515](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3515): đổi thành `overflow-y: auto; scrollbar-width: thin; touch-action: pan-y;` để không bao giờ mất thông tin thành phần.
  - [style.css:3640-3646](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3640-L3646): trên `.order-ticket.compact:not(.mystery-order) .ticket-quote`, thêm `display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;` (cắt bớt câu thoại trang trí khi quá chật, chừa chỗ cho chip; giữ nguyên câu đố Ẩn Ý).
  - [js/game.js:3552-3557](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3552-L3557): sửa điều kiện `fitOrderTicket()` kiểm tra **cả** tràn trong checklist:
    `const cl = document.getElementById('orderChecklist');`
    `if (t.scrollHeight > t.clientHeight + 1 || (cl && cl.scrollHeight > cl.clientHeight + 1)) t.classList.add('compact');`

### (e) Lỗi / điểm rủi ro khác phát hiện từ Giai đoạn 15
1. **Nhắc xoay ngang `#rotatePrompt` không tạm dừng ca & lỗi cú pháp trên Safari < 16.4**:
   - [style.css:46](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L46) dùng `@media (any-pointer: coarse) and (orientation: landscape) and (height < 500px)` → **cú pháp `height < 500px` không chạy trên iOS Safari < 16.4**. Đổi sang `(max-height: 499px)`.
   - Khi người chơi lỡ xoay ngang **giữa ca**, `#rotatePrompt` chỉ che màn hình nhưng `syncGameplay()` ([js/game.js:6595-6601](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6595-L6601)) không kiểm tra trạng thái xoay ngang → **khách vẫn tụt kiên nhẫn và bỏ về sau màn phủ**, đồng thời không gọi `GameSDK.gameplayStop()`. Cần thêm `const rotateBlocked = matchMedia('(any-pointer: coarse) and (orientation: landscape) and (max-height: 499px)').matches;` vào biến `paused` của `syncGameplay()`.
2. **`unlockAudio()` gỡ listener trước khi xác nhận iOS unlock thành công**:
   - [js/audio.js:30-37](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L30-L37) gỡ `pointerdown`/`keydown` đồng bộ ngay khi `ensureCtx(true)` trả về `ctx`. Trên iOS Safari, một số lần `pointerdown` đầu (như chạm vuốt) có thể không chuyển `ctx.state` sang `'running'` ngay, khiến listener bị gỡ sớm và nhạc nền im tới khi có thao tác SFX khác. Nên lắng nghe thêm `touchend` và chỉ gỡ listener khi `c.state === 'running'` (hoặc trong `.then()` của `c.resume()`).
3. **Nút HUD nới vùng bấm 44px trượt đè sang `.hud-left` trên màn 320×568**:
   - [js/game.js:5358-5377](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5358-L5377) (`fitHudTargets`): ở 320×568 (`scale ≈ 0.744`), `size = 44px`. Với 4–5 nút trong `.hud-actions` (đặc biệt chế độ Đua có `#btnEndless` + 4 nút = 220px), `--tap-right` đẩy vùng `::before` của nút ngoài cùng bên trái tràn sang đè lên cụm `🪙`/`⭐` ở `.hud-left` (chạm nhầm vào `⭐` sẽ kích nhầm `#btnQuests` hoặc thoát Đua). Nên kẹp `edge` không vượt quá `actions.getBoundingClientRect().left / currentFrameScale - 4`, hoặc giảm nhẹ padding giữa các pill bên trái để `.hud-actions` đủ rộng.
4. **Kiên nhẫn Ngày 1 chạm sàn 15% vẫn nháy đỏ + mặt cáu vô hạn**:
   - [js/game.js:6668-6683](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6668-L6683): khi `gentleDay === true` giữ `order.patience` ở `15%`, dòng `isUrgent = pct > 0 && pct <= 30` vẫn bật `urgentPulse` đỏ nháy và mặt `impatient` mãi mãi. Nên đặt `const isUrgent = !gentleDay && pct > 0 && pct <= 30;` (giữ thanh chuyển màu cam/đỏ tĩnh, không nhấp nháy hù trẻ nhỏ **(phán đoán)**).
5. **Hồi sinh Đua (`btnReviveAd`) đốt mất lượt dù quảng cáo lỗi/no-fill**:
   - [js/game.js:8765-8776](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8765-L8776) gán `run.reviveUsed = true` *trước* `await runAd(true)` (khác với `btnDoubleCoinsAd` ở [js/game.js:8816](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8816) và `btnSponsorAd` ở [js/game.js:8827](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8827)). Nếu Poki trả `false` do no-fill, người chơi mất luôn nút hồi sinh. (Lưu ý: [docs/browser-test.cjs:3529-3540](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3529-L3540) đang assert `!shown(revive.id)` sau `'skip'`/`'offline'`, nên nếu giữ hành vi chỉ cho bấm 1 lần thì chấp nhận, còn nếu muốn cho thử lại khi lỗi mạng thì cần sửa đồng bộ test).
6. **Cache query `?v=` của `js/sdk.js` chưa nâng**:
   - [index.html:839](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L839) vẫn giữ `js/sdk.js?v=barista63` dù GĐ15 đã thêm `happyTime()` ở [js/sdk.js:83](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L83) → bản web không qua Poki có nguy cơ dùng cache cũ và `TypeError: GameSDK.happyTime is not a function`. Đổi lên `barista79`.

---

## 2. TẢI NHANH CHO POKI (Node 22 + Python PIL 13, không mạng)

### Thiết kế pipeline trong `scripts/build-poki.cjs` (+ helper `scripts/png-to-webp.py`)
1. **Chuyển PNG → WebP bằng Python PIL 13 (KHÔNG giữ PNG dự phòng trong `dist/poki/`)**:
   - *Vì sao không giữ PNG dự phòng*: WebP RGBA được hỗ trợ >97% trình duyệt hiện đại (Safari/iOS 14+ từ 2020, mọi Chrome/Firefox/Edge hỗ trợ Poki). Giữ cả hai làm phình ~1,3× dung lượng gói Poki mà static CDN của Poki không tự đàm phán `Accept: image/webp`. Bản dev ở thư mục gốc vẫn giữ nguyên 100% PNG.
   - *Chi tiết chuyển đổi*:
     - Chuyển toàn bộ `dist/poki/assets/*.png` **trừ `favicon-32.png`** (giữ PNG ~1–2 KB cho `<link rel="icon">`) sang `.webp` bằng `PIL.Image.save(..., 'WEBP', quality=82, method=6)`, sau đó xóa các `.png` đã chuyển trong `dist/poki/assets/`.
     - **Tối ưu thêm (tác động lớn nhất)**: các ảnh khách `cust_*.png` hiển thị lớn nhất là `132×132px` trên màn tiêu đề ([style.css:1680](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1680)) và `118×118px` trên quầy ([style.css:730](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L730)) — ở DPR 2 chỉ cần tối đa `280–320px`. Dùng `im.thumbnail((320, 320), Image.Resampling.LANCZOS)` cho `cust_*.png` (và max `256px` cho `jar_*.png`, `tray_*.png`, `cup_*.png` nếu file gốc lớn hơn) trước khi lưu WebP giúp giảm thêm 40–55% mà không giảm độ nét hiển thị.
     - Vẫn loại trừ `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` và không chép `manifest.json` như hiện tại ([scripts/build-poki.cjs:9-15](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs#L9-L15)).
2. **Nối 24 file JS theo đúng thứ tự đọc động từ `index.html` thành 1 file `app.<hash8>.js`**:
   - Dùng regex trích thứ tự `<script src="js/([^"?]+)">` trực tiếp từ `index.html` ([index.html:839-862](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L839-L862)) để không bao giờ lệch thứ tự.
   - Chạy transform loại CrazyGames cho `js/sdk.js` và `js/save-manager.js` **trước khi nối** (giữ kiểm tra cấm `/crazygames/i` ở cuối build).
   - Vì cả 24 file đều là IIFE (`window.X = (() => { ... })();` hoặc `(() => { ... })();`), không có ES `import/export` hay biến global `let/const` trùng tên, nối an toàn bằng dấu ngăn `;\n` + comment tên file ngắn.
   - **Không tự viết JS minifier bằng regex** (rất dễ hỏng template literal, regex literal, URL `https://`). Sau khi nối, chạy `new vm.Script(bundle)` (có sẵn trong Node 22) để bắt lỗi cú pháp ngay lúc build.
   - Không copy thư mục `js/` rời sang `dist/poki/`; thay 24 thẻ `<script>` trong `dist/poki/index.html` bằng:
     ```html
     <script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>
     <script src="app.<hash8>.js"></script>
     ```
3. **CSS**: Hiện chỉ có 1 file `style.css` (104 KB, không có `url(...png)`). Trong `dist/poki/`, có thể strip comment `/*...*/` + dòng trống thừa an toàn (chú ý không đụng nội dung trong dấu nháy `content: '...'`), xuất thành `style.<hash8>.css` (gzip chỉ còn ~18–20 KB).
4. **Đổi đường dẫn `.png` → `.webp` trong output `dist/poki/`** và bước kiểm tra tự động cuối build:
   - Quét mọi chuỗi `assets/[a-zA-Z0-9_-]+\.(png|webp|svg)` trong `dist/poki/index.html` và `dist/poki/app.*.js`, khẳng định 100% file tồn tại trong `dist/poki/assets/` và báo danh sách file thừa không được tham chiếu.

### Bảng rủi ro & danh sách chỗ hardcode đường dẫn ảnh
| File:dòng | Đường dẫn / Biểu thức ảnh | Rủi ro khi đổi sang WebP / bundle |
|---|---|---|
| [index.html:13](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L13) | `assets/favicon-32.png?v=barista63` | **Giữ nguyên PNG** (không đổi đuôi). |
| [index.html:33-38, 252](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L33-L38) | `assets/cust_cat.png`, `cust_bunny.png`, `cup_coffee/strawberry/matcha.png` | Phải rewrite `.png` → `.webp` trong `dist/poki/index.html`. |
| [js/recipes.js:97-125, 140-239, 433-607](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L97-L125) | 28 `assets/cust_*.png` + 6–7 `assets/cup_*.png` | Rewrite trong bundle; giữ nguyên `.svg` của Corgi/Capybara ([js/recipes.js:128-135](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L128-L135)). |
| [js/dock-art.js:13, 17, 25, 32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js#L13) | `` `assets/jar_${id}.png?v=${VER}` ``, `` `assets/tray_${id}.png?v=${VER}` `` | Có `?v=${VER}` ngay sau `.png` → regex rewrite phải khớp `\.png(?=["'?`])`, không chỉ `\.png['"]`. |
| [js/game.js:2274](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2274) | `img: 'assets/cup_coffee.png'` (trong `generateCustomMixRecipe`) | Rất dễ sót nếu chỉ rewrite `recipes.js`. |
| **[js/game.js:2701](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2701)** | `/^assets\/cust_\w+\.(png\|svg)$/.test(rv.custExprImg)` | **RỦI RO NGHIÊM TRỌNG**: nếu không sửa thành `\.(png\|webp\|svg)$` ở ngay bản gốc, **mọi save giữa ca trên bản Poki sẽ bị `restoreCareer()` từ chối và xóa mất ca!** Nếu người chơi nhập mã `BP3.` từ bản PNG sang bản WebP, cần thêm fallback đổi `.png`→`.webp` (hoặc `onerror` fallback) ở `openDayReviewsModal` ([js/game.js:5038](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5038)). |
| [js/game.js:4383](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4383) | `tmp.toDataURL('image/png')` | Data URL runtime — **TUYỆT ĐỐI KHÔNG** đụng vào. |
| `style.css` | Không có `url(...png)` | An toàn. |

- **Thứ tự script & `?v=`**:
  - `js/sdk.js` phải đứng đầu, `js/i18n.js` đứng thứ 2 (vì mọi module đều gọi `const { t } = window.I18N` ở top-level), `js/coach.js` trước `js/save-manager.js`, `js/recipes.js` trước `js/dock-art.js`, `js/journal-view.js`, `js/game.js` cuối cùng. Đọc trực tiếp từ `index.html` đảm bảo đúng 100%.
  - Bản dev giữ `?v=barista79` như quy ước; bản Poki đổi tên file có hash nội dung (`app.<hash8>.js`, `style.<hash8>.css`) nên miễn nhiễm cache cũ.
- **Test nào sẽ vỡ?**:
  - Toàn bộ bộ test hiện tại (`docs/*-test.cjs`, `docs/audit.cjs`, `docs/journey-balance.cjs`, `docs/browser-test.cjs`) đọc từ thư mục gốc → **0 test hiện tại bị vỡ**.
  - **Cần bổ sung test cho `dist/poki/`**: (1) unit test trong `docs/sdk-test.cjs` kiểm tra `dist/poki/app.*.js` parse được, không còn `crazygames`, mọi `assets/*` tham chiếu đều tồn tại, `restoreCareer()` chấp nhận `assets/cust_cat_star3.webp`; (2) chạy smoke test Chrome trên `dist/poki/index.html` kiểm tra `img.complete && img.naturalWidth > 0` cho ảnh màn tiêu đề và Ngày 1.
- **Mục tiêu dung lượng khả thi** *(ước tính kỹ thuật từ số đo 3,83 MB / 76 tệp hiện tại)*:
  - Ảnh (~2,93 MB PNG) → WebP q82 (+ resize hợp lý): **~0,45–0,85 MB**.
  - 1 JS gộp (0,76 MB chưa nén; **~170–190 KB gzip**) + 1 CSS (0,09 MB; **~18 KB gzip**) + HTML (0,03 MB).
  - **Tổng `dist/poki/` chưa nén**: từ **3,83 MB → ≤ 1,5–1,7 MB** (giảm ~55–60%); **tải lạnh lần đầu qua mạng (gzip/brotli)**: **≤ 0,55 MB** và **≤ 14 HTTP request** (giảm từ ~50 request).

---

## 3. ĐỐI CHIẾU YÊU CẦU KỸ THUẬT POKI (SDK v2)

| Hạng mục Poki SDK v2 / QA | Hiện trạng trong code | Đạt? | Chỗ chưa đạt & cách sửa |
|---|---|---|---|
| **Khởi tạo `PokiSDK.init()` & AdBlock** | [js/sdk.js:12-38](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L12-L38), [js/game.js:8835-8836](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8835-L8836) | **Chưa đạt hoàn toàn** | `GameSDK.init()` không có timeout: nếu CDN Poki treo, `#startScreen` kẹt `inert = true` vĩnh viễn ([js/game.js:8835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8835)). **Sửa**: bọc `Promise.race` timeout ~6s trong `sdk.js:init()`, hết giờ set `adBlocked = true` để game vẫn vào chơi được. |
| **`gameLoadingFinished()`** *(SDK v2 không còn bắt buộc `gameLoadingStart`)* | [js/sdk.js:40-44](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L40-L44), [js/game.js:8854](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8854) | **Gần đạt** | Gọi `gameLoadingFinished()` ngay khi `preloadCustomerExpressions()` mới bắt đầu tải bất đồng bộ ([js/game.js:8845-8854](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8845-L8854)), dễ lộ hình tiêu đề chưa tải xong khi loader Poki tắt. **Sửa**: `await Promise.race([chờ .start-hero img decode, timeout 2000ms])` rồi mới gọi `gameLoadingFinished()`. |
| **`gameplayStart()` / `gameplayStop()`** | [js/sdk.js:46-56](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L46-L56), [js/game.js:6595-6601](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6595-L6601) | **Chưa đạt** | (1) Khi xoay ngang mobile hiện `#rotatePrompt`, không gọi `gameplayStop()` (mục 1e). (2) `sdk.js:76` tự gọi `gameplayStart()` trong `finally` nếu `wasPlaying === true` — dễ gây bật play sai lúc khi đang chuyển màn; nên để `syncGameplay()` trong `game.js` là nguồn sự thật duy nhất (bỏ tự resume trong `sdk.js` hoặc chỉ dùng qua `runAd`). |
| **`commercialBreak()` chỉ ở điểm chuyển & callback tắt tiếng** | [js/sdk.js:17, 58-78](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L17), [js/game.js:8255, 8262, 8710, 8752](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8710) | **Gần đạt** | Đúng vị trí (chuyển ngày từ Ngày 2, chơi lại Đua, chuyển/chơi lại Thử thách), không cắt ngang lúc pha. **Chưa tối ưu**: Poki SDK v2 hỗ trợ `commercialBreak(() => mute())` để *chỉ* tắt tiếng khi QC thực sự chiếu; hiện `runAd()` ([js/game.js:8788](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8788)) tắt tiếng trước ở mọi lần gọi nên mỗi lần bấm chuyển ngày không có QC vẫn bị ngắt nhạc 1 nhịp. Truyền callback pause vào `PokiSDK.commercialBreak(onStart)` sẽ mượt hơn. |
| **`rewardedBreak()` & tắt âm khi QC** | [js/game.js:8765-8833](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8765-L8833), [js/audio.js:167-179](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L167-L179) | **Chưa đạt 1 điểm** | `runAd()` có **timeout 90s** ([js/game.js:8794](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8794)): nếu QC thưởng + end-card chưa đóng sau 90s, `finally` sẽ gọi `setMasterMuted(false)` làm **nhạc game phát đè lên QC Poki** (lỗi nặng khi QA Poki test). **Sửa**: bỏ timeout 90s khi `platform === 'poki'` (tin tưởng Promise của Poki SDK), chỉ giữ timeout cho nền tảng khác/local. Đồng thời truyền callback mute vào `game.rewardedBreak(onStart)`. |
| **`happytime()` có chọn lọc** | [js/game.js:145, 1945-1949, 4494, 4748, 5127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1945-L1949) | **Đạt** | Đã bỏ gọi ở mọi ly 3⭐; tối đa 1 lần/ca (FEVER, ca sạch 3⭐, phá kỷ lục Đua) + lên cấp. |
| **Chặn cuộn trang (Space/Arrow) & chuột phải** | [js/game.js:8046-8052, 8166-8169](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8166-L8169) | **Chưa đạt 1 điểm** | Khi `!playing` (màn tiêu đề/modal) và focus nằm trên `<button>`, [js/game.js:8167](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8167) `return` sớm trước `e.preventDefault()` → bấm `ArrowUp`/`ArrowDown` có thể cuộn trang bọc Poki! **Sửa**: luôn `preventDefault()` cho `Arrow*` (trừ khi focus trong `input/textarea` hoặc danh sách đang cuộn), chỉ chừa `Space` cho kích nút khi `!playing`. |
| **Không link ngoài, không đăng nhập, không dấu vết đối thủ** | [scripts/build-poki.cjs:30-46](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs#L30-L46), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) | **Đạt** | Không có `<a href>` ngoài, không login, build tự quét cấm `crazygames`. |
| **`localStorage` đúng chuẩn Poki** | [js/save-manager.js:12, 295-315, 354-355, 385, 444](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L354-L355) | **Gần đạt** | Đã dùng `poki_ignore_bp_test` khi probe và có memory fallback khi iframe chặn storage. **Cải thiện**: các key backup phụ `_pre_v9`, `_pre_journal`, `_before_import` chưa có tiền tố `poki_ignore_` → nên gắn `poki_ignore_` cho bản backup phụ (hoặc bỏ ghi backup phụ trên bản Poki) để tránh đồng bộ thừa lên Poki Cloud Storage. |
| **Hỗ trợ Mobile & Desktop** | [js/game.js:5319-5356](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5319-L5356), [style.css:45-61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L45-L61) | **Cần nâng cấp** | Mobile dọc đạt sau khi sửa 1e; Desktop 16:9 hiện bỏ trống ~68% diện tích (không bị reject cứng nhưng yếu trên Poki Desktop — xử lý ở mục 4). |

---

## 4. GIỮ CHÂN — 3 tính năng tối ưu nhất (Tác động / Công sức, không cần họa sĩ)

Mỗi tính năng đánh trúng 1 điểm rơi khác nhau của phễu Poki (**D1 sau Ca 1**, **Phiên 1–D7 nhóm casual/trẻ em**, **30 giây đầu & phiên Desktop**).

### Tính năng 1: Hé lộ Điểm danh 7 ngày & Món Hot ngày mai ngay ở Báo cáo Ngày 1 *(Công sức: XS · Tác động D1: Cao)*
- **Vấn đề hiện tại**: [js/game.js:5078](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5078) chặn `dayState.day < 2` khiến `#dayComeback` ẩn hoàn toàn ở Báo cáo Ngày 1. Người chơi Poki chơi xong Ca 1 (~2 phút) rồi thoát **không hề biết** game có quà điểm danh 7 ngày và Món Hot +30% **(phán đoán)**.
- **Thiết kế cụ thể**:
  - Ở `renderDayComeback()` ([js/game.js:5074-5104](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5074-L5104)): với `dayState.day === 1` (khi `!hasSaveWarning`), hiện 1 thẻ gọn không có nút bấm claim: `"🎁 Mở quán Ngày 2 để nhận quà Điểm danh +40 🪙 & mở Món Hot +30% mỗi ngày!"` (vi/en). Không bật nút `#btnDayCheckin`, không hiện QC, không tạo chấm đỏ gây rối.
  - Ở `renderStartToday()` ([js/game.js:7839](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7839)): giữ ẩn ở Ngày 1 để màn tiêu đề lần đầu vào vẫn cực thoáng.
- **Số liệu kinh tế**: **0 🪙 / 0 XP / 0 ⭐ thay đổi** → `journey-balance.cjs` và `audit.cjs` bất biến 100%.
- **File sửa**: `js/game.js`, `js/i18n.js`, `docs/i18n-test.cjs`, `docs/browser-test.cjs`.
- **Tiêu chí xong & test**:
  - Kết thúc Ngày 1 trên 320×568 và 390×844: `#dayComeback` hiển thị dòng hé lộ, `#btnDayCheckin` ẩn, `#btnDoubleCoinsAd` ẩn, `.day-body` không phải cuộn (`scrollHeight <= clientHeight`).
  - Test: bổ sung assert trong `testComeback()` của `docs/browser-test.cjs` và kiểm tra đủ vi/en trong `docs/i18n-test.cjs`.

### Tính năng 2: Chế độ Thư giãn — Cozy Mode *(Công sức: S · Tác động Phiên 1 & D1–D7: Rất cao)*
- **Vấn đề hiện tại**: `tq-gentle` chỉ giữ khách ở Ngày 1; từ Ngày 2→7 kiên nhẫn gốc tụt nhanh từ 20s xuống **12s** ([js/game.js:1808](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1808)), trong khi `Practice` có 0 xu/0 sao/0 XP. Nhóm trẻ em & người thích game cozy trên Poki dễ bỏ ngang ở Ngày 2–5 khi bị khách nổi giận bỏ về **(phán đoán)**.
- **Thiết kế cụ thể**:
  - Thêm `settings.cozyMode: false` (mặc định `false`, giữ nguyên save cũ trong `save-manager.js`).
  - Nút gạt `🌿 Chế độ Thư giãn: Tắt / Bật` trong `#settingsModal`, kèm 1 gợi ý không ép buộc (hiện tối đa 1 lần ở Báo cáo ngày nếu `dayState.walkouts >= 2` trong Ngày 2–5 và đang tắt Cozy).
  - **Cơ chế khi bật Cozy Mode** (chỉ áp cho `gameMode === 'career'`, **không áp** cho Đua Điểm / Thử Thách / 5C Tốc độ 24s để giữ tính cạnh tranh):
    - Thanh kiên nhẫn tụt chậm `0.5×` và **dừng ở sàn 15%**, khách **không bỏ về** (không bật nháy đỏ `.urgent`).
    - Đánh đổi cân bằng: **tắt Thưởng tốc độ (`speedBonus = 0`)** và **giảm thưởng FEVER từ `×1.6` xuống `×1.25`**, giữ nguyên giá ly, sao, XP, tiến độ mở khóa và công dụng của Loa Lofi (Loa vẫn giúp giữ thanh xanh/vàng dễ nhìn và giữ nguyên tác dụng ở Đua/Thử thách).
- **Số liệu kinh tế**:
  - Default `cozyMode = false` → `journey-balance.cjs`, `economy.cjs`, `audit.cjs` giữ nguyên 100% kết quả hiện tại.
  - Khi bật `cozyMode = true`: thu nhập mỗi ly 3⭐ **thấp hơn ~10–18%** so với chơi chuẩn (mất `+5🪙` tốc độ và giảm nhân tip FEVER), nên không bao giờ trở thành cách cày xu tối ưu phá kinh tế, nhưng vẫn vượt xa mức hòa vốn (vì lãi ròng Career đang rất dư).
- **File sửa**: `js/save-manager.js`, `js/game.js`, `js/i18n.js`, `index.html`, `docs/save-test.cjs`, `docs/i18n-test.cjs`, `docs/browser-test.cjs`.
- **Tiêu chí xong & test**:
  - Bật Cozy ở Career Ngày 3: để hết giờ khách vẫn chờ ở 15%, `speedBonus === 0`, không walkout; vào Đua Điểm & Thử Thách khách vẫn bỏ về bình thường.
  - Save migration: save cũ mặc định `cozyMode: false`, giá trị sai kiểu tự làm sạch thành `false` (`docs/save-test.cjs`), xuất/nhập mã `BP3.` giữ nguyên trạng thái.

### Tính năng 3: Bố cục Desktop 16:9 tận dụng khoảng trống hai bên *(Công sức: S–M · Tác động 30s đầu & Phiên Desktop Poki: Cao)*
- **Vấn đề hiện tại**: Trên `1366×768` (Poki desktop/Chromebook), `#gameFrame` rộng `430px` nằm lọt thỏm giữa ~68% nền nâu trống ([day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png)). Người chơi PC vừa thấy cảm giác "game mobile port vội", vừa phải liên tục mở modal `🎯`/`📖` (làm dừng game) để xem nhiệm vụ ca hay công thức.
- **Thiết kế cụ thể (0 thay đổi cho Mobile, 0 cần họa sĩ)**:
  - Bọc `#gameFrame` trong `.desktop-stage` (`display: flex; align-items: center; justify-content: center; gap: 18px;`). Trên `< 980px` hoặc thiết bị chạm dọc, 2 panel phụ `display: none` — giữ nguyên 100% bố cục 430px, canvas và tọa độ `tutPointer`/`coachBubble`.
  - Khi `@media (min-width: 980px) and (hover: hover) and (pointer: fine)` (Desktop ngang):
    - **Cột trái (`240px`, ẩn hoàn toàn khi ở Ngày 1 chưa mở tính năng hoặc chỉ hiện thẻ Công thức gọn)**:
      - Thẻ **"Đang pha & Mẹo phím tắt"** (hiện tỷ lệ tầng, phím `1–5 / Q–T / Space / Enter`, và sở thích khách đang đứng quầy nếu đã quen ≥3❤️).
      - Thẻ **"Món Hot hôm nay & Quà điểm danh"** (từ Ngày 2, đồng bộ từ `dailyHotRecipe()` và `dailyMeta`, cho bấm nhận điểm danh 1 chạm ngay khi không mở modal).
    - **Cột phải (`240px`)**:
      - Thẻ **"Nhiệm vụ ca trực tiếp"** (3 thanh tiến độ live của `dayState.quests` + nút nhận thưởng khi xong, cập nhật ngay ở `updateQuestBadgeUI()`).
      - Thẻ **"Mục tiêu kế tiếp & Mốc mở khóa ngày mai"** (tái dùng `BaristaGoals.getNextGoal()` và `tomorrowLabel()`).
    - Nền ngoài đổi từ nâu trơn sang **họa tiết gạch/giấy dán quán ấm cùng tông chi nhánh** (CSS radial/linear pattern nhẹ, 0 KB ảnh, tự đổi màu theo `theme-cozy/garden/rooftop`).
- **Số liệu kinh tế**: **0 🪙 / 0 XP / 0 ⭐ thay đổi** — hoàn toàn là lớp hiển thị phản chiếu dữ liệu có sẵn; `journey-balance.cjs` và `audit.cjs` bất biến.
- **File sửa**: `index.html`, `style.css`, `js/game.js` (1 hàm `syncDesktopPanels()` nhẹ gọi khi đổi khách/nhiệm vụ/ngày, không chạy trong `tick()` 60fps), `js/i18n.js`, `docs/browser-test.cjs` (thêm ca `VIEWPORT=1366,768`).
- **Tiêu chí xong & test**:
  - Ở `1366×768`: không còn >40% viền trống chết; cả 2 panel hiện rõ, không tràn (`scrollWidth <= clientWidth`), nút nhận nhiệm vụ ở panel phải hoạt động 1 lần duy nhất đồng bộ với `#questsModal`; không ảnh hưởng `getBoundingClientRect()` của `#cupCanvas` và `#tutPointer`.
  - Ở `320×568` và `390×844`: 2 panel hoàn toàn `display: none`, bộ test mobile xanh 100%.

### Vì sao KHÔNG chọn 4 ứng viên còn lại ở Giai đoạn 16
1. **Hũ tiền boa offline có trần**: Đã có **Điểm danh 7 ngày** nằm ngay trên `#startScreen` từ Ngày 2 ([js/game.js:7839](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7839)) làm nhiệm vụ thưởng quay lại 1 chạm. Thêm hũ tiền boa phụ thuộc đồng hồ máy (`Date.now()`) sẽ mở thêm lỗ hổng chỉnh giờ máy, thêm trường save mới, và tăng nguy cơ thừa xu sớm trong khi giai đoạn giữa/cuối game vốn đã thừa xu.
2. **Động tác pha mới (dán nắp / chọc ống hút vẽ canvas)**: Tác động dài hạn tốt, nhưng **tỷ lệ công sức/rủi ro quá cao cho GĐ16**:
   - `canvas.addEventListener('pointerdown')` đang gắn cứng `shakeCup()` ([js/game.js:8108](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8108)) → dễ xung đột thao tác chạm.
   - Miệng ly `g.topY` đang xếp chồng 5 skin ly (`cat_ears`, `bear_gold`, `crystal_star`, `royal_crown`) + kem tươi Chantilly + dâu/cam ([js/game.js:6170-6460](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6170-L6460)) → vẽ màng nắp + ống hút không bị đè/xuyên kem tốn nhiều công tinh chỉnh canvas.
   - Bắt buộc thêm bước sẽ siết thêm quỹ 12s ở Ngày 7 và đòi sửa hàng loạt test `serveDrink` trong `docs/browser-test.cjs`. Nên để GĐ17 sau khi có số liệu giữ chân thật trên Poki.
3. **Biểu cảm Corgi / Capybara bằng biến thể SVG**: Corgi chỉ mở ở `15⭐` (~Ngày 4–5), Capybara ở `35⭐` (~Ngày 8–10) ([js/recipes.js:128, 135](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L128)). Đây là polish mỹ thuật cho người chơi *đã ở lại*, tác động gần bằng 0 lên 30 giây đầu và D1.
4. **Tiếng kêu thú bằng WebAudio tổng hợp**: Tổng hợp giọng kêu động vật đáng yêu bằng oscillator/filter thuần rất khó nghe tự nhiên, dễ ra âm thanh điện tử chói tai lệch tông với nền lofi ấm áp hiện tại ([js/audio.js:44-160](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L44-L160)) **(phán đoán)** — rủi ro làm giảm chất lượng âm thanh đang là điểm mạnh.

---

## 5. SO VỚI ĐỐI THỦ SAU GIAI ĐOẠN 16

*(Các nhận định tương quan dưới đây là **phán đoán thiết kế** dựa trên cơ chế đã kiểm chứng của game và đặc trưng công khai của đối thủ.)*

| Đối thủ | Sau GĐ16, Boba Paws **HƠN** ở đâu | Sau GĐ16, Boba Paws vẫn **THUA** ở đâu |
|---|---|---|
| **Game boba / barista trên Poki** *(Boba Simulator, Café indie…)* | **Hơn toàn diện**: tải nhẹ & nhanh tương đương (≤1,5 MB, 1 bundle JS, WebP), vào rót trong 2 giây có ngay **Trân châu ở Ca 1**, vật lý hòa màu Beer-Lambert + tách tầng + đá 2D nổi bật hơn hẳn, bố cục Desktop 16:9 chuyên nghiệp, có Chế độ Thư giãn cho trẻ em, và chiều sâu meta (30 Thử thách, R&D, Điểm danh 7 ngày, Studio) vượt xa mặt bằng Poki. | Ít trò nghịch tự do/sandbox "pha chế bừa bộn giải trí" (kiểu đổ 10 loại topping hài hước cho trẻ nhỏ cười). |
| **Papa's Freezeria / Gameria** | **Hơn** về tốc độ vào chơi (2 giây vs cutscene dài), độ dài ca 2–3 phút + lưu giữa ca rất hợp web casual, hỗ trợ mobile 1 tay + Chế độ Thư giãn, và có hệ thống mục tiêu theo ngày thực. | **Thua** về độ sâu cơ chế đa trạm (4 trạm độc lập so với 1 quầy rót–chạm–lắc), danh sách hàng chục khách có tên/gu riêng và sự biến thiên nguyên liệu theo cấp. |
| **Good Pizza, Great Pizza (GPGP)** | **Hơn** về tốc độ vào tay trên web (không đọc thoại dài), tốc độ tải nhẹ trên trình duyệt, và xúc giác pha chế chất lỏng theo thời gian thực. | **Thua xa** về cốt truyện dài hơi có biến cố/đối thủ, sự hài hước của thoại khách, cảm giác tự bày biện quán tự do và sự kiện theo mùa/lễ. |

### Điều gì VẪN KHÔNG NÊN LÀM sau GĐ16 (trước khi có dữ liệu thật từ Poki)
- **Không làm đa nhiệm nhiều ly / nhiều trạm kiểu Overcooked**: đập bỏ kiến trúc đơn `cup`/`order`, hỏng trải nghiệm 1 tay trên mobile.
- **Không thêm tiền tệ mới, tab Sổ quán mới, hay mở rộng nội dung sau Lv.50**: Sổ quán đã có 9 tab và 7 loại điểm/tài nguyên; phần lớn người chơi web chưa đi tới Lv.20 **(phán đoán)** — đầu tư thêm vào endgame lúc này gần như không sinh lợi.
- **Không dựng backend riêng (tài khoản, bảng xếp hạng online, sự kiện live-ops có server)**: tốn chi phí vận hành, đụng chính sách quyền riêng tư/trẻ em của Poki và đi ngược thế mạnh thuần client gọn nhẹ của dự án.
- **Không đầu tư cốt truyện dài chữ (visual novel)**: người chơi Poki ưu tiên chơi ngay, đọc ít; nếu mở rộng nhân vật về sau, chỉ kể qua biểu cảm, 1–2 câu ngắn và phần thưởng trực quan trên quầy.


## Khảo sát lần 14 · Giai đoạn 17: kiểm kê chức năng, người mới, ấn tượng, động lực chơi thêm, 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd17.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

Dưới đây là báo cáo phản biện độc lập (Game Design + UX người chơi mới) cho **Boba Paws Barista** trên mã nguồn hiện tại sau Giai đoạn 15–16. Mọi nhận định về hành vi người chơi chưa có telemetry đều ghi rõ **(phán đoán)**.

---

## 1. KIỂM KÊ CHỨC NĂNG (theo thứ tự thời gian người chơi gặp)

| Mốc thời gian | Hệ thống / Màn hình | Đánh giá | Lý do ngắn & Bằng chứng |
|---|---|---|---|
| **Phút 0–1** | Màn tiêu đề (`#startScreen`), nút `▶ MỞ QUÁN`, 3 ly trưng bày | **HỢP LÝ** *(thiếu điểm nhấn Desktop & Boba)* | 1 chạm vào chơi ngay (~2s), ẩn toàn bộ nút phụ ở Ngày 1 ([index.html:46-79](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L46-L79), [js/game.js:1032-1071](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1032-L1071)). Tuy nhiên 3 ly tiêu đề không có `cup_boba_milk` ([index.html:60-64](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L60-L64)) và **Desktop 16:9 ẩn cả 2 panel phụ** trên màn tiêu đề ([js/game.js:3841-3844](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3841-L3844)). |
| **Phút 0–1** | Lõi pha chế Ca 1 (rót giữ, đá, topping, lắc, giao ly, bàn tay `#tutPointer`) | **THIẾU-YẾU** *(thứ tự món đầu)* | Cảm giác rót/vật lý đá/ASMR xuất sắc ([js/liquid-physics.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/liquid-physics.js), [js/audio.js:186-277](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L186-L277)); sàn kiên nhẫn 15% không đuổi khách Ngày 1 rất tốt ([js/game.js:7070-7080](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7070-L7080)). **Nhưng** thứ tự 4 khách đầu lấy thẳng `unlocked[0..3]` ([js/game.js:2837,2935](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2837)): `iced_coffee` → `bac_xiu` → `matcha_cream` → `boba_milk` ([js/recipes.js:140-185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L140-L185)) — **tới khách thứ 4 (gần cuối Ca 1)** người chơi mới thấy hạt trân châu; 2 khay dâu/cam hiện `0` xám suốt Ca 1 ([js/save-manager.js:61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L61)). |
| **Phút 1–5** | Báo cáo cuối Ngày 1 (`#dayModal`) | **HỢP LÝ** *(còn hơi khô)* | Thu gọn chi tiết vào `<details>`, ẩn QC thưởng Ngày 1, đã hé lộ quà điểm danh Ngày 2 ([js/game.js:5514-5520,5670-5760](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5514-L5520)). Nhưng ngay khi đóng Ca 1, `profile.day` đã tăng thành 2 nên bong bóng coach `shop` bật ngay trên báo cáo ([js/game.js:5657,5783](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5657)). |
| **Phút 1–5** | Nhập kho sáng Ngày 2 (`#restockModal` + giỏ nháp + `#restockTutBox`) | **THỪA-RỐI** | Người chơi mới vừa xong ca 90 giây đã gặp: hộp chữ quy tắc 29 từ ([js/i18n.js:571-572](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L571-L572)) + ví/giỏ + nút `⚡ Điền gợi ý` + coach `quick_restock` + 7 thanh tồn kho HSD 3 ngày/1 ngày + bước bấm `- / +` + nút Shop ([js/game.js:1735-2055](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1735-L2055)). Bấm `⚡` xong lại bật tiếp coach `restock_shop` ([js/coach.js:24](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L24)). |
| **Ngày 1–3** | Nhịp mở khóa `PACE.v2`: Ngày 2 (Shop, Sữa Dâu, Điểm danh, Nhiệm vụ ngày, Món Hot) → Ngày 3 (Thiết bị, Luyện pha, Thời tiết, Khách dặn riêng, Tiền thuê 22🪙, QC chuyển ngày) | **THỪA-RỐI** *(dồn ở Ngày 2–3)* | **Ngày 2** mở 5 thứ cùng lúc + **Ngày 3** dội tiếp 6 thứ (bao gồm tiền thuê & `commercialBreak` đầu tiên ở [js/game.js:8860](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8860)). Đặc biệt **coach-mark bật quá dày**: `shop` → `quick_restock` → `restock_shop` → `quests` (chặn giữa ca 2, [js/game.js:3822-3835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3822-L3835)) → `daily_tab` → `checkin` → `settings` → `recipes` → `modes` → `practice` ([js/coach.js:12-62](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L12-L62)). Ngoài ra vé `🎟️` tặng từ Ngày 2 chưa có chỗ tiêu tới Ngày 14 / 55⭐ ([js/game.js:665](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L665)). |
| **Ngày 4–10** | Dự báo ngân sách (N4), Sổ quán 5 tab đầu (N4), Chi nhánh & VIP (N5), Đua & R&D (N6), Bánh (N7), Quảng bá & Mix (N8), 30 Thử thách & Daily Challenge (N9), Ẩn Ý & Mèo Phụ Bếp (N10) | **HỢP LÝ** *(rất giàu nội dung, nhưng giao diện phân tán)* | Mỗi ngày có 1 thứ mới là điểm mạnh lớn nhất của `PACE.v2` ([js/game.js:656-666](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L656-L666)). Điểm yếu: **30 Thử thách** xóa thẻ điểm sau **420ms** không kịp đọc ([js/game.js:5174](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5174)); Corgi (15⭐) & Capybara (35⭐) chỉ có 1 ảnh SVG tĩnh không biểu cảm ([js/recipes.js:126-137](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L126-L137)); Trang trí bị tách ở 3 chỗ (Shop Decor, Shop Studio, Sổ quán Themes). |
| **Lv.15–25** | Hành trình 5A (Lv.15), Tiệc trà Sân Vườn 5C (Lv.20), Dự án 5D (Lv.25 / mua hết Shop), Chuyện Tri kỷ 5B (50❤️ + Lv.25) | **THỪA-RỐI / THIẾU-YẾU** *(lõi lặp)* | Sổ quán phình thành **9 tab** ([index.html:672-685](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L672-L685)) với **7 loại điểm/tài nguyên** (`🪙, ⭐, 🎟️, ❤️, XP, 🐾, 🏆`). Người chơi không hiểu rõ khác biệt giữa Nhiệm vụ Ca (`🎯`), Nhiệm vụ Ngày (`📅`), Sự kiện Tuần (`📔`), Hành trình (`🗺️`) và Huy hiệu (`🏅`) vì cùng đếm ly 3⭐/PERFECT **(phán đoán)**. Trong khi đó thao tác pha chế suốt chặng này không đổi. |
| **Sau Lv.30** | Ca Đêm (Lv.30), Ch.3 Tri kỷ (Lv.32), Ca Lab (Lv.35), Lễ hội cặp khách (Lv.40), Tuần lễ Barista & Tốt nghiệp (Lv.45–50) | **HỢP LÝ** *(đủ cho nhóm hardcore, không nên đắp thêm)* | Đã có chuỗi kỷ vật tường/quầy, bằng tốt nghiệp và lượt ghé danh dự ([js/graduation.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js), [js/projects.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js)). Xu dư >500k ở Lv.50 nhưng ROI đầu tư tiếp cho endgame rất thấp **(phán đoán)**. |

**Tóm tắt chỗ chồng chéo / chữ dài / khó hiểu:**
- **Mở khóa dồn dập nhất:** Ngày 2–3 (`PACE.v2` ở [js/game.js:656](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L656)), đi kèm chuỗi 8–10 coach-mark liên tiếp ([js/coach.js:12-62](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L12-L62)).
- **Popup/hướng dẫn đè nhịp:** `syncHudCoach()` ([js/game.js:3822-3835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3822-L3835)) đóng băng game ngay đầu Ca 2–3 để hiện bong bóng; `finishDay()` mở `#dayModal` đồng thời bật coach `shop` đè góc dưới; `#restockModal` vừa có hộp quy tắc xanh vừa có coach bubble vàng.
- **Chữ dài / khó hiểu với người mới:** Hộp quy tắc kho (`stock.summary`), mô tả bảng Dự báo (`plan.summary`, `plan.note`), giải thích 7 loại điểm khác nhau (đặc biệt bản EN gọi `🎟️` lúc là `stamps`, lúc là `Tickets` — trùng với `stamps` của Hành trình).

---

## 2. PHIÊN ĐẦU & ẤN TƯỢNG (so với đối thủ)

### 30 giây đầu & 5 phút đầu người chơi thấy – nghe – làm gì?
- **0–5 giây:** Thấy màn tiêu đề Mèo Mochi + Thỏ Bông + 3 ly (cà phê/dâu/matcha). Trên Desktop 1366×768 thấy 1 khung dọc đứng giữa nền chấm bi (2 panel phụ đang `hidden`, [js/game.js:3841-3844](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3841-L3844)). Bấm 1 nút vào thẳng quầy, nghe chuông cửa leng keng + nhạc lofi ấm ([js/audio.js:48-156,337-357](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L48-L156)).
- **5–30 giây:** Rót **Cà Phê Đá** (chỉ 1 bình nâu + 3 lần chạm đá) → giao ly → ly bay lên quầy → khách hút ống hút (`playSip`), hiện thẻ điểm `⭐ 100/100` + xu bay vào ví ([js/game.js:5268-5365](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5268-L5365)). **Chưa có trân châu, chưa có tách tầng màu đẹp, chưa có thoại cá tính.**
- **Phút 1–5:** Pha tiếp Bạc Xỉu 2 tầng → Matcha Kem Tươi (lắc) → Sữa Tươi Trân Châu → Báo cáo Ngày 1 → Nhập kho Ngày 2 (cú khựng lớn nhất về nhịp).

### Khoảnh khắc "Wow" đã có vs. Còn thiếu so với đối thủ
- **Đã có (mạnh hơn đa số game Poki):** Tốc độ vào tay ~2s (ăn đứt *Papa's Freezeria* & *Good Pizza*), âm thanh rót tăng cao độ theo mực nước ([js/audio.js:211-216](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L211-L216)), mô phỏng đá rơi vật lý 2D nổi/va chạm & hòa màu Beer-Lambert ([js/liquid-physics.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/liquid-physics.js), [js/game.js:6340-6440](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6340-L6440)), ly thật do chính tay người chơi pha bay nguyên trạng lên quầy khách (`captureCupSnapshot`, [js/game.js:4766-4810](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4766-L4810)).
- **Còn thiếu so với đối thủ:**
  - *So với Boba Story / game Boba trên Poki:* 30 giây đầu chưa giao ngay một ly **Boba** đặc trưng; thao tác đóng nắp/cắm ống hút trước khi giao chưa có phản hồi thị giác–âm thanh rõ (`cup.lidClosed = true` ở [js/game.js:5055](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5055) chỉ tắt vạch rót, **không hề vẽ nắp vòm hay ống hút cắm phập xuống ly!**).
  - *So với Papa's Freezeria:* `#cupReport` ([js/game.js:5146-5166](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5146-L5166)) hiện cùng lúc 3 chip tĩnh khá nhỏ thay vì bật lần lượt từng hạng mục (Rót → Đá → Topping) kèm hiệu ứng đập dấu `💎 100/100` đã mắt; ngưỡng 3⭐ quá dễ (85đ — quên lắc/thiếu topping vẫn 3⭐) nên mất cảm giác "căn chuẩn mới xứng 3⭐" **(phán đoán)**.
  - *So với Good Pizza, Great Pizza / Bear's Restaurant:* Khách đọc thoại theo **công thức** (`recipe.quote`, [js/recipes.js:143](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L143)) chứ không theo **tính cách nhân vật** (Mèo Mochi hay Cáo Kính gọi Cà Phê Đá đều nói đúng 1 câu y hệt); phản ứng sau khi uống chỉ có icon bay và 1 dòng ẩn trong lịch sử đánh giá, không có bong bóng khen ngắn đặc trưng của từng thú ngay tại quầy.

### 4 cải tiến "Juice" / Ấn tượng làm thuần bằng code (không cần họa sĩ)

1. **Đưa "Sữa Tươi Trân Châu" lên làm Ly #1 hoặc Ly #2 trong 30 giây đầu + trưng `cup_boba_milk.png` ở màn tiêu đề**
   - *Hiệu quả:* Đánh trúng kỳ vọng tên game "Boba Paws" ngay 15 giây đầu — người chơi nghe tiếng trân châu rơi `bộp-bộp-bộp` (`playBobaDrop`) + thấy 16 hạt đen lăn xuống đáy ly sữa trắng.
   - *Chỗ cắm:* Đổi vị trí `boba_milk` lên đầu (index 0 hoặc 1) trong mảng `RECIPES` ([js/recipes.js:140-185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L140-L185)) hoặc chỉ định thứ tự 4 món Ca 1 trong `buildDayQueue()` (`openingIds = ['boba_milk', 'bac_xiu', 'matcha_cream', 'iced_coffee']` ở [js/game.js:2934-2936](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2934-L2936)) để giữ nguyên thứ tự menu cũ; thay ly giữa hoặc ly trái của `.hero-cups` bằng `assets/cup_boba_milk.png` ([index.html:60-64](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L60-L64)).
2. **Hoạt ảnh đóng nắp vòm & chọc ống hút "phập!" ngay khi bấm `GIAO LY`**
   - *Hiệu quả:* Tạo "climax" xúc giác cuối mỗi ly (giống khoảnh khắc đậy hộp *Good Pizza* / gắn ống hút *Boba Story*) trước khi ly bay lên quầy khách.
   - *Chỗ cắm:* Thêm `cup.lidAnim` (`0 → 1` trong ~200ms) và vẽ nắp vòm trong suốt + ống hút trân châu bản to cắm xiên xuống đáy trong `drawCupScene()` khi `cup.lidClosed === true` ([js/game.js:6700-6780](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6700-L6780)); thêm 1 hàm `playLidSnap()` (tiếng *tách* + *phập* bằng bandpass noise + sine pitch drop) trong [js/audio.js:290-310](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/audio.js#L290-L310) thay cho `playPop()` ở [js/game.js:5056](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5056), và lùi `setTimeout` chụp ly từ `45ms` lên `220ms` ở [js/game.js:5371](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5371) để ly bay đi đã có nắp + ống hút.
3. **Thẻ chấm điểm bật nhịp kiểu Papa's + dấu đóng mộc `💎 100/100` & thưởng cảm giác khi rót PERFECT**
   - *Hiệu quả:* Biến việc giao ly thành khoảnh khắc háo hức chờ điểm; làm rõ lý do nhận 3⭐ hay mất điểm mà không cần đọc bảng chi tiết.
   - *Chỗ cắm:* Trong `showCupReport()` ([js/game.js:5146-5166](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5146-L5166)), gắn CSS stagger `animation-delay: 0ms / 90ms / 180ms` cho 3 chip `💧/🧊/✨`, thêm hiệu ứng đóng mộc (`scale(1.8) → 1`) + 1 hợp âm lấp lánh nhỏ ở `playResult(3)` khi `flawless === true`, và kéo thời gian hiện `#cupReport` ở chế độ Thử thách từ `420ms` lên `1050ms` ([js/game.js:5174](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5174)). Khi rót vào vùng xanh PERFECT (`inZone` ở [js/game.js:6806](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6806)), cho vạch sáng rực + rung nhẹ vòi rót để tay "cảm" đúng thời điểm thả.
4. **Cá tính hóa lời chào/phản ứng ngắn theo từng nhân vật + hiệu ứng tim/biểu cảm CSS cho Corgi & Capybara**
   - *Hiệu quả:* Khắc phục cảm giác "khách nào cũng nói cùng 1 câu", tăng độ đáng yêu kiểu *Good Pizza / Bear's Restaurant* mà không viết văn dài.
   - *Chỗ cắm:* Thêm 1 tiền tố cá tính ngắn (3–5 từ) theo `order.customer.id` vào `orderQuote()` ([js/game.js:2734-2750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2734-L2750)) và 1 câu phản hồi cực ngắn trong `#cupReport` khi khách là Khách quen (`hearts >= 3`, [js/game.js:5222](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5222)). Với Corgi/Capybara thiếu 6 ảnh biểu cảm ([js/recipes.js:126-137](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L126-L137)), vẽ 1 huy hiệu biểu cảm nổi trên góc đầu (`😍/😋/💦/💢`) qua class `customer-box[data-expr]` ở `setCustomerExpression()` ([js/game.js:3718-3765](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3718-L3765)) để 6/6 thú đều có phản ứng rõ rệt.

---

## 3. THÂN THIỆN NGƯỜI MỚI (các điểm ma sát cụ thể)

| # | Điểm ma sát | Mức độ | Cách sửa cụ thể | File:dòng |
|---|---|---|---|---|
| 1 | **Màn Nhập kho Ngày 2 quá ngợp** (hộp quy tắc dài + ví/giỏ + 7 thanh tồn kho + 2 dòng khóa + 2 coach bubble nối tiếp `quick_restock` → `restock_shop`) khiến người chơi casual/trẻ em tưởng game là bảng kế toán **(phán đoán)**. | **Cao** | Ở Ngày 2–3 (`targetDay <= 3`), hiển thị nổi bật duy nhất thẻ `⚡ Điền gợi ý vào giỏ` + nút `▶ Mở Quán` và **thu gọn danh sách nhập tay vào `<details>` ("Tự chọn từng món")**; tắt coach `restock_shop` trong Ngày 2 (đã có coach `shop` ở báo cáo cuối Ngày 1). Từ Ngày 4 mở thẳng bảng đầy đủ cùng Dự báo. | [js/game.js:1735-2055](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1735-L2055), [js/coach.js:12-24](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L12-L24) |
| 2 | **Bong bóng Coach xuất hiện quá dày và chặn dừng giữa ca** (`syncHudCoach` đóng băng game ngay khách 1 của Ngày 2/3, tổng cộng ~15 coach trong 4 ngày đầu). | **Cao** | Bỏ các coach hiển nhiên (`settings`, `restock_shop`, `shop_equipment`, `shop_decor`, `shop_branches`, `modes`), chỉ giữ tối đa **1 coach mỗi ngày** và **không bật coach giữa lúc khách đang đứng chờ trên quầy** (chỉ bật trên modal hoặc màn tiêu đề). | [js/coach.js:9-73](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L9-L73), [js/game.js:3822-3835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3822-L3835), [js/game.js:6972](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6972) |
| 3 | **Ngày 1 có thể tự làm "Hết hàng" nếu bấm Pha lại (đổ bỏ)** nhiều lần trên Matcha Kem / Sữa Tươi Trân Châu (`cream: 3, boba: 3`), khiến người mới gặp nút đỏ từ chối khách ngay ca khai trương. | **Cao** | Ở Ngày 1 (`dayState?.day === 1 && !isLegacyPace()`), miễn hao kho khi bấm `resetCurrentCup()` (hoặc hoàn lại phần đã dùng vào kho khi đổ bỏ ở Ca 1) để người mới được thử sai thoải mái mà không kẹt hết hàng. | [js/save-manager.js:61](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L61), [js/game.js:4743-4763](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4743-L4763) |
| 4 | **Cú sốc tốc độ & thất bại đầu tiên ở Ngày 2–3**: Ngày 1 khách không bỏ về, nhưng vừa sang Ngày 2 kiên nhẫn tụt 100% tốc độ xuống 0 và khách giận bỏ đi ngay; Ngày 3 lại thêm tiền thuê 22🪙 + khách dặn riêng + QC chuyển ngày cùng lúc. | **Vừa–Cao** | Giữ hệ số tụt kiên nhẫn nhẹ `0.85×` ở Ngày 2 (tạo cầu nối mềm từ Ngày 1 sang Ngày 3); đảm bảo `dayCozyHint` chỉ đếm khách bỏ về do **hết kiên nhẫn**, không đếm khách từ chối vì hết hàng (xem mục 5). | [js/game.js:2118-2122](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2118-L2122), [js/game.js:5653-5656](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5653-L5656), [js/game.js:7068-7073](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7068-L7073) |
| 5 | **Bố cục Desktop 16:9 lệch/trống ở màn Tiêu đề và Ca 1**: Màn tiêu đề ẩn cả 2 panel; Ca 1 chỉ hiện panel trái, bên phải trống hoàn toàn tạo cảm giác giao diện lỗi. | **Vừa** | Trên màn tiêu đề Desktop hiện thẻ giới thiệu ngắn 3 bước (Rót – Topping – Giao) bên trái & bảng "Bắt đầu nhanh / Phím tắt" bên phải; ở Ca 1 bật panel phải hiển thị 3 Nhiệm vụ ca (`dayState.quests` vốn đã có sẵn ở Ca 1) + dòng "Ngày mai: Cửa hàng & Sữa Dâu". | [js/game.js:3839-3876](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3839-L3876), [index.html:18-41](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L18-L41) |
| 6 | **Khay topping `berry` & `citrus` hiện `0` xám suốt Ca 1** dù 4 món Ca 1 không dùng, làm dock dưới trông như "thiếu đồ". | **Vừa** | Ẩn hoặc làm mờ nhẹ kèm nhãn `🔒` nhẹ (không hiện số `0` to) với topping chưa có món nào đã mở cần tới trong Ca 1, hoặc giữ nguyên ảnh nhưng ẩn badge `0` ở Ngày 1. | [js/game.js:1211-1226](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1211-L1226), [js/game.js:7300-7315](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7300-L7315) |
| 7 | **Chữ chỉ dẫn lệch tên nút & thuật ngữ kỹ thuật còn sót**: `report.rentTomorrow` gọi nút bằng tên cũ (`⚡ Nhập theo gợi ý` / `Buy suggested packs`), `coach.marketing` & `coach.quick_restock` vẫn nói "trả tiền ngay", bản VI còn `Shop`/`SFX`/`SHAKEN PERFECT!`. | **Thấp–Vừa** | Đồng bộ lại 6 khóa i18n theo đúng hành vi giỏ nháp và thuần Việt hóa hoàn toàn (chi tiết dòng ở mục 5). | [js/i18n.js:268,559,653,797,1382,1388](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L559) |

---

## 4. ĐỘNG LỰC CHƠI THÊM

### (a) Vòng "thêm 1 ngày nữa" cuối mỗi ca
- **Đã làm tốt:** Báo cáo ngày đã gọn (`Thu / Chi / Lãi ròng` + `<details>`), có nút mục tiêu kế tiếp (`#btnDayNextGoal`), dòng `🔜 Ngày mai: ...` (`#dayUnlockNews`), thẻ khách lên cấp thân thiết (`#dayFriends`), và dòng hé lộ Điểm danh Ngày 2 (`#dayComeback`) ([index.html:509-548](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L509-L548), [js/game.js:5670-5775](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5670-L5775)).
- **Điểm yếu khiến thiếu lực kéo "cliffhanger":**
  1. **Không có thanh tiến độ trực quan** trên Báo cáo ngày — `#btnDayNextGoal` chỉ là dòng chữ text đơn sắc (`Lên Sân Vườn (18/24⭐ · 520/680🪙)`), không có progress bar gần đầy như thanh `#goalStrip` trên HUD ([js/game.js:5684-5688](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5684-L5688)). Nhìn thanh XP/Sao/Mục tiêu nhích từ 75% → 92% mạnh hơn nhiều so với đọc 1 dòng chữ **(phán đoán)**.
  2. **Sau Ngày 14, `#dayUnlockNews` biến mất gần như hoàn toàn** (vì `PACE.v2` & `SALE` hết mốc mới sau Ngày 14, trừ ngày bội số của 5 có `🔥 Ngày cao điểm`, [js/game.js:1012-1025](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1012-L1025)). Không có "preview ngày mai": thời tiết ngày mai (`profile.nextWeather` đã roll sẵn ở [js/game.js:5652](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5652) nhưng không hề báo trên báo cáo ngày!), Món Hot hay khách sắp lên mốc tim kế tiếp (vd *"Còn 1❤️ nữa Mèo Mochi lên Bạn bè!"*).
  3. **Khi `goal.ready === true`** (đủ tiền mua vị mới / nâng cấp / lên chi nhánh), nút `#btnDayNextGoal` và `#btnDayOpenShop` đều ở cùng 1 màn hình nhưng không có hiệu ứng nổi bật rõ ràng khác với trạng thái chưa đủ tiền.

### (b) Lý do quay lại ngày mai (D1)
- **Đã có:** Điểm danh 7 ngày không mất chuỗi + 3 Nhiệm vụ ngày thực + Món Hot +30% + Thử Thách Hôm Nay (từ Ngày 9), hiện trực tiếp trên `#startScreen` từ Ngày 2 ([js/game.js:8265-8318](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8265-L8318)) và hé lộ ở Báo cáo Ngày 1 ([js/game.js:5514-5519](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5514-L5519)).
- **Lỗ hổng D1 lớn nhất:**
  1. **Quà Điểm danh Ngày 2 (`+1 🎟️`) và nhiệm vụ ngày thực thưởng `🎟️` bị "đóng băng" tới Ngày 14 / 55⭐** mới mở Studio ([js/game.js:665](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L665)) — dù có dòng `daily.studioHint` nhắc để dành, người chơi D1–D3 vẫn không có trải nghiệm "nhận quà → tiêu ngay thấy quán đẹp hơn" **(phán đoán)**. *Giải pháp không phá kinh tế:* cho phép tiêu `1–2 🎟️` sớm từ Ngày 2–4 để mở **1 bảng màu tường / phụ kiện nhỏ không cộng buff xu/XP** (vd đổi màu mái hiên/tạp dề hoặc mở khóa trước 1 chủ đề tường miễn phí vốn không đụng kinh tế), hoặc dời 1 nhóm nhỏ 1–2 món Studio thuần trang trí về Ngày 4.
  2. **Thanh Mục tiêu (`goals.js`) xếp Daily Meta ở mục `5.5` — SAU toàn bộ Shop, Rank S, Signature, Bưu thiếp** ([js/goals.js:176-190](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L176-L190)), nên người chơi hầu như không bao giờ thấy nhắc nhận quà ngày thực trên thanh Mục tiêu suốt 2 tuần đầu.
  3. **Báo cáo ngày chỉ hiện lời hẹn "Mai ghé" sau 3 ca hoặc 8 phút** ([js/game.js:5528](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5528): `careerReports < 3 && performance.now() < 8 * 60_000`) — người chơi phiên đầu chơi 2 ca rồi nghỉ không thấy lời hẹn cụ thể cho ngày mai (chỉ thấy ở Ngày 1).

### (c) Chống nhàm quanh Lv.15–25 TRONG LÕI (không thêm hệ thống meta mới)
- **Nguyên nhân nhàm:** Từ Ngày 14 → Lv.25 (~2–3 giờ chơi), người chơi đã mở hết vị/chi nhánh/R&D, còn lại là cày 3 động tác rót–chạm–lắc lặp lại.
- **Cách đối thủ làm mà game này học được không cần thêm hệ thống meta:**
  - *Papa's Freezeria* dùng **Closer** (khách khó tính chốt hạ cuối ca, chấm gắt hơn + thưởng cao) và biến thể thứ tự topping.
  - *Good Pizza, Great Pizza* dùng **đơn bất ngờ giữa ca** (khách đặt đơn vui/éo le, khách quay lại phản hồi ly hôm trước) và **mốc thời gian trong ca** (Giờ Vàng).
  - *Cooking Fever* dùng **nhịp combo liên hoàn có phần thưởng tức thì** (vượt combo X tăng tốc/thưởng rõ).
- **3 biến thể nhỏ cắm thẳng vào lõi `buildDayQueue()` / `serveDrink()` (0 tab mới, 0 tiền tệ mới, bảo toàn kinh tế):**
  1. **Khách Chốt Ca "Khó Tính" (kiểu Closer của Papa's) từ Ngày 8/12:** Khách cuối cùng của ca (hoặc Nhà Phê Bình hiện có) yêu cầu **không sai quá 1 hạng mục** (ngưỡng 3⭐ = 92 thay vì 85) để giữ cảm giác căng tay ở cuối ca, đổi lại đảm bảo thưởng **+1❤️ đôi** hoặc tăng tỷ lệ rơi bưu thiếp/XP (không tăng xu để giữ nguyên `economy.cjs`).
  2. **"Đơn Đôi / Khẩu Vị Ngược" trong `makeSingleOrder()` từ Lv.12–15:** Thỉnh thoảng (1 khách/ca) xuất hiện đơn **Tách tầng ngược / Không đá lắc mạnh / Ít ngọt (tỉ lệ 70/30)** tái dùng 100% cơ chế rót–lắc sẵn có nhưng buộc người chơi **nhìn vạch mới** thay vì nhớ máy móc 50/50 hay 60/40 (như Ca Đêm 5C đang làm nhưng chỉ khóa ở tận Lv.30 và chạy ngoài Career!).
  3. **Sửa ngưỡng 3⭐ có chiều sâu kỹ năng (không phá kinh tế):** Hiện thiếu 1 topping (88đ) hoặc quên lắc (90đ) vẫn đạt 3⭐ ([js/game.js:5098-5102](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5098-L5102)). Nếu giữ ngưỡng 3⭐ ở `>= 85` cho Ngày 1–5 (để dễ cho người mới và không lệch test đầu game), nhưng **thêm điều kiện `&& (!order.needsShake || cup.shakes >= 3)` từ Ngày 6+**, hoặc cho **100/100 Hoàn Mỹ** kích thêm 1 hiệu ứng/tiếng reo + `+3 XP` nhỏ (như `journey-balance.cjs` cho phép đo lại riêng) sẽ biến mỗi ly thành bài toán căn tay thú vị hơn nhiều ở Lv.15–25.

---

## 5. LỖI / BẤT HỢP LÝ PHÁT HIỆN TRONG CODE

1. **Panel Desktop thiếu yêu cầu Lắc & Bánh ngọt và bị cũ số xu/sao** ([js/game.js:3852-3876](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3852-L3876)):
   - `desktopExtras` chỉ nối `order.ice` và `order.toppings`, **bỏ quên `order.needsShake` và `order.snack`** → người chơi PC nhìn bảng công thức bên trái sẽ quên lắc/quên bánh.
   - `desktopGoal` không cập nhật khi `addCoins()` chạy ở Shop, nhận điểm danh hay cuối đơn (vì chỉ gọi trong `renderOrderTicket`/`updateQuestProgress`/`claimQuest`), nên hiện số xu/sao cũ suốt cả ca.
2. **Thẻ điểm `#cupReport` ở chế độ Thử Thách tự biến mất sau 420ms** ([js/game.js:5169-5178](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5169-L5178)):
   - Chế độ Thử thách (đặc biệt màn Chuẩn Xác / Suy Luận) hiện bảng điểm + lý do trừ điểm ở dòng 5172, nhưng 420ms sau đã gọi `loadNextCustomer()` xóa sạch — người chơi không thể đọc được mình sai ở đâu.
3. **5C Tốc độ 24s gọi `updateTopResources()` 60 lần/giây trong `tick()`** ([js/game.js:7047-7054](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7047-L7054)):
   - Mỗi frame chạy lại `updateJourneyPin()`, `applyFeatureGates()` và `fitHudPills()` (đọc `scrollWidth` ép layout reflow 60 lần/giây). Đáng ra chỉ cần cập nhật `#goalText` và `#goalFill` mỗi khi số giây nguyên thay đổi.
4. **Xung đột nghiêm trọng giữa chấm điểm 3⭐ (≥85đ) và cảnh báo "Hết hàng" topping** ([js/game.js:1182-1192,1239](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1182-L1192), [js/game.js:5098-5102](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5098-L5102)):
   - Thiếu 1 topping chỉ bị trừ 12đ → `50 + 25 + 13 = 88/100 = 3⭐`, nhưng UI vẫn bật nút đỏ nhấp nháy `😔 Hết hàng` (nếu bấm sẽ mất 100% xu + gãy combo + tăng `walkouts`). Đồng thời quên lắc (`-10đ` → `90/100`) vẫn đạt 3⭐.
5. **Gợi ý bật Chế độ Thư giãn kích nhầm khi khách bỏ về do... hết hàng** ([js/game.js:1264](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1264), [js/game.js:5653-5656](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5653-L5656)):
   - `refuseOutOfStockOrder()` cộng vào `dayState.walkouts++`, nên người chơi Ngày 2 quên nhập kho và từ chối 2 khách sẽ bị bật gợi ý "Thử Chế độ Thư giãn để khách không bỏ về" (và mất luôn lượt gợi ý duy nhất `cozyHintShown = true`).
6. **`sessionSec` không bị chặn trần `elapsed` khi tab ngủ/máy sleep** ([js/game.js:6980-6991](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6980-L6991)):
   - `timerDelta` đã chặn `Math.min(1, elapsed)`, nhưng `sessionBuffer += elapsed` vẫn dùng `elapsed` thô → làm sai lệch telemetry thời gian chơi nếu máy mở lại sau khi sleep.
7. **Rót PERFECT trong Đua Điểm & Thử Thách vẫn farm miễn phí +4 Barista XP** ([js/game.js:139,4436](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4436)):
   - `awardBaristaXp(4)` chỉ chặn `practice`, không chặn `endless`/`challenge`, cho phép cày XP miễn phí không tốn kho ở Đua hoặc chơi lại Màn 1.
8. **Tính năng bị chôn gần như không bao giờ tới trên thanh Mục tiêu (`goals.js`)**:
   - Nhắc nhận Điểm danh / Nhiệm vụ ngày (`daily_meta`) nằm ở ưu tiên `5.5` ([js/goals.js:176-190](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L176-L190)) — sau khi mở hết 3 chi nhánh, Hạng S, 6 Signature, 6 Bưu thiếp và toàn bộ Shop cơ bản.
9. **Lỗi chữ i18n, hardcode tiếng Anh & lệch thuật ngữ (VI & EN):**
   - **Hardcode tiếng Anh không qua `i18n`:** `Set Bonus ... +8% Barista XP!` ở [js/game.js:7778](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7778) và `<span class="sig-badge">⭐ SIG</span>` ở [js/game.js:8084,8179](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8084).
   - **Lệch sự thật sau khi chuyển sang giỏ nháp:** `coach.quick_restock` ([js/i18n.js:1382,2701](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1382)) và `coach.marketing` ([js/i18n.js:1388,2707](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1388)) vẫn ghi "tự mua / trả tiền ngay" dù thực tế chỉ điền giỏ nháp và trừ tiền khi bấm Mở Quán ([js/game.js:1525,1835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1525)).
   - **Lệch tên nút:** `report.rentTomorrow` ([js/i18n.js:559,1583](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L559)) nhắc `"⚡ Nhập theo gợi ý"` / `"⚡ Buy suggested packs"`, trong khi nút thật `plan.quick` ([js/i18n.js:797,2063](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L797)) là `"⚡ Điền gợi ý vào giỏ"` / `"⚡ Fill suggested cart"`.
   - **Trùng thuật ngữ trong bản EN:** Biểu tượng `🎟️` bị gọi lẫn lộn giữa `stamps` ([js/i18n.js:1425,2273](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1425)) và `Tickets` ([js/i18n.js:2715,2728,2729](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2715)), lại trùng chữ `stamps` với dấu Hành trình 🐾 ([js/i18n.js:2393](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L2393)).
   - **Chuỗi tĩnh sai số cũ & chưa dịch:** `hud.goal` ghi `0/15 ⭐ • 30/360 🪙` ([js/i18n.js:581,1890](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L581), thực tế Sân Vườn là `24⭐ / 680🪙`); `CUSTOMERS[0].fav_en` ([js/recipes.js:97](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L97)) để nguyên tiếng Việt không giải thích; bản VI còn `SFX` ([js/i18n.js:653](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L653)), `Shop` ([js/i18n.js:354,667,887,972](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L667)), `SHAKEN PERFECT!` ([js/i18n.js:268](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L268)).
10. **Ngắt nhạc thừa trên Poki khi chuyển ngày không có quảng cáo** ([js/sdk.js:26](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/sdk.js#L26), [js/game.js:9295](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9295)):
    - `runAd(false)` luôn gọi `setMasterMuted(true)` trước khi gọi `commercialBreak()`, dù Poki SDK v2 hỗ trợ callback `commercialBreak(() => mute())` để chỉ tắt tiếng khi thực sự chiếu QC.

---

## 6. ĐỀ XUẤT ƯU TIÊN (tối đa 8 việc, xếp theo Tác động / Công sức)

| # | Việc cần làm | Tác động | Công sức | Rủi ro kinh tế / test | File chính |
|---|---|---|---|---|---|
| **1** | **Boba ngay 15 giây đầu + hiển thị `cup_boba_milk` ở màn tiêu đề** (đưa `boba_milk` lên khách #1 hoặc #2 Ca 1, miễn hao kho khi đổ bỏ ở Ca 1, ẩn badge `0` thừa ở Ca 1). | **Ấn tượng + Người mới** | **S** | **0 rủi ro kinh tế** (vẫn 4 món Ca 1 đó); cần cập nhật assert thứ tự khách 1–4 trong `docs/browser-test.cjs` nếu test chốt cứng `iced_coffee` ở khách 1. | `js/game.js`, `index.html`, `docs/browser-test.cjs` |
| **2** | **Hoạt ảnh đóng nắp + chọc ống hút "phập!" & thẻ chấm điểm bật nhịp Papa's** (vẽ nắp/ống hút trên canvas khi `lidClosed`, thêm `playLidSnap()`, stagger 3 chip điểm + đóng mộc `💎 100/100`, tăng thời gian xem điểm Thử thách `420ms → 1050ms`). | **Ấn tượng (Juice)** | **S** | **0 rủi ro kinh tế**; kiểm tra timing `serveDrink` trong `docs/browser-test.cjs` (lùi chụp ly thêm ~175ms). | `js/game.js`, `js/audio.js`, `style.css` |
| **3** | **Tinh gọn Nhập kho Ngày 2–3 & cắt giảm 50% Coach-mark chặn tay** (Ngày 2–3 thu gọn danh sách nhập tay vào `<details>` dưới thẻ `⚡ Điền gợi ý vào giỏ`, tắt coach giữa ca trên HUD, bỏ coach hiển nhiên). | **Người mới** | **S** | **0 rủi ro kinh tế** (`PACE.v2` & giá giữ nguyên); cập nhật test `coach` trong `docs/browser-test.cjs` & `docs/save-test.cjs`. | `js/game.js`, `js/coach.js`, `style.css` |
| **4** | **Nâng cấp "Cliffhanger" trên Báo cáo ngày** (thêm thanh progress bar gần đầy cho `#btnDayNextGoal`, hé lộ thời tiết ngày mai + khách sắp lên cấp tim `Còn 1❤️`, sửa gợi ý Cozy chỉ đếm bỏ về do hết kiên nhẫn). | **Giữ chân ("+1 ngày nữa")** | **S** | **0 rủi ro kinh tế**; giữ tổng chiều cao `.day-body` không phải cuộn ở `320×568` (test `browser-test.cjs`). | `js/game.js`, `js/i18n.js`, `style.css` |
| **5** | **Sửa lỗi Desktop Panel, hiệu năng 5C 24s & toàn bộ chuỗi i18n sai/lệch** (thêm Lắc + Bánh vào `desktopExtras`, hiện 2 panel cân đối ở màn tiêu đề & Ca 1, đồng bộ `desktopGoal`, tách đồng hồ 24s khỏi `updateTopResources`, chốt 1 từ `Tickets` bản EN & bỏ hardcode `Set Bonus`/`SIG`, truyền callback mute cho `PokiSDK.commercialBreak`). | **Ấn tượng (Desktop) + Chất lượng** | **S** | **0 rủi ro kinh tế**; chạy `i18n-test.cjs`, `sdk-test.cjs`, `browser-test.cjs` ở `1366×768`. | `js/game.js`, `js/i18n.js`, `js/sdk.js`, `js/recipes.js`, `style.css` |
| **6** | **Cá tính hóa thoại khách & huy hiệu biểu cảm cho Corgi/Capybara** (lời chào theo tính cách từng thú ở `orderQuote()`, câu khen khách quen ở `#cupReport`, badge biểu cảm CSS cho 2 thú SVG). | **Ấn tượng + Giữ chân** | **S–M** | **0 rủi ro kinh tế**; chạy `i18n-test.cjs`, `vi-context.cjs`, kiểm tra độ dài thẻ đơn `320×568`. | `js/game.js`, `js/i18n.js`, `style.css` |
| **7** | **Mở chỗ tiêu `🎟️` sớm (thuần mỹ thuật) + đẩy ưu tiên nhắc Điểm danh** (cho tiêu `1–2🎟️` mở màu mái hiên/chủ đề tường sớm từ Ngày 2–4 mà không thêm buff xu/XP; đưa thông báo `daily_meta` lên vị trí dễ thấy hơn hoặc hiện rõ trên báo cáo từ ca 2). | **Giữ chân (D1)** | **M** | **Thấp** — chỉ cần không đụng danh sách `decorStudio` / mốc `fullShopDay` và không cộng xu/XP là `economy.cjs` & `journey-balance.cjs` giữ nguyên 100%. | `js/goals.js`, `js/journal.js`, `js/game.js`, `js/i18n.js` |
| **8** | **Biến thể trong lõi chống nhàm quanh Lv.12–25 (0 hệ thống meta mới)** (thêm 1 đơn "Khẩu vị đảo tầng / tỉ lệ 70–30" mỗi ca từ Lv.12 + quy tắc bắt buộc Lắc mới được 3⭐ từ Ngày 6+ + khách Chốt Ca khó tính thưởng `+1❤️` thêm). | **Giữ chân (D7 / Lv.15–25)** | **M** | **Trung bình** — siết điều kiện Lắc ở Ngày 6+ không ảnh hưởng bot hoàn hảo nhưng cần chạy lại `docs/audit.cjs`, `docs/economy.cjs`, `docs/journey-balance.cjs` để xác nhận thu nhập/phút không lệch >3%. | `js/game.js`, `js/i18n.js`, `docs/audit.cjs` |

### 3 việc KHÔNG nên làm (dù đối thủ có)
1. **KHÔNG làm đa nhiệm pha nhiều ly / nhiều trạm cùng lúc** *(như Cooking Fever, Papa's 4 trạm, Overcooked)*: Toàn bộ kiến trúc là 1 ly duy nhất (`cup`/`order`), thiết kế cho 1 tay trên mobile dọc; tách đa nhiệm sẽ phá vỡ trải nghiệm 320×568 và mất bản sắc "canh vạch thư giãn".
2. **KHÔNG thêm hệ thống meta / tab Sổ quán / loại tiền tệ mới hay mở rộng nội dung sau Lv.50** *(như sự kiện mùa phức tạp, bảng xếp hạng, Prestige, Chi nhánh 4)*: Sổ quán đã có 9 tab và 7 loại điểm/tài nguyên; phần lớn người chơi web chưa đi quá Lv.20 **(phán đoán)** — thêm meta chỉ tăng rối mà không cứu được độ lặp của lõi.
3. **KHÔNG làm Hũ tiền boa offline theo đồng hồ máy (`Date.now()`) hay Cốt truyện đối thoại dài kiểu Visual Novel** *(như Animal Restaurant / Good Pizza)*: Hũ tiền boa phụ thuộc đồng hồ máy dễ bị chỉnh giờ phá kinh tế vốn đã dư xu (trong khi game đã có Điểm danh 7 ngày không mất chuỗi); còn thoại dài chặn tay đi ngược lợi thế mạnh nhất của game trên Poki là "1 chạm rót ngay trong 2 giây".


## Khảo sát lần 15 · Giai đoạn 18: quá nhiều chữ, tối giản, 2027-01-01

Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd18.txt)" < /dev/null`

Nguyên văn câu trả lời của Gemini:

Dưới đây là phản biện độc lập dưới góc nhìn **UX Writer + Casual/Hyper-casual Game Designer (Poki)** cho *Boba Paws Barista*. Mọi số đếm từ trong UI dựa trên chuỗi tiếng Việt tại [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js) và [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js); mọi ước lượng hành vi/mức giảm ghi rõ **(phán đoán)**.

---

## 1. Bản đồ chữ theo hành trình người chơi mới

*(Số từ "Phải đọc" vs "Thừa" là **phán đoán** dựa trên ảnh [day1_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd18/day1_390x844.png) và DOM thực tế của từng màn.)*

| Chặng hành trình | Phải đọc để chơi tiếp *(phán đoán)* | Hiện ra nhưng không cần *(phán đoán)* | Điểm "tường chữ" tệ nhất (`file:dòng`) |
|---|---:|---:|---|
| **1. Màn tiêu đề (Ngày 1)** | ~5 từ (Logo + `▶ MỞ QUÁN`) | ~20–25 từ (`start.welcome` 17 từ + pill chi nhánh + dòng `🔜 Ngày mai`) | `start.welcome` 17 từ ở [index.html:60](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L60) & [i18n.js:560](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L560) — người chơi Poki không đọc câu giới thiệu trước khi bấm Play. |
| **2. Ngày 1 đang pha** *(xem ảnh 390×844)* | ~8–10 từ (tên món + 3 chip + nhãn nút `GIAO LY`) | ~35–45 từ (`orderQuote` lặp lại tên món + hộp `#pourGuide` 2 tầng chữ lặp lại bàn tay `NHẤN GIỮ!` + nhãn tĩnh 2 hàng khay + `(Đổ bỏ)`) | `#pourGuide` xếp chồng 2 câu (`guide.new` + `guide.pour` ≈ 17 từ) trong khi `#tutPointer` đã chỉ trực tiếp bình Sữa ([game.js:4201-4251](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4201-L4251), [i18n.js:353-359](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L353-L359)). |
| **3. Báo cáo Ngày 1** | ~12 từ (Thu/Chi/Lãi + nút `▶ Ngày tiếp theo · 2`) | ~45–55 từ (Mục tiêu dài 10 từ + `dayComeback` 9 từ + `dayUnlockNews` 8 từ + `#coachBubble` `coach.shop` 12 từ) | `#coachBubble` `coach.shop` (12 từ) bật chồng ngay khi mở báo cáo + nút `#btnDayNextGoal` viết thành câu dài ([game.js:5633-5640, 5876](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5633-L5640), [i18n.js:1395](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1395)). |
| **4. Sáng Ngày 2 (Tiêu đề + Điểm danh + Nhập kho)** | ~10 từ (Nhận quà + `⚡ Điền gợi ý` + `▶ Mở Quán`) | **~90–115 từ** (Tiêu đề: 3 dòng `#startToday` + `coach.checkin` 11 từ; Nhập kho: hộp `restockTutBox` 18 từ + dòng ví/giỏ 8 từ + note gợi ý 12 từ + `coach.quick_restock` 12 từ) | **Điểm nghẽn tệ nhất 5 phút đầu:** `#restockModal` Ngày 2 dù đã gập danh sách tay nhưng vẫn có **5 khối chữ giải thích cùng lúc** cho chỉ 2 cú bấm ([game.js:1833-1917](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1833-L1917)). Từ Ngày 4 bung danh sách + `stock.summary` (21 từ) + `stock.liquids/tops/pastries` + `coach.forecast` lên **~200+ từ**. |
| **5. Ngày 2–3 đang pha (Coach, Toast, Dặn riêng)** | ~10–12 từ (Chip nguyên liệu + số đá) | ~45–65 từ/lượt (Đầu ca: `coach.quests` 12 từ / `coach.recipes` 11 từ khóa màn; trong ca: `orderQuote` kèm `(ghi chú)` + `guide.new` + toast dài 10–13 từ bay 0,95s không kịp đọc) | `coach.quests`/`coach.recipes` chặn đầu ca ([coach.js:46-49](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L46-L49), [game.js:3833-3846](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3833-L3846)) + `order.notes` bắt đọc ngoặc dù chip đã đổi ([game.js:2734-2750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2734-L2750)). |
| **6. Báo cáo Ngày 2–3** | ~10 từ (3 con số + nút đi tiếp) | ~65–85 từ (Riêng Ngày 2 ghép 2 câu cảnh báo dài ra ngoài `<details>` + mục tiêu + quà + ngày mai) | **Tường chữ tệ nhất màn báo cáo:** Ngày 2 ghép `report.custom` (16 từ) + `report.rentTomorrow` (20 từ) = **36 từ văn xuôi** đẩy thẳng lên trên `<details>` ([game.js:5806-5823](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5806-L5823), [i18n.js:615, 922](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L615)). |
| **7. Cửa hàng (`#shopModal`)** | ~6–8 từ/món (Tên + chỉ số `+5 🪙` + giá) | ~40–70 từ/tab (`coach.shop_*` 10–15 từ mỗi tab + mô tả văn xuôi 12–18 từ/món) | Mô tả trong [recipes.js:33-59](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L33-L59) (vị mới), [recipes.js:273-329](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L273-L329) (Tủ lạnh/Mèo phụ bếp 15–17 từ/cấp) & [recipes.js:356-380](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L356-L380) (Chi nhánh). |
| **8. Nhiệm vụ (`#questsModal`)** | ~15 từ (Tiến độ `2/4` + phần thưởng + nút `Nhận`) | ~50–75 từ (2 thẻ Hạng + XP viết dài + `daily.studioHint` + `daily.trade` + `coach.daily_tab` + tiêu đề nhiệm vụ dạng câu) | Tab `📅 Hôm nay`: `daily.studioHint` + `daily.streak` + `daily.trade` + `daily.card` + `coach.daily_tab` ([game.js:350-480](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L350-L480)). |
| **9. Sổ quán (`#journalModal`)** | ~10–15 từ/tab (Số liệu + nút chọn) | **~80–160 từ/tab** (Đoạn `<p>` luật dài 20–38 từ ở đầu mọi tab + coach tab + khối telemetry thống kê) | Đoạn luật đầu tab: `invite.rules` 29 từ ([journal-view.js:46](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L46)), `ws.intro` 31 từ ([workshop.js:212](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L212)), `proj.lockedInfo` 38 từ ([projects.js:322](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L322)), `help.rush` 46 từ ([i18n.js:765](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L765)). |

---

## 2. Nguyên tắc tối giản cho *Boba Paws Barista* (8 quy tắc đo được)

1. **Giới hạn chữ cứng theo loại thành phần:** Nút bấm **≤ 3 từ** (hoặc Icon + Số); Toast (`#feedbackFloat`) **≤ 5 từ** (hiện 0,95s chỉ đọc kịp 3–5 từ); Bong bóng Coach (`#coachBubble`) **≤ 7 từ**; Mô tả thẻ Shop/Nhiệm vụ **1 dòng, ≤ 8 từ**.
2. **Quy tắc "1 chỉ dẫn duy nhất" mỗi màn:** Nếu `#tutPointer` (bàn tay + tag `NHẤN GIỮ!`) đang hiện thì **ẩn `#pourGuide`**; trên modal đang có tiêu đề/nút tự giải thích thì **không bật `#coachBubble`** (tối đa 0–1 chỉ dẫn động, không bao giờ 2 lớp chữ cùng giải thích 1 việc).
3. **Không lặp lại thứ chip/icon đã nói:** Phiếu order đã có chip `[🥛 Sữa 100%] [🧊 0/2] [⚫ Trân châu]` → **ẩn `orderQuote`** ở đơn thường/tùy chỉnh/Mix (chỉ giữ `orderQuote` cho **Đơn Ẩn Ý** và lượt ghé đặc biệt). *Đối chiếu (phán đoán):* *Papa's Freezeria* dùng 100% phiếu order dạng icon + thanh vạch + số, **0 câu thoại** trong lúc pha; *Good Pizza/Coffee* dùng câu thoại vì đoán order là gameplay chính — *Boba Paws* đang làm **cả hai cùng lúc**, gây dư chữ.
4. **Số + Icon + Màu thay câu giải thích:** Biến mọi buff/luật thành công thức ký hiệu (`HSD 3 ngày · Kho 15`, `⏱️ +20%`, `🪙 +5/ly`, `🔧 38% → PERFECT hẹp`). *Đối chiếu (phán đoán):* *Cat Snack Bar / Cooking Fever* chỉ ghi `+20% ⏱️` thay vì `"Khách chờ lâu hơn +20%"`.
5. **Màn lặp lại hằng ngày tuân thủ "3 giây / 2 chạm":**
   - **Báo cáo ngày** mặc định chỉ gồm: 3 con số (`Thu / Chi / Lãi`), 1 thanh mục tiêu dạng chip, 1 dòng hé lộ icon ngày mai (nếu có), 2 nút hành động. Mọi giải thích (tiền thuê, dặn riêng, bảo trì) chỉ là **1 dòng ≤ 6 từ** hoặc badge icon.
   - **Nhập kho** mặc định là `[⚡ Gợi ý · X🪙]` + `[▶ Mở Quán]` + 1 pill ví/giỏ; bỏ hộp chữ quy tắc (`restockTutBox`) khỏi luồng chặn mắt.
6. **Luật chơi dài luôn nằm sau nút `?` (nhấn mới mở):** Không đặt đoạn `<p>` 20–40 từ ở đầu các tab Sổ quán, R&D, Dự án, Chủ đề, Dự báo, Thử thách, Luyện pha. Thay bằng nút tròn `?` cạnh tiêu đề mở tooltip/popover 2–3 gạch đầu dòng ngắn. *Đối chiếu (phán đoán):* Game café trên Poki (*Papa's*, *Cafe Panic*) không bao giờ bắt đọc đoạn văn luật trước khi chọn màn.
7. **Chỉ dạy khi gặp vấn đề hoặc ngay trên đối tượng:** Tắt toàn bộ coach giới thiệu nút hiển nhiên (`shop`, `quests`, `recipes`, `modes`, `journal`, `daily_tab`, `checkin`, `themes`, `practice`, `endless`, `challenges`, `shop_decor`, `shop_branches`…). Chỉ giữ chỉ dẫn ngắn khi cơ chế có rủi ro mất tiền/thua (`repair`, `mystery_hint`, `trash`, `tray_pager`, `snack_tray`, `backup`).
8. **Không để chữ tĩnh trang trí trong khu vực thao tác:** Bỏ phụ đề `(Đổ bỏ)` dưới nút Pha lại, bỏ câu `start.welcome` ở màn tiêu đề, rút nhãn dock (`Mực nước: 0%` → `0%`, `Đá: 0 lần` → `🧊 0`).

---

## 3. Danh sách cắt / đổi cụ thể (36 mục ưu tiên 10 phút đầu & màn lặp lại)

*(Chú thích hành động: **(a) XÓA/ẨN**, **(b) RÚT ≤ 6 từ**, **(c) ĐỔI ICON/SỐ**, **(d) GIẤU sau `?`/`Xem thêm`**; giữ bản vi thuần Việt.)*

| # | Khóa i18n / `file:dòng` | Màn | Hiện tại (vi · số từ) | Hành động | Đề xuất mới (vi / en) |
|---:|---|---|---|---|---|
| 1 | `start.welcome` ([i18n.js:560](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L560), [index.html:60](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L60)) | Tiêu đề N1 | 🌱 Chào mừng chủ quán mới! Tự tay rót, lắc & pha chế phục vụ thú cưng! (17) | **(a) XÓA** | Ẩn `#startSaveSummary` ở Ngày 1 chưa có save (chỉ hiện từ Ngày 2 dạng `N2 · Lv.1 · 30🪙`). |
| 2 | `#orderQuote` ở đơn thường ([game.js:3993-3997](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3993-L3997)) | Pha chế | "Cho mình một ly sữa tươi trân châu nhé!" (9–16) | **(a) ẨN** | Ẩn `#orderQuote` khi không phải `isMystery` / `isCritic` / `isGradPartner` (chip đã đủ 100% thông tin). |
| 3 | `#pourGuide` khi `#tutPointer` đang bật ([game.js:4201-4251](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4201-L4251)) | Pha chế N1 | 2 dòng `✨ Mới!...` + `👇 Nhấn giữ nút Sữa tới vạch!` (17) | **(a) ẨN** | Ẩn `#pourGuide` bất cứ khi nào `#tutPointer` đang hiện; chỉ bật khi hết hàng / ẩn ý / thiếu < 95%. |
| 4 | `cup.discard` ([i18n.js:647](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L647), [index.html:437](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L437)) | Pha chế | `(Đổ bỏ)` dưới `🗑️ Pha lại` (2) | **(a) XÓA** | Chỉ giữ `🗑️ Pha lại` / `🗑️ Remake` (hoặc chỉ `🗑️` + icon xoay). |
| 5 | `tray.fill` / `tray.percent` ([i18n.js:537, 649](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L537)) | Dock pha | `Mực nước: {n}%` (3) | **(c) ICON/SỐ** | `💧 {n}%` / `💧 {n}%` |
| 6 | `tray.ice` / `tray.scoop(s)` ([i18n.js:538, 651](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L538)) | Dock pha | `Đá: {n} lần` (3) | **(c) ICON/SỐ** | `🧊 ×{n}` / `🧊 ×{n}` |
| 7 | `tray.drinks` & `tray.toppings` ([i18n.js:648, 650](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L648)) | Dock pha | `🫖 Bình ủ trà`, `🧋 Khay topping` (6) | **(b) RÚT** | `🫖 Nước` / `🫖 Drinks` · `🧋 Topping` / `🧋 Toppings` (1 từ). |
| 8 | `check.ice` ([i18n.js:339](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L339)) | Phiếu order | `{icon} {count}/{total} Đá` (3) | **(c) ICON/SỐ** | `{icon} {count}/{total}` (icon 🧊 đã ở `{icon}`) |
| 9 | `guide.pour` ([i18n.js:356](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L356)) | Pha chế | 👇 Nhấn giữ nút {icon} {name} tới vạch! (9) | **(b) RÚT** | `👇 Giữ {icon} {name} tới vạch` / `👇 Hold {icon} {name} to line` |
| 10 | `guide.more` ([i18n.js:354](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L354)) | Pha chế | 👇 Rót thêm chút {icon} {name} cho ly đầy tới vạch! (11) | **(b) RÚT** | `👇 Rót thêm {icon} {name} ≥95%` / `👇 Top up {icon} {name} ≥95%` |
| 11 | `guide.out` ([i18n.js:355](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L355)) | Pha chế | 😔 Kho thiếu {items} cho món này. Bấm Hết hàng để xin lỗi khách, sáng mai nhớ nhập đủ. (19) | **(b) RÚT** | `😔 Hết {items} → bấm Hết hàng` / `😔 Out of {items} → tap Sold out` |
| 12 | `guide.short` ([i18n.js:361](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L361)) | Pha chế | Hết {items} — vẫn giao được (mất điểm topping) hoặc bấm 😔 Hết hàng (13) | **(b) RÚT** | `⚠️ Thiếu {items} · vẫn giao được` / `⚠️ No {items} · still servable` |
| 13 | `guide.tapShake` ([i18n.js:360](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L360)) | Pha chế | 🌀 Bấm nút LẮC (hoặc chạm vào ly) 3 lần để lắc đều! (12) | **(b) RÚT** | `🌀 Bấm LẮC hoặc ly ×3` / `🌀 Tap SHAKE or cup ×3` |
| 14 | `play.fillMore` ([i18n.js:433](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L433)) | Toast | Ly chưa đầy! Rót ít nhất 95% rồi mới giao nhé! 💧 (12) | **(b) RÚT** | `💧 Rót đầy ≥95% nhé!` / `💧 Fill to 95%+!` |
| 15 | `play.discard` ([i18n.js:428](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L428)) | Toast | Đã đổ bỏ ly (hao nguyên liệu trong kho)! 🗑️ (10) | **(b) RÚT** | `🗑️ Đã đổ (hao kho)` / `🗑️ Discarded (stock used)` |
| 16 | `play.refunded` ([i18n.js:542](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L542)) | Toast N1 | Đã đổ bỏ ly và trả nguyên liệu vào kho! (10) | **(b) RÚT** | `↺ Pha lại (hoàn kho)` / `↺ Fresh cup (refunded)` |
| 17 | `play.quest` & `play.daily` ([i18n.js:427, 444](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L427)) | Toast | 🎯 Hoàn thành Nhiệm Vụ Ngày! Bấm 🎯 nhận thưởng! (10) | **(b) RÚT** | `🎯 Xong nhiệm vụ! Bấm 🎯` / `🎯 Quest done! Tap 🎯` |
| 18 | `play.repair` ([i18n.js:447](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L447)) | Toast | 🔧 Máy pha xuống cấp (<40%)! Nhớ bảo trì ở Shop nhé! (12) | **(b) RÚT** | `🔧 Máy mòn <40% · cần sửa` / `🔧 Machine <40% · repair` |
| 19 | `play.creamFirst` ([i18n.js:426](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L426)) | Toast | Rót nước vào ly trước khi xịt kem nhé! 🍦 (10) | **(b) RÚT** | `🍦 Rót nước trước khi xịt kem!` / `🍦 Pour drink before cream!` |
| 20 | `report.firstPace` ([i18n.js:921](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L921)) | Báo cáo N1 | 🌙 Ca đầu xong rồi! Sáng mai bạn tự nhập kho lần đầu và Cửa hàng mở cửa. (18) | **(a) XÓA** | Đã có `dayUnlockNews` (`🔜 Ngày mai: 🏪 Cửa hàng · 🍓 Sữa Dâu`) → không cần đoạn lặp trong `<details>`. |
| 21 | `report.custom` ([i18n.js:922](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L922)) | Báo cáo N2 | 📝 Ngày mai khách bắt đầu dặn riêng (thêm/bớt đá, topping). Đọc kỹ phiếu nhé! (16) | **(b) RÚT** | `📝 Mai: khách dặn riêng đá/topping` / `📝 Tomorrow: custom ice & toppings` |
| 22 | `report.rentTomorrow` ([i18n.js:615](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L615)) | Báo cáo N2 | Từ mai quán trả tiền thuê {n} 🪙 mỗi tối. ⚡ Điền gợi ý vào giỏ giúp chừa tiền thuê. (20) | **(b) RÚT** | `🏠 Từ mai thuê quán {n} 🪙/tối` / `🏠 Rent starts tomorrow: {n} 🪙` |
| 23 | `report.vip` / `report.mystery` / `report.shop` ([i18n.js:923-926](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L923-L926)) | Báo cáo | 14–17 từ mỗi câu | **(b) RÚT** | `👑 Mai có VIP · thưởng ×1,8` / `👑 VIPs tomorrow · ×1.8 pay` · `🕵️ Mai có Khách Ẩn Ý (+15🪙)` / `🕵️ Riddle guests tomorrow (+15🪙)` |
| 24 | `report.next` ([i18n.js:908](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L908)) | Báo cáo | `🎯 Mục tiêu chính: {goal} →` (5 + goal) | **(c) ICON/SỐ** | `🎯 {goal} →` / `🎯 {goal} →` (bỏ chữ "Mục tiêu chính:"). |
| 25 | `#restockTutBox` (`stock.rules`, `stock.summary`, `stock.summaryShort`) ([index.html:509](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L509), [i18n.js:659-662](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L659-L662)) | Nhập kho | Hộp 18–27 từ luôn mở đầu modal | **(d) GIẤU `?`** | Thay cả hộp bằng nút `?` cạnh `📦 Nhập Kho Ngày {n}`; bấm `?` hiện 3 chip ngắn: `🧴 3 ngày · 🧋 1 ngày · 🔒 Khóa trong ca`. |
| 26 | `stock.draftHint` ([i18n.js:874](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L874)) | Nhập kho | Chọn bằng − / + · Tiền chỉ trừ khi bấm Mở Quán (12) | **(a) XÓA** | Nút `▶ Mở Quán Ngày 2 (-26 🪙)` đã tự nói rõ lúc nào trừ tiền. |
| 27 | `stock.liquids`, `stock.tops`, `stock.pastries`, `stock.ads` ([i18n.js:878-891](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L878-L891)) | Nhập kho | Tiêu đề mục dài 10–14 từ kèm ngoặc giải thích | **(c) ICON/SỐ** | `🧴 Nước · HSD {n}N` / `🧴 Drinks · {n}d` · `✨ Topping · 1N (🧊 miễn phí)` / `✨ Toppings · 1d (🧊 free)` · `🥐 Bánh · 1N` / `🥐 Pastries · 1d` |
| 28 | `stock.emergency` ([i18n.js:875](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L875)) | Nhập kho 0🪙 | 🆘 Kho cạn & ví không đủ nhập bình mới! Nhận gói tiếp tế khẩn cấp miễn phí để tiếp tục mở quán: (23) | **(b) RÚT** | `🆘 Hết hàng & xu! Nhận tiếp tế:` / `🆘 Empty! Claim free refill:` |
| 29 | `plan.quick` + dòng note ([i18n.js:851-854](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L851-L854)) | Nhập kho | `⚡ Điền gợi ý vào giỏ • {n} 🪙` + `Dự kiến 4–5 khách · Còn lại 60 🪙 (giữ 22 🪙 tiền thuê)` (22) | **(c) ICON/SỐ** | Nút: `⚡ Gợi ý · {n} 🪙` / `⚡ Quick fill · {n} 🪙`; dòng dưới: `☕🥛⚫ · 👤 4–5 · 🪙 còn 60 (🏠 22)` |
| 30 | `plan.summary` & `plan.note` ([i18n.js:841, 843](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L841)) | Dự báo N4+ | 17 từ + 19 từ = 36 từ | **(d) GIẤU `?`** | Chỉ giữ `👤 {range} · 🪙 {coins}`; đẩy `plan.note` vào nút `?`. |
| 31 | 12 coach hiển nhiên: `shop`, `quests`, `recipes`, `checkin`, `modes`, `daily_tab`, `journal`, `themes`, `practice`, `endless`, `shop_decor`, `shop_branches` ([coach.js:24-66](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L24-L66)) | Khắp game | 12 bong bóng × ~12 từ ≈ 145 từ bật liên tục N2–N6 | **(a) XÓA** (`enabled:false`) | Nút đã có glow `.just-unlocked` + icon rõ ràng; không cần bong bóng chữ đọc hộ nhãn nút. |
| 32 | Các coach còn giữ (`quick_restock`, `repair`, `marketing`, `snack_tray`, `tray_pager`, `trash`, `mystery_hint`, `forecast`, `budget_slider`) ([i18n.js:1388-1429](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L1388-L1429)) | N2–N10 | 12–18 từ/câu | **(b) RÚT** | Vd `quick_restock`: `⚡ Bấm gợi ý rồi Mở Quán` / `⚡ Quick fill, then Open`; `marketing`: `📢 Chọn gói, trả khi Mở Quán` / `📢 Pick promo, pay on Open`; `trash`: `🗑️ Đổ bỏ (hao kho đã rót)` / `🗑️ Discard (poured stock used)`; `mystery_hint`: `🕵️ Tự đoán +15🪙 · Gợi ý −5🪙` / `🕵️ Guess +15🪙 · Hint −5🪙`. |
| 33 | `goal.daily`, `goal.rnd`, `goal.studio` ([i18n.js:158, 174, 184](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L158)) | Thanh mục tiêu | 11–14 từ/dòng | **(c) ICON/SỐ** | `🎁 Nhận quà hôm nay!` / `🎁 Claim today's gift!` · `🧪 R&D Signature ({done}/{total})` · `🎨 Studio {n}/{total} (4/6: +8% XP)` |
| 34 | `EQUIPMENT.buffs`, `LIQUIDS.desc`, `BRANCHES.desc` ([recipes.js:33-59, 273-380](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L273-L380)) | Cửa hàng | 10–18 từ/mục (`HSD nước tăng 4 ngày • Kho chứa 15 ly/vị`) | **(c) ICON/SỐ** | `❄️ 4N · Kho 15` / `❄️ 4d · 15 cap`; `🎯 PERFECT +20%`; `🐾 Tự đá · 14🪙/N` / `🐾 Auto ice · 14🪙/d`; `🍓 Mở Trà Dâu · +4 ly` |
| 35 | `week.rules`, `invite.rules`, `stats.costs`, `trip.rules`, `ws.intro`, `proj.lockedInfo`, `proj.intro`, `lab.how`, `practice.rules`, `challenge.rules` ([journal-view.js:24, 46, 94](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L24), [workshop.js:212](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L212), [projects.js:322](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L322)) | Sổ quán / R&D / Chế độ | 10 đoạn văn 18–38 từ (**~250 từ**) | **(d) GIẤU `?`** | Gắn 1 nút `?` nhỏ góc tiêu đề tab/modal; mặc định chỉ hiện thẻ hành động & thanh tiến độ. |
| 36 | `#helpModal` (`help.line`, `help.tray`, `help.guests`, `help.rush`, `help.expiry`) ([index.html:796-845](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L796-L845), [i18n.js:734-772](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L734-L772)) | Hướng dẫn | 5 đoạn văn dài ~240 từ (riêng `help.rush` 46 từ) | **(b)+(c) ĐỔI THẺ NGẮN** | 5 dòng công thức icon, mỗi dòng ≤ 8 từ: `1. 💧 Giữ vòi → thả đúng vạch xanh` · `2. 🧊 Chạm đá/topping · 🌀 Lắc ×3` · `3. 🔥 3 ly 3⭐ liên tiếp = ×1,6 boa` · `4. ⚡ Đua: 3❤️ · miễn kho · 2⭐+ nhận 65%` · `5. 📦 Nước 3N · Topping 1N · Khóa trong ca`. |

---

## 4. Dạy bằng hình thay chữ (không cần họa sĩ)

| Cơ chế đang dạy bằng chữ | Cách dạy bằng hình / animation (CSS/SVG/Canvas) | Chỗ cắm trong code |
|---|---|---|
| **Rót theo vạch & Thả tay** (`guide.pour`, `guide.more`) | Đã có vạch đứt + vùng xanh + `#tutPointer`. Nâng cấp: khi mực nước chạm vùng xanh, vạch trên canvas **lóe sáng + phóng nhẹ**, và `#tutPointer` đổi icon bàn tay mở (thả) + vòng tròn xanh bung ra (`ripple`) → **bỏ hẳn `#pourGuide` text**. | `drawCupScene()` ([game.js:7140-7187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7140-L7187)), `updateTutorialPointer()` ([game.js:4333-4360](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4333-L4360)) |
| **Món 2–3 tầng đúng thứ tự** (`guide.layer`) | Thêm số thứ tự nhỏ `①` `②` `③` ngay bên trái vạch trên ly (canvas) **trùng màu/số** với chip ở phiếu order (`① 🥛 60%` → `② ☕ 40%`), kèm mũi tên nhỏ `↑` nối 2 chip. Nhìn 0,5 giây là hiểu đổ từ dưới lên, không cần câu `"rót đúng thứ tự từ dưới lên"`. | `updateChecklistAndHints()` ([game.js:4131-4138](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4131-L4138)), `drawCupScene()` ([game.js:7146-7186](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7146-L7186)) |
| **Số muỗng đá & Topping** (`guide.ice`, `guide.topping`, `guide.top`) | Trên chip đá hiện **chấm/ô nhỏ** (`🧊 ●●○` thay cho `2/3 Đá`), khi chạm khay đá có 3 viên bay vào ly; khay topping cần dùng đã có `.needed-hint` nhấp nháy → thêm **mũi tên nhảy nhẹ** trên đầu khay lần đầu gặp (thay câu `Topping nằm ở khay dưới cùng`). | `updateChecklistAndHints()` ([game.js:4140-4161](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4140-L4161)), `.top-btn.needed-hint` ([style.css:1138](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1138)) |
| **Lắc 3 lần** (`guide.shake`, `guide.tapShake`) | Khi ly cần lắc đủ nước, vẽ **2 mũi tên cong xoay quanh ly** ngay trên canvas (fade mờ) + nút `#btnShake` lắc nhẹ qua lại (`@keyframes`) với 3 chấm tiến độ `●○○`. Bỏ 2 câu giải thích lắc. | `drawCupScene()` sau bước 9 ([game.js:7187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7187)), `updateShakeButton()` ([game.js:4435](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4435)) |
| **Đổi Khay 2 & Khay bánh** (`coach.tray_pager`, `coach.snack_tray`) | Đã có `.tray-tab.has-needed` và `.snack-btn.needed-hint` nhấp nháy → cho `#tutPointer` trỏ thẳng 1 lần vào tab `Khay 2` hoặc nút bánh khi gặp lần đầu (`!c_tray_pager` / `!c_snack_tray`) với tag 1–2 từ (`KHAY 2!` / `THÊM BÁNH!`), không cần khối chữ 14 từ trên `#pourGuide`. | `updateTutorialPointer()` ([game.js:4364-4393](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4364-L4393)) |
| **Hết hàng / Thiếu nguyên liệu** (`guide.out`, `guide.short`) | Trên phiếu order, chip nguyên liệu bị thiếu đổi sang **nền đỏ gạch chéo + icon `✕`**; nút `#btnOutOfStock` rung nhẹ (`ready-pulse` đỏ). Nếu thiếu topping nhưng vẫn giao được, chip thiếu hiện viền vàng nhạt `⚠️`, nút `GIAO LY` vẫn sáng bình thường. | `updateChecklistAndHints()` ([game.js:4131-4161](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4131-L4161)), `updateOutOfStockUI()` ([game.js:1224](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1224)) |
| **Khách dặn riêng** (`guide.custom`, `order.notes`) | Đánh dấu trực tiếp trên **chip đã bị thay đổi** so với công thức gốc: thêm chip mới có chấm `+` màu tím/vàng, bỏ topping hiện chip gạch ngang mờ `~~🍦~~` (hoặc `❌ 🧊` khi không đá), tăng đá hiện `🧊 0/4 ▲`. Người chơi nhìn chip là biết ngay điểm khác mà không cần đọc câu trong ngoặc! | `updateChecklistAndHints()` ([game.js:4140-4165](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4140-L4165)), `style.css` (`.check-chip.mod`) |
| **Khách VIP & Thời tiết** (`order.vipFast`, `stock.weather`, `WEATHERS.*.desc`) | **VIP:** đã có viền vàng + thanh kiên nhẫn giảm nhanh + badge `👑 VIP ×1,8` — thêm icon đồng hồ `⏱️` nhấp nháy cạnh thanh kiên nhẫn là đủ, bỏ câu `"Khách VIP vội lắm..."`. **Thời tiết:** thay đoạn mô tả dài bằng chip trực quan: `🔥 Nắng gắt: 🫧🍊🍓 +10% · 🧊▲` hoặc `🌧️ Mưa lạnh: ☕🍵🟣 · 💝 +15%`. | `renderOrderTicket()` ([game.js:3970-3980](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3970-L3980)), `openRestockModal()` ([game.js:1833](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1833)) |
| **Nhập kho & HSD & Tiền thuê** (`stock.summary`, `report.rentTomorrow`) | Trên mỗi dòng kho, thanh tồn kho hiện sẵn **badge ngày nhỏ** (`3N` xanh / `1N` cam / `HẾT` đỏ) và icon thùng rác mờ `🗑️ 00:00` cho topping 1 ngày; trên thẻ gợi ý hiện icon `🏠 22🪙` có khóa nhỏ để hiểu tiền thuê đã được giữ sẵn. | `openRestockModal()` ([game.js:1945-2025](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1945-L2025)), `createQuickRestockCard()` ([game.js:1726](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1726)) |
| **Khách Ẩn Ý** (`guide.guess`, `coach.mystery_hint`) | Giữ câu đố (bắt buộc), nhưng thay câu chỉ dẫn dài bằng 1 hàng badge ngay trên nút gợi ý: `🕵️ Đoán đúng +15🪙` · `[💡 Gợi ý −5🪙]` + dấu `❓` nhấp nháy trên vạch rót canvas (đã có `❓` ở [game.js:7169](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7169)). | `updateChecklistAndHints()` ([game.js:4114-4129](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4114-L4129)) |

---

## 5. Đề xuất ưu tiên (7 việc tối ưu cho Giai đoạn 18)

| # | Việc làm | Màn ảnh hưởng | Ước giảm chữ *(phán đoán)* | Công sức | Rủi ro test (`browser-test.cjs`, `i18n-test.cjs`, `vi-context.cjs`) | File chính |
|---:|---|---|---:|:---:|---|---|
| **1** | **Dọn sạch màn Pha chế (ẩn quote thường, gộp `#pourGuide` vào `#tutPointer`, rút dock & chip)** | Pha chế mọi ngày (màn xuất hiện 80% thời gian chơi) | ~35–50 từ/lượt nhìn thấy (≈25 khóa rút ngắn) | **M** | **Cao** — `browser-test.cjs` assert chuỗi trong `#pourGuide` (`Rót thêm`, `Đá viên`, `GIAO LY`, `Hết hàng`, `vẫn giao được`, `orderQuote` khi đổi ngôn ngữ tại [browser-test.cjs:2038-2046, 3150-3180, 4231](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2038-L2046)). Cần cập nhật assert tương ứng. | `js/game.js`, `js/i18n.js`, `style.css` |
| **2** | **Tắt 12 coach hiển nhiên + rút ngắn các coach còn lại ≤ 7 từ** | Tiêu đề, Báo cáo, Nhập kho, Shop, Nhiệm vụ, Sổ quán (N2–N10) | ~260 từ trong bảng `coach.*` (506 → ~240 từ) | **S** | **Cao** — `testCoachA` & `testCoachB` ([browser-test.cjs:2275-2665](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2275-L2665)) kiểm tra từng coach bật/tắt theo `bubbleVisible(id)`. Phải bỏ/chỉnh case của các mark đã đặt `enabled: false` (nhưng giữ nguyên cờ save để không phá `save-test.cjs`). | `js/coach.js`, `js/i18n.js`, `docs/browser-test.cjs` |
| **3** | **Tối giản Nhập kho & Dự báo (giấu `restockTutBox` sau `?`, thẻ gợi ý dạng icon/số, rút tiêu đề mục)** | Nhập kho & Dự báo (lặp lại mỗi ngày từ N2) | ~180–220 từ trong `stock.*` + `plan.*` | **M** | **Trung bình** — `testRestockCoaches` ([browser-test.cjs:2140-2260](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2140-L2260)) & `touchOnly` ([browser-test.cjs:4163](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L4163)) check `#btnDismissRestockTut`, `stock.summaryShort`, `Kho đủ`/`Ví chưa đủ`. | `index.html`, `js/game.js`, `js/i18n.js`, `style.css` |
| **4** | **Thu gọn Báo cáo ngày & Tiêu đề (xóa `start.welcome`, rút tường chữ 36 từ Ngày 2, gọn mục tiêu)** | Tiêu đề, Báo cáo cuối ngày (lặp mỗi ngày) | ~120–150 từ trong `report.*` + `goal.*` + `start.*` | **S** | **Trung bình** — `testRentReport` ([browser-test.cjs:830-850](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L830-L850)) kiểm tra `note.textContent === t('report.custom') + ' ' + t('report.rentTomorrow')`; `testComeback` & `i18n-test.cjs:25-29` kiểm tra exact `report.day2Preview`. | `index.html`, `js/game.js`, `js/goals.js`, `js/i18n.js` |
| **5** | **Đổi mô tả Shop, Thiết bị, Thời tiết & Toast sang ký hiệu icon/số** | Cửa hàng, Nhiệm vụ, Toast trong ca | ~300–350 từ trong `play.*`, `recipes.js`, `gear.*`, `shop.*` | **M** | **Thấp–Trung bình** — `i18n-test.cjs:115-136` kiểm tra đồng bộ trường `*_en` trong `recipes.js`; `browser-test.cjs:1447, 4247` kiểm tra một số substring toast (`TỐT NGHIỆP`, `Điểm danh`, `Bought`). Chú ý không để lọt từ tiếng Anh vào `vi` (giữ pass kiểm tra `vi`). | `js/recipes.js`, `js/i18n.js`, `js/game.js` |
| **6** | **Thêm nút `?` cho Sổ quán / R&D / Dự án / Chủ đề & viết lại `#helpModal` thành 5 dòng icon** | Sổ quán, R&D, Luyện pha, Thử thách, Hướng dẫn | ~450–550 từ trong `help.*`, `ws.*`, `proj.*`, `lab.*`, `stats.*`, `week.*`, `invite.*` | **M** | **Thấp** — `i18n-test.cjs:36-57` kiểm tra `help.guests` chứa `Ngày {vip}`/`Ngày {mystery}` (giữ đúng 2 placeholder này); `browser-test.cjs` ít assert văn xuôi đầu tab Sổ quán. | `index.html`, `js/journal-view.js`, `js/workshop.js`, `js/projects.js`, `js/game.js`, `js/i18n.js` |
| **7** | **Dạy bằng hình (số tầng `①②` trên ly/chip, chip đổi màu cho Dặn riêng, mũi tên lắc trên canvas, bàn tay trỏ Khay 2/Bánh)** | Pha chế N1–N10 | Thay thế hoàn toàn ~100 từ hướng dẫn chữ dài | **L** | **Thấp** — chủ yếu vẽ thêm canvas/CSS; cần kiểm tra không vỡ layout 320×568 (`testTicketLayout`, `fitGuideBubble`) và tôn trọng `prefers-reduced-motion`. | `js/game.js`, `style.css` |

*(Tổng ước giảm khi làm đủ 7 việc: **~1.400–1.700 từ** ở các màn thường gặp — quan trọng hơn là giảm **60–75% lượng chữ thực tế mắt người chơi nhìn thấy trong 10 phút đầu** mà không xóa bất kỳ tính năng nào, **phán đoán**.)*

### 3 chỗ KHÔNG nên cắt

1. **Câu đố Khách Ẩn Ý (`RECIPES/SIGNATURE/CHARACTER/TRIPLE.riddle` trong [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js)):** Câu chữ chính là luật chơi của cơ chế suy luận (và [i18n-test.cjs:139-151](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L139-L151) kiểm tra chặt thứ tự màu, số đá, lắc, topping). Cắt ngắn thành chip hay icon sẽ làm mất bản chất puzzle.
2. **Cảnh báo rủi ro mất tiền lớn / mất bản lưu (`save.preview`, `save.confirm`, `report.saveWarning`, `stock.cartOver`, `proj.confirm`, `settings.cozyHelp`):** Những chỗ liên quan đến ghi đè save, xóa hồ sơ, chi 15.000–40.000 🪙 hoặc tắt thưởng tốc độ ([i18n-test.cjs:19-23, 59-67](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L19-L23)) bắt buộc phải đủ nghĩa để tránh bấm nhầm gây ức chế.
3. **Câu phản ứng cá tính ngắn & truyện tự chọn (`voice.*`, `story.*`, `tale.*`, `letter.*`):** `voice.*` vốn đã ≤ 6 từ ([i18n-test.cjs:103-113](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L103-L113)), là linh hồn tạo sự dễ thương cho dàn thú cưng; còn `tale`/`story`/`letter` (~1.400 từ) là phần thưởng **người chơi tự bấm mở mới đọc**, không chắn luồng chơi chính — nên giữ nguyên chất văn thay vì gọt cụt.


---

## Khảo sát lần 16 · Giai đoạn 19: dạy bằng hình thay chữ, 2027-01-01

Câu hỏi: [agy-gd19.txt](agy-gd19.txt). Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd19.txt)" < /dev/null`. Câu trả lời nguyên văn của Gemini:

Dưới đây là phản biện độc lập (Game Design + Front-end Canvas/UI) cho nhóm việc **"dạy bằng hình thay chữ"** sau Giai đoạn 18 của *Boba Paws Barista*. Mọi sự kiện kỹ thuật đều kiểm chứng trực tiếp trên code hiện tại (đính kèm số dòng); các nhận định về cảm nhận/hành vi người chơi chưa có telemetry được ghi rõ **(phán đoán)**.

---

## A. Đánh giá 6 việc bị hoãn từ Giai đoạn 18 (đối chiếu code hiện tại)

| # | Việc | Hiện trạng đã kiểm chứng trong code | Còn cần? | Giá trị người mới *(phán đoán)* | Công sức | Rủi ro test |
|---:|---|---|:---:|:---:|:---:|---|
| **1** | **Vạch xanh lóe sáng / ripple khi mực nước vào vùng chuẩn** | [js/game.js:7184-7206](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7184-L7206) (`drawCupScene`): mới chỉ đổi màu tĩnh `inZone` từ vàng sang xanh (`lineWidth 2 → 2.6`), **chưa có lóe sáng/ripple**. Phát hiện thêm **lỗi UX nhỏ trong code**: `inZone = Math.abs(totalFill - cum) <= tol` không kiểm tra tầng đang rót có khớp vị không và **không xét `getMinServeFill()` (0,95)** cho tầng cuối — khi nâng Vòi Rót (`tol` 0,08–0,145 ở [js/game.js:2114](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2114)), vạch sáng xanh từ 90% dù nút `GIAO LY` vẫn khóa tới 95% (trái với `updateTutorialPointer` ở [js/game.js:4436-4439](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4436-L4439) đã xét `Math.max(cum - tol, getMinServeFill())`). Ngoài ra `.tut-ripple` ([style.css:1797-1808](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1797-L1808)) luôn màu vàng, không đổi sang xanh lúc `isReleaseNow`. | **Rất cần** | **Rất cao** — mắt người chơi nhìn vào vạch ly chứ không nhìn xuống tag bàn tay; hữu ích cả sau khi bàn tay tắt (từ ly #3 trở đi). | **S** | **Thấp** — chỉ vẽ sau `if (cupOnly) return;` ([js/game.js:7173](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7173)) nên không ảnh hưởng ảnh chụp ly của `testLid` ([docs/browser-test.cjs:1744](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1744)). |
| **2** | **Số thứ tự `①②③` vẽ cạnh vạch trên ly (canvas)** | [js/game.js:4195-4204](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4195-L4204) (`updateChecklistAndHints`) đã gắn `①②③④` trên chip phiếu order, nhưng [js/game.js:7212](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7212) (`drawCupScene`) vẫn chỉ vẽ `` `${hidden ? '❓' : liq.icon} ${fmt(Math.round(cum * 100))}%` ``, **chưa có `①②③`** và chưa làm nổi tầng đang rót so với tầng sau. | **Cần** | **Cao** — nối trực tiếp phiếu với ly ở Bạc Xỉu (khách #3 Ngày 1) và món 3 tầng Rooftop, bỏ hẳn thắc mắc rót dưới lên hay trên xuống. | **S** | **Thấp** — canvas-only, không vỡ `testLid`. Cần đo không đụng cột `.side-controls` (mép trái ở `x ≈ 330px` theo tọa độ canvas). |
| **3** | **Chip đá dạng chấm `🧊●●○` thay `0/2`** | [js/game.js:4208-4218](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4208-L4218) dùng `t('check.ice')` (`"{icon} {count}/{total}"`, [js/i18n.js:339, 1711](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L339)) → hiện `🧊 0/2`. Cần xử lý trường hợp **dư đá** (`cup.iceScoops > order.ice`, tối đa 5 ở [js/game.js:4766](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4766)). | **Nên làm** | **Trung bình–Cao** — 100% phi ngôn ngữ, phân biệt trực giác với `%` nước và tỷ số `1/4` số khách; trẻ em nhìn số ô trống là hiểu số lần chạm. | **S** | **Thấp** — [docs/browser-test.cjs:3172](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3172) (`testRequestChips`) chỉ kiểm tra `'🧊'` và `'▲'`, không kiểm tra `'0/4'`. Chỉ cần kiểm tra `testTicketLayout` (320×568) khi có 4 đá + `▲`. |
| **4** | **Mũi tên cong quanh ly khi cần lắc + nút LẮC rung nhẹ + chấm `●○○`** | [js/game.js:4555-4563](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4555-L4563) (`updateShakeButton`) hiện nút từ mức `fill >= 0.25` với chữ tĩnh `LẮC 0/3`, [style.css:1586-1606](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1586-L1606) **chưa có hiệu ứng rung hay chấm tiến độ**. Quan trọng: [js/game.js:8825-8829](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8825-L8829) vốn cho **chạm thẳng vào ly để lắc**, nhưng sau GĐ18 `guide.tapShake` rút còn `"🌀 Bấm LẮC 3 lần"` ([js/i18n.js:360](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L360)) khiến người chơi không biết chạm ly được. | **Rất cần** | **Rất cao** — gặp ngay khách #4 Ngày 1 (Matcha Kem Tươi, ~90 giây đầu); mũi tên cong quanh ly vừa dạy lắc vừa gợi mở thao tác chạm ly. | **S–M** | **Trung bình** — [docs/browser-test.cjs:3134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3134) (`testTicketLayout`) assert `shake.left >= controls.left && shake.right <= controls.right`. **Bẫy dễ dính:** nếu `rotate()`/`translateX()` trực tiếp lên `#btnShake`, bounding box nở ngang làm fail test này! |
| **5** | **Bàn tay trỏ tab Khay 2 / nút bánh lần đầu gặp thay dòng `✨ Mới!`** | **Code đã làm sẵn phần chọn mục tiêu, nhưng CHƯA BẬT điều kiện hiển thị!** Kiểm chứng ở [js/game.js:4426-4452](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4426-L4452): `updateTutorialPointer()` đã có sẵn nhánh trỏ `#liquidTrayPager .tray-tab[data-tray-page="${p}"]` (`pointer.switch` = `"ĐỔI KHAY!"`) và `#snackTrayBar .snack-btn.needed-hint` (`pointer.add` = `"CHẠM THÊM!"`). Tuy nhiên `showHand` ở [js/game.js:4397-4407](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4397-L4407) chỉ xét `autoNewPlayer \|\| guidedTutorialActive \|\| firstEncounter \|\| firstRefusal`, **không kiểm tra `!profile.tutorials.c_tray_pager` hay `!profile.tutorials.c_snack_tray`**, nên Ngày 7 & Ngày 9 bàn tay không bật mà rơi về chữ `✨ Mới!` ở `shiftGuideNews()` ([js/game.js:4346-4352](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4346-L4352)). | **Cần** | **Cao** — chỉ thẳng chỗ bấm thay vì bắt đọc 7–8 từ ở góc trên trái rồi tự quét mắt tìm tab Khay 2 / khay bánh. | **S** *(vì nửa logic đã có)* | **Cao** — `testShiftGuides()` ([docs/browser-test.cjs:2678-2755](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2678-L2755)) đang assert chặt `guideNews().includes(t('coach.snack_tray'))` và `t('coach.tray_pager')` trong `#pourGuide`. Phải viết lại test tương ứng cho `#tutPointer`. |
| **6** | **Khách Ẩn Ý: hàng badge `🕵️ +15🪙 · 💡 −5🪙` thay câu hướng dẫn** | **Đang bị lặp 4 lần trong code!** Kiểm chứng: (1) `#orderTitle` ([js/game.js:3972-3974](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3972-L3974)) **đã có** `<span class="mystery-badge">🕵️ ẨN Ý +15🪙</span>Đoán món`; (2) `#orderChecklist` ([js/game.js:4170-4185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4170-L4185)) có nút dài 6 từ `💡 Xem gợi ý công thức (-5 🪙)`; (3) `#pourGuide` ([js/game.js:4284-4287](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4284-L4287)) luôn hiện `"🕵️ Đọc lời khách, tự đoán (+15 🪙)"` trên **mọi** đơn Ẩn Ý (vì dòng 4312 ép `!hidden`); (4) lần đầu còn chèn thêm `.guide-news` `"✨ Mới! 🕵️ Tự đoán +15🪙 · Gợi ý −5🪙"` ([js/game.js:4340-4342](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4340-L4342)). | **Cần** *(gọn hơn dự kiến)* | **Trung bình–Cao** — gom toàn bộ thông tin tiền thưởng/chi phí về 1 hàng gọn ngay dưới câu đố, dọn hẳn hộp `#pourGuide` thừa trên mọi đơn Ẩn Ý. | **S** | **Trung bình** — `testShiftGuides()` ([docs/browser-test.cjs:2757-2785](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2757-L2785)) assert `c_mystery_hint` trong `#pourGuide`; `testOutOfStock()` ([docs/browser-test.cjs:3207, 3217](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3207)) check `.hint-reveal-btn` disabled; `testDesktopPanels()` ([docs/browser-test.cjs:660](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L660)) check `order.guess`. |

---

## B. Thiết kế chi tiết từng việc (cả 6 việc đều đáng làm, đều cỡ S hoặc S–M)

### 1. Vạch xanh lóe sáng / ripple báo "thả tay"
- **Hàm & dữ liệu:**
  - Trong `createEmptyCup()` ([js/game.js:2425](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2425)), thêm `zoneHitAt: []` (mảng timestamp mỗi tầng lúc vừa bước vào vùng chuẩn; không cần lưu vào `profile.career.cup`).
  - Trong `drawCupScene()` mục `9. Target Pour Lines` ([js/game.js:7175-7206](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7175-L7206)), tính điều kiện chuẩn hóa giống `updateTutorialPointer`:
    - `isLast = idx === order.layers.length - 1`
    - `minTarget = isLast ? Math.max(cum - tol, getMinServeFill()) : cum - tol`
    - `maxTarget = cum + tol`
    - `activeMatch = pouringLiquid && (hidden || pouringLiquid === req.liquid) && cup.layers.length === idx + 1`
    - `inZone = totalFill >= minTarget && totalFill <= maxTarget && (hidden || !pouringLiquid || activeMatch)`
  - Khi `activeMatch && inZone` chuyển từ `false → true` lần đầu cho tầng `idx`: ghi `cup.zoneHitAt[idx] = performance.now()` và nếu `!motionCalm`, đẩy 1 vòng sóng xanh nhẹ vào `ripples` (`color: '#5ce67e'`, `maxRx: g.topHalfW * 0.92`, tại `(g.cx, lineY)`).
  - Trong `320ms` sau `zoneHitAt[idx]` (khi `!motionCalm`): vẽ 1 dải sáng ngang mảnh dọc theo `lineY` (`rgba(92, 230, 126, 0.55 * (1 - p))`, `lineWidth: 2.5 + 5 * (1 - p)`) và phóng nhẹ ô vùng xanh bên phải (`rx - 4` thêm `1.5px` chiều ngang) — **không dùng `shadowBlur`**.
  - Khi `isReducedMotion()` (`motionCalm === true`): bỏ ripple/animation, thay bằng nét liền `#3be066` dày `3.2px` + ô vùng xanh đậm `rgba(74, 179, 89, 0.85)` để tín hiệu tĩnh vẫn cực rõ.
  - Đồng bộ `#tutPointer`: thêm `ptr.classList.toggle('release-now', isReleaseNow)` ở [js/game.js:4463](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4463); trong `style.css` cho `.tut-pointer.release-now .tut-ripple` đổi viền xanh `#3be066` và `.tut-hand-svg` nhấc nhẹ lên (tắt animation khi `html.reduced-motion`).
- **Bố cục 320×568 / 390×844 / 1366×768:** vẽ hoàn toàn trong khung ly canvas đã co tỷ lệ theo `getCupGeom()`, không đổi kích thước DOM.
- **Chữ có thể rút/bỏ:** giữ `pointer.release` (`"THẢ TAY NGAY! ✨"`), rút gọn hoặc chỉ giữ `guide.pour` / `guide.more` cho trường hợp thiếu `< 95%` (chi tiết gộp với C1).

### 2. Số thứ tự `①②③` cạnh vạch trên ly (canvas)
- **Hàm & vẽ:**
  - Trong `drawCupScene()` ([js/game.js:7175-7236](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7175-L7236)), khi `order.layers.length >= 2`:
    - Xác định `activeIdx = getActiveTargetLayerIndex()` ([js/game.js:4038](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4038)).
    - Đổi `label` (dòng 7212) thành:
      - `const num = order.layers.length >= 2 ? (['①', '②', '③', '④'][idx] || '') : '';`
      - `const label = `${num}${hidden ? '❓' : liq.icon} ${fmt(Math.round(cum * 100))}%`;`
    - Tầng sắp rót kế tiếp (`idx > activeIdx && activeIdx >= 0`) giảm nhẹ độ đậm (`ctx.globalAlpha = 0.65`) so với tầng hiện tại (`1.0`), giúp mắt khóa ngay vào vạch `①` trước rồi mới sang `②`, `③`.
- **Kiểm tra chống tràn bố cục 320×568 / 390×844 / 1366×768:**
  - Đã tính theo [js/game.js:6213-6220](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6213-L6220) và [style.css:891-899](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L891-L899): `cw ≈ 406px`, `rx + 9 ≈ 243px`, mép trái `.side-controls` ở `~330px` → còn `87px` trống bên phải ly.
  - Chuỗi `"③☕ 100%"` ở `bold 10.5px sans-serif` rộng `~64–70px` (kể cả đệm pill `+8px` = `~74px < 87px`). Để an toàn tuyệt đối với mọi font hệ thống (Windows/iOS/Android), kẹp `maxW = Math.max(54, cw - 86 - (rx + 9))` và truyền `ctx.fillText(label, rx + 9, lineY, maxW)` + dùng `Math.min(ctx.measureText(label).width, maxW) + 8` cho pill nền.
  - Đặt số ở bên phải (trong cùng pill với icon vị) giữ sạch 100% mép trái ly, không bao giờ đụng `#pourGuide` (`fitGuideBubble`), `#snackTrayBar` hay `#gradSignboard`.
- **Reduced motion:** tĩnh sẵn, hoàn toàn tương thích.
- **Chữ có thể bỏ/rút:** `guide.layer` (`"①② Rót theo số thứ tự"`, [js/i18n.js:353, 1725](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L353)) có thể rút gọn thành `"①→②"` hoặc **bỏ dòng `✨ Mới!` cho `layer`** nếu chấp nhận cập nhật 2 dòng assert ở `testOnboarding` ([docs/browser-test.cjs:2063, 2075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2063)) — vẫn giữ cờ `tutorials.layer` để `#tutPointer` dẫn tay lần đầu gặp Bạc Xỉu!

### 3. Chip đá dạng chấm `🧊 ●●○` thay `0/2`
- **Hàm & cấu trúc DOM:**
  - Trong `updateChecklistAndHints()` ([js/game.js:4208-4218](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4208-L4218)), thay vì ghép chữ `0/2` bằng Unicode `●○` (dễ lệch baseline trên Android/iOS), render **chấm CSS** bên trong `.check-chip`:
    ```html
    <span class="check-chip ...">
      🧊<span class="ice-dots" aria-hidden="true"><i class="on"></i><i class="on"></i><i></i></span>
    </span>
    ```
  - **Trạng thái rõ cả 3 tình huống:**
    - Đủ: `cup.iceScoops === order.ice` → mọi chấm `.on` xanh lá, đầu chip đổi `✅🧊` + `.done`.
    - Thiếu: `cup.iceScoops` chấm `.on` (xanh băng `#38bdf8`), phần còn lại rỗng (viền `#8fb5cc`).
    - **Dư đá** (`cup.iceScoops > order.ice`): `order.ice` chấm `.on` + thêm `cup.iceScoops - order.ice` chấm `.over` màu đỏ (`#e05353`) — nhìn 0,2s là thấy lố đá!
    - Dặn riêng: vẫn giữ `.chip-mod` + `' ▲'`/`' ▼'` cuối chip (khớp `testRequestChips` ở [docs/browser-test.cjs:3172](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3172)).
    - Accessibility: đặt `chip.setAttribute('aria-label', t('check.ice', { icon: '', count: fmt(cup.iceScoops), total: fmt(order.ice) }).trim())` để screen reader vẫn đọc được `2/3`.
- **Bố cục 320×568 / 390×844 / 1366×768:** mỗi chấm `6.5px × 6.5px`, `gap: 2px` (`5.5px` trong `.order-ticket.compact`). Với 4 đá (`4 × 6.5 + 3 × 2 = 32px`), tổng bề rộng chip gần bằng `🧊 0/4` (`~34px`), không làm tăng số dòng checklist.
- **Reduced motion:** tĩnh sẵn (nếu thêm transition màu chấm thì đã bị `html.reduced-motion` tắt ở [style.css:3588](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3588)).
- **Chữ có thể bỏ/rút:** không còn hiển thị `check.ice` ra mắt (nhưng nên giữ khóa trong `i18n.js` cho `aria-label`, hoặc thay trực tiếp bằng `order.ice` đã có).

### 4. Mũi tên cong quanh ly khi cần lắc + nút LẮC rung nhẹ + chấm `●○○`
- **Điều kiện bật/tắt (rất quan trọng để không gây rối):**
  - Tách 1 helper nhỏ `isShakeTurn()`:
    `return !!order && !order.serving && !cup.lidClosed && !isMysteryHidden() && order.needsShake && cup.shakes < 3 && getActiveTargetLayerIndex() === -1 && getTotalFill() + 1e-8 >= getMinServeFill() && cup.iceScoops >= order.ice;`
  - Lý do: `#btnShake` vẫn hiện từ `fill >= 0.25` (nếu người chơi quen muốn lắc sớm), nhưng **mũi tên cong + hiệu ứng rung chỉ bật khi đã rót đủ nước & thêm xong đá** — đúng lúc cần lắc! (Khớp thứ tự của `updateChecklistAndHints` [js/game.js:4302](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4302) và `updateTutorialPointer` [js/game.js:4435](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4435)).
- **Vẽ mũi tên cong trên canvas (`drawCupScene`, đặt SAU `if (cupOnly) return;` tại [js/game.js:7173](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7173)):**
  - Vẽ 2 cung tròn đối xứng bên trái & phải thân ly (`rx = g.topHalfW + 16`, tâm `(g.cx, g.topY + g.cupH * 0.48)`, góc cung ngắn ~`48°` có đầu mũi tên tam giác chỉ hướng xoay ngược chiều nhau — nhìn giống biểu tượng lắc/xoay).
  - Màu xanh dương đậm/viền kem (`#2a8bd4` + nét viền ngoài `rgba(255,252,244,0.85)` để nổi trên cả nền sáng lẫn Rooftop/Night).
  - Khi `!motionCalm`: cung lắc nhẹ theo `Math.sin(waveTime * 2.2) * 0.08` rad, `globalAlpha` dao động `0.55–0.85`. Khi `motionCalm === true`: vẽ tĩnh góc `0`, `globalAlpha = 0.72`.
  - Chú ý **không chồng chữ tỷ lệ trên ly**: vì ở bước lắc mọi tầng đã rót xong (`isDone === true`), đặt cung tròn ở vùng giữa thân ly (`y = topY + cupH * 0.48`, bán kính nhỏ `cupH * 0.34`) hoặc lệch ra `g.topHalfW + 12` bên trái (trống) và tránh dòng `100%` ở trên cùng (`topY`).
- **Nút `#btnShake` ([index.html:419-422](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L419-L422), `updateShakeButton` [js/game.js:4555-4563](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4555-L4563)):**
  - Đổi cấu trúc nút thành:
    ```html
    <button class="shake-btn" id="btnShake" data-kbd="Space">
      <span class="shake-ico">🌀</span>
      <span id="shakeBtnText" data-i18n="cup.shake"></span>
      <span class="shake-dots" id="shakeDots" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
    ```
  - Khi `isShakeTurn()`: thêm class `.need-shake` lên `#btnShake`.
  - **Để KHÔNG vỡ `testTicketLayout` ([docs/browser-test.cjs:3134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3134)):** chỉ rung **`.shake-ico`** bên trong (`@keyframes shakeIcon { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-16deg)} 75%{transform:rotate(16deg)} }`) và dùng `box-shadow` phát sáng xanh trên `#btnShake.need-shake` (giống `.serve-btn.ready-pulse` ở [style.css:929-934](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L929-L934)). Như vậy bounding rect của `#btnShake` không bao giờ vượt ra khỏi `.side-controls` (`78px`)!
  - Khi `html.reduced-motion`: tắt animation trên `.shake-ico`, giữ `outline: 3px solid #38bdf8; outline-offset: 1px;` trên `.shake-btn.need-shake`.
  - Khi `cup.shakes >= 3`: ẩn `#shakeDots`, hiện `ĐÃ LẮC ✓` (`cup.done`).
- **Chữ có thể rút/bỏ:**
  - `cup.shake` / `cup.shakes`: rút từ `"LẮC {n}/3"` / `"SHAKE {n}/3"` thành `"LẮC"` / `"SHAKE"` (vì 3 chấm `●○○` đã báo tiến độ `0→3`; giữ `aria-label` ghi đủ `n/3`).
  - `check.shake` ([js/i18n.js:341](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L341)): đổi tương tự thành chấm hoặc giữ `🌀 0/3` tùy gọn.
  - `guide.shake` ([js/i18n.js:359](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L359)) và `guide.tapShake` ([js/i18n.js:360](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L360)): khi đã có mũi tên cong + nút rung + bàn tay lần đầu, `guide.tapShake` có thể ẩn (khi bàn tay bật đã ẩn sẵn), và `guide.shake` có thể bỏ khỏi `orderNewsLine()` nếu rút câu `✨ Mới!` (lưu ý `MECHANIC_TUTORIALS` vẫn giữ `shake` để bàn tay tự bật lần đầu).

### 5. Bàn tay trỏ tab Khay 2 / nút bánh lần đầu gặp thay `✨ Mới!`
- **Hàm & điều kiện bật/tắt (tận dụng 90% code có sẵn):**
  - Trong `updateChecklistAndHints()` ([js/game.js:4295-4313](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4295-L4313)), tính thêm:
    - `const firstTrayPager = gameMode === 'career' && !isLegacyPace() && !hidden && !shortOnLiquid && neededLiqPage > 0 && neededLiqPage !== liquidTrayPage && !profile.tutorials?.c_tray_pager;`
    - `const firstSnackTap = gameMode === 'career' && !isLegacyPace() && !hidden && !shortOnLiquid && needSnack && !neededLiquidId && neededToppings.size === 0 && !needShake && !profile.tutorials?.c_snack_tray;`
  - Truyền cờ `{ firstTrayPager, firstSnackTap }` vào `updateTutorialPointer()` ([js/game.js:4393](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4393)) và đưa vào `showHand`:
    `&& (autoNewPlayer || guidedTutorialActive || firstEncounter || firstRefusal || firstTrayPager || firstSnackTap)`
  - **Vì sao chỉ bật đúng thời điểm (`!neededLiquidId && neededToppings.size === 0 && !needShake` cho bánh; `neededLiqPage !== liquidTrayPage` cho Khay 2)?**
    - Ngày 7–9 người chơi đã biết rót và bỏ đá rồi; bật đúng khoảnh khắc cần bấm tab `Khay 2` hoặc bấm bánh khiến bàn tay chỉ thẳng mục tiêu mới và **biến mất ngay lập tức** sau 1 cú chạm (khi `markShiftGuideSeen('tray_pager', true)` ở [js/game.js:7504](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7504) và `markShiftGuideSeen('snack_tray', false)` ở [js/game.js:814](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L814) đặt cờ `true`).
  - **Tag 1–2 từ:**
    - Khay 2: đã có `pointer.switch` (`"ĐỔI KHAY!"` / `"SWITCH TRAYS!"`, [js/i18n.js:457, 1829](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L457)).
    - Bánh: dùng `pointer.add` (`"CHẠM THÊM!"` / `"TAP TO ADD!"`) hoặc thêm khóa ngắn hơn `pointer.snack` (`"THÊM BÁNH!"` / `"ADD PASTRY!"`, 2 từ).
  - **Xóa 2 nhánh chữ khỏi `shiftGuideNews()`** ([js/game.js:4343-4349](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4343-L4349)) để `#pourGuide` không còn hiện `✨ Mới! 🔀 Bình ở Khay 2…` hay `✨ Mới! 🥐 Chạm bánh…`.
  - **Cẩn trọng khi lưu cờ `c_snack_tray`:** ở [js/game.js:814](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L814) gọi `markShiftGuideSeen('snack_tray', false)` rồi dòng 817 gọi `if (isInventoryActive()) saveProfile();` — vẫn lưu đầy đủ như hiện tại.
- **Bố cục 320×568 / 390×844 / 1366×768 & Reduced motion:**
  - Kẹp ngang `#tutActionTag` ở [js/game.js:4485-4493](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4485-L4493) tự đẩy tag vào trong khung khi trỏ `.snack-btn` sát mép trái (`left: 10px`). Nên bổ sung class `.on-lid` (bàn tay `36×36px`) cho `.tray-tab` và `.snack-btn` để bàn tay nhỏ gọn, không che chữ trên nhãn `Khay 2` hay đè lên ly ở 320×568.
  - Khi `html.reduced-motion`: CSS toàn cục ([style.css:3585-3589](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3585-L3589)) đã dừng mọi animation của `.tut-hand-svg` và `.tut-ripple`, bàn tay đứng yên chỉ đúng mục tiêu.
- **Chữ có thể bỏ:** `coach.tray_pager` và `coach.snack_tray` trong `js/i18n.js` (LƯU Ý: **phải giữ nguyên 2 entry `tray_pager`, `snack_tray` trong `CoachGuide.MARKS`** ở [js/coach.js:68-69](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L68-L69) để `save-manager.js` tiếp tục migrate cờ `c_tray_pager`/`c_snack_tray` không lỗi; chỉ đổi `textKey: null` nếu xóa khỏi `i18n.js`).

### 6. Khách Ẩn Ý: hàng badge `🕵️ +15🪙 · 💡 −5🪙` thay câu hướng dẫn
- **Hàm & cấu trúc DOM:**
  - Trong `renderOrderTicket()` ([js/game.js:3972-3975](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3972-L3975)): rút `#orderTitle` gọn thành `<span class="mystery-badge">${t('order.mystery')}</span>${loyalTag}` (bỏ `+15🪙` và `Đoán món` trùng trên dòng tiêu đề — giữ `order.guess` cho panel desktop ở [js/game.js:3912](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3912)).
  - Trong `updateChecklistAndHints()` nhánh `if (hidden)` ([js/game.js:4170-4185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4170-L4185)): dựng 1 hàng flex `.mystery-bar` ngay dưới câu đố trong `#orderChecklist`:
    - **Chế độ Career / Endless (đủ hàng):**
      - Chip thưởng: `<span class="check-chip mystery-reward">🕵️ +15🪙</span>` (Endless: `🕵️ +≈10🪙`).
      - Nút gợi ý ngắn: `<button class="hint-reveal-btn">💡 −5🪙 <kbd>H</kbd></button>` (khi ví `< 5🪙`: `💡 0🪙`).
    - **Chế độ Thử Thách:** `<span class="check-chip mystery-reward">🕵️</span>` + nút disabled `🔒 💡` (`aria-label` giữ `t('order.noHint')`).
    - **Khi thiếu hàng:** nút disabled giữ `t('order.short')` (`"⚠️ Thiếu hàng"`).
  - Trong `updateChecklistAndHints()` ([js/game.js:4284-4287, 4309-4312](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4284-L4287)) và `shiftGuideNews()` ([js/game.js:4340-4342](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4340-L4342)):
    - Xóa nhánh `c_mystery_hint` khỏi `shiftGuideNews()`.
    - Bỏ `!hidden` trong điều kiện `guide.hidden` (dòng 4312) — khi đơn Ẩn Ý bình thường (không thiếu hàng), `#pourGuide` **ẩn hoàn toàn**! (Chỉ hiện `#pourGuide` nếu thiếu hàng `shortOnLiquid`/`missingNow.length`).
- **Bố cục 320×568 / 390×844 / 1366×768:** hàng `.mystery-bar` chỉ cao 1 dòng (`~22px`), gọn hơn cả nút 6 từ cũ → **tăng thêm chỗ cho câu đố** ở 320×568 (`testTicketLayout` ở [docs/browser-test.cjs:3146-3156](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3146-L3156)).
- **Reduced motion:** hoàn toàn tĩnh.
- **Chữ có thể bỏ/rút:**
  - **Bỏ:** `guide.guess`, `guide.reward`, `coach.mystery_hint` (giữ entry `mystery_hint` trong `CoachGuide.MARKS` cho save migration).
  - **Rút:** `order.hint` (`"💡 Xem gợi ý công thức (-5 🪙)"` → `"💡 −5🪙"` / `"💡 −5🪙"` hoặc `"💡 Gợi ý −5🪙"` / `"💡 Hint −5🪙"`), `order.freeHint` (`"💡 Gợi ý 0🪙"` / `"💡 Free hint"`), `order.short` (`"⚠️ Thiếu nguyên liệu"` / `"⚠️ Out of stock"`).

---

## C. Tối đa 5 chỗ khác trong 10 phút đầu (Ngày 1–3) vẫn phải đọc chữ, có thể thay bằng hình

1. **Checklist chỉ tô sáng `.active-step` cho tầng nước — bỏ quên Đá, Lắc, Topping, Bánh** — [js/game.js:4195-4263](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4195-L4263) & [js/game.js:4307](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4307)
   - *Kiểm chứng:* Hiện chỉ tầng nước có `.active-step` (vàng nổi ở dòng 4199); sang bước Đá / Lắc / Topping / Bánh không chip nào sáng, nên `basicStepsOn = ... || profile.day <= 5` (dòng 4307) vẫn phải bật hộp chữ `#pourGuide` suốt 5 ngày (`"🧊 Chạm Đá ×2"`, `"✨ Chạm topping còn thiếu"`, `"🛎️ Bấm GIAO LY"`).
   - *Thay bằng hình:* Gắn `.active-step` cho chip đang tới lượt (Đá → Lắc → Topping → Bánh). Khi kết hợp với `.needed-hint` trên khay + `.ready-pulse` trên `GIAO LY`, toàn bộ quy trình tự sáng tuần tự từ trái sang phải → có thể hạ `profile.day <= 5` xuống `profile.day <= 1` (hoặc `<= 2`), xóa hẳn hộp chữ bước thường từ Ngày 2–3 **(phán đoán)**.

2. **Pha sai vị / tràn vạch (Ngày 2–3) chỉ báo bằng chữ `coach.trash` và toast `play.blend`, nút `🗑️ Pha lại` đứng im** — [js/game.js:2461-2469](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2461-L2469), [js/game.js:4319-4339](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4319-L4339), [style.css:936-951](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L936-L951)
   - *Kiểm chứng:* Khi `isCupMistaken()` là `true` từ Ngày 2+, game chỉ in `"✨ Mới! 🗑️ Sai? Bấm Pha lại"` trong `#pourGuide`; cả chip tầng sai lẫn nút `#btnTrash` đều không đổi màu hay rung.
   - *Thay bằng hình:* Chip tầng rót sai chuyển đỏ (tái dùng `.chip-short` + dấu `✕` sẵn có ở [style.css:4166](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L4166)) và `#btnTrash` bật viền sáng/lắc nhẹ (tôn trọng `reduced-motion`), lần đầu Ngày 2+ cho `#tutPointer` trỏ `#btnTrash` (tag `"PHA LẠI!"`) → bỏ hẳn `coach.trash`.

3. **Nút `GIAO LY` bị khóa dưới 95% chỉ xám trơn, người mới bấm nhầm mới thấy toast `play.fillMore`** — [js/game.js:4506-4530](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4506-L4530), [js/game.js:5127-5132](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5127-L5132), [style.css:920-928](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L920-L928)
   - *Kiểm chứng:* Khi `fill < 0.95`, `.serve-btn.locked` chỉ là khối xám phẳng; người mới dừng ở 85–92% bấm `GIAO LY` mới đọc `"💧 Rót tới 95% nhé"`.
   - *Thay bằng hình:* Tô nền dâng nhẹ từ đáy nút `#btnServe` theo `Math.min(100, fill / 0.95 * 100)%` (CSS gradient dùng biến `--serve-fill`) + đổi biểu tượng `🔒` → `🛎️` lúc chạm 95%, giúp nhìn là thấy nút đang "đầy dần tới lúc mở khóa".

4. **Banner Thời tiết (Ngày 3) & dòng Tồn kho/HSD trong Nhập kho (Ngày 2–3) lặp nhiều câu chữ** — [js/game.js:1857-1865, 1965-2045](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1857-L1865), [js/recipes.js:418-445](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L418-L445)
   - *Kiểm chứng:* `WEATHERS.hot.desc` viết `"🧊 Nhiều đá: Soda, Đào Cam, Dâu · +10%"` (kể tên vị bằng chữ); mỗi dòng kho lặp `"Tồn kho: 4.0 / 12 ly"`, `"HSD: 3 ngày"`, `"Dùng hôm nay"`, `"Sẵn có: 2 / 9 phần"`.
   - *Thay bằng hình:* Đổi mô tả Thời tiết sang chuỗi icon vị (`🔥 Nắng Gắt · 🫧🍊🍓 +10% · 🧊▲`; `🌧️ Mưa Lạnh · ☕🍵🟣 · 💝 +15%`), rút pill HSD thành `⏳ 3N` / `⚠️ 1N` / `🌙 1N` và số tồn gọn `4.0/12` ngay trên thanh bar (bỏ chữ lặp "Tồn kho:", "Sẵn có:", "HSD:").

5. **Thanh cấp độ Thiết bị (Ngày 3) dùng chữ `(Lv.0/5)` thay vì nấc tiến độ trực quan** — [js/game.js:8017-8036](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8017-L8036)
   - *Kiểm chứng:* Mỗi dòng thiết bị trong `#shopModal` in `Tên (Lv.0/5)` + nhãn `BẬC THẦY` bằng chữ; người mới Ngày 3 chưa hiểu mốc 3 cấp cơ bản và 2 cấp Bậc Thầy.
   - *Thay bằng hình:* Vẽ dãy **5 ô nấc CSS** (`■■■□□` — 3 ô vàng cơ bản + 2 ô tím có khóa nhỏ trước Lv.12) dưới tên thiết bị, bỏ chuỗi `(Lv.0/5)` dài dòng.

---

## D. Đề xuất thứ tự làm & gộp thành 5 task (`p19-*`)

Thứ tự đi từ **màn pha chế cốt lõi (Ngày 1)** → **lắc & nhịp bước** → **khay/bánh/lỗi (Ngày 2–9)** → **Ẩn Ý (Ngày 10)**, ưu tiên giá trị cao và rủi ro test thấp làm trước. *(Mục C3–C5 có thể để riêng hoặc đưa vào `p19-dots-steps` / đợt sau để giữ phạm vi GĐ19 gọn trên màn pha chế).*

| Thứ tự | ID task | Phạm vi (gộp từ A/B/C) | File sửa | Tiêu chí xong đo được | Test cần sửa / thêm |
|---:|---|---|---|---|---|
| **1** | **`p19-pour-cue`** | **Việc #1** (vạch xanh lóe sáng/ripple + sửa ngưỡng 95% trên `inZone` + ripple xanh trên `#tutPointer`) + **Việc #2** (`①②③` cạnh vạch canvas + giảm alpha tầng sau). | `js/game.js`, `style.css`, `index.html` (`?v=barista82`) | Vào vùng chuẩn khi rót đúng vị phát 1 ripple xanh + lóe vạch `≤320ms`; vạch tầng cuối không sáng xanh dưới `95%`; đơn ≥2 tầng hiện `①②③` cùng pill bên phải ly và không chạm `.side-controls` (`rx + 9 + w < cw - 86`); ở `reduced-motion` không phát ripple, chỉ đổi viền/nét dày tĩnh; `cupOnly: true` không vẽ vạch hay ripple. | Thêm check trong `docs/browser-test.cjs`: xác nhận `cup.zoneHitAt` chỉ kích khi `>= 0.95` ở tầng cuối; `testLid` tiếp tục pass (không dính vạch/ripple vào PNG ly bay); chạy `VIEWPORT=320,568` & `390,844` & `1366,768`. |
| **2** | **`p19-shake-cue`** | **Việc #4** (2 mũi tên cong quanh ly khi `isShakeTurn()` + rung `.shake-ico` + 3 chấm `●○○` trong `#btnShake`). | `index.html`, `js/game.js`, `js/i18n.js`, `style.css` | Mũi tên cong chỉ vẽ khi đã rót xong & bỏ đủ đá và chưa đủ 3 lần lắc (ẩn khi `isMysteryHidden()` hoặc `cup.lidClosed`); chạm ly hoặc `#btnShake` tăng chấm `●○○ → ●●○ → ✓`; bounding rect `#btnShake` vẫn nằm trọn trong `.side-controls`; ở `reduced-motion` mũi tên tĩnh & `#btnShake` dùng `outline` tĩnh. | Kiểm tra `testTicketLayout` ([browser-test.cjs:3134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3134)) xanh 100%; thêm assert `.shake-dots` cập nhật `0→3` và `#btnShake.need-shake` tắt trước khi xong đá & tắt sau 3 lần lắc; chạy `docs/i18n-test.cjs` cho `cup.shake`/`cup.shakes`. |
| **3** | **`p19-chips-flow`** | **Việc #3** (chip đá dạng chấm CSS + chấm đỏ khi dư đá) + **C1** (`.active-step` cho Đá/Lắc/Topping/Bánh + rút `basicStepsOn` còn Ngày 1–2) + **C3** *(tùy chọn)* (nền dâng `%` trên `#btnServe.locked`). | `js/game.js`, `style.css`, `docs/browser-test.cjs` | Chip đá hiển thị đúng `order.ice` chấm (`.on` theo `cup.iceScoops`, `.over` đỏ khi dư), vẫn giữ `aria-label` và dấu `▲`/`▼` ở đơn dặn riêng; ở mọi bước chưa xong luôn có đúng 1 nhóm chip mang `.active-step`; phiếu order không tràn hay tăng số dòng ở `320×568`. | Cập nhật/thêm assert trong `testRequestChips` & `testTicketLayout` ([browser-test.cjs:3120-3195](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3120-L3195)): đếm `.ice-dots i`, kiểm tra `.over` khi dư đá, kiểm tra `.active-step` chuyển sang Đá/Topping/Lắc; chạy `VIEWPORT=320,568`. |
| **4** | **`p19-hand-shift`** | **Việc #5** (bàn tay `#tutPointer` trỏ `Khay 2` và nút bánh lần đầu gặp thay `✨ Mới!`) + **C2** (chip tầng sai đỏ + `#btnTrash` sáng/bàn tay trỏ lần đầu Ngày 2+ thay `coach.trash`). | `js/game.js`, `js/i18n.js`, `js/coach.js`, `style.css`, `docs/browser-test.cjs` | Ngày 7 đơn bánh đầu tiên: bàn tay chỉ bật **sau khi xong nước/đá/lắc/topping**, trỏ thẳng `.snack-btn.needed-hint` với tag ≤2 từ, `#pourGuide` ẩn; bấm bánh lưu `c_snack_tray = true`. Ngày 9 món Khay 2 đầu tiên: bàn tay trỏ `.tray-tab[data-tray-page="1"]` với `"ĐỔI KHAY!"`, `#pourGuide` ẩn; bấm chuyển khay lưu `c_tray_pager = true`. Legacy & Practice không bật và không ghi save. | **Sửa `testShiftGuides()`** ([browser-test.cjs:2678-2820](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2678-L2820)): đổi assert từ `guideNews()` sang kiểm tra `#tutPointer` hiện đúng tọa độ target + `#pourGuide.hidden` + lưu `c_tray_pager`/`c_snack_tray`/`c_trash`; chạy thêm `docs/save-test.cjs` & `docs/i18n-test.cjs`. |
| **5** | **`p19-mystery-bar`** | **Việc #6** (gom thưởng & gợi ý Ẩn Ý thành 1 hàng badge `[🕵️ +15🪙]` + `[💡 −5🪙]` ngay dưới câu đố, ẩn `#pourGuide` thường trên đơn Ẩn Ý). | `js/game.js`, `js/i18n.js`, `js/coach.js`, `style.css`, `docs/browser-test.cjs`, `docs/i18n-test.cjs` | Đơn Ẩn Ý Career hiện đúng 1 badge thưởng `+15🪙` (Endless `+≈10🪙`, Challenge không hiện xu) + 1 nút gợi ý gọn ngay trong `#orderChecklist`, **không lặp** trên `#orderTitle` hay `#pourGuide`; `#pourGuide` ẩn khi đủ hàng; câu đố không bị cắt ở `320×568`; xóa khóa thừa `guide.guess`/`guide.reward`/`coach.mystery_hint` khỏi cả `vi` và `en`. | **Sửa `testShiftGuides()`** mục 3 ([browser-test.cjs:2757-2785](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2757-L2785)) & kiểm tra `testOutOfStock()` ([3207, 3217](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3207)), `testTicketLayout()` ([3146-3156](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3146-L3156)), `testDesktopPanels()` ([660](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L660)); chạy `docs/i18n-test.cjs` + `LANG=en node docs/browser-test.cjs`. |

---

## E. Những gì KHÔNG nên làm

1. **KHÔNG dùng `ctx.shadowBlur`, `ctx.filter` hay vẽ gradient/path phức tạp mỗi frame cho vạch xanh & mũi tên lắc:**
   - `drawCupScene()` đang chạy 60fps với vật lý đá 2D, sóng chất lỏng, kem Chantilly đa lớp và hạt bắn ([js/game.js:6306-7265](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6306-L7265)). Trên Chromebook / điện thoại tầm thấp (tệp lớn của Poki), `shadowBlur` trên canvas 2D rất nặng GPU **(phán đoán)** — hãy giả lập glow bằng 1–2 nét stroke alpha thấp (`globalAlpha`) thay vì `shadowBlur`.
2. **KHÔNG vẽ bất kỳ tín hiệu hướng dẫn nào (vạch, số `①②③`, mũi tên lắc, ripple vùng chuẩn) trước dòng `if (cupOnly) return;` ([js/game.js:7173](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7173)):**
   - `captureCupSnapshot()` ([js/game.js:4911](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4911)) chụp ly để bay lên quầy khách và `testLid` kiểm tra trực tiếp pixel ảnh chụp này.
3. **KHÔNG gắn animation `rotate()` / `translateX()` trực tiếp lên `#btnShake` hay `#btnTrash`:**
   - Cả hai nằm trong `.side-controls` rộng cố định `78px` ([style.css:891-899](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L891-L899)); xoay cả button vừa dễ chạm mép khung trên `320×568` vừa làm fail `testTicketLayout` ([docs/browser-test.cjs:3134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3134)). Chỉ rung phần tử icon con bên trong.
4. **KHÔNG xóa các entry `snack_tray`, `tray_pager`, `mystery_hint`, `trash` khỏi `CoachGuide.MARKS` ([js/coach.js:68-71](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L68-L71)):**
   - `save-manager.js` và `ensureInventoryMaps()` ([js/game.js:704-710](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L704-L710)) duyệt `CoachGuide.MARKS` để khởi tạo & migrate các cờ `c_*`. Xóa khỏi `MARKS` sẽ phá tương thích save cũ và làm fail `save-test.cjs`.
5. **KHÔNG dùng lớp phủ tối màn hình (dim spotlight / modal chặn tay) hay bắt người chơi bấm "Tiếp tục" giữa ca để dạy Khay 2 / Bánh / Lắc:**
   - Trái với nguyên tắc vào tay ngay của Poki và phá nhịp cozy/tốc độ (đặc biệt trên đơn VIP/Cao điểm); `#tutPointer` vốn đã `pointer-events: none` ([style.css:1759](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1759)) không chặn thao tác, cần giữ nguyên đặc tính này.
6. **KHÔNG cắt/icon hóa câu đố Khách Ẩn Ý (`riddle`) và KHÔNG ẩn `#pourGuide` khi thiếu hàng (`shortOnLiquid` / `missingNow`):**
   - Câu đố là lõi gameplay của Khách Ẩn Ý (và bị ràng buộc bởi [docs/i18n-test.cjs:144-156](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L144-L156)); còn tình huống hết hàng/từ chối khách gây mất tiền & gãy combo nên vẫn cần 1 dòng chữ rõ ràng kèm nút `😔 Hết hàng`.
7. **KHÔNG phát hiệu ứng âm thanh bíp liên tục khi giữ trong vùng xanh hoặc rung màn hình (screen shake):**
   - Âm thanh rót (`updatePourPitch`) đang tăng cao độ mượt kiểu ASMR; thêm tiếng bíp lặp sẽ phá chất cozy, còn rung khung màn hình gây khó chịu cho trẻ em và vi phạm tinh thần `reduced-motion` **(phán đoán)**. Nếu muốn nhấn nhẹ bằng âm thanh khi vào vùng xanh, chỉ giữ im lặng lúc rót và giữ nguyên tiếng `playPerfect()` khi thả tay như hiện tại.


---

## Khảo sát lần 17 · Giai đoạn 20: xem ảnh thật, sửa lỗi thấy được, ổn định test, 2027-01-02

Câu hỏi: [agy-gd20.txt](agy-gd20.txt). Ảnh: [ui-shots-gd20/](ui-shots-gd20/) (chụp bằng script dựng cảnh của tech lead). Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd20.txt)" < /dev/null`. Câu trả lời nguyên văn của Gemini:

Dưới đây là phản biện độc lập (Game Design + Front-end Dev) cho **Boba Paws Barista** sau Giai đoạn 19, dựa trên 10 ảnh chụp thật tại `docs/agent/ui-shots-gd20/` và đối chiếu trực tiếp mã nguồn. Mọi nhận định về cảm nhận/hành vi người chơi chưa có số liệu đo đều ghi rõ **(phán đoán)**.

---

## A. Rà soát từng ảnh chụp thật (390×844, tiếng Việt) & lỗi đã kiểm chứng

| Ảnh / Màn hình | Vị trí | Mức độ | Điều thấy trong ảnh / kiểm chứng code | Phán đoán tác động với người mới |
|---|---|---|---|---|
| **Màn tiêu đề Ngày 2+** *(báo cáo tech lead + kiểm chứng code)* | Thẻ `#startToday` → `.start-today-row` | **Cao (P1)** | `.btn-main` có `width: 100%` ([style.css:1368-1370](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1368-L1370)), còn `.start-today-claim` ([style.css:4103](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L4103)) có `flex: none` nhưng **thiếu `width: auto`**, nên nút `Nhận` chiếm 100% hàng và ép chữ `🎁 Quà điểm danh N{day}: {label}` xuống mỗi dòng một chữ. (Báo cáo ngày không bị nhờ rule riêng `#dayModal .start-today-claim { width:auto; }` ở [style.css:3973](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3973)). | Lỗi vỡ bố cục đập ngay vào mắt khi người chơi quay lại từ Ngày 2; làm hỏng ấn tượng chuyên nghiệp của màn mở đầu **(phán đoán)**. |
| [trash_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/trash_390x844.png) | Cột `.side-controls` (`#tutPointer` trên `#btnTrash`) | **Cao (P1)** | Bàn tay SVG (`46×46px`, neo `translate(-50%, -100%)` từ giữa nút `#btnTrash` chỉ cao ~27px) nhô ngược lên **che kín giữa chữ `GIAO LY`** (chỉ còn thấy `G ... LY`), vòng ripple vàng nằm đè lên chữ `Pha lại`. Kiểm chứng tại [game.js:4489-4498](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4489-L4498) và [style.css:1873-1908](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1873-L1908). Nguy cơ tương tự với `#btnOutOfStock` cũng xếp ngay dưới `#btnServe` (`gap: 7px`). | Gây rối mắt đúng lúc người mới vừa pha sai; tưởng nút `GIAO LY` bị hỏng/đè **(phán đoán)**. |
| [restock4_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/restock4_390x844.png) | Danh sách nguyên liệu & hộp Thời tiết trong `#restockModal` | **Trung bình–Cao (P2)** | **Chữ lặp dày:** (1) Mục Đồ uống đã ghi `🧴 Đồ uống · HSD 3 ngày`, nhưng cả 3 thẻ đều lặp `HSD: 3 ngày` và tiền tố `Tồn kho:`; (2) Mục Topping đã ghi `✨ Topping · dùng trong ngày`, nhưng mỗi thẻ vẫn lặp pill màu vàng `Dùng hôm nay` (rớt xuống hàng 2 dưới tên, màu vàng trông như cảnh báo) và tiền tố `Sẵn có:`; (3) Dòng bánh ngọt cũng lặp `Trong tủ:` ([game.js:2063-2075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2063-L2075)); (4) Banner đầu ghi `☀️ Thời tiết (Nắng Đẹp): ⚖️ Khách đều, vị cân bằng` bị rớt đúng 1 chữ `bằng` xuống dòng 2. | Làm danh sách dài thừa, khó quét nhanh; pill `Dùng hôm nay` màu vàng khiến người mới tưởng topping có lỗi, còn `HSD: 3 ngày` lặp làm loãng cảnh báo `⚠️ Sắp hết hạn (1 ngày)` thực sự **(phán đoán)**. |
| [shop3_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/shop3_390x844.png) | Thẻ Máy Pha & các thẻ Thiết bị trong `#shopModal` | **Trung bình (P2)** | (1) Dòng `Máy vận hành ổn định (giảm ~6% mỗi ly).` bị rớt đúng 1 chữ `ly).` xuống hàng 2; (2) Tên `Vòi Rót Thông Minh` dài làm `(Lv.0/5)` rớt riêng xuống 1 dòng, trong khi 3 thiết bị dưới nằm cùng dòng → bố cục không đều; (3) Chuỗi `(Lv.0/5)` không tách rõ 3 cấp cơ bản và 2 cấp Bậc Thầy (mở Lv.12). | Người mới Ngày 3 nhìn thẻ bảo trì dài thấy rườm rà và chưa hình dung được tiến trình nâng cấp 3+2 của từng máy **(phán đoán)**. |
| [tray2_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/tray2_390x844.png) | Bàn tay `ĐỔI KHAY!` trên tab `Khay 2` | **Thấp–Trung bình (P3)** | Nhãn `ĐỔI KHAY!` nằm đè lên lót ly (không che dữ liệu), nhưng bàn tay dùng cỡ lớn `46×46px` (vì `onLid` ở [game.js:4489](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4489) không gồm `.tray-tab`) nên đầu ngón + ripple vàng hơi chạm vào chữ `Khay 2`. | Vẫn đọc được nhưng thu nhỏ tay như `.on-lid` (36px) sẽ sạch hẳn chữ `Khay 2`. |
| [mystery_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/mystery_390x844.png) | Hàng `.mystery-bar` dưới câu đố | **Thấp (P3)** | Bố cục rất gọn, câu đố đủ 2 dòng không cắt, không còn chữ lặp. Tuy nhiên chip thưởng `🕵️ +15🪙` (tĩnh) và nút gợi ý `💡 −5🪙` (bấm được) có kích thước/viền khá giống nhau nằm sát cạnh nhau. | Người mới gặp Ngày 10 có thể bấm thử vào `🕵️ +15🪙` hoặc hơi thắc mắc vì sao trên đầu đã ghi `24 🪙` **(phán đoán)**. Không ảnh hưởng luồng chơi. |
| [report2_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/report2_390x844.png) | Thẻ `#dayComeback` và nút `#btnDayNextGoal` | **Thấp (P3)** | Tổng thể gọn, vừa khít không cuộn. Chỉ có lặp ý nhẹ: ở trên có hộp `🎁 Quà hôm nay: +40 🪙 [Nhận]`, ngay dưới nút xanh lá mục tiêu lại ghi `Sẵn sàng! Nhận quà hôm nay 🎁 →` (mở sang modal Nhiệm vụ thay vì nhận tại chỗ). | Hơi trùng lời kêu gọi hành động trên cùng 1 khung, nhưng bấm nút nào cũng nhận được quà nên rủi ro thấp **(phán đoán)**. |
| [shake_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/shake_390x844.png) | Mũi tên lắc, `#btnShake`, khay `Kem tươi` | **Thấp (Ghi nhận)** | Mũi tên cong 2 bên ly và 3 chấm `○○○` trên `LẮC` rất rõ và cân đối. Quan sát nhỏ: khay `Kem tươi` ở dưới đang phát sáng `.needed-hint` **cùng lúc** với `LẮC` (vì [game.js:4260](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4260) chỉ kiểm `liquidsComplete`, không đợi `shakes >= 3`), còn nút `GIAO LY` đã mở xanh (đúng luật game ≥ 95% nhưng chưa `.ready-pulse`). | Có thể làm người mới phân tâm nhẹ giữa `LẮC` và `Kem tươi`, nhưng không sai luật pha **(phán đoán)**. |
| [layered_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/layered_390x844.png) & [layeredZone_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/layeredZone_390x844.png) | Vạch `①②` trên ly và chip phiếu | **Tốt / Ghi nhận nhỏ** | `①🥛 60%` và `②☕ 100%` thẳng hàng, không đụng `.side-controls`; nền dâng trên nút `GIAO LY` khóa rất rõ. Ở `layeredZone`, chip `① Sữa 60%` đỏ đúng khi tràn; quan sát nhỏ: dù ly đã 97% (hết chỗ rót tầng 2), chip `② Cà phê 40%` vẫn sáng `.active-step` và bình Cà phê vẫn glow. Ngoài ra icon `🥛` trắng trên nền pill kem hơi nhạt tương phản. | Vừa mắt, dễ hiểu thứ tự rót từ dưới lên; trường hợp tràn 97% chỉ là tình huống lỗi sẽ bấm `Pha lại`. |
| [snack_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd20/snack_390x844.png) | Bàn tay `THÊM BÁNH!` góc trái dưới | **Tốt** | Nhãn `THÊM BÁNH!` rõ, không che ly hay phiếu; ngón tay chỉ đúng nút bánh `🥐 ×3` (đầu ngón chạm nhẹ mép trên icon bánh nhưng vẫn đọc tốt). | Dễ hiểu ngay lần đầu gặp Ngày 7. |

---

## B. Đề xuất cách sửa cụ thể

### 1. Lỗi thẻ quà điểm danh màn tiêu đề (`#startToday`)
- **File / selector / dòng:**
  - [style.css:4102-4103](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L4102-L4103):
    ```css
    .start-today-row span { flex: 1 1 auto; min-width: 0; text-align: left; }
    .start-today-claim { flex: none; width: auto; white-space: nowrap; margin: 0; padding: 6px 14px; font-size: 12px; }
    ```
  - Xóa rule trùng `#dayModal .start-today-claim { width:auto; }` ở [style.css:3973](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3973) (vì `.start-today-claim` chung nay áp dụng đồng nhất cho cả `#btnStartCheckin`, `#btnDayCheckin`, `#btnEnableCozy`, `#btnDayBackup`).
- **Khóa i18n:** Không đổi.
- **Test bị ảnh hưởng / cần thêm:** Không làm hỏng test cũ. Thêm assert trong `testPace()` (khối `rt-welcome`, [docs/browser-test.cjs:3216-3222](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3216-L3222)): kiểm tra `btnRect.width < rowRect.width * 0.45`, `labelRect.right <= btnRect.left`, và `label.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(label).lineHeight) * 2)` trên 320×568, 390×844, 1366×768.

### 2. Bàn tay `#tutPointer` che chữ nút `GIAO LY` (và chạm chữ `Khay 2`)
- **Nguyên nhân:** `#btnTrash` chỉ cao ~27px và cách `#btnServe` `7px`, nhưng bàn tay `46×46px` trỏ từ trên xuống nên thân bàn tay trồi ngược lên đè thẳng vào giữa chữ `GIAO LY`.
- **Cách sửa cụ thể:** Cho bàn tay trỏ **ngang từ bên trái sang phải** (`.point-right`) khi mục tiêu là `#btnTrash` hoặc `#btnOutOfStock`, đồng thời dùng cỡ tay nhỏ `.on-lid` (36×36px) cho `.tray-tab` và `.snack-btn`:
  - **`updateTutorialPointer()`** ([js/game.js:4485-4507](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4485-L4507)):
    - Thêm `const pointRight = targetEl.matches('#btnTrash, #btnOutOfStock');`
    - Đổi `onLid` thành `const onLid = targetEl.matches('.liquid-btn, .top-btn');` và thêm `const smallHand = onLid || targetEl.matches('.tray-tab, .snack-btn');` (gắn `.on-lid` theo `smallHand`, nhưng vẫn chỉ dùng `rect.top + rect.height * 0.36` cho `onLid`, còn `.tray-tab`/`.snack-btn` neo gần mép trên `rect.top + 3` để đầu ngón không đè chữ `Khay 2`).
    - Toggle `ptr.classList.toggle('point-right', pointRight)` và chỉ bật `tag-left` khi `onMiddle && !pointRight`.
    - Khi `pointRight`:
      - `ptr.style.left = \`\${(rect.left + 4 - frameRect.left) / sc}px\`;` *(vẫn nằm trong `[rect.left, rect.right]` nên helper `pointsAt()` trong test giữ nguyên!)*
      - `ptr.style.top = \`\${(rect.top + rect.height * 0.5 - frameRect.top) / sc}px\`;`
      - Bỏ nhánh kẹp ngang `tag` (vì khi `pointRight`, `tag` nằm bên trái nút phải → cách mép trái khung > 200px, không bao giờ tràn).
  - **`style.css`** (gần `.tut-pointer` [style.css:1873-1935](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1873-L1935)):
    - `.tut-pointer.point-right { transform: translate(-100%, -50%); }`
    - `.tut-pointer.point-right .tut-pointer-inner { flex-direction: row; align-items: center; gap: 4px; }`
    - `.tut-pointer.point-right .tut-action-tag { margin: 0; }`
    - `.tut-pointer.point-right .tut-hand-svg { width: 34px; height: 34px; animation: handTapRight 0.8s ease-in-out infinite; }` với `@keyframes handTapRight` giữ `rotate(-90deg)` (xoay đầu ngón vốn trỏ xuống thành trỏ sang phải) và nhấp ngang `translateX(-6px → 2px)` *(kiểm tra chiều xoay trực tiếp trên SVG ở [index.html:860](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L860) để mũi ngón trỏ đúng sang phải 3h)*.
    - `.tut-pointer.point-right .tut-ripple { bottom: auto; left: auto; right: -10px; top: 50%; transform: translate(50%, -50%) scale(0.4); }` + `@keyframes rippleBurstRight`.
    - `html.reduced-motion .tut-pointer.point-right .tut-hand-svg { transform: rotate(-90deg); }` (để bản tĩnh vẫn quay đúng sang phải).
- **Khóa i18n:** Không đổi (`pointer.trash`, `pointer.out`, `pointer.switch`, `pointer.snack` giữ nguyên).
- **Test bị ảnh hưởng / cần thêm:**
  - `testShiftGuides()` ([docs/browser-test.cjs:2678-2685, 2812-2830](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2678-L2685)) giữ nguyên pass với `pointsAt()`.
  - **Thêm assert** trong `testShiftGuides()` (nhánh `#btnTrash`) và `testOutOfStock()` (nhánh `#btnOutOfStock`): bounding rect của `#tutPointer` không giao với `#btnServe` (`p.top >= s.bottom - 1 || p.right <= s.left + 1`) và nằm hoàn toàn trong `#gameFrame`.

### 3. Chữ lặp trong Nhập kho & dòng Thời tiết (`#restockModal`)
- **Hàm / số dòng sửa:**
  1. **Thời tiết** — `openRestockModal()` ([js/game.js:1836-1847](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1836-L1847)): đổi `weatherLine` thành `` `${w.icon} <b>${w.name}</b> · ${w.desc}` `` (bỏ tiền tố `"Thời tiết (...):"`). Rút nhẹ `WEATHERS.*.desc` ở [js/recipes.js:418-445](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L418-L445) (vẫn giữ tên vị cho người mới, không chỉ dùng icon):
     - `sunny`: `'Khách đều, vị cân bằng'` / `'Steady crowd, mixed tastes'`
     - `hot`: `'🧊 Nhiều đá · Soda, Đào, Dâu +10%'` / `'🧊 Extra ice · soda, peach, berry +10%'`
     - `rainy`: `'☕ Ít đá · Cà phê, Matcha, Khoai môn · +15% boa'` / `'☕ Less ice · coffee, matcha, taro · +15% tips'`
     - `festival`: `'+1 khách · 🎨 Mix · +10% giá'` / `'+1 guest · 🎨 mixes · +10% prices'`
  2. **Đồ uống** — `openRestockModal()` ([js/game.js:1966-2007](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1966-L2007)): chỉ render `<span class="restock-hsd-pill ...">` khi có ngoại lệ (`cur <= 1e-8 && draftQty <= 1e-8` → `stock.soldOut`; `cur > 1e-8 && minD === 1` → `stock.last`; `cur > 1e-8 && minD > 1 && minD < shelfDays` → `stock.days`). Khi hàng mới bằng đúng `shelfDays` (hoặc kho 0 đã bỏ giỏ): **không vẽ pill HSD**.
  3. **Topping** — `openRestockModal()` ([js/game.js:2018-2055](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2018-L2055)): chỉ render `<span class="restock-hsd-pill empty">` khi `isEmpty` (`stock.noTop`); **bỏ hẳn pill vàng `Dùng hôm nay`** khi có hàng hoặc đã bỏ giỏ.
  4. **Bánh ngọt** — `openRestockModal()` ([js/game.js:2058-2099](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2058-L2099)): giữ pill giá bán vì mỗi bánh một giá, rút ngắn chữ.
- **Khóa i18n bị bỏ / rút (cả `vi` và `en` trong [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js)):**
  - **Bỏ (2 khóa):**
    - `stock.today` ([i18n.js:865, 2269](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L865))
    - `stock.weather` ([i18n.js:828, 2232](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L828))
  - **Rút ngắn (6 khóa):**
    - `stock.days` ([i18n.js:859, 2263](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L859)): `"HSD: {n} ngày"` → `"Còn {n} ngày"` / `"{n}d left"`
    - `stock.last` ([i18n.js:858, 2262](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L858)): `"⚠️ Sắp hết hạn (1 ngày)"` → `"⚠️ Còn 1 ngày"` / `"⚠️ 1d left"`
    - `stock.cups` ([i18n.js:860, 2264](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L860)): `"Tồn kho: <b>{qty}</b> / {max} ly"` → `"<b>{qty}</b>/{max} ly"` / `"<b>{qty}</b>/{max} cups"`
    - `stock.portions` ([i18n.js:866, 2270](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L866)): `"Sẵn có: <b>{cur}</b> / {max} phần"` → `"<b>{cur}</b>/{max} phần"` / `"<b>{cur}</b>/{max}"`
    - `stock.case` ([i18n.js:869, 2273](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L869)): `"Trong tủ: <b>{cur}</b> / {max} cái"` → `"<b>{cur}</b>/{max} cái"` / `"<b>{cur}</b>/{max}"`
    - `stock.sell` ([i18n.js:868, 2272](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L868)): `"Bán +{n}🪙/cái"` → `"+{n}🪙/cái"` / `"+{n}🪙"`
- **Test bị ảnh hưởng:**
  - `docs/i18n-test.cjs`: tự kiểm khớp bảng `vi`/`en` và `recipes.js` `*_en`.
  - `docs/browser-test.cjs`: không có test hiện tại nào assert các chuỗi bị xóa/rút. Thêm assert trong `testRestockCoaches()` kiểm tra: lô còn đủ 3 ngày không sinh `.restock-hsd-pill`, lô `daysLeft: 1` hiện `.restock-hsd-pill.warn`, topping còn hàng không sinh `.restock-hsd-pill`, và `#restockForecast` thời tiết `sunny` gọn 1 dòng ở 390×844.

### 4. Cửa hàng tab Thiết bị (nấc cấp & dòng bảo trì)
- **Hàm / selector / dòng sửa:**
  1. **Thanh 5 nấc cấp thiết bị** — `openShopModal('equipment')` ([js/game.js:8101-8150](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8101-L8150)):
     - Bỏ `<span style="color:#b7740c;">(Lv.${curLv}/${maxCap})</span>` khỏi `.shop-info .t` (dòng 8125).
     - Chèn ngay dưới `.t` khối thanh nấc:
       ```html
       <div class="equip-pips" role="img" aria-label="Lv.${curLv}/${maxCap}">
         <!-- baseCap (3) thẻ <i> thường + 2 thẻ <i class="master"> (thêm .on nếu i < curLv, thêm .locked nếu !lvInfo.masterUnlocked) -->
       </div>
       ```
     - Giữ `row.dataset.equipId = eq.id`, giữ `.master-tag` cạnh `.equip-pips` khi `isMasterStep`, và giữ nguyên nút mua `🔒 Lv.12` / `${nextPrice} 🪙` / `MAX ✓`.
  2. **CSS cho `.equip-pips`** (thêm vào `style.css` gần `.shop-info` ~[style.css:1478](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1478)):
     - `display: flex; align-items: center; gap: 3px; margin: 3px 0 2px;`
     - Mỗi nấc `<i>`: `width: 16px; height: 5px; border-radius: 99px;` — nấc thường `.on` màu vàng `#e89b1c`, nấc `.master` tách nhóm bằng `margin-left: 4px` ở nấc thứ 4, `.master.on` màu tím `#7c4dbd`, `.master.locked` nét đứt xám nhạt. Hoàn toàn tĩnh (thân thiện `reduced-motion`).
  3. **Rút dòng bảo trì** — `createMaintenanceCardHTML()` ([js/game.js:613-645](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L613-L645)): giữ nguyên DOM, chỉ rút ngắn 4 khóa i18n để không rớt chữ `ly).`.
- **Khóa i18n bị rút (4 khóa, cả `vi` và `en`, không bỏ khóa nào):**
  - `gear.condition` ([i18n.js:814, 2218](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L814)): `"Độ bền Máy Pha:"` → `"Máy pha:"` (EN giữ `"Condition:"`)
  - `gear.stable` ([i18n.js:813, 2217](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L813)): `"Máy vận hành ổn định (giảm ~6% mỗi ly)."` → `"Ổn định · −6% mỗi ly"` / `"Running well · −6%/drink"`
  - `gear.weak` ([i18n.js:812, 2216](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L812)): `"⚠️ Máy yếu! Vùng PERFECT bị hẹp -22%!"` → `"⚠️ Máy yếu · PERFECT −22%"` / `"⚠️ Weak · PERFECT −22%"`
  - `gear.worn` ([i18n.js:811, 2215](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L811)): `"⚠️ Máy quá mòn! Vùng PERFECT bị hẹp -38%!"` → `"⚠️ Quá mòn · PERFECT −38%"` / `"⚠️ Worn · PERFECT −38%"`
- **Test bị ảnh hưởng:**
  - `docs/browser-test.cjs` Wave B ([browser-test.cjs:3980-3991](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L3980-L3991)) và `testCoachA()` ([browser-test.cjs:2511-2515](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L2511-L2515)) **không bị vỡ** (vẫn giữ `🔒 Lv.12`, `[data-equip-id="helper"]`, giá `1200`).
  - **Thêm assert** kiểm tra 5 `.equip-pips i` (3 thường + 2 `.master`), số `.on` khớp `curLv`, `aria-label` đúng `Lv.x/5`, tiêu đề `.t` không chứa `(Lv.`, và `.maint-card .restock-sub` gọn 1 dòng ở 390×844.

---

## C. Bộ test: chẩn đoán & cách ổn định

### 1. Nguyên nhân `economy.cjs` và `journey-balance.cjs` phụ thuộc ngày chạy
- **Chuỗi gọi đã kiểm chứng trong code:**
  1. `todayIsoDate()` tại [js/game.js:2221-2227](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2221-L2227) gọi thẳng `new Date()` lấy ngày hệ thống.
  2. `dailyHotRecipe(date = todayIsoDate())` tại [js/game.js:2543-2556](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2543-L2556) băm chuỗi ngày đó để chọn **1 Món Hot (+30% giá)** trong `unlockedRegularRecipes()`.
  3. `buildDayQueue()` tại [js/game.js:3085-3110](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3085-L3110) gọi `dailyHotRecipe()` khi `gameMode === 'career'`: nếu hàng chờ chưa có món đó thì thay 1 slot thường bằng món hot (tiêu thụ thêm `random()` để chọn slot & roll tùy chỉnh) và nhân giá `×1.3` cho mọi đơn khớp.
  4. Ngoài ra `finishDay()` trong `journey-balance.cjs` cũng gọi `todayIsoDate()` ở [js/game.js:5851](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5851) (`updateRealDailyProgress`), [js/game.js:5865](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5865) (`journal.recordDate`), [js/game.js:5877](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5877) (`journey.observe`), và `SaveManager.createDefaultState()` gọi `Date.now()` tại [js/save-manager.js:55](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L55).
- **Khớp 100% hiện tượng đo được:**
  - `docs/economy.cjs` ([economy.cjs:25](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/economy.cjs#L25)): nhánh `career` chạy `buildDayQueue(7)` nên đổi món hot theo ngày (`486→492` ngày `2027-01-01` vs `483→488` ngày `2027-01-02`), còn nhánh `endless` tự dựng queue không gọi `buildDayQueue()` nên giữ nguyên `581→418`.
  - `docs/journey-balance.cjs` ([journey-balance.cjs:74](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L74)): chạy `buildDayQueue(day, ...)` suốt 330 ngày × 20 cặp → đổi món hot làm lệch cả doanh thu lẫn chuỗi `Math.random()`, kéo theo lệch `stamps` (`103.1` vs `103.65`) và `xpPercent`.
- **Cách cố định ngày mà KHÔNG sửa `js/game.js` (không đổi kinh tế game):**
  - Trong cả `docs/economy.cjs` ([economy.cjs:5](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/economy.cjs#L5)) và `docs/journey-balance.cjs` ([journey-balance.cjs:8](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs#L8)), đưa một `FixedDate` vào object `env` truyền cho `vm.runInNewContext(src, env)` (đồng bộ cùng cách đang mock `env.Math.random`):
    ```js
    const simDate = process.env.SIM_DATE || '2027-01-01';
    const [y, m, d] = simDate.split('-').map(Number);
    const FIXED_MS = new Date(y, m - 1, d, 12, 0, 0).getTime(); // 12:00 local để miễn nhiễm mọi múi giờ
    class FixedDate extends Date {
      constructor(...args) { super(...(args.length ? args : [FIXED_MS])); }
      static now() { return FIXED_MS; }
    }
    ```
    Gán `Date: FixedDate` vào `env`, và thêm 1 dòng tự kiểm `assert.equal(todayIsoDate(), simDate)` (trong `economy.cjs` thêm `require('node:assert/strict')`) ngay đầu `compare()` / `simulate()`.
  - Mặc định `'2027-01-01'` tái lập đúng mốc chuẩn GĐ18 (`stamps 103.1`, `career 486→492`), chạy ngày nào/múi giờ nào cũng ra 1 con số cố định, vẫn cho phép kiểm tra ngày khác bằng `SIM_DATE=YYYY-MM-DD`, và không thêm 1 byte nào vào code game. *(Có thể áp dụng tương tự cho `docs/audit.cjs` nếu muốn toàn bộ script mô phỏng đều deterministic.)*

### 2. Nguyên nhân & cách làm ổn định test `'title hidden and paused after fade'` ở 1366×768
- **Đoạn code gây chập chờn:** [docs/browser-test.cjs:1992-2003](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1992-L2003):
  ```js
  click('btnStartPlay');
  const fadeDeadline = performance.now() + 1500;
  while (getComputedStyle(title).visibility !== 'hidden' && performance.now() < fadeDeadline) {
    await delay(25);
  }
  check(getComputedStyle(title).visibility === 'hidden' &&
    getComputedStyle(el('btnStartPlay')).animationPlayState === 'paused', 'title hidden and paused after fade');
  ```
- **Nguyên nhân:**
  - Bộ test chạy dưới **Chrome Virtual Time** ([browser-test.cjs:112](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L112): `Emulation.setVirtualTimePolicy`). Trong chế độ này, 60 lần `await delay(25)` đẩy `performance.now()` vượt quá `1500ms` chỉ trong vài mili-giây thời gian thực — nhanh hơn tốc độ `BeginMainFrame` commit CSS transition (`visibility 0s` với `transition-delay: 0.35s` ở [style.css:1744-1752](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1744-L1752)).
  - Ở **1366×768** (desktop), ngay lúc `click('btnStartPlay')` gọi `hideStartScreen()` → `syncDesktopPanels()`, trình duyệt vừa phải tính lại layout bật `#desktopLeft` (và vẽ lại frame 1366×768) nên CSS transition dễ bị chậm commit hơn vòng `setTimeout(25)`, khiến vòng `while` hết `fadeDeadline` trước khi `visibility` kịp chuyển sang `'hidden'`.
- **Cách sửa ổn định (đúng chuẩn Web Animations API đã dùng ở các test modal khác trong chính `browser-test.cjs`):**
  Thay vòng polling `delay(25)` ở [browser-test.cjs:1995-2003](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L1995-L2003) bằng chờ 1 frame commit transition rồi chốt transition qua `getAnimations()`:
  ```js
  click('btnStartPlay');
  void title.offsetWidth;
  await new Promise(resolve => requestAnimationFrame(resolve));
  const fades = title.getAnimations();
  check(fades.some(a => a.transitionProperty === 'visibility') || getComputedStyle(title).visibility === 'hidden',
    'title fade transition active');
  fades.forEach(a => a.finish());
  check(getComputedStyle(title).visibility === 'hidden' &&
    getComputedStyle(el('btnStartPlay')).animationPlayState === 'paused', 'title hidden and paused after fade');
  ```
  - Vẫn kiểm tra thật cả transition `visibility`, trạng thái cuối `visibility === 'hidden'`, lẫn `animationPlayState === 'paused'` (không giả mạo CSS), đồng thời miễn nhiễm hoàn toàn với độ trễ frame ảo của headless Chrome ở 1366×768.

---

## D. Danh sách 5 task ưu tiên (`p20-*`)

*(Thứ tự ưu tiên: lỗi hiển thị thấy được trước → dọn chữ/trực quan hóa → ổn định bộ test. Cache `?v=` cho mọi file sửa nâng lên `barista83`.)*

| Thứ tự | ID task | Phạm vi & File sửa | Tiêu chí xong đo được | Test cần sửa / thêm |
|---:|---|---|---|---|
| **1** | **`p20-title-gift`** | Sửa thẻ quà điểm danh màn tiêu đề bị nút `Nhận` ép chữ: thêm `width: auto; white-space: nowrap;` cho `.start-today-claim`, `flex: 1 1 auto; text-align: left;` cho `.start-today-row span`, xóa rule trùng ở `#dayModal`.<br>**File:** `style.css`, `index.html` (cache), `docs/browser-test.cjs`. | Trên 320×568, 390×844, 1366×768 (vi & en): nút `#btnStartCheckin` rộng `< 45%` hàng, không đè nhãn; chữ quà `🎁 Quà điểm danh...` tối đa 2 dòng ngang (không vỡ mỗi dòng 1 chữ); báo cáo `#dayModal` giữ nguyên bố cục. | Thêm assert kích thước & số dòng `#startToday` trong `testPace()` (`rt-welcome`) của `docs/browser-test.cjs`. |
| **2** | **`p20-hand-trash`** | Sửa bàn tay `#tutPointer` che chữ `GIAO LY` khi trỏ `#btnTrash` / `#btnOutOfStock` bằng kiểu trỏ ngang `.point-right` từ bên trái nút (kèm phiên bản tĩnh `reduced-motion`); thu nhỏ tay (`.on-lid`) cho `.tray-tab` & `.snack-btn` để hết chạm chữ `Khay 2`.<br>**File:** `js/game.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`. | Khi bàn tay trỏ `#btnTrash` hoặc `#btnOutOfStock`, bounding rect của `#tutPointer` không giao với `#btnServe` và nằm trọn trong `#gameFrame` ở 320×568 và 390×844; `pointsAt()` vẫn pass; `tray2` không che chữ `Khay 2`. | Mở rộng `testShiftGuides()` (`P19_HAND_ONLY=1`) và `testOutOfStock()` trong `docs/browser-test.cjs` để assert không đè `#btnServe` và nằm trong khung. |
| **3** | **`p20-restock-clean`** | Bỏ chữ lặp trong Nhập kho (ẩn pill `HSD: 3 ngày` khi lô mới bằng HSD chuẩn, bỏ pill `Dùng hôm nay` trên topping, bỏ tiền tố `Tồn kho:`/`Sẵn có:`/`Trong tủ:`), rút gọn dòng Thời tiết (bỏ `Thời tiết (...):`, giữ tên vị ngắn).<br>**File:** `js/game.js`, `js/i18n.js`, `js/recipes.js`, `index.html` (cache), `docs/browser-test.cjs`. | Nhập kho Ngày 4: 0 thẻ đồ uống tươi có `.restock-hsd-pill`, 0 thẻ topping có hàng hiện `Dùng hôm nay`; lô còn 1 ngày vẫn hiện `.restock-hsd-pill.warn`; dòng Thời tiết `sunny` gọn 1 dòng ở 390×844; `stock.today` & `stock.weather` xóa sạch cả `vi` và `en`. | Thêm assert trong `testRestockCoaches()` của `docs/browser-test.cjs`; chạy `node --test docs/i18n-test.cjs` và `docs/vi-context.cjs`. |
| **4** | **`p20-shop-gear`** | Tab Thiết bị: thay `(Lv.0/5)` bằng thanh 5 nấc `.equip-pips` (3 vàng cơ bản + 2 tím Bậc Thầy có tách nhóm & trạng thái khóa trước Lv.12); rút ngắn 4 chuỗi bảo trì `gear.condition`/`stable`/`weak`/`worn`.<br>**File:** `js/game.js`, `js/i18n.js`, `style.css`, `index.html` (cache), `docs/browser-test.cjs`. | Mọi thẻ thiết bị có `.t` gọn 1 dòng (không còn `(Lv.`), có đúng 5 `.equip-pips i` (3 thường + 2 `.master`, số `.on` = `curLv`, `aria-label="Lv.x/5"`), `.maint-card .restock-sub` gọn 1 dòng ở 390×844 (không rớt 1 từ); mua thường & Bậc Thầy không đổi. | Thêm assert cho `.equip-pips` và chiều cao 1 dòng `.t` / `.maint-card .restock-sub` ở Wave B của `docs/browser-test.cjs`; chạy `i18n-test.cjs` và `LANG=en browser-test.cjs`. |
| **5** | **`p20-test-stable`** | Cố định `Date` trong `vm` của `docs/economy.cjs` & `docs/journey-balance.cjs` (mặc định `2027-01-01`, hỗ trợ `SIM_DATE`); thay polling `delay(25)` ở `'title hidden and paused after fade'` bằng `requestAnimationFrame` + `getAnimations().forEach(a => a.finish())`.<br>**File:** `docs/economy.cjs`, `docs/journey-balance.cjs`, `docs/browser-test.cjs`. | `economy.cjs` & `journey-balance.cjs` trả kết quả bất biến theo ngày thực (khớp mốc GĐ18 `stamps 103.1`, `career 486→492`), không sửa `js/game.js`; `'title hidden and paused after fade'` pass 100% ở 1366×768, 390×844, 320×568. | Chạy kiểm tra `node docs/economy.cjs`, `node docs/journey-balance.cjs` (thử thêm 1 ngày `SIM_DATE` khác để xác minh hook chạy thật) và chạy lặp `VIEWPORT=1366,768 node docs/browser-test.cjs`. |

---

## E. Những gì KHÔNG nên làm

1. **Không sửa `dailyHotRecipe()` hay chèn cờ test/ngày cố định vào `js/game.js`:** Mọi việc cố định ngày cho benchmark kinh tế chỉ đặt trong sandbox `vm` của `docs/economy.cjs` và `docs/journey-balance.cjs`, giữ sạch 100% code production và không động vào kinh tế thật.
2. **Không đổi mô tả Thời tiết sang chỉ còn icon vị (`🫧🍊🍓`):** Như tech lead đã chốt ở [plan.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/plan.md), người mới Ngày 3–4 chưa thuộc biểu tượng các vị chưa mở; chỉ bỏ cụm `"Thời tiết (...):"` lặp và viết gọn tên vị là đủ vừa 1 dòng.
3. **Không ẩn cảnh báo ngoại lệ trong Nhập kho (`⚠️ Còn 1 ngày`, `HẾT HÀNG`, `Chưa nhập`) hay giá bán bánh (`+18🪙/cái`):** Chỉ xóa nhãn lặp trạng thái bình thường (`HSD: 3 ngày`, `Dùng hôm nay`, tiền tố `Tồn kho:`/`Sẵn có:`/`Trong tủ:`).
4. **Không khóa nút `GIAO LY` khi chưa lắc hoặc chưa đủ topping:** Dù trong `shake_390x844.png` nút `GIAO LY` đã xanh trước khi lắc, luật game cho phép giao ly từ ≥ 95% (kể cả khi thiếu topping vẫn giao lấy 2–3⭐). Khóa cứng sẽ phá luật thiếu hàng (`testOutOfStock`) và nhiều test hiện có.
5. **Không đổi ưu tiên `BaristaGoals` chỉ để xóa dòng lặp `Nhận quà hôm nay` trên `report2_390x844.png`:** `testPace()` và `testComeback()` đang kiểm tra chặt ưu tiên `daily_meta`; xử lý việc nhỏ này trong GĐ20 dễ tạo rủi ro hồi quy không đáng.
6. **Không tắt transition hoặc bỏ qua kiểm tra `visibility` / `animationPlayState` để "né" flake test màn tiêu đề:** Dùng `requestAnimationFrame` + `getAnimations()` để test vẫn bắt được lỗi hồi quy CSS thật.
7. **Không xóa entry trong `CoachGuide.MARKS` hay đổi cấu trúc save:** Giữ nguyên tương thích migration cho toàn bộ save cũ.


---

## Khảo sát lần 18 · Giai đoạn 21: soát bằng ảnh hành trình 10 phút đầu ở 3 khổ, 2027-01-02

Câu hỏi: [agy-gd21.txt](agy-gd21.txt). Ảnh: [ui-shots-gd21/](ui-shots-gd21/) (42 ảnh, 14 cảnh × 3 khổ). Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd21.txt)" < /dev/null`. Câu trả lời nguyên văn của Gemini:

Dưới đây là báo cáo phản biện độc lập (Game Design + UX Review) cho toàn bộ hành trình 10 phút đầu (Ngày 1–9) của **Boba Paws Barista**, dựa trên 42 ảnh chụp thật ở 3 khổ (`390×844`, `320×568`, `1366×768`) trong `docs/agent/ui-shots-gd21/` và đối chiếu trực tiếp mã nguồn. Mọi nhận định về cảm nhận/hành vi người chơi đều được ghi rõ **(phán đoán)**, các chi tiết chỉ do dữ liệu giả lập của `scenes.cjs` được tách bạch và bỏ qua.

---

## A. Rà soát từng cảnh (Ngày 1–9 · 3 khổ màn hình)

| Cảnh | Ảnh / Khổ | Vị trí | Mức độ | Điều thấy trong ảnh & nguyên nhân trong code | Phán đoán tác động |
|---|---|---|---|---|---|
| **`title2`** | Cả 3 khổ | Thẻ `#startToday` (dòng 2 `🔥 Món hot hôm nay`) | **Trung bình** | Dòng 1 (`🎁 Quà điểm danh...`) và dòng 3 (`📅 Nhiệm vụ hôm nay...`) căn trái, nhưng dòng 2 (`🔥 Món hot hôm nay: Cà Phê Đá · +30%`) **căn giữa** nên 3 dòng trong cùng một thẻ bị lệch trục. Nguyên nhân: `.start-screen` đặt `text-align: center` ([style.css:1750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1750)), còn `.start-today-hot` ([style.css:4099](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L4099)) thiếu `text-align: left`. | Khiến thẻ thông tin quan trọng nhất màn mở đầu trông thiếu trau chuốt **(phán đoán)**. |
| **`title2`** | Cả 3 khổ | Thanh `#startLocked` ở đáy (`🔜 Ngày mai:...`) | **Thấp** | Rớt lẻ đúng 1 chữ **`Cam`** xuống dòng 2 (`... 🍊 Trà Đào` / `Cam`). Nguyên nhân: `tomorrowItems(3)` ([js/game.js:886-899](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L886-L899)) nối liền 4 mục vào `.start-locked` ([style.css:3824-3835](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3824-L3835)) không có `text-wrap: balance`. | Chỉ là lỗi thẩm mỹ nhẹ. |
| **`day1first`** | `1366×768` | Khay topping khóa (`Lát dâu`, `Cam/Chanh`) & bố cục 2 bên | **Thấp** | Mobile (`390×844`, `320×568`) rất sạch. Riêng desktop `1366×768`: (1) 2 khay topping đang có ổ khóa `🔒` vẫn hiện nhãn phím tắt **`R`**, **`T`** vì `renderDispensers()` gắn `dataset.kbd` cho cả 5 khay ([js/game.js:7655](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7655)) và `[data-kbd]::before` ([style.css:3737-3742](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3737-L3742)) không ẩn khi khay khóa; (2) Chỉ hiện `#desktopLeft`, ẩn `#desktopRight` (`day < 2` ở [js/game.js:3879](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3879)) nên màn hình hơi lệch trái trong 4 ly đầu. | Người chơi PC thấy phím `R`/`T` có thể bấm thử rồi bị báo lỗi **(phán đoán)**. |
| **`report1`** | Cả 3 khổ | `#dayComeback` vs `#btnDayNextGoal` | **Cao** | **Mâu thuẫn trực tiếp:** trên ghi `🎁 Ngày 2: điểm danh +40 🪙 · món Hot` (không nút nhận), ngay dưới nút mục tiêu xanh đậm lại ghi **`Sẵn sàng! Nhận quà hôm nay 🎁 →`** (và bấm vào **thật sự nhận được ngay +40 🪙**). Đồng thời đóng modal Nhiệm vụ quay về `report1` không làm mới 2 khối này ([js/game.js:9072-9075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9072-L9075)). *(Xem phân tích chi tiết ở mục C.)* | Người chơi mới cuối Ngày 1 bị bối rối vì hai dòng tự phủ định nhau, bấm xong quay lại thấy nút nhận vẫn sáng tưởng bị lỗi **(phán đoán)**. |
| **`report1`** | Cả 3 khổ | Hàng nút đáy `.day-actions` (`🏠 Nâng cấp`) | **Trung bình** | Nút `🏠 Nâng cấp` bị co còn **nửa chiều ngang** nằm lệch bên trái, để trống 1 khoảng trắng lớn bên phải. Nguyên nhân: `.day-actions` chia cứng `grid-template-columns: repeat(2, minmax(0, 1fr))` ([style.css:3972](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3972)) trong khi `#btnDoubleCoinsAd` ẩn ở Ngày 1 (và khi đã xem QC / bị chặn QC ở [js/game.js:9515](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9515)). | Nhìn như bị thiếu mất 1 nút ở báo cáo đầu tiên của game **(phán đoán)**. |
| **`custom2`** | Cả 3 khổ & `1366×768` | `#orderTitle`, bảng `#desktopRight` | **Trung bình** *(desktop)* / **Thấp** *(mobile)* | *(Bỏ qua việc `#desktopTomorrow` ghi `Ngày mai: ... Khách dặn riêng` vì `scenes.cjs` dựng đơn dặn riêng ở Ngày 2 trong khi `PACE.v2.custom = 3`.)* <br>• **Mobile + Desktop:** tiêu đề `[📝 TÙY CHỈNH] Sữa Tươi Trân` / `Châu` rớt lẻ chữ `Châu` (chấp nhận được nhờ clamp 2 dòng); chip đá `🧊 ○○○○ ▲` rõ số lượng 4 chấm.<br>• **Desktop `1366×768`:** `#desktopGoal` ghi `🎟️ Có quà hôm nay · chạm nhận` nhưng là thẻ `<span>` tĩnh ([index.html:40](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L40)), **bấm không có phản hồi**; `#desktopQuests` rớt lẻ `· 0/121` và `0/3` xuống đầu dòng sau ([js/game.js:3908](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3908)). | Người chơi desktop bấm vào chữ "chạm nhận" không ăn sẽ nghĩ UI bị liệt **(phán đoán)**. |
| **`vip5`** | `1366×768` | `#desktopRight` & khay topping khóa | **Trung bình** *(desktop)* | Mobile (`390×844`, `320×568`) rất gọn và rõ. *(Bỏ qua thiếu icon `🔥` Món Hot trên phiếu vì `scenes.cjs:49` tự gọi `makeSingleOrder` không qua `buildDayQueue`.)* Trên `1366×768` lặp lại 3 lỗi từ `day1first`/`custom2`: `#desktopGoal` ("chạm nhận") không bấm được, `#desktopQuests` rớt `· 0/175` / `0/3`, và phím `R`/`T` hiện trên khay khóa. | Giống `day1first` và `custom2` trên desktop. |
| **`report2`** | Cả 3 khổ | `#dayComeback` + `#btnDayNextGoal` | **Trung bình** | **Lặp CTA nhận quà:** `#dayComeback` có sẵn `🎁 Quà hôm nay: +40 🪙 [Nhận]`, cách đúng 1 dòng `▶ Chi tiết và đánh giá` là nút xanh đậm `Sẵn sàng! Nhận quà hôm nay 🎁 →` (mở sang modal khác thay vì nhận tại chỗ). Ngoài ra nếu bấm nút xanh → nhận quà trong `#questsModal` → `Đóng`, khi quay về `report2` thì `restoreUnderlyingModal()` ([js/game.js:9072-9075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9072-L9075)) không gọi lại `renderDayComeback()`/`renderReportGoal()` nên cả 2 nút nhận vẫn còn nguyên trạng thái cũ! | Gây dư thừa thao tác và tạo cảm giác nhận quà không ghi nhận nếu người chơi đi đường nút xanh **(phán đoán)**. |
| **`restock4`** | `320×568`, `390×844`, `1366×768` | Mép dưới nút dính `▶ Mở Quán Ngày 4!` | **Cao** | **Thẻ nguyên liệu bị lòi phía dưới nút dính:** ở `restock4_320x568.png` thấy rõ chữ **`Kem tươi`** lộ ra ngay đáy nút xanh `▶ Mở Quán Ngày 4!`; ở `restock4_390x844.png` thấy mép thẻ đỏ `Cam/Chanh` lòi dưới góc nút. Nguyên nhân: `.restock-modal-box` cuộn nguyên hộp ([style.css:3912](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3912)), còn `#btnConfirmOpenDay` dùng `position: sticky; bottom: 0` + thủ thuật `box-shadow: ... 0 18px 0 2px var(--cream)` ([style.css:3995-3999](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3995-L3999)) nhưng bóng đổ bo theo `border-radius: 14px` nên không che kín phần mép/đáy khi scale. | Nhìn như lỗi render/vỡ modal ngay ở màn hình mà người chơi phải mở mỗi sáng **(phán đoán)**. |
| **`restock4`** | Cả 3 khổ | `⚡ Gợi ý · 4 🪙` & thẻ `Lát dâu` (`Chưa nhập`) vs quầy pha | **Trung bình** | Dù hồ sơ chỉ có 3 vị cơ bản (chưa mua Sữa Dâu / Trà Đào Cam), Nhập kho Ngày 4 vẫn tô đỏ `Lát dâu [Chưa nhập]` và `⚡ Gợi ý · 4 🪙` gợi ý mua `🍓 🍊` (vì từ Ngày 3 `makeSingleOrder()` ở [js/game.js:2784](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2784) cho khách dặn riêng chọn cả 4 `CUSTOM_TOPPING_IDS`). **Điểm mâu thuẫn nằm ở quầy pha:** `refreshDispenserStockBadges()` ([js/game.js:972-983](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L972-L983)) vẫn gắn **`🔒` ("Chưa mở món nào dùng nguyên liệu này")** lên khay `Lát dâu` và `Cam/Chanh` khi kho = 0, kể cả khi khách dặn riêng đang gọi đúng topping đó (`neededNow` bị chặn bởi `!locked`)! | Người chơi bối rối vì quầy pha gắn ổ khóa `🔒` cho Lát dâu/Cam chanh, nhưng sáng nào Nhập kho cũng báo đỏ bắt mua **(phán đoán)**. |
| **`quests4`** | `1366×768` & `320×568` | Nền ngoài modal (`1366×768`), tên nhiệm vụ (`320×568`) | **Trung bình** *(desktop)* / **Thấp** *(chữ)* | • **Desktop `1366×768`:** `.modal-overlay` chỉ che `#gameFrame`, còn `#desktopLeft` và `#desktopRight` nằm ngoài khung ([index.html:19-44](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L19-L44)) nên sáng rực song song với modal, làm 3 nhiệm vụ "Ca hiện tại" **nhân đôi ngay cạnh nhau**.<br>• **Nhẹ (`320×568`):** nhiệm vụ `Phục vụ 2 đơn Mix Riêng hoặc Tùy chỉnh` ([js/i18n.js:805](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L805)) nhắc tới "Mix Riêng" ở Ngày 4 dù `PACE.v2.mix = 8` (Ngày 8 mới có Mix Riêng). | Desktop mất tập trung vào modal; người mới Ngày 4 có thể hơi thắc mắc "Mix Riêng" ở đâu **(phán đoán)**. |
| **`recipes4`** | `1366×768` | Thẻ công thức trong `#recipesList` & 2 bảng phụ desktop | **Trung bình** | Trên `1366×768`, chữ trong thẻ công thức bị ép hẹp hơn cả mobile `390×844`: `Sữa Tươi Trân Châu` rớt `(24 🪙)` xuống dòng 2, còn `Matcha Kem Tươi` và `Matcha Latte 2 Tầng` rớt lẻ đúng 1 icon **`🍦`** xuống dòng 2! Nguyên nhân: `.modal-box` giữ `max-width: 350px` ([style.css:1331](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1331)) cộng thêm thanh cuộn cổ điển (~15px) do `scrollbar-gutter: stable` ([style.css:4013](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L4013)) trên desktop. Hai bảng desktop hai bên cũng không mờ đi khi mở modal. | Sổ công thức trên PC trông chật và vỡ dòng hơn trên điện thoại **(phán đoán)**. |
| **`journal5`** | Cả 3 khổ | Thẻ `Tuần kế tiếp` dưới thẻ vàng Tuần 1 | **Cao** *(lỗi logic code)* | Thẻ vàng trên cùng là `TUẦN 1 · NGÀY 5–11 · ☕ Hẹn nhau ở quán (Phục vụ 12 ly từ 2 sao)`, nhưng thẻ **`Tuần kế tiếp`** ngay dưới lại hiện **trùng y hệt `☕ Hẹn nhau ở quán (Phục vụ 12 ly từ 2 sao)`**! Nguyên nhân thực trong code: `BaristaJournal.week()` đặt `const start = j.since || day;` ([js/journal.js:187](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js#L187)), còn `JournalView.week()` gọi `book.week(j, e.last + 1)` ([js/journal-view.js:12](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L12)). Bất cứ khi nào `j.since === 0` (trong `scenes.cjs` lẫn với save cũ nâng cấp chưa chốt ca mới), lần gọi thứ 2 khiến `start = e.last + 1` → `index = 0` → lặp chính Tuần 1. *(Ghi chú: người chơi mới đi liền từ Ngày 1 có `j.since = 1` sau khi chốt Ngày 1 nên sẽ ra `Bàn tay vàng`, nhưng lỗi trong `journal-view.js` là lỗi thật.)* | Với người chơi save cũ nâng cấp hoặc hồ sơ mở Sổ trước khi chốt ca đầu tiên, tưởng sự kiện tuần bị lỗi lặp vô hạn **(phán đoán)**. |
| **`settings3`** | **`320×568` & `1366×768`** | Phần đáy modal (`Xóa tiến trình`, `Về Màn Hình Chính`, **`Đóng`**) | **Cao** | Trên cả điện thoại nhỏ (`320×568`) lẫn **desktop (`1366×768`)**, 3 nút dưới cùng — đặc biệt là **`🏠 Về Màn Hình Chính`** và **`Đóng`** — bị **khuất hoàn toàn ngoài khung nhìn** mà không có nút `✕` góc trên hay dấu hiệu cuộn! Nguyên nhân: `#settingsModal` bị sót khỏi nhóm modal flex-column có footer cố định ở [style.css:1431-1455](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1431-L1455), vẫn dùng `.modal-box { max-height: 84%; overflow-y: auto; }` ([style.css:1332](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1332)). Ngoài ra nút `📋 Tạo và sao chép mã` rớt lẻ chữ `mã` xuống dòng 2 trên cả 3 khổ ([js/i18n.js:705](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L705)). | Người chơi mở Cài đặt trên laptop 1366×768 hoặc iPhone SE không thấy nút `Đóng` đâu (phải tự đoán cuộn xuống hoặc bấm `Esc`) → ma sát UX rất nặng **(phán đoán)**. |
| **`help`** | Cả 3 khổ (`icon`), `1366×768` (thứ tự) | Bước 5 (`help.expiry`) & thẻ Phím tắt desktop | **Trung bình** | (1) **Cả 3 khổ:** Bước 5 ghi `📦 Nhập trước khi mở · 🧴 3 ngày · 🧋 1 ngày` ([js/i18n.js:735](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L735), tương tự `stock.summary` ở [js/i18n.js:647](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L647)) — dùng icon **`🧋`** (ly trà sữa) cho Topping 1 ngày trong khi màn Nhập kho dùng **`✨ Topping`** ([js/i18n.js:864](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js#L864)).<br>(2) **Desktop `1366×768`:** thẻ `⌨️ Phím tắt trên máy tính` ([index.html:824-830](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L824-L830)) nằm **chen ngang giữa bước `3` và bước `4`**, phá mạch đánh số `1–5` và lặp nội dung với `#desktopLeft` đang sáng ngay bên cạnh. | `🧋 1 ngày` dễ làm người mới hiểu nhầm "trà sữa HSD 1 ngày" thay vì Topping; thẻ phím tắt chen giữa `3` và `4` gây cảm giác chắp vá **(phán đoán)**. |
| **`modes6`** | Cả 3 khổ | Danh sách nút trong `#modesModal` | **Thấp** | *(Bỏ qua vết mờ lặp nhẹ sau modal ở `modes6_320x568.png` — là artifact `backdrop-filter` trên khung scale của headless Chrome khi `scenes.cjs:54` gọi `showStartScreen()` 2 lần.)* Modal rất sạch, gọn, chỉ hơi trống vì 2 nút `⚡ Đua Điểm` và `🧋 Luyện pha` không có dòng gợi ý vai trò (chấp nhận được vì GĐ18 tối giản chữ và đã có coach mark). | Tác động thấp. |
| **`challenges9`** | Cả 3 khổ | Dòng mô tả + thưởng & icon `🔒` lặp trong `#challengesList` | **Trung bình** | (1) Dòng `.d` ghép chung mô tả + số khách + 2 mức thưởng trên 1 dòng ([js/game.js:3310](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3310)) nên trên cả 3 khổ đều bị cắt đôi `(2` / `khách)`, rớt dấu `·` mồ côi cuối dòng 2 và văng `3⭐: +1🎟️` xuống dòng 3.<br>(2) Mỗi màn đang khóa hiện **2 ổ khóa `🔒`** trên cùng 1 hàng (cạnh tiêu đề ở [js/game.js:3305](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3305) và trên nút phải ở [js/game.js:3316](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3316)). | Khó quét nhanh điều kiện màn và mốc thưởng 1⭐ vs 3⭐ **(phán đoán)**. |

---

## B. Riêng khổ Desktop `1366×768`: sửa nhỏ để game "hoàn chỉnh" hơn

Không cần thiết kế lại sang bố cục ngang 16:9 (khung dọc đặt giữa nền nâu chấm bi ấm + 2 thẻ phụ hai bên là chuẩn quen thuộc của web game casual trên Poki). Chỉ cần **5 chỉnh sửa nhỏ** sau là cảm giác "bản desktop hoàn chỉnh" tăng rõ rệt:

1. **Làm mờ 2 bảng phụ (`#desktopLeft`, `#desktopRight`) khi mở bất kỳ modal nào:**
   - Hiện tại `.modal-overlay` nằm trong `#gameFrame` nên khi mở `quests4`, `recipes4`, `settings3`, `help`, hai bảng phụ hai bên vẫn sáng rực, tranh sự chú ý và lặp nội dung (nhất là `quests4` lặp nguyên 3 nhiệm vụ và `help` lặp bảng phím tắt).
   - **Sửa nhỏ (CSS):** `body:has(.modal-overlay.open) .desktop-panel { opacity: 0.32; filter: blur(1.5px); pointer-events: none; transition: opacity 0.16s; }` (bản `reduced-motion` chỉ hạ `opacity`, không blur/transition).
2. **Biến `#desktopGoal` thành nút bấm thật (hết "chạm nhận" vô hiệu):**
   - Bảng phải đang ghi đúng dòng `🎟️ Có quà hôm nay · chạm nhận` (hoặc `🎉 Mở được Sân Vườn! Bấm đây`) nhưng thẻ `<span id="desktopGoal">` ([index.html:40](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L40)) không bấm được.
   - **Sửa nhỏ:** đổi `#desktopGoal` thành `<button type="button" id="desktopGoal" class="desktop-goal-btn">` gọi cùng `runGoalAction(goal.action)` như `#goalStrip`, giữ `#desktopQuests` ở chế độ chỉ đọc (cập nhật nhẹ 1 selector trong `testDesktopPanels()`).
3. **Nới nhẹ bề rộng modal danh sách để bù thanh cuộn desktop (`350px → 376px`):**
   - Trên Windows/desktop, `scrollbar-gutter: stable` ([style.css:4013](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L4013)) ăn mất ~15px của `.modal-box` (`350px`), làm `recipes4` và `challenges9` trên PC rớt dòng xấu hơn cả điện thoại `390×844`. Trong khi `#journalModal` (`390px`) và `#forecastModal` (`386px`) đã rộng hơn và rất đẹp. Nới `#recipesModal`, `#challengesModal`, `#questsModal`, `#settingsModal` lên `max-width: 376px` giải quyết sạch.
4. **Dọn chi tiết nhỏ trên `#desktopLeft`, `#desktopRight` và khay khóa:**
   - Trong `#desktopQuests` ([js/game.js:3908](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3908)): tách tên nhiệm vụ và số tiến độ `0/175` bằng flex/nowrap để hết rớt `· 0/175` sang đầu dòng mới.
   - Ẩn huy hiệu phím tắt `[data-kbd]::before` trên khay topping đang khóa `🔒` (`R`, `T` ở `day1first`/`vip5`).
   - Dời thẻ `⌨️ Phím tắt` trong `#helpModal` xuống sau bước 5 (không chen giữa `3` và `4`).
5. **Giữ nút `Đóng` luôn thấy được trong `#settingsModal` ở `1366×768`:**
   - Với `#gameFrame` cao `752px` trên màn `1366×768`, `#settingsModal` hiện bị cụt mất `Về Màn Hình Chính` và `Đóng`. Tách `.settings-body` cuộn + footer cố định là sửa triệt để cả `1366×768` lẫn `320×568`.

*(Khoảng trống hai bên ở màn tiêu đề / Nhập kho / Sổ quán / Thử thách trên `1366×768`: **nên giữ nguyên**, không nhét bảng trang trí thừa.)*

---

## C. Giải mã mâu thuẫn trên `report1` (Quà Ngày 2 vs "Nhận quà hôm nay")

### 1. Luồng thật đang xảy ra trong code
Trong `finishDay()` ([js/game.js:5811-6004](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5811-L6004)) khi kết thúc Ngày 1 (`dayState.day === 1`):

1. **Dòng [js/game.js:5888](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5888):** `profile.day = dayState.day + 1;` → **`profile.day` đã tăng thành `2`** trước khi dựng UI báo cáo.
2. **Dòng [js/game.js:5917](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5917):** gọi `renderReportGoal()` → `BaristaGoals.getNextGoal(profile, ...)` ([js/goals.js:15-31](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L15-L31)). Hàm này kiểm `pace.dailyOpen()` → `isDailyTabOpen()` ([js/game.js:684](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L684): `profile.day >= 2`) → trả về **`true`**. Sau đó `BaristaDailyMeta.hasPendingClaims()` ([js/daily-meta.js:228-233](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/daily-meta.js#L228-L233)) thấy `lastCheckinDate !== isoToday` → trả về mục tiêu `daily_meta` (`shortLabel: "Nhận quà hôm nay 🎁"`, `ready: true`, `action: { type: 'quests', tab: 'daily' }`). Nút `#btnDayNextGoal` liền hiện **`Sẵn sàng! Nhận quà hôm nay 🎁 →`**.
3. **Dòng [js/game.js:5985](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5985):** gọi `renderDayComeback()` ([js/game.js:5776-5780](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5776-L5780)). Khác với `getNextGoal`, hàm này lại kiểm **`dayState.day === 1`** → ẩn nút `[Nhận]` và hiện dòng hé lộ `report.day2Preview`: **`🎁 Ngày 2: điểm danh +40 🪙 · món Hot`**.
4. **Điều thật sự xảy ra khi bấm `Sẵn sàng! Nhận quà hôm nay 🎁 →` ở `report1`:**
   - `btnDayNextGoal.onclick` ([js/game.js:8973-8981](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8973-L8981)) gọi `runGoalAction({ type: 'quests', tab: 'daily' })` → `openQuestsModal('daily')` ([js/game.js:354-359](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L354-L359)).
   - Vì `profile.day` đã là `2`, `isDailyTabOpen()` trả `true` → **tab `📅 Hôm nay (🎟️)` MỞ RA THẬT và nút `🎁 Điểm danh Ngày 1: +40 🪙` bấm NHẬN ĐƯỢC NGAY LẬP TỨC (+40 🪙)**, dù dòng trên vừa nói "Ngày 2"!
   - Khi người chơi bấm `Đóng` ở `#questsModal`, `restoreUnderlyingModal()` ([js/game.js:9072-9075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9072-L9075)) mở lại `#dayModal` nhưng **không gọi lại `renderDayComeback()` hay `renderReportGoal()`**, nên trên cả `report1` lẫn `report2`, nút `Sẵn sàng! Nhận quà hôm nay 🎁 →` (và nút `[Nhận]` ở `report2`) vẫn giữ nguyên trạng thái cũ như chưa nhận!

### 2. Đề xuất cách nói & luồng nhất quán
Giữ đúng ý đồ thiết kế ban đầu của `testComeback()` (cuối Ngày 1 chỉ hé lộ quà Ngày 2 để không dội tab Điểm danh quá sớm; còn từ Ngày 2+ nhận 1 chạm ngay trên báo cáo):

1. **Ở `report1` (`dayState.day === 1`):**
   - Trong `renderReportGoal()` ([js/game.js:5740-5747](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5740-L5747)), đánh giá `dailyOpen` theo **ngày của báo cáo đang xem** (`dayState.day >= 2` thay vì `profile.day >= 2`, giống đúng cách `reportTomorrow(dayState.day)` và `renderDayComeback()` đang làm).
   - Khi đó trên `report1`:
     - `#dayComeback` giữ nguyên: `🎁 Ngày 2: điểm danh +40 🪙 · món Hot` (không nút nhận — sang sáng Ngày 2 mới mở điểm danh).
     - `#btnDayNextGoal` tự nhiên rơi xuống mục tiêu kế tiếp trong `BaristaGoals`: **`Sẵn sàng! Mở khóa vị Sữa Dâu (85 🪙) →`** (vì chốt Ngày 1 thường có 96–134 🪙) — khớp hoàn toàn với nút `🏠 Nâng cấp` và dòng `🔜 Ngày mai: 🏪 Cửa hàng · 🍓 Sữa Dâu`!
2. **Ở `report2` trở đi (`dayState.day >= 2`):**
   - `#dayComeback` đã có sẵn nút **`[Nhận]`** 1 chạm ngay trên báo cáo (`🎁 Quà hôm nay: +40 🪙 [Nhận]`).
   - Khi `#btnDayCheckin` đang hiển thị (`!checkin.hidden`) **và** mục tiêu của `getNextGoal()` là `daily_meta` **và** chưa có nhiệm vụ ngày nào hoàn thành chờ nhận trong tab `Hôm nay` (chỉ có điểm danh chưa nhận): ẩn `#btnDayNextGoal` (hoặc truyền cờ bỏ qua `daily_meta` trên `#btnDayNextGoal` để hiển thị mục tiêu tiến triển kế tiếp như `Mở khóa vị Sữa Dâu` / `Lên Hạng D`) → xóa hẳn tình trạng 2 nút kêu gọi nhận cùng 1 món quà cách nhau 1 dòng trên `report2`!
3. **Đồng bộ khi quay lại `#dayModal`:**
   - Trong `restoreUnderlyingModal()` ([js/game.js:9072-9075](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9072-L9075)), gọi thêm `renderDayComeback()` và `renderReportGoal()` để bất kỳ thao tác nhận quà / mua vị nào mở từ báo cáo đều cập nhật tức thì khi quay lại.

---

## D. Danh sách 5 task ưu tiên (`p21-*`)

*(Thứ tự: lỗi Cao trước → Trung bình. Mọi file sửa cập nhật cache `?v=` đồng nhất.)*

| Thứ tự | ID task | Phạm vi & File sửa | Tiêu chí xong đo được | Test cần sửa / thêm |
|---:|---|---|---|---|
| **1** | **`p21-report-gift`** *(Cao)* | Sửa mâu thuẫn `report1` (đánh giá `dailyOpen` theo `dayState.day` khi vẽ mục tiêu báo cáo để `report1` trỏ sang `🍓 Sữa Dâu` thay vì `Nhận quà hôm nay`), bỏ lặp CTA nhận quà ở `report2` khi `#btnDayCheckin` đang hiện, gọi lại `renderDayComeback()` + `renderReportGoal()` trong `restoreUnderlyingModal()`, và cho `#btnDayOpenShop` rộng 100% khi `#btnDoubleCoinsAd` ẩn.<br>**File:** `js/game.js`, `js/goals.js` *(nếu truyền tùy chọn)*, `style.css`, `index.html` (cache), `docs/browser-test.cjs`. | • `report1`: `#dayComeback` hiện `Ngày 2: điểm danh +40 🪙 · món Hot`, `#btnDayNextGoal` **không** chứa `Nhận quà hôm nay` (trỏ sang Sữa Dâu), `#btnDayOpenShop` rộng bằng `#btnStartNextDay` (±2px) ở cả 3 khổ.<br>• `report2`: không có 2 nút cùng kêu gọi nhận quà điểm danh; vào `#questsModal` nhận quà rồi `Đóng` quay lại `#dayModal` thì `[Nhận]` ẩn và `#btnDayNextGoal` đổi mục tiêu mới ngay lập tức. | Cập nhật `testComeback()` ([docs/browser-test.cjs:766-845](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L766-L845)) cho `report1` & `report2`; thêm test quay lại `#dayModal` từ `#questsModal` và test chiều rộng `#btnDayOpenShop` ở `320×568`, `390×844`, `1366×768`. |
| **2** | **`p21-settings-restock`** *(Cao)* | (1) Tách `#settingsModal .modal-box` thành flex-column (`max-height: 90%; overflow: hidden`) có `.settings-body` cuộn và footer cố định đáy chứa `#btnBackToTitle` + `Đóng`; rút `save.export` (`📋 Xuất & chép mã` / `📋 Copy backup code`) vừa 1 dòng.<br>(2) Vá lỗi lòi thẻ nguyên liệu dưới nút dính `#btnConfirmOpenDay` trong `.restock-modal-box` (dùng dải che đáy `::after` nền `var(--cream)` tràn hết bề rộng modal từ `top: calc(100% + 4px)` hoặc footer cố định riêng cho bản không `compact`, giữ nguyên `.compact-restock` Ngày 2–3).<br>**File:** `index.html`, `style.css`, `js/i18n.js`, `docs/browser-test.cjs`. | • `#settingsModal` ở `320×568`, `390×844`, `1366×768`: nút `Đóng` (và `#btnBackToTitle` khi trong ca) đạt `reachable()` ngay khi mở (`scrollTop === 0`); nút `save.export` gọn 1 dòng; `focusExportSave()` vẫn đưa `#btnExportSave` vào khung nhìn.<br>• `#restockModal` Ngày 4 ở 3 khổ: vùng dưới cạnh đáy `#btnConfirmOpenDay` đến viền modal được che kín hoàn toàn, không lộ `.restock-item`; Ngày 2–3 `compact` không hồi quy. | Thêm check `reachable` nút `Đóng` `#settingsModal` ở 3 viewport (kiểm `testSaveWarning`, `testCozy`, `rt-bp3` vẫn pass); thêm assert kiểm tra mặt nạ đáy `#btnConfirmOpenDay` trong `testRestockCoaches()`; chạy `docs/i18n-test.cjs`. |
| **3** | **`p21-journal-week-lock`** *(Cao)* | (1) Sửa `JournalView.week()` ([js/journal-view.js:12](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L12)) gọi `book.week({ ...j, since: e.first }, e.last + 1)` để `Tuần kế tiếp` không bao giờ lặp Tuần 1 khi `j.since === 0`.<br>(2) Trong `refreshDispenserStockBadges()` ([js/game.js:972-983](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L972-L983)), không gắn `🔒` (`locked`) cho topping từ Ngày `paceDay('custom')` trở đi khi khách dặn riêng có thể gọi (hoặc ít nhất khi `order?.toppings.includes(id)` luôn hiện `HẾT` thay vì `🔒`), đồng bộ với màn Nhập kho.<br>**File:** `js/journal-view.js`, `js/game.js`, `index.html` (cache), `docs/browser-test.cjs`. | • Mở Sổ quán tab Tuần với `profile.day = 5`, `journal.since = 0`: thẻ chính là `Hẹn nhau ở quán`, thẻ `Tuần kế tiếp` là `Bàn tay vàng` (khác tiêu đề).<br>• Ngày 3+ có đơn dặn riêng `+ Lát dâu` khi `toppingStock.berry === 0`: khay `Lát dâu` hiện `HẾT` (class `empty`), không hiện `🔒`. | Thêm test `JournalView` khi `since === 0` trong `browser-test.cjs` (hoặc `journal-test.cjs`); thêm assert cho khay topping dặn riêng khi kho = 0 ở Ngày 3+ trong `testOutOfStock()`. |
| **4** | **`p21-desktop-polish`** *(Trung bình)* | (1) Làm mờ `.desktop-panel` khi có `.modal-overlay.open` (`opacity: 0.32; pointer-events: none;`, có bản `reduced-motion`).<br>(2) Đổi `#desktopGoal` thành `<button type="button">` bấm được (gọi `runGoalAction`).<br>(3) Chỉnh `#desktopQuests` bọc số tiến độ bằng `nowrap`/flex để không rớt lẻ `· 0/175`.<br>(4) Ẩn `[data-kbd]::before` trên khay topping đang khóa (`.top-btn.is-locked`).<br>(5) Nới `max-width: 376px` cho `#recipesModal`, `#challengesModal`, `#questsModal`, `#settingsModal` (bù thanh cuộn desktop).<br>**File:** `index.html`, `style.css`, `js/game.js`, `docs/browser-test.cjs`. | • Trên `1366×768`: khi mở modal, `.desktop-panel` có `opacity < 0.5` và `pointerEvents === 'none'`.<br>• Bấm `#desktopGoal` mở đúng modal mục tiêu (`quests`/`shop`).<br>• `recipes4_1366x768`: `Sữa Tươi Trân Châu (24 🪙)` và `Matcha Kem Tươi` không rớt lẻ 1 icon hay cụm giá.<br>• `day1first_1366x768`: 2 khay topping khóa có `.is-locked`, không hiện phím `R`/`T`. | Cập nhật `testDesktopPanels()` ([docs/browser-test.cjs:617-666](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L617-L666)): đổi assert sang `!el('desktopQuests').querySelector('button')`, thêm test click `#desktopGoal`, mờ panel khi mở modal và `.is-locked` ở `1366×768`. |
| **5** | **`p21-copy-layout-polish`** *(Trung bình)* | (1) `title2`: thêm `text-align: left` cho `.start-today-hot`, `text-wrap: balance` cho `.start-locked`.<br>(2) `help`: dời `.howto-step.kbd-only` xuống sau bước 5; đổi icon `🧋` → `✨` trong `help.expiry` và `stock.summary` (cả `vi` và `en`) cho khớp `✨ Topping` ở Nhập kho.<br>(3) `challenges9`: tách phần thưởng ra 1 dòng `.challenge-reward` riêng trong `openChallengesModal()` ([js/game.js:3310](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3310)) và bỏ icon `🔒` lặp cạnh tiêu đề khi `!unlocked`.<br>**File:** `style.css`, `index.html`, `js/i18n.js`, `js/game.js`, `docs/browser-test.cjs`. | • `title2`: 3 dòng trong `#startToday` thẳng lề trái (±2px); `#startLocked` cân dòng, không rớt mồ côi 1 từ `Cam`.<br>• `help_1366x768`: 5 bước đánh số `1–5` liên tiếp trước thẻ Phím tắt; bước 5 dùng `✨`.<br>• `challenges9` (3 khổ): mỗi thẻ có mô tả và thưởng tách 2 dòng sạch; mỗi hàng khóa chỉ có đúng 1 icon `🔒`. | Thêm assert căn trái `#startToday`, thứ tự bước `#helpModal`, `.challenge-reward` và đếm 1 icon `🔒`/hàng khóa trong `docs/browser-test.cjs`; chạy `docs/i18n-test.cjs` và `docs/vi-context.cjs`. |

---

## E. Những gì KHÔNG nên làm

1. **Không sửa `CUSTOM_TOPPING_IDS`, tỷ lệ đơn dặn riêng, hay thuật toán `forecastStock()` để "né" việc `restock4` gợi ý mua dâu/cam:** Đụng vào danh sách nguyên liệu đơn hàng sẽ làm đổi kinh tế và sai lệch mốc benchmark `economy.cjs` / `journey-balance.cjs`. Chỉ cần bỏ ổ khóa `🔒` mâu thuẫn trên quầy pha từ Ngày `paceDay('custom')`.
2. **Không thiết kế lại desktop `1366×768` thành màn hình ngang 16:9 hoặc nhét thêm bảng phụ lên màn tiêu đề / Nhập kho / Sổ quán:** Giữ nguyên bố cục khung dọc giữa + 2 bảng phụ lúc pha, chỉ làm mờ bảng phụ khi mở modal và sửa những chỗ tương tác/tràn chữ thực sự lỗi.
3. **Không biến danh sách `#desktopQuests` ở bảng phải thành nút nhận thưởng trực tiếp:** `testDesktopPanels()` chủ ý giữ tiến độ nhiệm vụ bên bảng phải ở chế độ chỉ đọc để tránh 2 đường nhận thưởng song song; chỉ nên làm `#desktopGoal` bấm được để mở modal đích tương ứng.
4. **Không ẩn phần `🔐 Mã sao lưu / Chuyển máy` của `#settingsModal` vào `<details>` để tiết kiệm chiều cao:** `testSaveWarning()` và `testPace()` (`rt-bp3`) tương tác trực tiếp với `#saveCodeBox` và `#btnExportSave`; giữ nguyên nội dung trong vùng cuộn giữa + chân modal cố định `Đóng` là sạch và không phá test.
5. **Không đổi ưu tiên toàn cục của `BaristaGoals.getNextGoal()` (bỏ `daily_meta` khỏi vị trí #1):** Trên HUD trong ca từ Ngày 2+, ưu tiên nhắc quà hôm nay là đúng và được `testPace()` kiểm chặt; chỉ xử lý riêng ở phạm vi báo cáo cuối ngày (`report1` dùng ngày báo cáo, `report2` không lặp nút đã có trong `#dayComeback`).
6. **Không nhét lại chữ giải thích dài vào `#modesModal`, chip đá `▲`, hay hộp Hướng dẫn:** Các giai đoạn 18–20 đã tối giản chữ có chủ đích và có test giới hạn từ trong `i18n-test.cjs`; chỉ sửa đúng chỗ sai icon (`🧋` → `✨`) và chỗ vỡ dòng.


---

## Khảo sát lần 19 · Giai đoạn 22: soát bản tiếng Anh, 2027-01-02

Câu hỏi: [agy-gd22.txt](agy-gd22.txt). Ảnh: [ui-shots-gd22/](ui-shots-gd22/) (81 ảnh, 27 cảnh × 3 khổ, giao diện tiếng Anh). Lệnh: `agy --sandbox --settings <scratchpad>/agy-settings.json --print-timeout 560s -p "$(cat docs/agent/agy-gd22.txt)" < /dev/null`. Câu trả lời nguyên văn của Gemini:

Dưới đây là báo cáo phản biện độc lập bản tiếng Anh của **Boba Paws: Barista** sau khi rà toàn bộ 81 ảnh (`27 cảnh × 3 khổ`) trong `docs/agent/ui-shots-gd22/`, 12 ảnh PNG khay/bình trong `assets/`, cùng các file mã nguồn và test liên quan.

---

## Trả lời nhanh 2 vấn đề Tech Lead nêu

### 1. Nhãn tiếng Việt trên bình nước & khay topping (`Cà phê`, `Sữa`, `Đá viên`, `Trân châu`, `Kem tươi`, `Lát dâu`, `Cam/Chanh`)
- **Nguyên nhân (đã xác minh trong code và ảnh PNG):** Chữ tiếng Việt **được vẽ chết (baked-in) trực tiếp trong pixel ảnh PNG** của 12 file `assets/jar_*.png` (7 bình) và `assets/tray_*.png` (5 khay), cụ thể:
  - 5 bình có chữ Việt: [jar_coffee.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_coffee.png) (`Cà phê`), [jar_milk.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_milk.png) (`Sữa`), [jar_strawberry.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_strawberry.png) (`Dâu`), [jar_mango.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_mango.png) (`Đào cam`), [jar_taro.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_taro.png) (`Khoai môn`). Hai bình còn lại ([jar_matcha.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_matcha.png), [jar_soda.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/jar_soda.png)) cũng in chữ cứng nhưng trùng tiếng Anh.
  - Cả 5 khay có chữ Việt: [tray_ice.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/tray_ice.png) (`Đá viên`), [tray_boba.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/tray_boba.png) (`Trân châu`), [tray_cream.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/tray_cream.png) (`Kem tươi`), [tray_berry.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/tray_berry.png) (`Lát dâu`), [tray_citrus.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/assets/tray_citrus.png) (`Cam/Chanh`).
  - [js/dock-art.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js#L21-L35) hiện chỉ xuất thẻ `<img>`, không vẽ text HTML hay canvas.
- **Cách sửa khuyến nghị (gọn, 0 thêm file ảnh, tương thích `build-poki.cjs`):**
  1. Xóa chữ trên nền dải kem phẳng của cả 12 file PNG nguồn (dải nhãn là màu kem đồng nhất nên xóa sạch không lộ vết, giữ nguyên tên file nên [scripts/build-poki.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs) không phải sửa).
  2. Thêm trường `short` / `short_en` cho `TOPPINGS` trong [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L55-L61) (`Ice`, `Boba`, `Cream`, `Berry`, `Citrus`) vì `Whipped Cream` / `Strawberry Slice` / `Citrus Slice` quá dài cho ô khay rộng ~76px. (`LIQUIDS.*.short_en` hiện đều 4–6 ký tự: `Coffee`, `Milk`, `Matcha`, `Berry`, `Peach`, `Taro`, `Soda` — vừa đẹp.)
  3. Render `<span class="dispenser-label" aria-hidden="true">` và `<span class="tray-label" aria-hidden="true">` đè đúng tâm dải nhãn kem trong [js/dock-art.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js#L21-L35) + CSS trong [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L1310-L1398). Vì `btnToggleLang` ở [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8883) đã gọi lại `renderDispensers()`, đổi ngôn ngữ giữa ca sẽ cập nhật nhãn tức thì.

### 2. `"Cà Phê Đá (iced coffee)"` ở chế độ Đua (`endless`) và các màn khác
- **Cố ý hay lỗi?** **Cố ý** từ phía tác giả để giữ bản sắc Việt: [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L134) (`Cà Phê Đá (iced coffee)`), [L142](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L142) (`Bạc Xỉu (sweet milk coffee)`), [L182](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L182) (`Trà Đào (peach orange tea)`), [L461](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L461) (`Mochi’s Cà Phê Muối`), và [docs/i18n-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L127) thậm chí có assertion khớp nguyên chuỗi `'Bạc Xỉu (sweet milk coffee)'`.
- **Có nhất quán không? KHÔNG — và đang gây vỡ bố cục bản tiếng Anh hàng loạt:**
  - *Mâu thuẫn nội bộ:* `order.coffee` ([js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js)), `alt.coffee`, `CUSTOMERS[0].fav_en` ([js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L66): `'Iced Coffee & Sweet Milk Coffee'`) và `CUSTOMERS[2].fav_en` (`'Peach orange tea & soda'`) đều dùng tên thuần tiếng Anh; `story.corgi.3` lại gọi món của Corgi là `"golden Bạc Xỉu"` trong khi `recipes.js` gọi là `"Cheddar’s Golden Latte"`.
  - *Hậu quả UX & bố cục (thấy rõ trong ảnh):* Chuỗi dài 23–27 ký tự có ngoặc đơn làm rớt dòng lơ lửng `(iced / coffee)` ở `vip5` (3 khổ), `endless_390x844`, `snack_1366x768`, đẩy icon `💌` rớt lẻ xuống dòng 2 ở `layered_1366x768`, `layeredZone_1366x768`, `snack` (390/320), và làm gãy 2 dòng ở `recipes4` (3 khổ).
  - *Phán đoán UX cho Poki:* Người chơi casual cần đọc tên món trong <0,5 giây dưới áp lực thanh kiên nhẫn; chú thích trong ngoặc đơn giống từ điển hơn là thực đơn game. Nên dùng tên tiếng Anh chuẩn ngắn gọn (`Iced Coffee`, `Sweet Milk Coffee`, `Peach Orange Tea`, `Mochi’s Salted Coffee`) làm `name_en`, và giữ nét Việt trong lời thoại (`quote_en`: `"One ice-cold Vietnamese coffee, please!"`).

---

## A. Soát từng cảnh (27 cảnh × 3 khổ)

> Quy ước: **Thấy** = quan sát trực tiếp trong ảnh/code; **Phán đoán** = đánh giá UX/người chơi bản ngữ. (Bỏ qua dữ liệu giả lập, toast Rush đè modal, và tràn ly ở `layeredZone`.)

1. **`title2`** (`390, 320, 1366`)
   - **Trung bình** · Thẻ hôm nay (3 khổ): **Thấy** `🔥 Today’s hot drink: Cà Phê Đá (iced coffee) · +30%` (`today.hot` + [js/recipes.js:134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L134)); ở `320x568` chữ sát mép phải thẻ. **Phán đoán:** dài và lạc tông với các món tiếng Anh còn lại.
   - **Thấp** · Nhãn chi nhánh góc trên trái (3 khổ): **Thấy** `☕ Sunset Café` (`branch.0` ở [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js), gọi tại [js/game.js:8784](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8784)), lệch với `BRANCHES[0].name_en` = `'Afternoon Sun Café'` ([js/recipes.js:322](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L322)).
   - **Thấp** · Thẻ hôm nay (3 khổ): **Thấy** `🎁 Daily gift · Day 1: +40 🪙` (`today.gift`) nằm ngay dưới `Day 3 · Lv.1 · 120 🪙` (`start.summary`). **Phán đoán:** hai mốc "Day" khác nghĩa cạnh nhau dễ khiến người mới tưởng nhầm bị reset về Ngày 1.

2. **`day1first`** (`390, 320, 1366`)
   - **Cao** · Khu bình nước & khay topping đáy màn hình (3 khổ): **Thấy** nhãn tiếng Việt `Cà phê`, `Sữa`, `Đá viên`, `Trân châu`, `Kem tươi`, `Lát dâu`, `Cam/Chanh` từ `assets/jar_*.png` & `assets/tray_*.png` ([js/dock-art.js:21-35](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js#L21-L35)), trong khi thẻ đơn ghi `Milk 100%` / `Boba`. **Phán đoán:** người chơi nói tiếng Anh ngay ở ly đầu tiên bị buộc phải đoán nhãn bằng màu sắc/hình vẽ, gây ấn tượng chưa hoàn thiện bản địa hóa.
   - **Thấp** · Bảng trái desktop (`1366x768`): **Thấy** `1. Fresh Milk 100%` (`LIQUIDS.milk.name_en`) trong khi chip trên thẻ đơn ghi `Milk 100%` (`short_en`).

3. **`report1`** (`390, 320, 1366`)
   - **Thấp** · Dòng hé lộ Ngày 2 (3 khổ): **Thấy** `🎁 Day 2: check in +40 🪙 · Hot drink` (`report.day2Preview`). **Phán đoán:** cụm động từ `check in +40` hơi cụt ngữ pháp với người bản ngữ (nên là `daily gift +40 🪙` hoặc `check-in +40 🪙`).
   - **Thấp** · Nút xanh chính (3 khổ): **Thấy** `▶ Next day · 2` (`report.tomorrow`). **Phán đoán:** dịch sát từ tiếng Việt `Ngày tiếp theo · 2`; tự nhiên hơn là `▶ Start Day 2`.

4. **`custom2`** (`390, 320, 1366`)
   - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt (`Kem tươi` trong khi đơn yêu cầu `+ 🍦 Whipped Cream`).
   - **Trung bình** · Bong bóng hướng dẫn góc trái (3 khổ): **Thấy** `✨ New! 📝 Special request: purple chips` (`guide.custom`). **Phán đoán:** `"chips"` là thuật ngữ UI của lập trình viên (Material Design), người chơi casual hiểu là khoai tây chiên/socola chip; đồng thời lệch tên với nhãn cam `CUSTOM` (`order.custom`).
   - **Thấp** · Bảng trái & phải desktop (`1366x768`): **Thấy** `Cà Phê / Đá (iced coffee)` gãy đôi tên tiếng Việt; `Reach FEVER x3 today` (`shift.reach_combo`) dùng chữ `x` thường thay vì `×`; nút `Next goal` hiện `Rewards ready · tap` (`goal.daily`) trên màn hình dùng chuột.

5. **`vip5`** (`390, 320, 1366`)
   - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt.
   - **Trung bình** · Tiêu đề thẻ đơn (3 khổ): **Thấy** `👑 VIP ×1.8 Cà Phê Đá (iced` / `coffee)` gãy dòng ngay trong dấu ngoặc đơn ([js/recipes.js:134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L134), [style.css:3882](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3882)).
   - **Trung bình** · Toast giữa màn hình + bảng phải desktop (`1366x768` và 3 khổ): **Thấy** toast ghi `🔥 Rush! 7 guests · 2 VIPs ×1.8` (`play.rush`, chỉ Ngày cao điểm trong Sự nghiệp), đồng thời bảng phải ghi `Tomorrow: 🧪 R&D · ⚡ Rush` (`gate.endless`, chỉ chế độ Đua vô tận). **Phán đoán:** đụng thuật ngữ nặng — hai tính năng hoàn toàn khác nhau cùng mang tên `Rush` trên cùng một khung hình.
   - **Trung bình** · Bảng phải desktop (`1366x768`): **Thấy** nhiệm vụ `Serve 2 Custom Mix or modified orders` (`shift.serve_special`) gọi đơn dặn riêng là `modified orders` (tên thứ 3 bên cạnh `CUSTOM` và `Special request`).

6. **`report2`** (`390, 320, 1366`)
   - **Thấp** · Chip nhắc tiền thuê (3 khổ): **Thấy** `🏠 Rent 22 🪙/night from tomorrow` (`report.rentTomorrow`). **Phán đoán:** `"from tomorrow"` hơi gượng (tự nhiên hơn: `starts tomorrow`), và dùng `/night` trong khi màn Chi nhánh (`branches10`, `shop.rent`) dùng `/day`.
   - **Thấp** · Nút xanh chính (3 khổ): **Thấy** `▶ Next day · 3` (`report.tomorrow`).

7. **`restock4`** (`390, 320, 1366`)
   - **Thấp** · Tiêu đề nhóm đồ uống (3 khổ): **Thấy** `🧴 Drinks · keep 3 days` (`stock.liquids`) — hơi gượng so với `last 3 days` (và không đồng bộ với `stock.toppings: "Toppings last a day."`).
   - **Thấp** · Thanh ví (3 khổ): **Thấy** `🪙 Wallet: 160 🪙` (`stock.wallet` + [index.html:629](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L629)) lặp icon đồng xu hai đầu. (Bố cục nút dính `Open Day 4!` và danh sách thẻ rất gọn, không lòi thẻ.)

8. **`quests4`** (`390, 320, 1366`)
   - **Thấp** · Thẻ Hạng quán (3 khổ): **Thấy** `🔥 Rank C — Trending Tea Shop` (`SHOP_RANKS[2].name_en`, [js/recipes.js:354](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L354)) dùng `Tea Shop` thay vì `Café` như toàn bộ game.
   - **Thấp** · Thẻ nhiệm vụ (`390`, `1366`): **Thấy** `Reach FEVER x3 today` (`shift.reach_combo`, chữ `x` thường thay vì `×`).

9. **`recipes4`** (`390, 320, 1366`)
   - **Cao** · Danh sách 5 món đầu (cả 3 khổ): **Thấy** lỗi rớt dòng nặng mà bản tiếng Việt không bị (test ở [docs/browser-test.cjs:552-559](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L552-L559) chỉ chạy bản Việt ở gđ 21):
     - `Cà Phê Đá (iced coffee)` / `(22 🪙)` (390, 320) và `Cà Phê Đá (iced` / `coffee) (22 🪙)` (1366).
     - `Bạc Xỉu (sweet milk` / `coffee) (26 🪙)` gãy 2 dòng ở cả 3 khổ.
     - `Matcha Cream`: dòng nguyên liệu `🍵 Matcha + 🧊 ×2 + 🌀Shake` / `+ 🍦` rớt lẻ `+ 🍦` xuống dòng 2 ở cả 3 khổ.
     - `Layered Matcha Latte`: tên rớt `(31 🪙)` xuống dòng 2 (390, 320) và dòng nguyên liệu rớt lẻ `🍦` xuống dòng 2 ở cả 3 khổ.
     - `Trà Đào (peach orange tea)` rớt `(34 🪙)` ở 390.
     - Nguyên nhân trong code: [js/game.js:8440-8460](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8440-L8460) — nút `Practice` (`book.train`) rộng hơn `Luyện`, ` + 🌀Shake` (`book.shake`, còn thiếu khoảng trắng sau `🌀`) dài hơn ` + 🌀Lắc`, cộng tên món có ngoặc đơn.

10. **`journal5`** (`390, 320, 1366`)
    - **Thấp** · Thanh tab trên cùng (3 khổ): **Thấy** tab `Décor` (`journal.decor`) có dấu sắc `é`, trái với `Decor` (không dấu) ở tab Cửa hàng (`shop.decor`) và dòng Ngày mai (`pace.k.decor`).
    - **Thấp** · Thẻ sự kiện tuần (3 khổ): **Thấy** `Serve 12 drinks worth 2⭐ or more` (`week.task.good`) và `Make 8 drinks worth 3⭐` (`week.task.excellent`). **Phán đoán:** `"drinks worth 3⭐"` nghe hơi gượng kiểu giá tiền; `"at 3⭐"` hoặc `"with 3⭐"` tự nhiên hơn và khớp `shift.serve_3star`.

11. **`settings3`** (`390, 320, 1366`)
    - **Thấp** · Dòng giải thích Cozy Mode (3 khổ): **Thấy** `In career shifts, customers wait forever. No speed bonus.` (`settings.cozyHelp`) dùng `"customers"`, trong khi gần như toàn bộ bản tiếng Anh dùng `"guests"`. (Nút `Close` thấy rõ ở cả 3 khổ, bố cục tốt.)

12. **`help`** (`390, 320, 1366`)
    - **Trung bình** · Bước 4 (3 khổ): **Thấy** `🏪 Coins buy flavors, a helper cat, branches` (`help.spend`) dùng `"branches"` (trong khi Shop gọi tab là `Cafés`), và `⚡ Rush: free stock · 1⭐ costs a life` (`help.rush`) trùng từ `Rush` với Ngày cao điểm.
    - **Thấp** · Thẻ phím tắt (`1366x768`): **Thấy** `Z X C treats` (`keys.snacks`, các nơi khác gọi `Pastries`) và `[ ] switch taps.` (`keys.switch`, các nơi khác gọi `Tray` / `SWITCH TRAYS!`).

13. **`modes6`** (`390, 320, 1366`)
    - **Thấp** · Nút `⚡ Rush` (`start.rush`): bố cục gọn sạch ở cả 3 khổ; chỉ mang chung vấn đề trùng tên `Rush` với Ngày cao điểm.

14. **`challenges9`** (`390, 320, 1366`)
    - **Thấp** · Màn 5 `VIP Rush` (`challenge.vip_rush`): dễ hiểu trong ngữ cảnh, không lỗi bố cục. Toàn bộ danh sách 30 màn ở cả 3 khổ hiển thị rất sạch, không rớt dòng hay lặp ổ khóa.

15. **`shake`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt (`Kem tươi` dù thẻ đơn yêu cầu `Whipped Cream` và khay đang phát sáng hướng dẫn). Bố cục nút `SHAKE`/`SERVE`/`Remake` tốt ở cả 3 khổ.

16. **`layered`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt (`Sữa`, `Cà phê`, ...).
    - **Trung bình** · Tiêu đề thẻ đơn (`1366x768`): **Thấy** `Bạc Xỉu (sweet milk coffee)` quá dài đẩy icon `💌` (`orderLoyalTag()`, [js/game.js:4096](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4096)) rớt **đứng một mình ở dòng 2**.

17. **`layeredZone`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt.
    - **Trung bình** · Tiêu đề thẻ đơn (`1366x768`): **Thấy** cùng lỗi icon `💌` rớt đứng một mình dòng 2 dưới `Bạc Xỉu (sweet milk coffee)`.

18. **`snack`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt.
    - **Trung bình** · Tiêu đề thẻ đơn (cả 3 khổ): **Thấy** `Cà Phê Đá (iced coffee)` + giá `24 🪙 (+18 🪙)` đẩy `💌` rớt đứng một mình dòng 2 ở `390x844` & `320x568`, còn ở `1366x768` gãy thành `Cà Phê Đá (iced` / `coffee) 💌` khiến chip `🥐 Croissant` bị đẩy xuống hàng 2. (Nhãn tay chỉ `ADD PASTRY!` vừa khung ở cả 3 khổ.)

19. **`tray2`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** 4/5 bình trang 1 có nhãn Việt (`Cà phê`, `Sữa`, `Dâu`, `Đào cam`) + cả 5 khay topping tiếng Việt.
    - **Trung bình** · Bảng phải desktop (`1366x768`): **Thấy** `Tomorrow: 🕵️ Riddle guests · 🐾 Helper cat · 🔥 Rush day` (`pace.k.mystery`) gọi là `"Riddle guests"` trong khi thẻ đơn, hướng dẫn, thử thách và báo cáo ngày đều gọi là `"Mystery"`.

20. **`trash`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt. Phần `REMAKE!` và nút `🗑️ Remake` gọn gàng ở cả 3 khổ.

21. **`mystery`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt.
    - **Trung bình** · Bảng trái desktop (`1366x768`): **Thấy** dưới mục `Current recipe`, chữ in đậm `Guess` dính liền cùng dòng với câu đố không dấu hai chấm hay xuống dòng: `Guess Wake me up with something dark brown and bitter!...` Nguyên nhân: [index.html:25-27](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L25-L27) đặt `<strong id="desktopDrink">` và `<span id="desktopExtras">` là hai phần tử inline liền nhau khi `<ol id="desktopLayers">` bị `hidden` ([js/game.js:3939-3948](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3939-L3948)). Ngoài ra `order.guess` = `"Guess"` là động từ cụt, nên đổi thành `"Mystery drink"` và cho `#desktopDrink { display: block; }`.

22. **`shop3`** (`390, 320, 1366`)
    - **Thấp** · Thẻ thiết bị cuối (3 khổ): **Thấy** `Cat Helper 🐱` (`EQUIPMENT[4].name_en`, [js/recipes.js:295](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L295)) đảo ngược so với `Helper Cat` / `helper cat` ở mọi nơi khác (`play.helper`, `pace.k.helper`, `help.spend`, `challenge.no_helper.desc`).
    - **Thấp** · Thẻ bảo trì trên cùng (3 khổ): **Thấy** `Health: 100%` (`gear.condition`). **Phán đoán:** máy pha chế dùng `Condition:` tự nhiên hơn `Health:` (khớp `play.repair`: `"Machine worn"`).

23. **`branches10`** (`390, 320, 1366`)
    - **Trung bình** · Mô tả cả 2 chi nhánh (cả 3 khổ): **Thấy** `• Rent: 48` / `🪙/day` và `• Rent: 82` / `🪙/day` tách rời con số khỏi đơn vị `🪙/day` ở `390x844` & `320x568` (ở `1366x768` tách `Rent:` / `48 🪙/day`), đồng thời trộn hai loại dấu chấm `·` và `•` trên cùng dòng ([js/game.js:8400](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8400) nối `b.desc` bằng `•` không có `<span class="nowrap">`).
    - **Trung bình** · Tên chi nhánh (3 khổ): **Thấy** `City Lights Rooftop ✨` ([js/recipes.js:340](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L340)) lệch với `branch.2` (`☕ Rooftop Café ✨` ở [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js)); tab ghi `Cafés` còn khi đã mở nút ghi `Branch open ✓` (`shop.open`).

24. **`rnd6`** (`390, 320, 1366`)
    - **Thấp** · Thẻ `Secret Signature #1` (3 khổ): **Thấy** `Hint: Unlock ☕ + 🍵 and test above!` (`lab.hint`) dù Cà phê và Matcha đã có sẵn từ Ngày 1. (Cùng logic với bản Việt, chỉ là chữ `"Unlock"` hơi gây hiểu nhầm nhỏ; bố cục modal rất sạch ở cả 3 khổ.)

25. **`endless`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** cả 5 khay topping và 2/3 bình nước có nhãn tiếng Việt.
    - **Trung bình** · Tiêu đề thẻ đơn (`390x844`): **Thấy** `📝 CUSTOM Cà Phê Đá (iced` / `coffee)` gãy đôi trong ngoặc đơn. (Ở `320x568`, `📝 CUSTOM Layered Matcha` / `Latte` xuống dòng gọn theo từ, chấp nhận được; thanh mục tiêu `⚡ 0 drinks · Best 0 · 5 for +15 🪙 · 2⭐+ pays 65%` vừa đẹp 1 dòng ở cả 3 khổ.)

26. **`challengePlay`** (`390, 320, 1366`)
    - **Cao** · Đáy màn hình (3 khổ): **Thấy** nhãn bình/khay tiếng Việt.
    - **Trung bình** · Thanh mục tiêu dưới HUD (cả 3 khổ): **Thấy** `🎯 Stage 1 · Precision · 0/2 drinks · Aim for 3⭐ on every` / `drink! (2 guests)` rớt xuống 2 dòng ở cả 3 khổ và **lặp số khách** (`0/2 drinks` lẫn `(2 guests)`), do [js/game.js:2376](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2376) ghép `st.desc` (vốn đã chứa `({count} guests)`) vào sau `0/2 drinks`.

27. **`practice`** (`390, 320, 1366`)
    - **Thấp** · Danh sách chọn món (3 khổ): **Thấy** `Cà Phê Đá (iced coffee)` và `Bạc Xỉu (sweet milk coffee)` (vừa 1 dòng ở modal này, nhưng không nhất quán với `Iced Coffee & Sweet Milk Coffee` ở hồ sơ khách và `order.coffee`).

---

## B. Danh sách chuỗi tiếng Anh cần sửa (28 chuỗi, giữ chặt giới hạn từ p18)

> Giới hạn p18 ([docs/i18n-test.cjs:234-245](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L234-L245)): `coach ≤ 8`, `guide ≤ 7`, `play ≤ 6`, `report ≤ 8`, `tray ≤ 3`, `help ≤ 8` (không đếm emoji, thẻ HTML và `{placeholder}`).

| # | Nguồn / Khóa | Hiện tại | Vấn đề | Đề xuất thay thế | Kiểm tra p18 |
|---|---|---|---|---|---|
| 1 | `recipes.js` `RECIPES[0].name_en` | `Cà Phê Đá (iced coffee)` | Tiếng Việt + ngoặc dài gây vỡ dòng (`vip5`, `recipes4`, `snack`, `endless`); lệch `fav_en` | `Iced Coffee` | — |
| 2 | `recipes.js` `RECIPES[1].name_en` & `quote_en` | `Bạc Xỉu (sweet milk coffee)` / `A Bạc Xỉu, please! Milk first, coffee on top.` | Tiếng Việt + ngoặc dài đẩy `💌` rớt dòng (`layered`, `recipes4`); lệch `cat.fav_en` | `Sweet Milk Coffee` / `Sweet milk coffee, please! Milk first, coffee on top.` | — |
| 3 | `recipes.js` `RECIPES[6].name_en` | `Trà Đào (peach orange tea)` | Tiếng Việt + ngoặc dài vỡ dòng (`recipes4`); lệch `LIQUIDS.mango.name_en` | `Peach Orange Tea` | — |
| 4 | `recipes.js` `CHARACTER_RECIPES[0].name_en` | `Mochi’s Cà Phê Muối` | Tiếng Việt lạc lõng với `quote_en` (`Mochi’s salted coffee`) | `Mochi’s Salted Coffee` | — |
| 5 | `i18n.js` `grad.drinkDefault` | `Cà Phê Đá (iced coffee)` | Còn chữ Việt, đồng bộ với mục #1 | `Iced Coffee` | — |
| 6 | `i18n.js` `story.corgi.3` | `Cheddar ordered a golden Bạc Xỉu for a champion’s energy boost!` | Còn `Bạc Xỉu` trong khi món của Corgi là `Cheddar’s Golden Latte` & `tale.corgi.ch1` ghi `golden latte` | `Cheddar ordered a golden latte for a champion’s energy boost!` | — |
| 7 | `i18n.js` `guide.custom` | `📝 Special request: purple chips` | `"chips"` là jargon dev; lệch tên với badge `CUSTOM` | `📝 Custom order: check purple tags` | 5/7 ✅ |
| 8 | `i18n.js` `play.rush` | `🔥 Rush! {n} guests · 2 VIPs ×1.8` | Trùng tên `Rush` với chế độ Đua vô tận (`⚡ Rush`) | `🔥 Busy day! {n} guests · 2 VIPs ×1.8` | 6/6 ✅ |
| 9 | `i18n.js` `pace.k.rush` + `stock.firstRush` / `stock.rush` | `🔥 Rush day` / `FIRST RUSH DAY!` / `RUSH DAY (Day {n}):` | Trùng tên `Rush` với chế độ Đua vô tận | `🔥 Busy day` / `FIRST BUSY DAY!` / `BUSY DAY (Day {n}):` | — |
| 10 | `i18n.js` `branch.0` & `branch.2` | `☕ Sunset Café` / `☕ Rooftop Café ✨` | Mâu thuẫn với `BRANCHES[0]` (`Afternoon Sun Café`) & `BRANCHES[2]` (`City Lights Rooftop ✨`) | `☕ Afternoon Sun Café` / `☕ City Lights Rooftop ✨` | — |
| 11 | `recipes.js` `SHOP_RANKS[2].name_en` | `Trending Tea Shop` | Gọi là `Tea Shop` trong khi toàn game gọi là `Café` | `Trending Café` | — |
| 12 | `i18n.js` `help.spend` & `shop.open` | `🏪 Coins buy flavors, a helper cat, branches` / `Branch open ✓` | Dùng `branches`/`Branch` trong khi tab Cửa hàng là `Cafés` | `🏪 Coins buy flavors, a helper cat, cafés` / `Café open ✓` | 7/8 ✅ |
| 13 | `i18n.js` `settings.cozyHelp` & `report.cozyHint` | `In career shifts, customers wait forever. No speed bonus.` / `🌿 Try Cozy Mode so customers stay?` | Duy nhất 2 nơi dùng `customers` thay vì `guests` | `In career shifts, guests wait forever. No speed bonus.` / `🌿 Try Cozy Mode so guests stay?` | 6/8 ✅ |
| 14 | `i18n.js` `journal.bonds`, `counter.soulmate`, `practice.story` | `Besties` / `Bestie mascot (+3% tips)` / `💌 Close friend · 2 stars · Free supplies · No timer` | 3 tên khác nhau (`Besties`, `Bestie`, `Close friend`) cho bậc 4 `Soulmate`, đụng bậc 3 `Best friend` | `Soulmates` / `Soulmate mascot (+3% tips)` / `💌 Soulmate · 2★ · Free stock · No timer` | — |
| 15 | `i18n.js` `pace.k.mystery` | `🕵️ Riddle guests` | Lệch với `Mystery` ở mọi nơi khác | `🕵️ Mystery guests` | — |
| 16 | `i18n.js` `shift.serve_special` | `Serve 2 Custom Mix or modified orders` | `"modified orders"` là tên thứ 3 cho đơn `Custom` | `Serve 2 Mix or Custom orders` | — |
| 17 | `recipes.js` `EQUIPMENT[4].name_en` | `Cat Helper 🐱` | Đảo ngược so với `Helper Cat` ở 4 nơi khác | `Helper Cat 🐱` | — |
| 18 | `i18n.js` `order.guess` | `Guess` | Động từ cụt, dính vào câu đố trên bảng trái desktop | `Mystery drink` | — |
| 19 | `i18n.js` `report.tomorrow` | `▶ Next day · {n}` | Calque từ tiếng Việt, cụt với người bản ngữ | `▶ Start Day {n}` | 2/8 ✅ |
| 20 | `i18n.js` `report.rentTomorrow` | `🏠 Rent {n}🪙/night from tomorrow` | `"from tomorrow"` gượng; `/night` lệch `/day` của `shop.rent` | `🏠 Rent {n}🪙/day starts tomorrow` | 4/8 ✅ |
| 21 | `i18n.js` `report.day2Preview` | `🎁 Day 2: check in {label} · Hot drink` | `"check in +40"` thiếu tự nhiên về ngữ pháp | `🎁 Day 2: daily gift {label} · Hot drink` | 6/8 ✅ |
| 22 | `i18n.js` `today.gift` | `🎁 Daily gift · Day {day}: {label}` | `Day 1` nằm sát dưới `Day 3` ở màn tiêu đề dễ gây nhầm ngày quán | `🎁 Check-in {day}/7: {label}` | — |
| 23 | `i18n.js` `week.task.good`, `week.task.excellent`, `daily.real_3star` | `Serve 12 drinks worth 2⭐ or more` / `Make 8 drinks worth 3⭐` / `Make 8 drinks worth 3⭐ today` | `"worth 3⭐"` nghe gượng như định giá tiền | `Serve 12 drinks at 2⭐+` / `Make 8 drinks at 3⭐` / `Make 8 drinks at 3⭐ today` | — |
| 24 | `i18n.js` `gear.condition` | `Health:` | Máy móc không dùng `Health` bằng `Condition` | `Condition:` | — |
| 25 | `i18n.js` `stock.liquids` | `🧴 Drinks · keep {n} days` | Không đồng nhất với `Toppings last a day.` (`stock.toppings`) | `🧴 Drinks · last {n} days` | — |
| 26 | `i18n.js` `practice.night` | `🌙 2 stars · Correct order · Each layer ±5 pp` | `"pp"` (percentage points) là thuật ngữ thống kê khó hiểu với người chơi casual | `🌙 2★ · Correct order · ±5% per layer` | — |
| 27 | `i18n.js` `ws.prompt.lab` | `Pick the variant that matches both tips, then make it at the tasting bar` | `"tips"` (gợi ý) trùng từ với `"tips"` (tiền boa) | `Pick the variant matching both clues, then brew it` | — |
| 28 | `i18n.js` nhóm vụn (`keys.switch`, `keys.snacks`, `play.oneSnack`, `play.snack`, `shift.reach_combo`, `journal.decor`, `pace.studioName`, `pace.k.studio`, `counter.projects`, `coach.restock_shop`, `coach.shop_decor`, `book.shake`, `report.lost`) | `switch taps.` / `treats ·` / `Snack already added` / `snacks` / `FEVER x3` / `Décor` / ` + 🌀Shake` / `Guests: {n}` | Lệch thuật ngữ (`taps` vs `trays`, `treats/snacks` vs `pastries`, `Décor` vs `Decor`), `x` vs `×`, thiếu khoảng trắng sau `🌀`, nhãn phải thừa chữ `Guests:` | `switch trays.` / `pastries ·` / `🥐 Pastry already added` (3/6 ✅) / `pastries` (1/6 ✅) / `Reach FEVER ×3 today` / thống nhất `Decor` (không dấu `é`; `coach.restock_shop` 5/8 ✅, `coach.shop_decor` 3/8 ✅) / ` + 🌀 Shake` (hoặc ` + 🌀`) / `{n} guests` (1/8 ✅) | Đều đạt ✅ |

---

## C. Kiểm kê chữ có dấu tiếng Việt & chuỗi trùng nguyên văn `vi` trong bản `en`

### 1. Chuỗi có dấu tiếng Việt trong bảng `en` ([js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js)) và `*_en` ([js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js))
*(Không tính chữ `é` trong từ mượn chuẩn tiếng Anh `café`/`Café` và `Décor`.)*

- **`js/i18n.js` (bảng `en`):**
  - `story.corgi.3`: `"Cheddar ordered a golden Bạc Xỉu for a champion’s energy boost!"`
  - `grad.drinkDefault`: `"Cà Phê Đá (iced coffee)"`
- **`js/recipes.js` (`*_en`):**
  - `RECIPES[0]` (`iced_coffee`) · `name_en`: `'Cà Phê Đá (iced coffee)'`
  - `RECIPES[1]` (`bac_xiu`) · `name_en`: `'Bạc Xỉu (sweet milk coffee)'`
  - `RECIPES[1]` (`bac_xiu`) · `quote_en`: `'A Bạc Xỉu, please! Milk first, coffee on top.'`
  - `RECIPES[6]` (`mango_tea`) · `name_en`: `'Trà Đào (peach orange tea)'`
  - `CHARACTER_RECIPES[0]` (`char_mochi_salted`) · `name_en`: `'Mochi’s Cà Phê Muối'`
- **Ngoài JS (trong ảnh PNG hiển thị khi `lang=en`):**
  - 10/12 ảnh `assets/jar_*.png` & `assets/tray_*.png` chứa chữ Việt vẽ chết (`Cà phê`, `Sữa`, `Dâu`, `Đào cam`, `Khoai môn`, `Đá viên`, `Trân châu`, `Kem tươi`, `Lát dâu`, `Cam/Chanh`).

### 2. Khóa có giá trị `en` trùng nguyên văn với `vi` trong [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js)
**Không có khóa nào bị quên dịch.** Toàn bộ 28 khóa trùng nguyên văn đều là thương hiệu, số/icon, phím tắt, viết tắt quốc tế hoặc placeholder thuần:
- Thương hiệu / tiêu đề chung: `app.title` (`"Boba Paws: Barista"`), `app.logo` (`"🐾 Boba Paws"`), `app.ribbon` (`"BARISTA CAFÉ"`), `combo.perfect` (`"PERFECT! ✨"`), `order.vipBadge` (`"👑 VIP"`), `counter.level` (`"🏆 LV.50"`), `counter.board` (`"🏆 BARISTA LV.50"`), `book.lab` (`"🧪 R&D"`), `gate.rnd` (`"R&D"`).
- Phím tắt: `keys.toppingKeys` (`"Q W E R T"`), `keys.snackKeys` (`"Z X C"`), `keys.space` (`"Space"`), `keys.enter` (`"Enter"`), `keys.h` (`"H"`).
- Số / placeholder thuần: `tray.fill` (`"💧 0%"`), `tray.ice` (`"🧊 ×0"`), `tray.percent` (`"💧 {n}%"`), `tray.scoop` (`"🧊 ×{n}"`), `tray.scoops` (`"🧊 ×{n}"`), `check.ice` (`"{icon} {count}/{total}"`), `score.liquid` (`"💧 {n}/50"`), `score.ice` (`"🧊 {n}/25"`), `score.toppings` (`"✨ {n}/25"`), `save.schema` (`"v{version}"`), `play.added` (`"+{icon} {item}"`), `stock.stepEach` (`"+{qty} · {price}🪙"`), `stock.qtyVal` (`"+{qty}"`), `stock.costLine` (`"{price} 🪙"`), `plan.guests` (`"👤 {range}"`), `proj.intro` (`"💰 <b>{coins} 🪙</b> · <b>{tickets} 🎟️</b>"`).

---

## D. Kế hoạch 5 task `p22-*` (ưu tiên lỗi Cao trước)

### 1. `p22-dock-labels` *(Cao)* — Gỡ chữ Việt khỏi 12 ảnh bình/khay và render nhãn động theo ngôn ngữ
- **File sửa:** `assets/jar_*.png` (7 file), `assets/tray_*.png` (5 file), [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js), [js/dock-art.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/dock-art.js), [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) (tăng `?v=`), [docs/i18n-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs), [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs).
- **Nội dung:** Xóa chữ trên nền kem của 12 ảnh PNG (giữ nguyên tên file); thêm `short`/`short_en` cho `TOPPINGS` (`Ice`, `Boba`, `Cream`, `Berry`, `Citrus`); render `<span class="dispenser-label" aria-hidden="true">` & `<span class="tray-label" aria-hidden="true">` trong `DockArt` và định vị CSS đúng giữa dải kem.
- **Tiêu chí xong đo được:** Ở `lang=en` và `lang=vi` trên cả 3 khổ (320×568, 390×844, 1366×768), mọi `.dispenser-label` và `.tray-label` nằm trọn 1 dòng bên trong vùng nhãn kem (`scrollWidth <= clientWidth`), không che badge kho hay phím tắt `1–5`/`Q–T`; bấm đổi ngôn ngữ giữa ca đổi nhãn ngay; `scripts/build-poki.cjs` không tăng số file ảnh.
- **Test sửa/thêm:** Unit test trong `docs/i18n-test.cjs` xác nhận mọi `TOPPINGS.*.short_en` và `LIQUIDS.*.short_en` không rỗng và ≤ 8 ký tự; check DOM trong `docs/browser-test.cjs` (`LANG=en` & `LANG=vi`) đo tràn và khớp nhãn.

### 2. `p22-en-recipe-names` *(Cao)* — Chuẩn hóa tên món tiếng Anh & xóa sạch dấu Việt sót trong catalog EN
- **File sửa:** [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js), [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) (`?v=`), [docs/i18n-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs).
- **Nội dung:** Áp dụng mục #1–#6 ở bảng B (`Iced Coffee`, `Sweet Milk Coffee`, `Peach Orange Tea`, `Mochi’s Salted Coffee`, `grad.drinkDefault`, `story.corgi.3`).
- **Tiêu chí xong đo được:** 0 ký tự dấu tiếng Việt trong toàn bộ bảng `en` và toàn bộ `*_en` của `recipes.js`; ở `vip5`, `layered`, `layeredZone`, `snack`, `endless` trên cả 3 khổ không còn gãy ngoặc đơn hay icon `💌` rớt lẻ dòng 2.
- **Test sửa/thêm:** Cập nhật assertion `bacXiu.name` ở [docs/i18n-test.cjs:127](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L127).

### 3. `p22-en-layout-wrap` *(Trung bình–Cao)* — Sửa 4 lỗi rớt dòng/dính chữ của bản EN ở Sổ công thức, Chi nhánh, Mystery desktop, Thử thách
- **File sửa:** [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css), [js/game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js), [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js), [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html) (`?v=`), [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs).
- **Nội dung:**
  1. `recipes4`: thu gọn padding ngang `.recipe-item .practice-small` và rút `book.shake` (thành `" + 🌀"` hoặc hạ nhẹ font/gap `.recipe-item .d`) để 5 món đầu (gồm `Matcha Cream`, `Layered Matcha Latte`) vừa 1 dòng tên và 1 dòng nguyên liệu trên cả 3 khổ.
  2. `branches10` ([js/game.js:8400](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8400)): đổi `•` thành `·` và bọc `t('shop.rent', ...)` bằng `<span class="nowrap">`.
  3. `mystery_1366x768`: thêm `#desktopDrink { display: block; margin-bottom: 4px; }` trong `style.css` và đổi `order.guess` → `"Mystery drink"`.
  4. `challengePlay` ([js/game.js:2376](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2376)): dùng mô tả loại màn (`t('challenge.' + st.type + '.desc')`) thay vì `st.desc` trên `#goalStrip` để bỏ lặp `(2 guests)` sau `0/2 drinks`.
- **Tiêu chí xong đo được:** Với `LANG=en` ở 3 khổ 320/390/1366: test 5 món đầu `recipesModal` trong `browser-test.cjs` đạt 1 dòng; `.branch-card .bd .nowrap` chỉ có 1 client rect; `#desktopExtras` nằm dưới `#desktopDrink` khi đơn là Mystery; `#goalStrip` của `challengePlay` vừa 1 dòng.
- **Test sửa/thêm:** Mở rộng `docs/browser-test.cjs` kiểm tra 3 điều kiện mới (`branches10` nowrap, `mystery` block heading, `challengePlay` 1 dòng) khi chạy với `LANG=en`.

### 4. `p22-en-terminology` *(Trung bình)* — Đồng bộ thuật ngữ & sửa câu vụng/jargon bản EN
- **File sửa:** [js/i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js), [js/recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js), [docs/i18n-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs).
- **Nội dung:** Áp dụng các mục #7–#28 ở bảng B (tách `Busy day` khỏi `Rush`, sửa `purple chips`/`±5 pp`/`tips`→`clues`, thống nhất `guests`, `Soulmate`, `Café`, `Decor`, `Helper Cat`, `Pastries`, `Mystery`, `Custom`, `trays`, `×3`, và tự nhiên hóa `Start Day {n}`, `Rent {n}🪙/day starts tomorrow`, `Check-in {day}/7`, `Condition:`, `last {n} days`, `at 3⭐`).
- **Tiêu chí xong đo được:** `node --test docs/i18n-test.cjs` (bao gồm `p18-limit`) PASS 100%; tìm trong bảng `en` và `*_en` ra 0 kết quả cho `purple chips`, `±5 pp`, `customers`, `Bestie`, `Riddle guests`, `Cat Helper`, `Décor`, `Tea Shop`.
- **Test sửa/thêm:** Cập nhật assertion `report.day2Preview` ở [docs/i18n-test.cjs:32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs#L32).

### 5. `p22-en-guard-tests` *(Trung bình)* — Khóa kiểm thử tự động chống lọt tiếng Việt & hồi quy bản EN
- **File sửa:** [docs/i18n-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/i18n-test.cjs), [docs/browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs).
- **Nội dung:**
  1. Trong `docs/i18n-test.cjs`: thêm test quét mọi giá trị bảng `en` và mọi `*_en` trong `recipes.js` cấm dấu tiếng Việt (`/[đĐăĂâÂêÊôÔơƠưƯạ-ỹàáãảèẻẽìíĩỉòóõỏùúũủỳýỵỷỹ]/u`, chỉ cho phép chữ `é` trong `café`/`Café`); thêm test whitelist các khóa `en === vi` để phát hiện khóa mới quên dịch.
  2. Trong `docs/browser-test.cjs`: khi `LANG=en`, quét `innerText` hiển thị trên DOM ở màn tiêu đề, ca chơi, báo cáo, nhập kho, cửa hàng, sổ công thức, cài đặt — fail ngay nếu thấy dấu tiếng Việt. Chạy đầy đủ `LANG=en` ở 3 khổ (320×568, 390×844, 1366×768).
- **Tiêu chí xong đo được:** `node --test docs/i18n-test.cjs` và `LANG=en node docs/browser-test.cjs` (3 khổ) đều PASS; cố tình chèn 1 từ tiếng Việt có dấu vào `en` hoặc DOM làm test FAIL tức thì.

---

## E. Những gì KHÔNG nên làm

1. **Không nhân đôi 10 file PNG bản tiếng Anh (`jar_*_en.png`, `tray_*_en.png`):** Làm tăng dung lượng gói Poki, phải sửa cơ chế kiểm tra asset trong [scripts/build-poki.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/scripts/build-poki.cjs), và không tái sử dụng được nếu sau này thêm ngôn ngữ thứ 3. Dùng 1 bộ ảnh nền nhãn trơn + text HTML/CSS là sạch nhất.
2. **Không gộp `tickets` (`🎟️`) và `stamps` (`🐾`) thành một từ:** Đây là hai loại đơn vị tách biệt (`🎟️` mua đồ Studio/màu Dự án; `🐾` tích lũy ở Hành trình mở nhãn ly). Bản tiếng Anh tách sẵn `tickets` và `stamps` là đúng; chỉ cần thống nhất viết thường `tickets` (trừ đầu câu).
3. **Không viết lại đại trà lời thoại nhân vật (`voice.*`), bưu thiếp (`letter.*`), hay Chuyện Tri kỷ (`tale.*`, `story.*`):** Ngoại trừ lỗi `Bạc Xỉu` ở `story.corgi.3`, phần truyện và thoại tiếng Anh hiện tại có giọng điệu rất tốt và cá tính riêng từng nhân vật — sửa tràn lan vừa rủi ro mất chất vừa vượt phạm vi giai đoạn 22.
4. **Không nới giới hạn từ của test `p18-limit`:** Tiếng Anh vốn dài hơn tiếng Việt, nên giữ nguyên trần từ là hàng rào quan trọng để giao diện 320×568 không bị tràn trở lại. Mọi phương án thay thế ở mục B đều đã nằm gọn trong trần p18.
5. **Không đổi kích thước `.game-frame`, không thiết kế lại bảng phụ desktop, và không động vào logic kinh tế/lịch mở khóa (`PACE`, `SALE`, `forecastStock`):** Mọi lỗi bố cục bản EN đều xử lý gọn bằng rút chuỗi + vài dòng CSS cục bộ.
6. **Không dán miếng vá CSS đè lên ảnh PNG còn nguyên chữ Việt:** Dải nhãn trên bình có độ cong nhẹ; đè nền CSS lên ảnh cũ dễ lộ rìa chữ cũ khi co giãn ở 320×568 / DPR cao. Xóa chữ trực tiếp trên 12 file PNG nguồn rồi phủ chữ HTML sẽ sắc nét ở mọi tỷ lệ.

---

## Khảo sát lần 20 · Giai đoạn 23: rà soát toàn bộ chức năng, tinh gọn cho người mới, 2027-01-02

Lệnh: `agy -p "$(cat docs/agent/agy-tinhgon.txt)" < /dev/null` — nhánh `nguoi-moi-onboarding`, commit 49df5e7. Câu hỏi ở [agy-tinhgon.txt](agy-tinhgon.txt). Gemini tự đọc code, tài liệu và ảnh trong workspace.

Dưới đây là đánh giá phản biện độc lập với mục tiêu **tinh gọn trải nghiệm cho người mới trên Poki** (không đọc chữ, nhiều người chơi nhỏ tuổi, màn hình 320×568 hoặc desktop, dễ thoát sau 1–2 phút).

> **Số đo nền đọc trực tiếp từ mã nguồn:** toàn bộ game hiện có **1.392 khóa chuỗi i18n** = **8.841 từ tiếng Việt / 6.900 từ tiếng Anh** ([i18n.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/i18n.js)), cộng thêm **1.383 từ Việt / 1.186 từ Anh** trong dữ liệu món/khách ([recipes.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js)) — tổng cộng **~10.224 từ tiếng Việt (~8.086 từ tiếng Anh)**. Có **41 cờ hướng dẫn** trong [coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L8-L62) (**23 coach mark đang bật**, 18 đã tắt `enabled: false`). Kết quả chạy công cụ đo hiện tại: `journey-balance.cjs` PASS (chênh XP 7,68%), `economy.cjs` (career 492 xu/phút, endless 418 xu/phút), `audit.cjs` PASS (354.966 đơn).

---

## 1. Kiểm kê toàn bộ chức năng người chơi nhìn thấy

*(Lịch mở khóa bên dưới tính theo hồ sơ mới `pace = 'v2'` tại [game.js:655-668](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L655-L668) và [game.js:969-1040](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L969-L1040). Ước lượng số chữ là phần người chơi phải đọc để hiểu luật/cách dùng lần đầu, tính theo tiếng Việt trong `i18n.js` và `recipes.js`.)*

| # | Hệ thống / Chức năng | Mở khóa (code) | Màn hình / Nút xuất hiện | Khái niệm / Tiền tệ / Thanh tiến độ thêm vào | Ước lượng chữ phải đọc |
|---|---|---|---|---|---|
| 1 | **Rót nước, tách tầng & vùng PERFECT** | Ngày 1 ([game.js:4695](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4695)) | Quầy pha (`#cupCanvas`, `#liquidsRow`) | Giữ để rót, vạch %, vùng chuẩn, tỷ trọng tách tầng | ~15–25 từ (chủ yếu trực quan) |
| 2 | **Đá viên & 4 Topping** | Ngày 1 ([recipes.js:59-65](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L59-L65)) | Khay dưới (`#toppingsRow`) | Đá ∞ (muỗng 3 viên) vs Topping có giới hạn số lượng | ~15 từ |
| 3 | **Lắc ly (Shake ×3)** | Ngày 1, khách 4 ([game.js:2905](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2905)) | Nút `#btnShake` (3 chấm) | Phải lắc 3 lần nếu đơn yêu cầu | ~12 từ |
| 4 | **Chấm điểm 3 trạm, 1–3⭐ & 💎 Hoàn Mỹ** | Ngày 1 ([game.js:5227-5365](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5227-L5365)) | Phiếu đơn (`#cupReport`) | Điểm 50/25/25, 1–3⭐, nhãn 100/100 | ~20–35 từ |
| 5 | **Pha lại (đổ bỏ) & Báo hết hàng** | Ngày 1 ([index.html:330-335](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L330-L335)) | `#btnTrash`, `#btnOutOfStock` | Mất nguyên liệu đã rót; từ chối khách khi thiếu vị | ~25–35 từ |
| 6 | **Khay bình 2 trang (Tray pager)** | Khi có ≥6 vị ([game.js:7612](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7612)) | `#liquidTrayPager` | Chuyển trang 1/2 (hoặc phím `[ ]`) | ~15 từ |
| 7 | **Khách thú & mở khóa khách hiếm** | Ngày 1 (4 khách); 15/35/65⭐ mở thêm 3 khách ([recipes.js:67-153](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L67-L153)) | Quầy (`#customerBox`), Sổ khách | 7 nhân vật, sở thích riêng, hệ số boa/kiên nhẫn | ~20–40 từ/khách |
| 8 | **Kiên nhẫn, bỏ về & Chế độ Thư giãn (Cozy)** | Ngày 1 (không bỏ về ngày 1: [game.js:7555](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7555)); gợi ý Cozy ngày 2–5 ([game.js:5910](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5910)) | Thanh `#patienceBar`, `#btnToggleCozy`, `#dayCozyHint` | 1 thanh tiến độ ngược; thưởng nhanh vs tắt đồng hồ | ~35–50 từ |
| 9 | **Combo & FEVER** | Ngày 1 ([game.js:2618, 5395](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2618)) | `#comboPill` | 3 ly 3⭐ liên tiếp → boa ×1.6 | ~15 từ |
| 10 | **Xu (🪙), Sao uy tín (⭐) & Hạng quán F–S** | Ngày 1 ([recipes.js:354-361](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L354-L361)) | HUD (`#coinText`, `#starText`), `#rankSummaryCard` | **2 loại tiền tệ/điểm** + **1 thanh tiến độ** hạng F→S (+0%..+20% giá) | ~40–60 từ |
| 11 | **Nhập kho buổi sáng (FIFO, HSD, Giỏ nháp, Cứu trợ)** | Ngày 2 ([game.js:1104, 1827](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1827)) | `#restockModal`, `#btnQuickRestock`, `#btnRestockHelp` | HSD 3 ngày (bình) / 1 ngày (topping, bánh), FIFO, bước mua, giỏ nháp, cứu trợ; 7–14 thanh kho | ~140–220 từ (`stock.*` = 323 từ) |
| 12 | **Dự báo & Thanh trượt ngân sách** | Ngày 4 ([game.js:658, 1628](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1628)) | `#btnForecast` → `#forecastModal` | Bảng tồn/cần/mua 4 cột + thanh trượt ngân sách + 2 coach | ~100–130 từ (`plan.*` = 123 từ) |
| 13 | **Độ bền máy & Sửa máy** | Tụt 6%/ly từ Ngày 1 ([game.js:5404](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5404)); hiện khi <70% (~sáng Ngày 3, [game.js:1916](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1916)) | `#restockMaintBox`, tab Thiết bị | **1 thanh độ bền 0–100%**; hẹp vùng PERFECT khi mòn | ~45–65 từ |
| 14 | **Cửa hàng — Vị mới (4 vị)** | Ngày 2 (Dâu), 4/12⭐ (Đào Cam), 9/30⭐ (Khoai Môn), 12/45⭐ (Soda) ([game.js:665-668](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L665-L668)) | `#btnShop` → tab Vị | Mua mở khóa vĩnh viễn + tặng 4 ly đầu | ~30 từ |
| 15 | **Cửa hàng — Thiết bị (5 món × 5 cấp, gồm Bậc Thầy Lv.12)** | Ngày 3 ([game.js:658, 8120](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8120)); cấp 4–5 khóa tới Lv.12 ([barista-xp.js:5](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L5)) | Shop → tab Thiết bị | 5 chỉ số nâng cấp + khái niệm cấp Bậc Thầy | ~90–140 từ |
| 16 | **Mèo Phụ Bếp (Helper Cat)** | Ngày 10 ([game.js:666, 4073](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L666)) | Shop → Thiết bị, `#helperBadge` | Tự thêm đá/topping + **lương ngày trừ cuối ca** (14–68🪙) | ~45–60 từ |
| 17 | **Cửa hàng — Trang trí thường (5 món)** | Ngày 4 ([game.js:658, 8285](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8285)) | Shop → tab Trang trí | +10%..20% boa, Mèo Thần Tài +40🪙/ngày, vẽ lên quầy | ~35 từ |
| 18 | **Mẫu ly (Cup Skins — 5 mẫu)** | Ngày 12 hoặc 45⭐ ([game.js:666, 8315](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8315)) | Shop → tab Trang trí | Đổi nắp/ly + % giá bán & % boa | ~45 từ |
| 19 | **Decor Studio (6 bộ × 6 khe = 36 món)** | Ngày 14 hoặc 55⭐ ([game.js:666, 8185](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8185), [decor-studio.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/decor-studio.js)) | Shop → tab Trang trí | 6 khe phối đồ, **2 loại tiền** (Xu cho 4 khe, **Tem 🎟️** cho Đèn/Linh vật), **set bonus 4/6 (+8% XP)** | ~110–160 từ |
| 20 | **Chi nhánh (3 quán) & Tiền thuê + cơ chế riêng** | Tiền thuê từ Ngày 3 ([game.js:959](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L959)); tab Chi nhánh Ngày 5 ([game.js:658](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L658)) | Shop → tab Chi nhánh, `#daySummary` | Thuê 22/48/82🪙, giá ×1.25/×1.55, Sân Vườn (+15% bánh/+5% thời tiết), Rooftop (3 tầng + Giờ Vàng +20%) | ~90–130 từ |
| 21 | **Thời tiết (4 kiểu)** | Ngày 3 ([game.js:658, 750](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L750)) | Nhập kho, `#dayText`, `#dayBuffBar` | Đổi xác suất đá/vị + thưởng giá/boa theo ngày | ~50–70 từ |
| 22 | **Đơn tùy chỉnh (Khách dặn riêng)** | Ngày 3 ([game.js:658, 2792](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2792)) | Phiếu đơn (chip tím, gạch bỏ) | Khác công thức gốc (thêm/bớt đá, thêm/bớt/đổi topping) | ~25–35 từ |
| 23 | **Khách VIP & Ngày Cao Điểm (Rush Day)** | Ngày 5 ([game.js:658, 2911](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2911)) | Phiếu đơn (VIP ×1.8), Nhập kho (mỗi 5 ngày) | Kiên nhẫn ngắn hơn, giá ×1.8, boa ×2; ngày bội số 5 đông khách | ~50–70 từ |
| 24 | **Bánh ngọt bán kèm (3 loại)** | Ngày 7 ([game.js:658, 833, 2117](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L833)) | Nhập kho, `#snackTrayBar` | Nhập kho riêng (HSD 1 ngày), bấm khay bánh trước khi giao, có thể đem tặng khách | ~55–75 từ |
| 25 | **Quảng bá / Marketing (3 gói)** | Ngày 8 & ví ≥45🪙 ([game.js:658, 1945](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1945)) | Nhập kho (4 thẻ), `#dayBuffBar` | Trả tiền trước mỗi sáng để tăng khách/VIP/giá/boa 1 ngày | ~70–95 từ |
| 26 | **Món Pha trộn (Custom Mix)** | Ngày 8 ([game.js:658, 2635, 2953](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2953)) | Phiếu đơn (`MIX`) | Công thức sinh ngẫu nhiên 2 vị ngoài Sổ công thức | ~25–35 từ |
| 27 | **Khách Ẩn Ý (Mystery Riddle)** | Ngày 10 ([game.js:658, 2943, 4129](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4129)) | Phiếu đơn (ẩn chip, nút Gợi ý `-5🪙`) | Đọc câu đố chữ đoán vị/đá/topping/lắc; tự đoán +15🪙 | ~60–90 từ/lần đọc đố |
| 28 | **Nhà Phê Bình (Food Critic & Hot Trend)** | Ngày 13 ([game.js:658, 2948, 5450](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5450)) | Phiếu đơn, `#dayBuffBar` | Đạt 3⭐ → +25🪙, +3⭐ & kích hoạt **Cơn sốt +30%** ngày sau | ~50–65 từ |
| 29 | **Sổ công thức (29 món)** | Ngày 1 ([game.js:8430](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8430)) | `#btnRecipes` → tab Công thức | 4 phân loại món (Thường, Signature, Bạn thân, 3 tầng) | ~30 từ |
| 30 | **Lab R&D Công thức bí mật (6 Signature)** | Ngày 6 ([game.js:658, 8466](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8466)) | `#btnRecipes` → tab `🧪 R&D` | Chọn 2 vị thử nghiệm (80🪙, sai hoàn 50%), gợi ý icon | ~70–100 từ (`lab.*` = 155 từ) |
| 31 | **Tình bạn 5 bậc, Tặng quà, Công thức riêng, Linh vật** | Từ Ngày 1 (xem tab Khách quen); Tặng quà ở 10❤️; Món riêng 25❤️; Linh vật 50❤️ ([friendship.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js)) | `#btnRecipes` → tab Khách quen, `#dayFriends`, `#soulmateMascotRack` | **Tiền tệ/điểm Tim ❤️ (0–99)** × 7 khách, 5 bậc, tặng 80🪙 hoặc bánh (1 lần/ngày), 28 đoạn truyện (`story.*` = 520 từ) | ~120–180 từ (chưa tính truyện) |
| 32 | **Nhiệm vụ trong ca (3 nhiệm vụ/ca)** | Ngày 1 ([game.js:229-294](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L229-L294)) | `#btnQuests` → tab Ca này, `#desktopQuests` | **3 thanh tiến độ** thưởng Xu + Sao + 25 XP | ~45–60 từ |
| 33 | **Barista XP, Cấp Lv.1–50, Danh hiệu & Tia rót** | Ngày 1 ([barista-xp.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js), [game.js:559](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L559)) | `#baristaXpCard`, `#dayLevelNotice` | **Điểm XP + 1 thanh tiến độ Lv.1–50**, 6 danh hiệu, 4 tia rót, 14 mốc mở khóa | ~60–90 từ (`rank.*` = 260 từ) |
| 34 | **Thanh Mục tiêu gợi ý (Next-Goal Director)** | Ngày 1 thụ động; Ngày 2 bấm được ([goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js), [game.js:2338](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2338)) | `#goalStrip`, `#btnDayNextGoal`, `#desktopGoal` | **1 thanh tiến độ động** chuyển qua 15+ loại mục tiêu khác nhau | ~20–30 từ/lần (`goal.*` = 380 từ) |
| 35 | **Meta ngày thật: Điểm danh 7 ngày, 3 Nhiệm vụ ngày, Tem 🎟️, Đổi Xu→Tem** | Ngày 2 (Điểm danh/Nhiệm vụ/Ví Tem: [game.js:662, 8706](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L662)); Đổi Xu→Tem Ngày 14 ([game.js:495](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L495)) | `#startToday`, `#dayComeback`, `#btnQuests` → tab Hôm nay | **Tiền tệ Tem Barista 🎟️**, chuỗi 7 ngày, **3 thanh tiến độ ngày thật**, hạn mức đổi 2 lần/ngày (+ vô hạn sau Lv.50) | ~130–180 từ (`daily.*` + `today.*` = 204 từ) |
| 36 | **Món Hot Hôm Nay (+30% giá)** | Ngày 2 ([game.js:2585](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2585)) | `#startToday`, `#desktopHot`, phiếu đơn (`🔥`) | 1 món thường tăng 30% giá theo ngày thật | ~20 từ |
| 37 | **Báo cáo cuối ngày & Lịch sử đánh giá khách** | Cuối Ngày 1 ([game.js:5664, 5829](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5829)) | `#dayModal`, `#dayReviewsModal` | Thu/Chi/Lãi, chi tiết 10+ dòng, đánh giá từng ly | ~80–150 từ (`report.*` = 252 từ) |
| 38 | **Sổ quán — 5 tab cơ bản (Tuần, Huy hiệu, Bưu thiếp+Mời, Thống kê, Màu tường)** | Ngày 4 ([game.js:658](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L658), [journal.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal.js), [journal-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js)) | `#btnStartJournal`, `#btnQuestJournal`, `#btnDayJournal` | **1 thanh Sự kiện tuần** (7 ngày game), **12 thanh Huy hiệu**, **7 Bưu thiếp** + Mời 70🪙 + Pity 3 ngày, bảng lãi/lỗ 7/14/30 ca + telemetry, 5 Màu tường miễn phí | ~300–450 từ (`week+badge+invite+stats+theme+letter` = 720 từ) |
| 39 | **Chế độ Luyện pha (Practice)** | Ngày 3 ([game.js:658, 3239](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3239)) | `#btnModes` → `#btnPractice`, và nút Luyện trong Sổ công thức | Không tốn kho, không tính giờ, giữ nguyên ca dở | ~40–60 từ |
| 40 | **Đua Điểm (Endless Rush)** | Ngày 6 ([game.js:658, 3703](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3703)) | `#btnModes` → `#btnStartEndless` | 3 mạng ❤️❤️❤️, không tốn kho, 65% tiền + thưởng mốc 5/10/20, kỷ lục | ~60–80 từ (`rush.*` = 95 từ) |
| 41 | **Thử Thách 30 màn & Thử thách Hằng ngày** | Ngày 9 ([game.js:658, 3346](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3346), [challenges.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/challenges.js)) | `#btnModes` → `#btnStartChallenges`, `#startToday`, Quests → Hôm nay | **Điểm Sao Thử Thách (0–90⭐)** riêng biệt, 6 biến thể luật, 1 đề ngày thật | ~120–160 từ (`challenge.*` + `dailyc.*` = 232 từ) |
| 42 | **Hành trình (Journey) & Nhãn ly** | Barista Lv.15 hoặc 1 Tri kỷ ([journey.js:24, 41](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journey.js#L24)) | Sổ quán → tab Hành trình, `#journeyPin`, `#btnSwapGoal`, `#dayJourney` | **Điểm Dấu 🐾 (`stamps`)**, chọn 1/3 thẻ mục tiêu dài hạn, nút ghim/đổi `⇄` trên HUD, mỗi 4 dấu = 1 nhãn ly `#1..N` | ~110–150 từ (`trip.*` = 158 từ) |
| 43 | **Ca chủ đề (Workshop — 5 chuỗi × 4 vòng)** | Lv.20, 30, 35, 40, 45 ([workshop.js:6-49](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L6-L49)) | Sổ quán → tab Ca chủ đề, `#dayWorkshop`, trưng bày quầy | Trắc nghiệm 3 chọn 1 + pha biến thể (3 tầng đổi thứ tự / thêm topping / chọn tốc độ), ký tên trang công thức, chơi lại | ~200–350 từ (`ws.*` = 531 từ) |
| 44 | **Dự án trang trí tường (Projects — 4 khu × 3 bước)** | Lv.25 hoặc Full Shop/Studio ([projects.js:7, 134](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L7)) | Sổ quán → tab Dự án, `#dayProject`, `#projWallSvg`, `#projectShowcase` | Tiêu 320.000🪙 (15k/25k/40k), khóa theo điều kiện + **chờ 2–3 ca**, mua màu bằng **3 Tem 🎟️**, chế độ Xem trước | ~180–260 từ (`proj.*` = 293 từ) |
| 45 | **Truyện Tri kỷ (Tales — 7 khách × 3 chương)** | 50❤️ + Lv.1 / Lv.25 / Lv.32 ([tales.js:23, 30](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/tales.js#L23)) | Sổ quán → tab Tri kỷ, `#dayTale`, `#taleCounter`, `#taleCloth` | Chọn phong cách, tiến độ 3 ca + nhiệm vụ phụ, mời khách phụ, đơn pha riêng, ảnh kỷ niệm + khăn quầy | ~250–400 từ (`tale.*` = 915 từ) |
| 46 | **Tốt nghiệp Barista (Graduation Lv.40–50)** | Xem trước Lv.40, đầy đủ Lv.45–50 ([graduation.js:4-10](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L4-L10)) | Tab Hành trình, `#dayGraduation`, `#gradTrophy`, `#gradSignboard` | 5 bậc lễ tốt nghiệp, chọn Món Đại Diện & Khách Đồng Hành, bảng hiệu & cúp quầy, lượt ghé thăm danh dự sau Lv.50 | ~180–260 từ (`grad.*` = 409 từ) |
| 47 | **Quảng cáo thưởng & Thương mại** | Từ Ngày 2 ([game.js:9646-9653](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L9646-L9653)) | Báo cáo ngày (+boa), Shop (Tài trợ), Đua Điểm (Hồi sinh), giữa các lượt Đua | 3 điểm thưởng QC + commercial break | ~20 từ |
| 48 | **Hướng dẫn, Cài đặt, Sao lưu BP3 & Desktop panels** | Ngày 1 (bàn tay, Cài đặt, desktop panel); Ngày 2+ (coach, backup) ([index.html:18-45, 760-850](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L760-L850)) | `#settingsModal`, `#helpModal`, `#coachBubble`, `#desktopLeft/Right` | 6 bước Cách chơi, 23 coach mark bật, thông số kỹ thuật lưu trữ, xuất/nhập mã BP3 | ~250–400 từ (`help+save+coach+settings` = 736 từ) |

**Tổng cộng:** **48 nhóm chức năng hiển thị** trên một game web casual mà vòng pha chế cốt lõi chỉ gồm 3 thao tác (rót – chạm topping – lắc).

---

## 2. Đánh giá từng chức năng & Phân loại tinh gọn

### Chẩn đoán lớn nhất: Trùng vai trò nghiêm trọng ở 3 cụm hệ thống
1. **Cụm "Thanh tiến độ dài hạn / Nhiệm vụ" (9 hệ thống chồng chéo!):** Nhiệm vụ ca (`game.js`), Hạng quán F–S (`recipes.js`), Barista XP Lv.1–50 (`barista-xp.js`), Nhiệm vụ ngày thật (`daily-meta.js`), Sự kiện Tuần 7 ngày (`journal.js`), 12 Huy hiệu (`journal.js`), Hành trình (`journey.js`), Thử thách 30 màn (`challenges.js`), Tốt nghiệp (`graduation.js`). Người chơi không hiểu tại sao pha 1 ly lại nhảy cùng lúc **Sao quán, XP cá nhân, Tim khách, Tiến độ Nhiệm vụ ca, Tiến độ Nhiệm vụ ngày, Tiến độ Sự kiện tuần, Tiến độ Huy hiệu, Tiến độ Hành trình và Tiến độ Tri kỷ**.
2. **Cụm "Trang trí quán" (6 hệ thống tách rời!):** 5 Trang trí thường (`DECORS`), 5 Mẫu ly (`CUP_SKINS`), 5 Màu tường miễn phí (`journal.themes`), 36 món Decor Studio (`decor-studio.js`), 4 Dự án tường (`projects.js`), cộng vật trưng bày từ Tri kỷ / Ca chủ đề / Tốt nghiệp — nằm rải rác giữa **Shop** và **3–4 tab khác nhau trong Sổ quán**.
3. **Cụm "Quản lý kho/vận hành nặng kiểu tycoon" (4 lớp chồng lên nhau từ Ngày 2–4):** Nhập kho thủ công FIFO + HSD 2 kiểu (3 ngày / 1 ngày) + Giỏ nháp + Dự báo/Thanh trượt ngân sách + Độ bền máy tụt 6%/ly. Với người mới Poki, đây là "bức tường kế toán" xuất hiện ngay sau 90 giây chơi vui vẻ ở Ngày 1. *(Phán đoán: đây là điểm rớt lớn nhất giữa Ngày 1 và Ngày 3.)*

### Bảng phân loại chi tiết

| Nhóm / Chức năng | (a) Cần cho vòng lõi? | (b) Hấp dẫn người mới hay lâu năm? | (c) Trùng vai trò với hệ thống nào? | Quyết định | Lý do ngắn gọn |
|---|---|---|---|---|---|
| 1–4. Rót tách tầng, Đá/Topping, Lắc, Chấm điểm 1–3⭐ | **Có** | Cả hai (điểm sáng #1) | Không | **GIỮ NGUYÊN** | Lõi chơi mượt, cảm giác rót vật lý tốt. |
| 5. Pha lại & Báo hết hàng | **Có** (khi có kho) | Cần thiết cơ bản | Không | **GIỮ NGUYÊN** | An toàn khỏi kẹt đơn. |
| 6. Khay bình 2 trang | **Có** (khi >5 vị) | Trung tính | Không | **GIỮ NGUYÊN** | Chỉ xuất hiện khi đã mua vị thứ 6. |
| 7. Khách thú (7 nhân vật) | **Có** | Rất hấp dẫn người mới | Không | **GIỮ NGUYÊN** | Tạo bản sắc game dễ thương, dễ nhớ. |
| 8. Kiên nhẫn/Bỏ về + Cozy Mode | **Có** | Người mới dễ áp lực | Không | **GIỮ NGUYÊN** | Đã có bảo vệ Ngày 1 (`gentleDay`) và gợi ý Cozy. |
| 9. Combo & FEVER | **Có** | Rất hấp dẫn người mới | Không | **GIỮ NGUYÊN** | Nhịp thưởng ngắn trực tiếp trong vòng lõi. |
| 10. Xu (🪙), Sao (⭐) & Hạng quán F–S | **Có** (Xu, Sao) | Hấp dẫn người mới | Hạng F–S trùng vai trò với **Barista XP** | **GIỮ Xu & Sao; GỘP Hạng quán & Barista XP** *(xem dưới)* | Người mới không phân biệt được "Hạng C" vs "Barista Lv.6". |
| 11. Nhập kho buổi sáng (FIFO, HSD, Nhập gợi ý) | Bán phần | **Gây ngại cho người mới** | Trùng phần lớn với Dự báo | **GỘP / ĐƠN GIẢN HÓA UI** (mặc định 1 chạm "Nhập nhanh" tới hết Ngày 4, ẩn chi tiết FIFO/HSD sau nút phụ) | Ngày 2–3 hiện vẫn quá nhiều số (`4.0/12`, giỏ hàng, ví, thuê). |
| 12. Dự báo & Thanh trượt ngân sách (`#forecastModal`) | **Không** | Chỉ người chơi thích tối ưu | Trùng trực tiếp với nút **Nhập theo gợi ý** (`createQuickRestockCard`) | **ẨN/DỜI MUỘN HƠN** (từ Ngày 4 → **Ngày 8** hoặc ẩn thành nút phụ trong mục "Tự chọn") | Đã có 1 chạm Nhập gợi ý rồi; modal Dự báo thêm 123 từ + 2 coach mark (`forecast`, `budget_slider`) quá sớm ở Ngày 4. |
| 13. Độ bền máy & Sửa máy (`machineDurability`) | **Không** | **Gây khó chịu cho người mới** | Là phí vận hành phụ, trùng với Tiền thuê | **ẨN/DỜI MUỘN HƠN** (chỉ bắt đầu mòn từ **Ngày 6** hoặc **BỎ** ở người mới) | Hiện mòn 6%/ly từ Ngày 1 nên **sáng Ngày 3 đã tụt ~52%** và bật Coach sửa máy! Quá sớm, làm loãng niềm vui mua nâng cấp. |
| 14–15. Shop: Vị mới & Thiết bị (cấp 1–3) | **Có** | Rất hấp dẫn người mới | Không | **GIỮ NGUYÊN** (nhưng **ẩn 2 chấm Master 🔒** ở tab Thiết bị cho tới khi đạt Lv.10–12) | Xem `shop3_320x568.png`: hiện khóa Lv.12 ngay Ngày 3 gây nhiễu không cần thiết. |
| 16. Mèo Phụ Bếp | Không (QoL) | Hấp dẫn giữa game | Không | **GIỮ NGUYÊN** (mở Ngày 10 là hợp lý) | Mục tiêu rất dễ hiểu ("mèo làm hộ"). |
| 17–18. Trang trí thường (5 món) & Mẫu ly (5 mẫu) | Không (meta) | Hấp dẫn người mới/giữa game | Trùng nhóm trang trí với Màu tường & Studio | **GIỮ NGUYÊN** (mở Ngày 4 & 12 hợp lý) | Trực quan ngay trên quầy/ly. |
| 19. Decor Studio (36 món, 2 tiền tệ, set +8% XP) | Không | Lâu năm | Trùng vai trò trang trí với `DECORS`, `themes`, `projects` | **GIỮ & DỜI NHẸ** (giữ mốc Ngày 14 / 55⭐, nhưng **ẩn mọi nhắc tới Tem 🎟️ trước khi mở Studio**) | Hiện người mới thấy Tem từ Ngày 2 (`quests4`, `custom2`) dù không tiêu được trong 12 ngày game. |
| 20. Chi nhánh (3 quán) & Tiền thuê | **Có** (đích lớn) | Rất hấp dẫn | Không | **GIỮ NGUYÊN** | Đích tiến triển rõ ràng nhất của game. |
| 21. Thời tiết | Không | Khá hấp dẫn (dễ hiểu) | Không | **GIỮ NGUYÊN** (Ngày 3–4 ổn) | Rất trực quan bằng icon ☀️🔥🌧️🎉. |
| 22. Đơn tùy chỉnh (chip tím) | **Có** (đa dạng lõi) | Khá tốt | Không | **GIỮ NGUYÊN** (nhưng nên dời từ **Ngày 3 → Ngày 4** để Ngày 3 đỡ dội) | Đổi đá/topping giữ lõi đỡ lặp. |
| 23. Khách VIP & Ngày Cao Điểm | **Có** (nhịp cao trào) | Hấp dẫn | Không | **GIỮ NGUYÊN** (Ngày 5 hợp lý) | Tạo đỉnh cảm xúc rõ ràng. |
| 24. Bánh ngọt bán kèm | Không | Giữa game | Trùng vai trò với Topping (chạm thêm vào khay) + tăng việc nhập kho | **GIỮ NGUYÊN** (mở Ngày 7 hợp lý, đã gọn) | Không xuất hiện nếu chưa nhập bánh. |
| 25. Quảng bá / Marketing | Không | Giữa game | Trùng nhẹ với Thời tiết / Rush Day | **ẨN/DỜI MUỘN HƠN** (Ngày 8 → **Ngày 10** hoặc giữ trong mục gập) | Thêm 4 thẻ chữ vào modal Nhập kho. |
| 26. Món Pha trộn (Custom Mix) | Không | Giữa game | Trùng nhẹ với Đơn tùy chỉnh | **GIỮ NGUYÊN** (Ngày 8 hợp lý) | Tận dụng vật lý hòa màu. |
| 27. Khách Ẩn Ý (Mystery Riddle) | Không | **Khó với người mới/trẻ em/không đọc chữ** | Không | **ẨN/DỜI MUỘN HƠN** (dời khỏi Ngày 10 vì đụng Rush Day → **Ngày 11–12**; không xuất hiện vào ngày bội số 5) | Xem `mystery_320x568.png`: gặp ngay giữa Rush Day 8 khách buộc đọc 15–20 chữ tiếng Anh/Việt dưới áp lực thời gian. |
| 28. Nhà Phê Bình (Critic) | Không | Giữa–lâu năm | Trùng vai trò với VIP (khách đặc biệt trả cao) | **GIỮ NGUYÊN** (Ngày 13 đã đủ muộn) | Tạo mục tiêu ngắn gọn cuối giai đoạn đầu. |
| 29. Sổ công thức | **Có** | Cần thiết | Không | **GIỮ NGUYÊN** | Tra cứu đơn giản. |
| 30. Lab R&D (6 Signature) | Không | Khá hấp dẫn | Không | **GIỮ NGUYÊN** (Ngày 6 ổn) | Mini-game ghép vị trực quan, ít chữ. |
| 31. Tình bạn 5 bậc + Tặng quà + Món riêng | Không (meta lõi) | Hấp dẫn | **Trùng vai trò** với **Bưu thiếp** (`journal.cards`) & **Truyện Tri kỷ** (`tales`) | **GỘP Bưu thiếp vào tab Khách quen** (1 nơi duy nhất xem Tim + Thư + Mời khách + Quà) | Hiện mỗi khách bị chia 3 chỗ: Tab Khách quen (Tim+Quà), Sổ quán→Bưu thiếp (Thư+Mời), Sổ quán→Tri kỷ (Truyện 3 chương). |
| 32. Nhiệm vụ trong ca (3 nhiệm vụ) | Không (dẫn nhịp) | Hấp dẫn nếu gọn | Trùng với Nhiệm vụ ngày thật & Sự kiện tuần | **GIỮ NGUYÊN** (gọn hơn: ẩn 2 thẻ Rank/XP ra khỏi trên đầu danh sách nhiệm vụ) | Cho mục tiêu rõ ngay trong ca. |
| 33. Barista XP & Lv.1–50 | Không | Chỉ rõ ích lợi từ Lv.6–12+ | **Trùng trực tiếp với Hạng quán F–S** ở 15 phút đầu | **ẨN/DỜI MUỘN HƠN** (ẩn thẻ `#baristaXpCard` và chữ `Lv.1` trên Start Screen cho tới khi đạt **Hạng D / Ngày 5** hoặc **Lv.3**, vẫn tích XP ngầm) | Xem `quests4_320x568.png`: Rank C và Barista Lv.1 nằm chồng lên nhau cùng lúc làm người mới bối rối. |
| 34. Thanh Mục tiêu gợi ý (`#goalStrip`) | **Có** (dẫn đường) | Rất hữu ích nếu chỉ trỏ 1 việc | Đang bị nhảy sang `🎟️ Có quà hôm nay` từ Ngày 2 | **GIỮ & SỬA ƯU TIÊN** (bỏ ưu tiên `daily_meta` trước Ngày 5; ưu tiên mục tiêu chơi lõi: Vị mới → Thiết bị → Chi nhánh) | Xem `custom2_320x568.png`: thanh mục tiêu kêu bấm nhận quà Tem thay vì dẫn phát triển quán. |
| 35. Meta ngày thật (Điểm danh, Nhiệm vụ ngày, Tem 🎟️, Đổi Tem) | Không | **Gây quá tải ở Ngày 2**, hữu ích cho D1+ | Trùng với Nhiệm vụ ca & Báo cáo ngày | **GỘP & DỜI**: Điểm danh chỉ thưởng **Xu** ở 3 ngày đầu (không hiện Ví Tem 🎟️ & tab "Hôm nay" cho tới **Ngày 5** hoặc khi quay lại ngày thật thứ 2) | Phiên đầu 5–10 phút trên Poki không cần hệ thống "nhiệm vụ ngày thực YYYY-MM-DD" hay tiền tệ Tem chưa tiêu được. |
| 36. Món Hot Hôm Nay | Không | Nhẹ, dễ hiểu | Trùng nhẹ với Hot Trend (Critic) | **GIỮ** nhưng **ẩn trên Start Screen Ngày 2–3** (chỉ hiện icon `🔥` +30% trên phiếu đơn) | Giảm 1 dòng chữ khỏi màn tiêu đề. |
| 37. Báo cáo cuối ngày & Reviews | **Có** | Cần thiết, nhưng đang **quá dày** | Hộp `dayComeback`, `dayUnlockNote`, `dayUnlockNews`, `btnDayNextGoal` đang lặp ý nhau | **GỘP** các dải thông báo trên `#dayModal` còn tối đa **1 dòng gợi ý** (xem `report2_320x568.png`) | Hiện Ngày 2 có tới 4 dải báo "Ngày mai / Hôm nay" xếp chồng nhau. |
| 38. Sổ quán 5 tab (Tuần, Huy hiệu, Bưu thiếp, Thống kê, Màu tường) | Không | **Chỉ hợp người chơi trung/lâu năm** | Bưu thiếp trùng Khách quen; Màu tường trùng Shop→Trang trí; Tuần trùng Nhiệm vụ | **GỘP + DỜI**: Dời Sổ quán từ Ngày 4 → **Ngày 6–7**; giữ Màu tường gắn gần Shop, Bưu thiếp gắn Khách quen; ẩn bảng Telemetry (`renderTelemetrySummary`) sau `?debug=1` | Hiện Ngày 4 mở 1 phát 5 tab (~720 từ), trong đó bảng thống kê còn hiện cả "số ngày kẹt 5/6 bưu thiếp" (ngôn ngữ dev/analytics!). |
| 39. Chế độ Luyện pha | Không | Ít người mới cần (vòng lõi đã có bàn tay chỉ dẫn) | Trùng nút ở 2 nơi (Modes + từng dòng Sổ công thức) | **GỘP** (chỉ giữ 1 lối vào trong Sổ công thức hoặc ẩn khỏi `Modes` tới Ngày 6) | Giảm số nút/chế độ ở Ngày 3. |
| 40. Đua Điểm (Endless Rush) | Không | Rất hợp khán giả Poki thích điểm cao | Không | **GIỮ NGUYÊN** (Ngày 5–6 hợp lý) | Chế độ arcade ngắn gọn, phù hợp Poki. |
| 41. Thử Thách 30 màn + Thử thách ngày | Không | Trung–lâu năm | Tạo thêm loại **Sao 0/90⭐** trùng ký hiệu với Sao quán | **ẨN/DỜI MUỘN HƠN** (Ngày 9 → **Ngày 12** hoặc sau Chi nhánh 2; bỏ thẻ Thử thách ngày trên Start Screen) | 30 màn × 6 biến thể là nội dung mid/late game. |
| 42. Hành trình (Journey, Dấu 🐾, Nhãn ly, nút `⇄`) | Không | Chỉ người chơi rất lâu năm (Lv.15+) | **Trùng mạnh** với Nhiệm vụ ca + Huy hiệu + Next Goal (`goals.js`) | **ẨN/DỜI MUỘN HƠN** (giữ sau Lv.20+ như cũ, **không thêm nút `⇄` & `#journeyPin` đè lên HUD** nếu người chơi chưa chủ động bật) | Thêm hẳn 1 tiền tệ (Dấu 🐾) và 2 nút mới trên thanh mục tiêu chỉ để lấy nhãn ly trang trí nhỏ. |
| 43. Ca chủ đề (Workshop, Lv.20–45) | Không | Rất lâu năm | Trùng vai trò với Thử Thách 30 màn | **GIỮ Ở LATE-GAME** (đã ẩn tới Lv.20; **không cần quảng bá sớm**, có thể dời lại Lv.25) | Không ảnh hưởng người mới nếu ẩn kín. |
| 44. Dự án tường (Projects, Lv.25+, 320k xu) | Không | Rất lâu năm (coin sink) | Trùng vai trò với Decor Studio | **GIỮ Ở LATE-GAME** (đã ẩn tới Lv.25) | An toàn vì ẩn kín với người mới. |
| 45. Truyện Tri kỷ (Tales, 50❤️) | Không | Rất lâu năm | Trùng vai trò với Truyện bậc tim (`friendship.js`) | **GIỮ Ở LATE-GAME** (đã ẩn tới 50❤️) | Nặng chữ nhất game (915 từ), nhưng người mới không thấy. |
| 46. Tốt nghiệp Barista (Lv.40–50) | Không | Rất lâu năm | Không | **GIỮ Ở LATE-GAME** (ẩn hoàn toàn <Lv.40) | Không ảnh hưởng người mới. |
| 47. Quảng cáo thưởng | Kinh doanh | Quan trọng cho Poki | Không | **GIỮ NGUYÊN** (đã ẩn ở Ngày 1) | Hợp chuẩn Poki. |
| 48. Hộp thông số lưu trữ kỹ thuật trong Cài đặt & Telemetry trong Thống kê | **Không** | **Gây sợ/rối cho người mới** | Thông tin dev | **BỎ khỏi UI mặc định** (ẩn sau `?debug=1` hoặc gộp thành 1 dòng ngắn "Đã tự động lưu") | Xem `settings3_320x568.png`: "Storage / Last saved / Save version v9" và khung dán mã BP3 chiếm quá nhiều chỗ cho một game casual. |

---

## 3. Quá tải thông tin: Đếm cụ thể & Đề xuất mức trần

### Bảng đếm thực tế từ code & ảnh chụp

| Chỉ số | Ngày 1 | Ngày 2 | Ngày 3 | Khoảng Lv.10–20 *(~Ngày 14–30)* |
|---|---:|---:|---:|---:|
| **Nút trên Màn tiêu đề** ([index.html:49-85](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L49-L85), [game.js:8704](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L8704)) | **2** (`Mở quán`, `⚙️`) | **4** (+`Nhận quà`, `Nhiệm vụ hôm nay`) | **5** (+`Chế độ`) *(ảnh `title2_320x568`)* | **7** (+`Sổ quán`, `Thử thách ngày`) |
| **Nút trên HUD + Goal Strip trong ca** ([index.html:95-119](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L95-L119)) | **3** (`🎯`, `📖`, `⚙️`) | **5** (+`🏪`, `#goalStrip` bấm được) | **5** | **7** (+`#journeyPin`, `#btnSwapGoal` từ Lv.15; chưa tính `Snack` ×3, `Pager` ×2, `Helper`) |
| **Tab bên trong các modal đã mở** | 3 (`Ca này`, `Công thức`, `Khách quen`) | 5 (+`Hôm nay`, `Vị`) | 6 (+`Thiết bị`) | **16–18 tab** (Shop 4 + Book 3 + Quests 2 + Journal 5→7→9) |
| **Popup / Coach / Hướng dẫn xuất hiện** | **3** (Bàn tay 2 khách + first-encounter layer/shake + Báo cáo ngày) | **4–5** (Nhập kho + Coach `quick_restock` + `c_trash` + Coach `backup` + Báo cáo ngày) | **5–6** (Nhập kho + **Coach `repair`** vì máy ~52% + Coach `shop_equipment` + Coach `practice_book` + `✨ Mới! Khách dặn riêng` + có thể `#dayCozyHint`) | Tích lũy tới **15–20 coach mark** (từ 23 coach đang bật ở [coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js#L8-L62)) |
| **Loại tiền tệ / điểm người chơi nhìn thấy** | **4** (Xu 🪙, Sao ⭐, Barista XP trong `🎯`, Tim ❤️ trong `📖`) | **5** (+**Tem Barista 🎟️** ở tab Hôm nay & Goal Strip dù chưa dùng được!) | **5** (+chỉ số **Độ bền máy %**) | **7** (Xu 🪙, Sao quán ⭐, Barista XP, Tim ❤️, Tem 🎟️, **Sao Thử thách 0/90⭐**, **Dấu Hành trình 🐾** từ Lv.15) |
| **Thanh tiến độ hiện đồng thời** | Trong ca: **2** (Kiên nhẫn + Goal). Trong modal `🎯`: **5** (Rank + XP + 3 Nhiệm vụ ca) | Trong ca: **2**. Trong `🎯`: **5**. Trong Nhập kho: **7+** (từng nguyên liệu) | Trong ca: **2**. Trong `🎯`: **5**. Trong Nhập kho: **8+** (+Độ bền máy) | Trong ca: **2–3**. Trong `🎯`: **5**. Trong `📔`: **13+** (Tuần + 12 Huy hiệu + 3 Hành trình) |

### 5 khoảnh khắc người chơi bị dội nhiều khái niệm nhất

1. **Bước chuyển Cuối Ngày 1 → Sáng Ngày 2 (phút thứ 2–3):**
   - Người chơi mới chỉ vừa học xong rót 4 ly, ngay lập tức gặp liền 1 chuỗi khái niệm hoàn toàn mới: **Báo cáo tài chính** → **Cửa hàng vị mới** → **Modal Nhập kho** (HSD 3 ngày vs 1 ngày, tồn kho thập phân `4.0/12`, giỏ nháp) + Coach `quick_restock` → **Meta ngày thật** (Điểm danh 7 ngày, Món Hot +30%, 3 Nhiệm vụ ngày thật, **Ví Tem 🎟️**) → chấm đỏ `🎯` + Goal Strip đổi thành `🎟️ Rewards ready · tap` (ảnh [custom2_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd22/custom2_320x568.png)).
2. **Mở modal Nhiệm vụ (`🎯`) lần đầu (Ngày 1–2):**
   - Ảnh [quests4_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd22/quests4_320x568.png) cho thấy trong đúng 1 khung 320×568 có: 2 tab (`This shift` / `Today (🎟️)`), 1 nút dẫn sang `Journal · Meet at the café →`, 1 thẻ `Rank C` (thanh tiến độ Sao), 1 thẻ `Barista Lv.1` (thanh tiến độ XP), và 3 thẻ Nhiệm vụ ca (3 thanh tiến độ) = **5 thanh tiến độ + 4 hệ thống khác nhau trong 1 modal**.
3. **Báo cáo Ngày 2 → Sáng Ngày 3:**
   - Ảnh [report2_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd22/report2_320x568.png) xếp chồng **7 dải thông tin/hành động** trên màn 320×568. Sang sáng Ngày 3, do `degradeMachine(6)` trừ 6%/ly từ Ngày 1 ([game.js:5404](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5404)), sau 8 ly độ bền tụt xuống **~52% (<70%)** nên **Sửa máy + Coach `repair`** tự bật ngay trong modal Nhập kho ([game.js:1916](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1916)), cùng lúc mở **Thời tiết, Tiền thuê, Đơn tùy chỉnh (chip tím), Luyện pha, Tab Thiết bị (có 2 chấm Master khóa 🔒 ở ảnh [shop3_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd22/shop3_320x568.png))**.
4. **Ngày 4 — "Bùng nổ menu":**
   - Mở một lúc: **Dự báo & Thanh trượt ngân sách** (thêm modal mới + 2 coach `forecast`, `budget_slider`), **Sổ quán 5 tab** ([journal5_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd21/journal5_320x568.png) — Tuần, Huy hiệu, Bưu thiếp + Mời khách, Thống kê lãi/lỗ + telemetry, Màu tường), **Tab Trang trí**, và vị **Trà Đào Cam**.
5. **Ngày 10 — Đụng độ Rush Day + Khách Ẩn Ý:**
   - Ảnh [mystery_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots-gd22/mystery_320x568.png) chứng minh rõ: Ngày 10 là **Rush Day (8 khách, 2 VIP ×1.8)** đồng thời kích hoạt **Khách Ẩn Ý đầu tiên** (bắt đọc câu đố dài thay vì nhìn chip, lại đứng dưới banner Rush) và mở **Mèo Phụ Bếp**.

### Đề xuất mức trần hợp lý (cho game web casual trên Poki)

| Hạng mục | Hiện tại (Ngày 1–4 / Lv.15) | Mức trần đề xuất | Cơ sở *(phán đoán theo chuẩn thể loại web casual)* |
|---|---|---|---|
| **Số loại tiền tệ/điểm thấy trong 15 phút đầu** | **5** (Xu, Sao, XP, Tim, Tem) | **Tối đa 2 trên HUD + 1 ẩn/phụ** (Xu 🪙, Sao ⭐; Tim ❤️ chỉ trong tab Khách) | Người mới nhớ được 2 số: "tiền để mua" và "sao để lên cấp". Tiền tệ thứ 3+ chỉ nên mở sau khi đã thuần thục (≥15–20 phút). |
| **Nút trên HUD trong ca (trên cùng)** | 3 (Ngày 1) → 5 (Ngày 2) → 7 (Lv.15) | **Tối đa 4 nút icon** (không đẻ thêm `#journeyPin` + `#btnSwapGoal` ở HUD chính) | Trên 320px, mỗi nút thêm làm bóp hẹp vùng bấm và kéo mắt khỏi quầy pha. |
| **Nút trên Màn tiêu đề** | 2 → 5 → 7 | **Tối đa 3–4 nút** (`Mở quán` lớn + tối đa 3 nút phụ gọn) | Người chơi Poki muốn bấm 1 nút vào chơi ngay, không đọc bản tin dài ở màn tiêu đề. |
| **Thanh tiến độ đồng thời trong 1 modal** | **5** trong `🎯` | **Tối đa 2–3** (1 mục tiêu chính + danh sách việc hiện tại) | Quá 3 thanh cạnh tranh nhau khiến người chơi không biết nên nhìn thanh nào. |
| **Hệ thống mới / ngày (Ngày 1–7)** | 2–5 hệ thống ở Ngày 2, 3, 4 | **Đúng 1 khái niệm mới/ngày** trong 5 ngày đầu | Đúng với nguyên tắc "mỗi ngày một thứ mới" mà chính tài liệu dự án đã đặt ra nhưng chưa đạt được ở Ngày 2–4. |

---

## 4. Chức năng chủ đạo của các game thành công cùng thể loại

*(Chỉ phân tích cơ chế đã biết chắc, không suy đoán doanh thu hay lượt chơi.)*

| Game | Vòng lõi (Core Loop) | Số hệ thống meta chính | Meta nào thật sự "kéo" người chơi? | Nhịp mở hệ thống mới | Cách giữ giao diện gọn |
|---|---|---|---|---|---|
| **Papa's Freezeria / Bakeria** | 4 trạm tách biệt: Nhận đơn → Đổ/Trộn → Đổ khuôn/Nướng → Phủ Topping (mỗi trạm là 1 mini-game kỹ năng) | ~3–4 (Tiền boa mua nâng cấp trạm, Trang trí sảnh, Quần áo nhân viên, Mini-game cuối ngày + Sticker khách quen) | **Mở khóa nguyên liệu & khách mới theo Rank** + cảm giác làm chủ 4 trạm khó dần + trang trí sảnh/nhân vật | Mở **1 nguyên liệu hoặc 1 khách mới sau mỗi 1–2 ngày**; không bao giờ đổ 4 cơ chế quản trị vào Ngày 2–4 | Màn chơi **chỉ có 4 nút chuyển trạm ở đáy** và phiếu đơn kẹp ở trên; toàn bộ nâng cấp/trang trí chỉ hiện **giữa các ngày**, không có HUD đầy icon modal |
| **Good Pizza, Great Pizza** | Đọc yêu cầu (cả đơn ẩn ý vui) → Cán/phết sốt/rải topping/nướng/cắt → Giao | ~4 (Nâng cấp tự động hóa "Buddies", Trang trí tiệm, Cốt truyện theo Chapter, Vườn trồng nguyên liệu mở khá muộn) | **Đối thoại hài hước + cốt truyện có nhân vật phản diện/cạnh tranh** + mua Buddies để rảnh tay | Chương 1 chỉ học làm bánh + mở từng topping; vườn, giao hàng, sự kiện mở **rất muộn** theo Chapter | Trong ca gần như **0 nút meta trên HUD** (chỉ đồng hồ + tiền + nút tạm dừng); mọi tin tức/nâng cấp gói vào **Báo sáng** và **Cửa hàng cuối ngày** |
| **Cooking Fever** | Đa nhiệm nấu – ghép món – giao nhanh cho nhiều khách cùng lúc dưới đồng hồ | ~3 (Nâng cấp bếp tăng tốc/số ô, Nâng cấp nội thất tăng kiên nhẫn/boa, Bản đồ nhiều nhà hàng) | **Vượt mốc 3 sao từng màn** để mở nhà hàng mới có món hoàn toàn khác | Mỗi nhà hàng mở dần máy/món qua từng màn (40 màn/quán); gần như không có tồn kho HSD hay sửa máy | Trong màn chỉ có tiền + đồng hồ + số khách; 100% nâng cấp ở ngoài màn chơi |
| **Boba Story** | Phối trà + topping + trân châu + nắp ly cho khách thú dễ thương | ~3–4 (Mở khóa topping/nắp, Lab ma thuật ghép nguyên liệu hiếm, Trang trí quán tự do, Mini-game nhỏ) | **Sưu tầm món & đồ trang trí dễ thương** + cảm giác thư giãn không bị phạt nặng | Mở dần theo tiến độ quán; không bắt quản lý FIFO, HSD 1 ngày hay sửa máy | Tối giản số liệu tài chính; tập trung vào **hình ảnh ly nước & không gian quán**, rất ít bảng chữ |
| **Cooking Mama** | Chuỗi mini-game cử chỉ ngắn (cắt, khuấy, rán, lật) ghép thành 1 món | ~1–2 (Mở khóa công thức mới, Huy chương Đồng/Bạc/Vàng) | **Sự đa dạng của chính thao tác tay** (mỗi bước là 1 cảm giác tương tác khác nhau) | Mở món mới theo chuỗi hoàn thành | Gần như không có chữ hướng dẫn dài; chỉ dùng biểu tượng mũi tên/cử chỉ |
| **Overcooked** *(mức ý tưởng)* | Phối hợp cắt–nấu–rửa–giao trong bếp có chướng ngại vật biến đổi theo màn | ~1 (Sao mở màn mới trên bản đồ thế giới) | **Mỗi màn thay đổi luật không gian/bố cục bếp**, không cần meta dày | Mỗi màn 1 biến thể duy nhất | HUD tối giản tuyệt đối: điểm, đồng hồ, hàng phiếu đơn bằng **100% icon** |
| **Game quán cà phê/barista phổ biến trên Poki/CrazyGames** *(vd. các bản Papa's web, Penguin Diner, Coffee Shop)* | 1–2 động tác chạm/giữ nhanh + nâng cấp tốc độ/giá bán | 1–2 (Nâng cấp quán, mở màn/ngày) | **Nhịp nhanh, 10 giây hiểu ngay**, thấy quán đẹp/đông lên sau mỗi 2 phút | Mở tuyến tính từng món/nâng cấp nhỏ | Rất ít modal lồng nhau; ưu tiên nút lớn, biểu tượng thay chữ |

### 5 bài học cụ thể áp dụng cho Boba Paws
1. **Tách sạch "trong ca" khỏi "ngoài ca":** *Papa's* và *Good Pizza* giữ màn chơi sạch tối đa — trong ca chỉ tập trung pha chế. Boba Paws đang để 4 nút modal + thanh mục tiêu có chấm đỏ/viền sáng + nút ghim kéo người chơi rời khỏi quầy giữa ca.
2. **Dùng 1 trục tiến độ chính thay vì 3–4 trục song song:** *Papa's* dùng 1 thanh Rank duy nhất để mở nguyên liệu/khách/nội dung. Boba Paws đang chạy song song **Hạng quán (Sao)**, **Barista XP (Lv.1–50)**, **Nhiệm vụ ca**, **Nhiệm vụ ngày**, **Sự kiện tuần**, và **Hành trình**.
3. **Nâng cấp phải tạo cảm giác "đỡ tay / đã mắt" thay vì tạo thêm "việc kế toán":** *Good Pizza* có Buddies (giống Mèo Phụ Bếp), *Boba Story* có decor dễ thương — người chơi trả tiền để **nhàn hơn và đẹp hơn**, không phải để giải bài toán FIFO/HSD hay sửa máy hỏng ở Ngày 3.
4. **Hạn chế tường chữ; biến luật thành hình ảnh:** *Overcooked* và *Papa's* dùng chip hình ảnh trên phiếu đơn. Boba Paws đã làm rất tốt ở phiếu đơn thường (`Milk 100%`, `🧊○○`, `⚫ Boba`), nhưng lại phá vỡ lợi thế đó ở báo cáo ngày, modal nhập kho, Sổ quán và Khách Ẩn Ý.
5. **Chỉ đưa nội dung sâu sau khi người chơi đã gắn bó:** *Good Pizza* mở vườn/sự kiện ở Chapter sau. Boba Paws đã ẩn tốt nội dung Lv.15–50, nhưng **Ngày 2–4** vẫn đang dồn quá nhiều meta (Nhập kho + Shop + Điểm danh + Nhiệm vụ ngày + Tem + Thời tiết + Thuê + Sửa máy + Đơn tùy chỉnh + Luyện pha + Dự báo + Sổ quán 5 tab).

### Những thứ Boba Paws có mà các game thành công KHÔNG có (dấu hiệu thừa)
- **Độ bền máy tụt mỗi ly (6%/ly) buộc sửa máy từ Ngày 3** — gần như không game casual barista/nấu ăn thành công nào phạt người chơi bằng cơ chế "mòn máy" khi họ còn đang tập chơi.
- **Nhập kho FIFO theo lô với 2 chuẩn HSD khác nhau (3 ngày vs 1 ngày) + Modal Dự báo riêng có thanh trượt ngân sách** — đây là cơ chế game quản lý siêu thị/tycoon hardcore, quá nặng cho game rót trà sữa trên Poki.
- **Hiển thị tiền tệ thứ 3 (Tem 🎟️) sớm hơn 12 ngày so với nơi tiêu tiền (Decor Studio ngày 14)** — tạo "tiền chết" gây bối rối.
- **Hai hệ thống cấp độ song song ngay từ đầu** (Hạng quán F–S theo Sao + Barista Lv.1–50 theo XP).
- **Quá nhiều lớp sưu tầm/nhiệm vụ phân mảnh** (12 Huy hiệu + Sự kiện tuần + Nhiệm vụ ca + Nhiệm vụ ngày + Hành trình Dấu 🐾 + 30 Thử thách 90⭐ + 5 Ca chủ đề + 4 Dự án + 7 Truyện Tri kỷ) và **thông số kỹ thuật/telemetry lộ ra UI** ("Save version v9", "Số ngày kẹt 5/6 bưu thiếp").

---

## 5. Đề xuất tinh gọn (8 việc, xếp theo Tác động người mới / Công sức)

> **Nguyên tắc an toàn:** Mọi đề xuất bên dưới ưu tiên **ẩn / dời mốc mở khóa / gộp giao diện**, **không xóa bất kỳ trường dữ liệu nào trong `SaveManager`** (`js/save-manager.js`) và **giữ nguyên đường `pace = 'legacy'`** để save cũ không bao giờ bị khóa mất thứ đã thấy hay hỏng cấu trúc.

| # | Việc cần làm (xếp theo Tác động / Công sức) | File sẽ sửa | Tiêu chí xong đo được | Rủi ro với save cũ (`save-manager.js`) | Rủi ro với test hiện có |
|---|---|---|---|---|---|
| **1** | **Dời "Meta ngày thật" & ẩn hoàn toàn Tem 🎟️ ở đầu game:** Dời tab "Hôm nay", `#startToday` (Món Hot, Nhiệm vụ ngày), ví Tem 🎟️ và ưu tiên `daily_meta` trên Goal Strip từ **Ngày 2 → Ngày 5** (hoặc khi người chơi quay lại vào một ngày thực khác). Ngày 2–4 chỉ giữ 1 dòng Điểm danh thưởng **Xu** gọn trên Báo cáo ngày (nếu muốn giữ hook D1). | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`isDailyTabOpen`, `renderStartToday`, `renderDayComeback`, `updateQuestBadgeUI`), [goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js) (`getNextGoal`) | - Số nút màn tiêu đề Ngày 2 giảm từ **4 → 2**, Ngày 3 từ **5 → 3**.<br>- Số loại tiền tệ thấy ở Ngày 1–4 giảm từ **5 → 3** (bỏ Tem 🎟️ khỏi HUD/Goal/Quests trước Ngày 5).<br>- Goal Strip Ngày 2–4 luôn trỏ vào **Vị mới / Thiết bị / Chi nhánh** (0 lần hiện `🎟️ Có quà hôm nay`). | **Rất thấp:** `profile.dailyMeta` giữ nguyên; save `legacy` hoặc đã có `tickets > 0` vẫn thấy tab bình thường. | **Trung bình:** Cần cập nhật mốc ngày kỳ vọng trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) (`testPace`, `testCoachA`) và [daily-hot-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/daily-hot-test.cjs) nếu test kiểm tra Ngày 2. `daily-meta-test.cjs` test module thuần nên không vỡ. |
| **2** | **Hoãn "Mòn máy & Sửa máy" sang Ngày 6+ (hoặc chỉ kích hoạt từ Ngày 6):** Trong `degradeMachine()` ([game.js:193](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L193)), không trừ độ bền khi `day < 6` (chỉ áp dụng `v2`, trừ khi save cũ đã `<100`). Ẩn luôn thẻ độ bền trong tab Thiết bị khi máy = 100% và `< Ngày 6`. | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`degradeMachine`, `openShopModal`, `openRestockModal`) | - Độ bền máy ở Ngày 1–5 luôn 100%; **0 lần bật thẻ/coach `repair`** ở Ngày 3.<br>- Bớt **1 thanh tiến độ + 1 thẻ** trong Shop Ngày 3–5 và Nhập kho Ngày 3–5. | **Không có:** `machineDurability` giữ nguyên schema (0–100); save cũ đang mòn vẫn sửa bình thường. | **Thấp:** Kiểm tra `testCoachA` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) (nếu test giả lập độ bền <70% trực tiếp bằng set state thì vẫn pass). [economy.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/economy.cjs) không bị ảnh hưởng vì chỉ đo doanh thu gộp. |
| **3** | **Gọn hóa Modal Nhiệm vụ (`🎯`) & Ẩn Barista XP ở 4 ngày đầu:** Ẩn `#baristaXpCard` trong `🎯` và bỏ chữ `Lv.1` trên `#startSaveSummary` khi `day < 5 && level < 3` (XP vẫn cộng ngầm bình thường); đồng thời ẩn nút `#btnQuestJournal` cho tới khi Sổ quán mở. | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`openQuestsModal`, `renderStartLabels`) | - Số thanh tiến độ trong modal `🎯` Ngày 1–4 giảm từ **5 → 4** (Ngày 1 có thể ẩn luôn Rank F nếu muốn còn **3**).<br>- Loại bỏ hoàn toàn xung đột nhận thức "Rank C vs Barista Lv.1" ở 10 phút đầu. | **Không có:** `profile.baristaXp` vẫn tích lũy bình thường; không đổi tính toán XP hay cấp. | **Thấp:** Kiểm tra selector `#baristaXpCard` / `#startSaveSummary` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) (`testLevelNotice`, `phaseTwo`). [progression-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/progression-test.cjs) & [journey-balance.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journey-balance.cjs) không bị ảnh hưởng. |
| **4** | **Dọn sạch Báo cáo cuối ngày (`#dayModal`):** Hợp nhất `dayUnlockNote` ("Ngày mai: Khách dặn riêng") + `dayUnlockNews` ("🔜 Ngày mai: ...") + `dayComeback` thành **tối đa 1 dải ngắn duy nhất** (ưu tiên: Cảnh báo save > Nhận quà điểm danh nếu có > 1 dòng "Ngày mai mở gì"). | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`finishDay`, `renderDayComeback`, `reportTomorrow`) | - Giảm số khối banner giữa Bảng Thu/Chi và nút `Ngày mai` trên Báo cáo Ngày 2 từ **5 khối → tối đa 2 khối** (Next Goal + 1 dòng thông báo).<br>- Toàn bộ báo cáo Ngày 1–3 vừa khung 320×568 **không cần cuộn**. | **Không có:** Thuần hiển thị UI. | **Trung bình:** Kiểm tra các assert về `#dayUnlockNote`, `#dayUnlockNews`, `#dayComeback` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) (`testPace`, `testOnboarding`). |
| **5** | **Dãn lại lịch `PACE.v2` để mỗi ngày chỉ mở 1 việc & né đụng độ:** Dời `custom` (3→4), `forecast` (4→8), `journal` (4→6), `challenges` (9→12), `mystery` (10→11, và cấm xuất hiện vào Rush Day `day % 5 === 0`). Ẩn 2 chấm Master 🔒 ở tab Thiết bị cho tới Lv.10. | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`PACE.v2`, `buildDayQueue`, `openShopModal`), [save-manager.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L251) (đồng bộ `unlockDays`) | - Ngày 3 giảm từ **6 thứ mới → 2** (Thiết bị + Thời tiết).<br>- Ngày 4 giảm từ **4 thứ mới → 2** (Trang trí + Đơn tùy chỉnh/Đào Cam).<br>- **0 lần** Khách Ẩn Ý xuất hiện giữa Rush Day.<br>- Thiết bị Ngày 3 chỉ hiện **3 chấm** thay vì 5 chấm có khóa. | **Thấp:** Save cũ (`legacy`) không đổi. Với save `v2` đang ở Ngày 4–11 đã dùng tính năng (nhờ check sở hữu/đã mở trong `isFeatureOpen`), cần giữ fallback mở nếu đã từng dùng. | **Cao (dễ sửa nhưng phải cập nhật đồng bộ):** Phải cập nhật bảng ngày trong [audit.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/audit.cjs) (nếu check day 3/4), [save-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs), và `testPace`/`testCoachA`/`testCoachB` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs). |
| **6** | **Làm nhẹ màn Nhập kho Ngày 2–4 & ẩn Dự báo/Quảng bá sớm:** Mở rộng chế độ `compact-restock` ([game.js:1866](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1866)) từ Ngày 2–3 ra **Ngày 2–5**; trên chế độ compact ẩn dòng `restock-locked-note` ("Bánh mở Ngày 7 • Quảng bá mở Ngày 8") và bỏ các micro-chip dài dưới nút Nhập nhanh (chỉ giữ `⚡ Nhập nhanh · X 🪙` + 1 dòng số khách). | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`openRestockModal`, `createQuickRestockCard`), [style.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css) | - Số chữ đọc trên màn Nhập kho Ngày 2–5 giảm **~40–50%**.<br>- Nút `Nhập nhanh` và `Mở Ngày X` luôn nằm gọn không bị đẩy xuống trên 320×568.<br>- 0 dòng "khóa ở Ngày 7/8" gây nhiễu. | **Không có:** Chỉ đổi bố cục DOM; logic giỏ hàng & trừ tiền giữ nguyên 100%. | **Thấp:** Kiểm tra `testOnboarding` / `testCoachA` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs). |
| **7** | **Ẩn thông số kỹ thuật / dev khỏi UI người chơi thường:** Trong Cài đặt (`#settingsModal`), gộp 3 dòng `save-status-box` (Storage / Last saved / Save version v9) thành **1 dòng trạng thái đơn giản** ("💾 Đã tự động lưu"), gập khung Xuất/Nhập mã BP3 vào `<details>` ("Chuyển thiết bị / Sao lưu thủ công"). Trong Sổ quán→Thống kê, ẩn toàn bộ `renderTelemetrySummary()` ([journal-view.js:132](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L132)) sau `?debug=1`. | [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L758-L790), [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`openSettingsModal`), [journal-view.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js) (`renderTelemetrySummary`) | - Màn Cài đặt giảm **~60% chiều cao & số chữ** (vừa 320×568 không cần cuộn, không lộ chữ kỹ thuật `v9`/`BP3` ở bề mặt).<br>- Tab Thống kê bỏ hoàn toàn thuật ngữ nội bộ ("số ngày kẹt 5/6 bưu thiếp", "phút đạt Full Shop"). | **Không có:** Mọi hàm export/import BP3 và ghi nhận telemetry vẫn hoạt động nguyên vẹn. | **Trung bình:** Kiểm tra [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) (`testCoachB` có coach `backup` trỏ vào `#btnExportSave` — cần tắt coach `backup` hoặc mở `<details>` khi bấm nút cảnh báo save) và [journal-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/journal-test.cjs). |
| **8** | **Gộp điểm chạm trùng lặp: Bưu thiếp ↔ Khách quen, Luyện pha 1 lối vào:** Hiển thị trực tiếp **trạng thái Bưu thiếp + nút 💌 Mời** ngay trên thẻ từng khách ở tab `Khách quen` (tái dùng hàm `canInvite` của `journal.js`) thay vì ép nhảy sang Sổ quán; và bỏ nút `🧋 Luyện` lặp lại trên từng dòng Sổ công thức (hoặc ngược lại bỏ khỏi modal `Chế độ`), đồng thời tắt coach `practice_book`. | [game.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js) (`openRecipesModal`, `applyFeatureGates`), [coach.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/coach.js) | - Người chơi quản lý toàn bộ quan hệ khách (Tim + Quà + Bưu thiếp + Mời) ở **1 nơi duy nhất**.<br>- Giảm 1 coach mark (`practice_book`) và bớt 1 nút lặp trong `📖`/`🎮`. | **Không có:** `profile.journal.cards` và `pendingInviteCustId` không đổi cấu trúc; tab Bưu thiếp trong Sổ quán vẫn giữ để không vỡ link/save. | **Trung bình:** Kiểm tra `testCoachB` (`invite`, `practice_book`), `phaseTwo` trong [browser-test.cjs](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs) và `i18n-test.cjs` (không xóa key i18n để không vỡ test key). |

### Những việc KHÔNG nên làm lúc này
1. **KHÔNG xóa code hoặc dữ liệu của các hệ thống late-game** (`journey.js`, `workshop.js`, `projects.js`, `tales.js`, `graduation.js`, `decor-studio.js`, `challenges.js`): chúng **đã được ẩn kín** với người mới (chỉ hiện từ Ngày 9–14 hoặc Lv.15–50). Xóa sẽ phá vỡ `SaveManager` v9, làm hỏng hơn 500 assertion trong `journey-test.cjs`, `tales-test.cjs`, `workshop-test.cjs`, `projects-test.cjs`, `graduation-test.cjs`, `save-test.cjs` mà **không giúp ích gì cho 3 phút đầu của người mới**.
2. **KHÔNG bỏ hoàn toàn hệ thống Nhập kho hoặc viết lại kinh tế từ đầu:** việc rút bỏ `liquidBatches` sẽ phá vỡ cân bằng giá (`economy.cjs`), giá trị của nâng cấp Tủ Lạnh, nút Báo hết hàng và schema save v9. Chỉ cần **làm nhẹ UI mặc định thành 1 chạm** cho người mới.
3. **KHÔNG gộp/xóa khóa trong `i18n.js` trước khi chốt giao diện:** `i18n-test.cjs` kiểm tra chặt sự khớp giữa key Việt/Anh và tham chiếu code; ẩn DOM an toàn hơn xóa chuỗi.
4. **KHÔNG thêm thêm tính năng mới hay chế độ mới** (như sự kiện mùa, nhân vật mới, động tác pha mới) trước khi đo số liệu thật từ Poki Playtest sau đợt tinh gọn này.
5. **KHÔNG xóa nút Quảng cáo thưởng ở Ngày 2+ hoặc đổi sang quảng cáo tự bật chen giữa ca:** vị trí hiện tại (Báo cáo ngày 2+, Tài trợ Shop, Hồi sinh Đua Điểm) đã đúng chuẩn Poki và không làm phiền Ngày 1.
