# Khảo sát của Gemini (nguyên văn)

Lệnh: `agy -p "$(cat agy-prompt.txt)" < /dev/null` — 2026-12-30, commit a67b1ee. Prompt dán nguyên văn giai-doan-5d.md, 5e.md và 11 nghi vấn cũ; Gemini tự đọc các docs/code còn lại trong workspace.

---

Dưới đây là báo cáo rà soát độc lập toàn bộ `docs/*.md` đối chiếu với mã nguồn (`js/*.js`, `index.html`, `style.css`) và bộ test (`docs/*-test.cjs`, `docs/browser-test.cjs`, `docs/audit.cjs`).

---

## Kiểm chứng 11 nghi vấn từ lần rà soát trước

| # | Nghi vấn | Kết quả | Bằng chứng trong code |
|---|---|---|---|
| 1 | `style.css` thiếu quy tắc `[hidden]` chung; `.grad-trophy`/`.project-showcase`/`.workshop-showcase` (`inline-flex`) và `.journal-link` (`block`) khiến `#gradTrophy`, `#projectShowcase`, `#workshopShowcase`, `#dayWorkshop`, `#dayGraduation` vẫn hiện dù có `hidden` | **ĐÚNG** | [style.css:2508](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2508), [style.css:2959-2963](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2959-L2963), [style.css:3004-3008](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3004-L3008), [style.css:3084-3089](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3084-L3089); chỉ có `#journeyPin[hidden]` ([style.css:141](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L141)) và `#dayTale[hidden]` ([style.css:174](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L174)). Nghiêm trọng nhất: `#gradTrophy` có sẵn text `🏆 LV.50` ở [index.html:273](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L273) nên **hiện ngay từ Lv.1** và không tắt được; `#projectShowcase` không xóa `textContent` khi tắt nên nút *Ẩn khỏi quầy* vô tác dụng. |
| 2 | `graduation.js:131` `.slice(0, 12)` giới hạn món ở Lv.47 | **ĐÚNG** | [graduation.js:131](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L131). `RECIPES` cơ bản đã có 12 món; `getUnlockedRecipes()` ([game.js:1693-1703](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1693-L1703)) xếp `base` trước nên toàn bộ 6 Signature, 6 món Bạn thân và 3 món 3 Tầng bị cắt sạch khỏi UI chọn món. |
| 3 | `awardBaristaXp` gọi `graduation.sync` trước `finishDay` nên `recordPostShift` đếm luôn ca tốt nghiệp | **ĐÚNG** | [game.js:85-86](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L85-L86) gọi `graduation.sync(profile)` ngay khi lên Lv.50 (trong ca hoặc lúc chốt nhiệm vụ/5A). Khi tới [game.js:4101-4104](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4101-L4104), `justGrad` là `false`; `recordPostShift` ([graduation.js:61-67](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L61-L67)) không chặn `day <= graduatedDay` nên cộng luôn `postShifts = 1` ngay ở ca tốt nghiệp. |
| 4 | `changeJourney()` ghi đè `innerHTML` làm mất thẻ 5E | **ĐÚNG** | [game.js:5715](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5715), [game.js:5722](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5722), [game.js:5729](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5729) gán thẳng `content.innerHTML = tripView.album(...)`, xóa mất phần `BaristaGraduation.render(...)` do [journal-view.js:154](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L154) dựng ở đầu tab. |
| 5 | `save-manager.js` ~L380: lỗi quota khi ghi `_offline_backup` nhưng `localRes.ok` vẫn `true` | **ĐÚNG** | [save-manager.js:379-386](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L379-L386). Nếu `setItem(_offline_backup)` ném `QuotaExceededError`, dòng `localRes.ok = false` và `removeItem(offlineKey)` bị bỏ qua, `cloudBlocked` bị bật nhầm, và [save-manager.js:400-401](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L400-L401) chọn bản local tạm (do `updatedAt` mới hơn) thay vì bản cloud. |
| 6 | `handleChallengeWalkout` `setTimeout` 550ms không chặn bằng `serveSeqId` | **ĐÚNG** | [game.js:2425-2427](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2425-L2427) không kiểm tra `serveSeqId` (khác với `serveDrink` ở [game.js:3783-3788](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3783-L3788)). |
| 7 | `finishDay` cộng `dayState.wasteCost` không fallback | **ĐÚNG** | [game.js:4071](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4071) cộng thẳng `+ dayState.wasteCost` trong khi `restoreCareer` ([game.js:2179](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2179)) không kiểm tra `wasteCost` → nếu `undefined`, `costs` và `netProfit` thành `NaN`, sổ quán ghi `cost = 0`. |
| 8 | Khi boot `beginSession(true)` chạy trước `journal.recordMilestones()` | **ĐÚNG** | [game.js:7009-7011](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7009-L7011) (và tương tự tại `btnImportSave` [game.js:6897](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6897)). Hồ sơ cũ đã đủ Full Shop trước cập nhật chưa có `fullShopDay` lúc `beginSession(true)` chạy, nên lần lưu sau sẽ đánh dấu `first.shop.existing = false` thay vì `true`. |
| 9 | `commitGift()` không gọi `renderSnackTrayBar()` | **ĐÚNG** | [game.js:6351-6375](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6351-L6375) trừ `profile.snackStock` và chỉ gọi `refreshDispenserStockBadges()`, bỏ sót `renderSnackTrayBar()`. |
| 10 | `goals.js:262` mảng mốc `[15,20,30,32,45,50]` thiếu 25/35/40 | **ĐÚNG** | [goals.js:262](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L262) thiếu `25, 35, 40` (khiến thanh % ở Lv.20–24 chia sai cho 30 trong khi `barista-xp.js` báo mốc Lv.25), và bản thân [barista-xp.js:64-68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L64-L68) cũng thiếu Lv.35, Lv.40, 5D, 5E. |
| 11 | `workshop.js` ghi "xoài" trong khi `mango` hiển thị "Trà Đào Cam" | **ĐÚNG** | [workshop.js:36](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L36), [workshop.js:38](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L38), [workshop.js:45](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L45) ghi "xoài" / "Xoài" trong khi [recipes.js:32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L32) đặt tên là `Trà Đào Cam` / `Đào cam`. |

---

## 1. Lỗi còn tồn tại (đã hợp nhất & bổ sung phát hiện mới)

### Mức P0 (Nghiêm trọng — hỏng hiển thị cốt lõi hoặc sai dữ liệu/bảo toàn lưu trữ)

1. **Cúp `🏆 LV.50` và các huy hiệu/nút ẩn của 5C–5E luôn hiển thị do thiếu CSS `[hidden]`**
   - **Vị trí:** [style.css:2508](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2508), [style.css:2959-2963](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2959-L2963), [style.css:3004-3008](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3004-L3008), [style.css:3084-3089](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3084-L3089), [index.html:271-273](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L271-L273), [index.html:465-466](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L465-L466), [game.js:2125-2138](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2125-L2138), [game.js:5606-5625](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5606-L5625).
   - **Tái hiện:** Mở game mới ở Ngày 1 Lv.1 → trên quầy hiện ngay Cúp `🏆 LV.50` cùng 2 viên rỗng của `#projectShowcase` và `#workshopShowcase`. Kết thúc Ngày 1 → Báo cáo cuối ngày hiện 2 nút vàng rỗng (`#dayWorkshop`, `#dayGraduation`) bấm vào vẫn mở Sổ quán. Ở Lv.50 hoặc sau khi xây Dự án 5D, bấm *Ẩn Cúp Lv.50* hoặc *Ẩn khỏi quầy* không làm phần tử biến mất (cả `textContent` của `#projectShowcase` cũng không bị xóa).

2. **Lỗi `QuotaExceededError` khi ghi `_offline_backup` làm bản local tạm ghi đè/chiếm quyền bản Cloud**
   - **Vị trí:** [save-manager.js:377-386](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L377-L386), [save-manager.js:400-401](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/save-manager.js#L400-L401).
   - **Tái hiện:** Chơi mới lúc mất mạng (tạo cờ `_offline` và bản local Ngày 1 có `updatedAt` mới hơn bản Cloud Ngày 30). Khi có mạng lại và `localStorage` gần đầy khiến `setItem(_offline_backup)` ném lỗi: `localRes.ok` vẫn là `true`, cờ `_offline` không bị xóa, `cloudBlocked` bị bật `true`, và game nạp bản local Ngày 1 thay vì bản Cloud Ngày 30.

3. **`finishDay()` tạo `NaN` chi phí/lãi ròng nếu ca khôi phục thiếu `wasteCost`**
   - **Vị trí:** [game.js:4071](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4071), [game.js:2179](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2179).
   - **Tái hiện:** Nhập hoặc khôi phục bản lưu có `career` hợp lệ nhưng không có trường `wasteCost` (chính `docs/audit.cjs:71` cũng tạo dữ liệu dạng này và qua được `restoreCareer()`). Khi hết ca và gọi `finishDay()`, `costs` trở thành `NaN` → `journal.closeDay` ghi `cost = 0` (mất toàn bộ chi phí thuê/lương/nhập kho trong thống kê), màn hình Báo cáo cuối ngày hiển thị `NaN 🪙`.

### Mức P1 (Cao — lỗi logic, mất tính năng hoặc lỗi hiển thị rõ rệt)

4. **Lệch đếm `graduation.postShifts`: tính luôn ca đạt Lv.50 là ca chơi tiếp sau Lv.50**
   - **Vị trí:** [game.js:84-86](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L84-L86), [game.js:4101-4104](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L4101-L4104), [graduation.js:61-67](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L61-L67).
   - **Tái hiện:** Ở Lv.49 gần chạm Lv.50, bán ly (hoặc nhận thưởng nhiệm vụ/5A trong `finishDay`) để lên Lv.50. `awardBaristaXp()` đã gọi `graduation.sync()` trước đó nên ở cuối `finishDay()` biến `justGrad` là `false`, `recordPostShift()` tăng ngay `postShifts` từ `0` lên `1` trên chính ngày tốt nghiệp.

5. **Chọn Món Đại Diện Lv.47 bị cắt `.slice(0, 12)`, khóa toàn bộ món cao cấp**
   - **Vị trí:** [graduation.js:131](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L131).
   - **Tái hiện:** Mở đủ 7 nguyên liệu (12 công thức cơ bản) + mở Signature / Bạn thân / 3 Tầng, đạt Lv.47+, mở *Sổ quán → Hành trình*. Danh sách chỉ hiện 12 công thức cơ bản đầu tiên, không thể chọn bất kỳ món Signature, Bạn thân hay 3 Tầng nào.

6. **`changeJourney()` xóa mất thẻ Lễ Tốt Nghiệp 5E trên tab Hành trình**
   - **Vị trí:** [game.js:5715](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5715), [game.js:5722](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5722), [game.js:5729](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5729).
   - **Tái hiện:** Ở Lv.45+, mở *Sổ quán → Hành trình*, bấm chọn/đổi mục tiêu 5A, gắn/gỡ nhãn ly hoặc chuyển trang nhãn → toàn bộ thẻ `grad-card` 5E biến mất cho đến khi chuyển sang tab khác rồi quay lại.

7. **Chồng chéo nặng giữa 7 cụm kỷ vật trên thanh `.counter-ledge` (Phát hiện mới)**
   - **Vị trí:** [index.html:266-274](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L266-L274), [style.css:164](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L164), [style.css:202-207](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L202-L207), [style.css:2812-2825](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2812-L2825), [style.css:2959-2962](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2959-L2962), [style.css:3004-3007](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3004-L3007), [style.css:3084-3089](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L3084-L3089).
   - **Tái hiện:** Ở hồ sơ cuối game (Lv.50, 6 Tri kỷ, trưng 1 truyện Tri kỷ, 1 Dự án 5D, Khay bánh 5C, Kỷ vật 5C và Cúp Lv.50):
     - `#gradTrophy` (`left: 50%`, `z-index: 5`) **đè thẳng lên** `#soulmateMascotRack` (`left: 142px`, rộng ~125px khi đủ 6 linh vật).
     - `#projectShowcase` (`left: 8px`) **đè lên** `#taleCounter` (`left: 20px` / ảnh mini `left: 38px`).
     - `#gardenTray` (`right: 3px`) sát/đè lên `.counter-bell` (`right: 18px`) và `#workshopShowcase` (`right: 48px`).

8. **Đổi bảng màu `3 🎟️` cho Dự án 5D thứ 2–4 không có hiệu ứng thị giác trên quầy (Phát hiện mới)**
   - **Vị trí:** [game.js:2131](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2131).
   - **Tái hiện:** Xây và trưng *Sân Thượng* (#1) cùng *Góc Check-in* (#2), mua bảng màu `3 🎟️` cho #2 → `projShowcase.style.borderColor = shown[0].color;` chỉ dùng màu của dự án đầu tiên đang trưng (`shown[0]`), bảng màu vừa mua bằng 3 Tem hoàn toàn không thay đổi gì trên quầy.

9. **Chế độ `⚡ Tốc độ (24s)` của Tuần lễ Barista bị ẩn cả thanh kiên nhẫn lẫn thanh tiến độ thời gian (Phát hiện mới)**
   - **Vị trí:** [style.css:2494](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2494), [style.css:2497](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L2497), [game.js:1503-1505](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1503-L1505), [game.js:5346-5348](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L5346-L5348).
   - **Tái hiện:** Mở *Sổ quán → Chủ đề → Tuần lễ Barista*, chọn *⚡ Tốc độ (24s)* rồi bắt đầu pha. `gameMode === 'practice'` gắn class `.practicing` lên `#gameFrame` khiến `.patience-wrap` bị `visibility: hidden` và `.goal-progress-wrap` bị `display: none` (dù `updateTopResources()` đang tính % cho `#goalFill` mỗi khung hình). Ngoài ra gọi `updateTopResources()` 60 lần/giây trong `tick()` gây cập nhật DOM thừa liên tục.

10. **Race condition ở `handleChallengeWalkout()` do thiếu khóa `serveSeqId`**
    - **Vị trí:** [game.js:2416-2429](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2416-L2429).
    - **Tái hiện:** Để khách hết kiên nhẫn trong 1 màn Thử Thách; trong khoảng 550ms trước khi timeout chạy, bấm vào thanh `#goalStrip` để mở danh sách Thử Thách và bắt đầu màn khác (hoặc chơi lại màn hiện tại) → timeout cũ kích hoạt `loadNextCustomer()` làm reset ly/khách của màn mới.

11. **Nhập mã BP3 hồ sơ cũ ở Lv.50 đang ở bước `needsRestock: true` không tự mở Lễ Tốt Nghiệp ngay (Phát hiện mới)**
    - **Vị trí:** [game.js:6896-6908](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6896-L6908), [game.js:2477-2492](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2477-L2492).
    - **Tái hiện:** Xuất mã BP3 của hồ sơ pre-5E đạt Lv.50 đang ở trạng thái `needsRestock: true`, nhập lại qua *Cài đặt → Khôi phục mã*. `btnImportSave` không gọi `graduation.sync(profile)` và `enterCareer()` mở thẳng `restockModal` mà không gọi `applyBranchTheme()`, nên `profile.graduation.graduated` vẫn là `false` cho tới khi người chơi vào ca hoặc mở tab Hành trình.

### Mức P2 (Vừa/Nhỏ — lệch hiển thị, telemetry hoặc UX)

12. **Telemetry `first.shop` ghi sai `existing: false` cho hồ sơ cũ đã đủ Full Shop**
    - **Vị trí:** [game.js:7009-7011](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L7009-L7011), [game.js:6897](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6897).
    - **Tái hiện:** Tải (hoặc nhập BP3) bản lưu từ trước bản cập nhật `barista57` đã sở hữu đủ toàn bộ Shop (cơ bản + Bậc Thầy + Studio). `beginSession(true)` gọi `journey.observe(..., true)` trước `journal.recordMilestones()`, nên `fullShopDay` lúc đó vẫn là `0`; lần `saveProfile()` tiếp theo sẽ ghi `first.shop.existing = false` với `sec = 0`.

13. **`commitGift()` bằng bánh ngọt không cập nhật `#snackTrayBar` trên quầy**
    - **Vị trí:** [game.js:6351-6375](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6351-L6375).
    - **Tái hiện:** Trong ca có sẵn 1 Croissant (`#snackTrayBar` hiện `🥐 ×1`), mở *Sổ công thức → Khách quen* rồi tặng bánh cho khách, đóng modal → `#snackTrayBar` vẫn hiện `🥐 ×1` cho tới khi bấm vào mới báo hết bánh.

14. **Gợi ý `workshop.js` gọi nhầm nguyên liệu là "xoài" thay vì "Đào cam"**
    - **Vị trí:** [workshop.js:36](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L36), [workshop.js:38](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L38), [workshop.js:45](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L45) vs [recipes.js:32](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/recipes.js#L32).
    - **Tái hiện:** Mở *Sổ quán → Chủ đề* ở các ca `duo_fb`, `duo_bf` (Lễ hội bạn bè) và `grand_2` (Tuần lễ Barista): đề bài ghi "ly xoài dâu", "trà xoài", "Xoài giữa", còn các nút đáp án và bình trà ghi `Trà Đào Cam` / `Đào cam`.

15. **Mốc cấp trong `goals.js` và `barista-xp.js` lỗi thời so với Giai đoạn 5**
    - **Vị trí:** [goals.js:262](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js#L262), [barista-xp.js:64-68](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/barista-xp.js#L64-L68).
    - **Tái hiện:** Đạt toàn bộ mục tiêu Giai đoạn 4 và đang ở Lv.20–44 → thanh mục tiêu ở Lv.20–24 tính `%` theo mẫu số `30` thay vì `25`; từ Lv.32–44 nhảy thẳng tới Lv.45, bỏ qua hoàn toàn mốc Lv.35 (*Bàn thử vị*) và Lv.40 (*Lễ hội bạn bè*).

16. **Sổ quán có 9 tab nhưng chia lưới 4 cột khiến tab `Dự án` bị lẻ hàng (Phát hiện mới)**
    - **Vị trí:** [style.css:160](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/style.css#L160), [index.html:557-567](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/index.html#L557-L567).
    - **Tái hiện:** Mở *Sổ quán* → hàng 1 có 4 tab, hàng 2 có 4 tab, hàng 3 có duy nhất tab `Dự án` đứng lẻ 1/4 chiều ngang (dư 3 ô trống, chiếm thêm chiều cao modal).

17. **Giá bánh hiển thị ở Chi nhánh 2 (Sân Vườn) chưa cộng +15% trên phiếu đơn & khay bánh (Phát hiện mới)**
    - **Vị trí:** [game.js:659](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L659), [game.js:2734](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L2734) vs [game.js:3824](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L3824).
    - **Tái hiện:** Lên Chi nhánh 2 (Sân Vườn), nhập bánh và phục vụ đơn có bánh → phiếu đơn ghi `(+18🪙)`/`(+24🪙)`/`(+30🪙)` trong khi thực thu là `21`/`28`/`35 🪙`.

18. **Món Bạn thân (25 ❤️) bị ẩn hẳn khỏi Sổ công thức nếu chưa mua đủ nguyên liệu (Phát hiện mới)**
    - **Vị trí:** [game.js:6218-6219](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6218-L6219), [friendship.js:104-110](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/friendship.js#L104-L110).
    - **Tái hiện:** Đạt 25 ❤️ với Cáo Kính trước khi mua Soda Biển, mở *Sổ công thức* → món riêng của Cáo Kính không hiện cả ở dạng khóa (khác với `TRIPLE_LAYER_RECIPES` ở dòng kế bên vẫn hiện dạng khóa kèm nguyên liệu cần mua).

19. **Một số chi tiết nhỏ / mã thừa (Phát hiện mới):**
    - [game.js:1498](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L1498): chủ đề `festival` dùng chung nhánh `privateOrder.snack` nên thanh gợi ý hiện icon `🌿` (của Sân Vườn) thay vì `🎉`.
    - [game.js:6812-6823](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/game.js#L6812-L6823): nút *Sao chép chỉ số (JSON)* không xuất dữ liệu `projects` (5D).
    - [graduation.js:38](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/graduation.js#L38): trường `celebrated` được lưu nhưng không đọc/ghi ở đâu.
    - [journal-view.js:141](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/journal-view.js#L141): biểu thức thừa `Object.values(...).reduce((n, _, i) => n, 0)` luôn trả về `0`.

---

## 2. Yêu cầu trong docs đã chốt mà code chưa làm hoặc làm lệch

1. **5D — Dự án trang trí dài hạn ([giai-doan-5-de-xuat.md:107-113](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L107-L113), [giai-doan-5d.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5d.md)):**
   - Docs yêu cầu *"Mỗi bước cần cả một mục tiêu gameplay và lựa chọn trang trí"*, *"Mỗi dự án cho xem trước và đổi lại đồ đã mua"*, *"Người có nhiều tiền sẵn vẫn cần trải nghiệm từng bước"*.
   - **Code làm lệch:** Không có phần xem trước trước khi chi xu; không có lựa chọn trang trí theo từng bước hay hình vẽ khu vực mới trên nền quán (chỉ thêm emoji vào `#projectShowcase` với duy nhất 1 viền màu chung); mọi điều kiện `check(p)` trong [projects.js:16-112](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/projects.js#L16-L112) đều dùng số liệu tích lũy quá khứ nên người có sẵn tiền ở Lv.42+ có thể bấm xây trọn 12/12 bước trong 1 phút mà không cần chơi thêm ca nào.

2. **5C — Ca chủ đề mở rộng ([giai-doan-5c.md:5-11](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L5-L11), [giai-doan-5-de-xuat.md:94-95](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L94-L95)):**
   - **Bàn thử vị (`lab`):** Docs chốt *"pha biến thể theo hai tiêu chí"* và thưởng *"📜 Trang công thức ký tên / có tên người chơi"*. Thực tế cả 4 đề `lab` ([workshop.js:24-31](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L24-L31)) đều chọn `reqTop` trùng đúng topping vốn đã có của công thức gốc (chỉ thay đổi cờ `needsShake`), còn phần thưởng chỉ là 1 emoji `📜` trên `#workshopShowcase`, không có trang công thức hay tên người chơi.
   - **Lễ hội bạn bè (`festival`):** Docs chốt *"chiều lòng cặp khách quen"* và thưởng *"🎪 Bảng hiệu Lễ hội & Ảnh nhóm"*. Thực tế [workshop.js:118](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/workshop.js#L118) chỉ lấy `r.pair[0]` (khách thứ 2 không xuất hiện), thưởng chỉ là 1 emoji `🎪`, không có ảnh nhóm hay bảng hiệu.
   - **Tài liệu tự mâu thuẫn:** [giai-doan-5c.md:18](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L18) còn ghi *"8 đơn này"* (từ lúc mới có 2 chủ đề, nay là 20 đơn) và [giai-doan-5c.md:52](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5c.md#L52) vẫn ghi *"Tuần lễ Barista cũng chưa thuộc đợt thử này"* dù dòng 3 đã chốt triển khai đủ 5/5 chủ đề.

3. **5E — Lễ Tốt Nghiệp Lv.50 ([giai-doan-5e.md](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5e.md), [giai-doan-5-de-xuat.md:122](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-5-de-xuat.md#L122)):**
   - Docs chốt chọn Món Đại Diện *"từ thực đơn đã sở hữu"* (code cắt 12 món cơ bản), *"Cúp & Bảng hiệu Lv.50"* bật/tắt tùy ý (code chỉ có 1 nhãn `#gradTrophy` không tắt được và không có bảng hiệu riêng), và theo dõi `postShifts` sau Lv.50 (code đếm lệch +1 ngay ca tốt nghiệp).

4. **Giai đoạn 1 — Khôi phục khi kết nối lại Cloud ([giai-doan-1.md:10](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/giai-doan-1.md#L10)):**
   - Docs chốt dùng bản cloud và giữ bản local tạm ở `_offline_backup` *"khi có chỗ"*. Thực tế khi không có chỗ (quota), code lại không bỏ qua `localRes` và có thể nạp nhầm bản local tạm.

5. **Next Goal Director chưa đồng bộ Giai đoạn 5 ([goals.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/js/goals.js)):**
   - `BaristaGoals.getNextGoal()` vẫn dừng ở phạm vi Giai đoạn 4 (`barista57`), chưa điều hướng người chơi tới tuyến truyện 5B, Ca chủ đề 5C, Dự án 5D hay các bước chuẩn bị Tốt nghiệp 5E (Lv.45–50); khi chạm Lv.50 lập tức báo `complete` dù 5B/5C/5D chưa xong.

---

## 3. Lỗ hổng test (những gì 66 test Node + `browser-test.cjs` hiện chưa phủ)

1. **Không kiểm tra `getComputedStyle(el).display` và va chạm hình học (bounding-box):**
   - [browser-test.cjs:184-196](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L184-L196) chỉ assert thuộc tính DOM `.hidden`, nên bỏ lọt hoàn toàn lỗi CSS `display: inline-flex`/`display: block` ghi đè `[hidden]` trên `#gradTrophy`, `#projectShowcase`, `#workshopShowcase`, `#dayWorkshop`, `#dayGraduation`, và bỏ lọt việc `.practicing` ẩn thanh đếm ngược 24s ở Tuần lễ Barista.
   - Không kiểm tra trạng thái ẩn của `#gradTrophy` / `#dayWorkshop` / `#dayGraduation` ở người chơi cấp thấp (Lv.1–44).
   - Không kiểm tra chồng lấn tọa độ giữa các phần tử trong `.counter-ledge`.

2. **`docs/save-test.cjs` chưa có test round-trip & migration cho 5D (`projects`) và 5E (`graduation`):**
   - Tuy [save-test.cjs:20](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/save-test.cjs#L20) có nạp `projects.js` và `graduation.js`, không có bài test nào kiểm tra lưu/đọc local, cloud, BP3, hay mở bản lưu v9 cũ (trước 5D/5E) có bảo toàn `projects` và `graduation`.
   - Chưa có test mô phỏng lỗi `QuotaExceededError` riêng cho key `_offline_backup` trong nhánh reconnect offline→cloud.

3. **Thiếu test tích hợp luồng thật cho 5D & 5E trong `browser-test.cjs`:**
   - Chưa test kịch bản lên Lv.50 trong ca rồi `finishDay()` để kiểm tra `graduation.postShifts === 0` ngay ca tốt nghiệp và lên `1` ở ca sau.
   - Chưa test chọn món Signature / Bạn thân / 3 Tầng ở Lv.47 (nếu có sẽ bắt ngay `.slice(0, 12)`).
   - Chưa test bấm nút 5A (`data-trip`, `data-label`, `data-trip-page`) ở Lv.45+ mà vẫn giữ thẻ 5E trên màn hình.
   - Chưa test nhập mã BP3 hồ sơ cũ Lv.50 đang ở `needsRestock: true`.
   - Chưa test 3 nút chuyển nhanh sau Lv.50 (`data-grad-replay`).
   - Chưa test mở 5D bằng điều kiện "24 món Studio Xu" khi Lv < 30, và xác minh 5D không làm đổi `fullShopDay`.

4. **Thiếu test cho các biên logic khác:**
   - Race condition của `handleChallengeWalkout()` khi thoát/chuyển màn Thử Thách trong 550ms.
   - `restoreCareer()` thiếu `wasteCost` rồi gọi `finishDay()`.
   - Boot / import BP3 hồ sơ cũ đã đủ Full Shop trước 5A để kiểm tra `journey.metrics.first.shop.existing === true`.
   - Tặng bánh (`commitGift(true)`) khi đang trong ca có `#snackTrayBar` đang mở.
   - Rót thật bằng `PointerEvent` trong 3 chủ đề mở rộng (`lab`, `festival`, `week` hiện đang gán trực tiếp `cup.layers = ...` ở [browser-test.cjs:159](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/browser-test.cjs#L159)).
   - Vòng `requestAnimationFrame` thật, đa chạm/cảm ứng thiết bị thật và SDK Poki/CrazyGames thật (hiện bị tắt hoặc mock).

---

## 4. Đề xuất tính năng nên phát triển thêm (ưu tiên theo giá trị giữ chân người chơi)

*(Phần này tách riêng khỏi lỗi/lệch docs ở trên)*

1. **Ưu tiên 1 — Biến 5D (Dự án dài hạn) & 5E (Tốt nghiệp) thành thay đổi nhìn thấy rõ trong quán (giữ chân Lv.30–50+):**
   - Vẽ 4 lớp SVG thật trên nền `.cafe-scene` / `.station-bg-svg` cho 4 Dự án 5D (giàn đèn sân thượng, tường ảnh Polaroid khách quen, máy rang xay, tủ kính triển lãm) đổi màu theo bảng màu `🎟️`, có nút **Xem trước** trước khi bấm xác nhận.
   - Ở Lv.50, cho **Món Đại Diện Quán** xuất hiện trên thực đơn/bảng phấn với huy hiệu riêng (+5% boa hoặc khách khen lời thoại riêng) và **Khách Đồng Hành Danh Dự** thỉnh thoảng ghé phụ cổ vũ/tặng lời chúc, biến phần thưởng Lv.50 thành trải nghiệm sống thay vì chỉ là tấm bằng tĩnh.

2. **Ưu tiên 2 — Nâng cấp `Next Goal Director` nhận biết toàn bộ Giai đoạn 5 (giữ chân khoảng trống Lv.20–49):**
   - Điều hướng trực tiếp từ thanh mục tiêu HUD và Báo cáo cuối ngày tới: chương truyện Tri kỷ 5B sẵn sàng, Ca chủ đề 5C vừa mở ở Lv.25/30/35/40/45, bước Dự án 5D đủ điều kiện và các mốc Lv.45–50. Giúp người chơi luôn thấy rõ *"ca sau mở gì"* mà không phải tự lục 9 tab Sổ quán.

3. **Ưu tiên 3 — Nhiệm vụ theo bước thực chơi cho 5D & Mở rộng Bàn R&D theo mùa/đề bài (giữ chân sau khi mua hết Shop):**
   - Thay điều kiện hồi tố của 5D bằng mục tiêu ngắn 2–3 ca (giống 5B) hoặc mục tiêu theo chi nhánh/kỹ năng để người nhiều tiền vẫn có hành trình trải nghiệm từng khu vực.
   - Cho phép **lưu và đặt tên 1–3 công thức biến thể thắng ở Bàn thử vị (5C)** làm *"Món Đặc Biệt Hôm Nay"* (tùy chọn bật/tắt xuất hiện 1 lần/ca) để biến phần thưởng *"Trang công thức ký tên"* thành cơ chế chơi thật sự.

4. **Ưu tiên 4 — Khả năng tiếp cận & tiện nghi đa nền tảng (mở rộng đối tượng & giữ phiên dài):**
   - Hỗ trợ **điều khiển bàn phím** trên desktop (phím `1–5` giữ để rót, `Q/W/E/R/T` thêm đá & topping, `Space` lắc, `Enter` giao ly — kèm tự `stopPouring()` khi `blur`).
   - Tôn trọng `prefers-reduced-motion` (giảm rung lắc/nhấp nháy) và thêm nút tắt/bật hiệu ứng cho máy yếu.
   - **Gom nhóm lại 9 tab Sổ quán** (ví dụ gộp *Hành trình + Tốt nghiệp*, gom *Tuần + Huy hiệu + Thống kê* hoặc dùng thanh tab cuộn ngang gọn 1 hàng) để giao diện sạch hơn trên màn hình nhỏ.
