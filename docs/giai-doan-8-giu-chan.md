# Giai đoạn 8 · Giữ chân người mới và lý do quay lại

Ngày lập: 2026-12-31. Nhánh `nguoi-moi-onboarding`, gốc `cfbb81e`.
Đầu vào: bản đánh giá lộ trình mở khóa (chat 2026-12-31), [lộ trình mở khóa](lo-trinh-mo-khoa-va-huong-dan.md), [thời gian mở khóa](thoi-gian-mo-khoa-va-giu-chan-nguoi-choi.md).

Tài liệu này ghi lại các điểm yếu đã nêu, kết quả kiểm chứng trên code, và hướng xử lý được chọn trước khi code.
Mọi nhận định là suy luận từ code và mô phỏng. Chưa có dữ liệu người chơi thật.

## 1. Điểm yếu và kiểm chứng trên code

Quy ước: **Đúng** là code xác nhận đúng như đánh giá. **Sai một phần** là code cho thấy đánh giá cần sửa.

### Y1. Ngày 2 quá tải · Đúng

- `js/coach.js` có 3 coach cho 3 tab Cửa hàng (`shop_equipment`, `shop_decor`, `shop_branches`), cả ba đều `day: 2`.
- Ngày 2 còn có coach `quick_restock`, `restock_shop`, `shop`, `checkin`, `quests`, `daily_tab`, và `settings` khi về màn đầu. Tổng cộng khoảng 9 bong bóng trong một ngày, trái với nguyên tắc "mỗi ngày một thứ".
- **Phát hiện thêm:** thanh mục tiêu (`js/goals.js`, mục 1) ưu tiên mục tiêu "Chi nhánh 2: 680 🪙 + 24 ⭐" ngay từ lúc Cửa hàng mở ở Ngày 2. Mục tiêu gần và làm được ngay là mua 🍓 Sữa Dâu, nhưng nó bị đẩy xuống dưới.

### Y2. Ngày 3 có tiền thuê cùng 2 thứ mới · Sai một phần

- Tiền thuê chi nhánh đầu là 22 🪙/ngày (`js/recipes.js`), miễn 2 ngày đầu (`OPENING_GRACE_DAYS = 2`).
- `addCoins` chặn ví không xuống dưới 0.
- ⚡ Nhập theo gợi ý đã chừa sẵn tiền thuê (`plan.rent`).
- Kết luận: tiền thuê không đủ lớn để làm người mới lỗ nặng. Vấn đề thật là **không có báo trước**:
  - Ghi chú cuối báo cáo Ngày 2 không nhắc tiền thuê.
  - Ở báo cáo Ngày 3, dòng tiền thuê nằm trong `<details id="dayDetails">`, mặc định đóng (`game.js:4988`). Người chơi chỉ thấy tổng Chi phí tăng mà không biết vì sao (Gemini phát hiện, tech lead kiểm chứng).
  - Sáng Ngày 3, dưới nút ⚡ đã có dòng "(giữ 22 🪙 tiền thuê)", nhưng đó là lần đầu tiền thuê được nhắc tới.

### Y3. Thiếu lời hẹn quay lại · Đúng, nặng hơn đánh giá

- Màn đầu đã có khung "Hôm nay" từ Ngày 2 (`renderStartToday`): điểm danh, quà ngày mai, nhiệm vụ hôm nay. Nhưng khung này chỉ hiện **khi người chơi đã quay lại**. Lúc đang chơi hoặc lúc rời đi, không có gì nhắc.
- **Phát hiện 1:** phần thưởng theo ngày thật gần như toàn là 🎟️ Tem:
  - Điểm danh: ngày 2, 4, 6, 7 trả Tem.
  - Cả 6 nhiệm vụ hôm nay chỉ trả Tem và XP.
  - Thử thách ngày trả Tem.
  - Tem chỉ dùng được ở Studio (mở Ngày 14 hoặc 55 ⭐). Người mới nhận một thứ không biết để làm gì, và game không nói Tem dùng vào đâu.
- **Phát hiện 2 (lỗi):** nhiệm vụ hôm nay được bốc ngẫu nhiên 3 trong 6 (`generateQuestsForDate`), không xét tính năng đã mở hay chưa.
  - `real_vip` cần khách VIP (Ngày 5). `real_special` cần món Mix, Tùy chỉnh hoặc Signature (sớm nhất là khách dặn riêng, Ngày 3).
  - Người mới ở Ngày 2 có xác suất khoảng **80%** nhận ít nhất một nhiệm vụ không thể làm. Cách tính: bộ 3 không có cả 2 nhiệm vụ trên chỉ có C(4,3)/C(6,3) = 4/20 = 20%.

### Y4. Thử thách ngày mở muộn (Ngày 9) · Sai một phần

- Đề thử thách ngày (`challenges.dailyStage`) có cấp độ 24, dùng công thức nhóm MID/HARD (khoai môn, soda), và có kiểu `mystery`, `vip_rush`.
- Đưa nguyên đề này lên Ngày 5 sẽ ném người mới vào món chưa học và cơ chế chưa mở (Ẩn Ý mở Ngày 10). Phần thưởng lại là Tem, tức chưa dùng được.
- Kết luận: **không** dời Thử thách ngày lên sớm. Lý do quay lại hằng ngày cho người mới nên dựa vào điểm danh và nhiệm vụ hôm nay, sau khi đã sửa Y3.

### Y5. Mốc cảm xúc đến muộn · Sai một phần

- Khách đạt 3 ❤️ (hạng "Khách quen") thì báo cáo ngày đã hiện thẻ `friend-moment` kèm câu thoại riêng (`friendship.tierMoments`, `story.*.1`). Mỗi ly 3⭐ cho +1 ❤️.
- Gemini chỉnh lại nhịp: ngày đầu chỉ có khoảng 4 khách, chia cho 4 khách quen. Vì vậy mốc 3 ❤️ của một khách thường rơi vào Ngày 3–5, không phải 1–2 ngày đầu.
- Điểm yếu còn lại:
  - Thẻ chỉ có chữ, không có ảnh khách. Đây là một dòng nghiêng giữa báo cáo, dễ bị lướt qua.
  - `getStory()` chặn hạng dưới 2, nên câu thoại hạng "Khách quen" không đọc lại được trong Sổ công thức.

### Y6. Phút 30–45 dễ mất mục tiêu · Chưa đủ dữ liệu

- Thanh mục tiêu (`goals.js`) đã xếp hàng mục tiêu tiếp theo khá dài: chi nhánh, hạng, R&D, bưu thiếp, vị, thiết bị, trang trí, mẫu ly, Studio, Lv, Tri kỷ, Dự án…
- Không có số liệu thật cho biết người chơi bỏ ở đâu. Sửa mù phần này dễ làm sai. Để sau khi có Poki Playtest.

### Y7. Bong bóng nhiều chữ · Đúng, mức nhẹ

- Câu coach dài 8–15 từ và không có biểu tượng. Người chơi nhỏ tuổi hoặc không đọc được tiếng Việt, tiếng Anh sẽ khó hiểu.

### Điểm yếu bổ sung từ khảo sát lần 5 của Gemini (tech lead đã kiểm chứng)

- **Y8. HUD và thanh mục tiêu lệch nhau.** `updateTopResources()` (`game.js:1876-1906`) tự vẽ mục tiêu Chi nhánh/Hạng, không đi qua `BaristaGoals`. Bấm vào thanh thì lại chạy `BaristaGoals`. Toàn bộ chuỗi mục tiêu của `goals.js` chỉ lên HUD sau khi đã có đủ chi nhánh và đạt Hạng S.
- **Y9. Đổi Xu lấy Tem vẫn lộ sớm.** Khung đổi hiện ngay khi ví có 1 Tem (`game.js:433`). Đợt `hd-*` báo "Đổi Tem mở cùng Studio" là chưa đúng hẳn: chỉ cần nhận 1 nhiệm vụ hôm nay ở Ngày 2 là thấy khung đổi 600 🪙 lấy 1 Tem.
- **Y10. Chơi liền không qua màn đầu thì không biết có Điểm danh.** Bấm "Nhập kho ngày mai" liên tục từ Ngày 1 thì không bao giờ thấy khung "Hôm nay" (`renderStartToday`) hay coach `checkin`. Người rời game sau Ngày 2 không biết có quà 7 ngày.
- **Y11. `real_special` đếm thiếu.** Đơn đổi đá có nhãn "Khách dặn riêng" (`isCustomizedOrder`, `game.js:3746`), nhưng `isShiftSpecialOrder` (`game.js:183`) chỉ đếm Mix và đổi topping. Phục vụ khách dặn riêng đổi đá không tăng tiến độ nhiệm vụ.
- **Y12. Không có gì đổi theo ngày thật trong vòng pha chế.** Thời tiết, sự kiện tuần, mời khách đều chạy theo ngày trong game và cày hết được trong một phiên. Chỉ `dailyMeta` (điểm danh, nhiệm vụ hôm nay) chạy theo ngày thật, mà phần thưởng của nó lại là Tem.
- **Để sau:** cảnh báo mất save khi trình duyệt chặn bộ nhớ (chỉ có một dòng nhỏ ở màn đầu); lễ hội cuối tuần.

## 2. Hướng xử lý

Ghi theo thứ tự triển khai. Task id dùng tiền tố `gc-` (giữ chân). Chi tiết từng task, file sửa và tiêu chí xong nằm trong [agent/plan.md](agent/plan.md).

| Đợt | Id | Điểm yếu | Hướng xử lý | Không làm |
|---|---|---|---|---|
| A | `gc-quests` | Y3 (lỗi 2), Y11 | Chỉ bốc nhiệm vụ hôm nay trong số nhiệm vụ làm được với tính năng đã mở. Nhiệm vụ không làm được mà chưa có tiến độ thì thay riêng nhiệm vụ đó. `real_special` đếm cả đơn đổi đá | Không đổi phần thưởng, không đổi số nhiệm vụ |
| A | `gc-exchange` | Y9, Y3 (phát hiện 1) | Khung đổi chỉ hiện khi Studio đã mở hoặc đã từng đổi. Ví Tem ghi rõ Tem để dành cho Studio | Không đổi giá đổi |
| A | `gc-shop` | Y1, Y8 | Hồ sơ mới: tab Thiết bị mở Ngày 3, Trang trí Ngày 4, Chi nhánh Ngày 5. Tab chưa mở thì ẩn. Mục tiêu không trỏ tới tab chưa mở; Ngày 2–4 ưu tiên mua vị mới. HUD dùng chung `BaristaGoals`. Coach từng tab đổi ngày theo | Save cũ giữ nguyên; không đổi giá |
| A | `gc-rent` | Y2 | Báo cáo Ngày 2 báo trước tiền thuê. Dòng Chi phí ghi "(gồm thuê n 🪙)". Không dùng coach, vì dòng chi tiết đang đóng | Không đổi tiền thuê, không đổi số ngày miễn |
| B | `gc-comeback` | Y3, Y10 | Báo cáo ngày từ Ngày 2: còn quà điểm danh thì có dòng nhận ngay. Đã nhận thì hẹn ngày mai (quà ngày mai, nhiệm vụ mới, món hot mới), một lần mỗi phiên sau 3 báo cáo hoặc 8 phút | Không thêm thông báo đẩy |
| B | `gc-hot` | Y12 | Món hot hôm nay: mỗi ngày thật chọn 1 món đã mở, +30% giá ly, ít nhất 1 đơn mỗi ca, hiện ở màn đầu | Không đổi giá gốc |
| C | `gc-moment` | Y5 | Thẻ khách quen có ảnh biểu cảm. Câu thoại hạng 1 đọc lại được | Không đổi số ❤️ |
| C | `gc-icon` | Y7 | Mỗi coach có icon tĩnh khoảng 20px | Không viết lại câu |

**Quyết định không làm, kèm lý do:**
- Dời Thử thách ngày lên sớm (xem Y4).
- Giảm tiền thuê (xem Y2).
- Thêm Xu vào quà điểm danh ngày trả Tem (Gemini đề xuất): ở Ngày 7, thu nhập đã khoảng 480 🪙/phút nên vài chục Xu không tạo được lý do quay lại. Thay bằng món hot (`gc-hot`).
- Sửa mục tiêu phút 30–45 (xem Y6): chờ dữ liệu.
- Thêm ngôn ngữ khác, đổi tần suất quảng cáo: ngoài phạm vi, chờ số liệu Poki Playtest.

## 3. Kết quả triển khai (2026-12-31)

Người làm từng task:
- **Gemini:** `gc-quests`. Lúc đó Codex lỗi đăng nhập.
- **Codex:** 7 task còn lại.
- **Sửa thêm 1 vòng:** `gc-comeback`, vì bấm Nhận quà trong báo cáo xong thì dòng biến mất thay vì chuyển sang lời hẹn ngày mai.

| Bộ test | Trước (`cfbb81e`) | Sau |
|---|---|---|
| `node --test docs/*-test.cjs` | 109 đạt, 1 bỏ qua | 116 đạt, 1 bỏ qua |
| `audit` | đạt | đạt |
| `economy`, Sự nghiệp (xu/phút) | 484 | 507 (món hot, khoảng +5%) |
| `economy`, Đua (xu/phút) | 422 | 422 |
| `journey-balance`, phút lên Lv.50 | 854,5 | 853,2 |
| Chrome 390×844 / 320×568 / 1366×768 | 1020 / 1020 / 1019 | 1083 / 1083 / 1082 |
| Tiếng Anh 390×844 / 320×568 | 197 / 204 màn | 199 / 199 màn |
| Retention probe | 183 | 183 |

**Hạn chế còn lại:**
- Món hot lưu trong RAM. Tải lại trang sau khi mua vị mới có thể đổi món trong cùng ngày.
- Lời hẹn ngày mai dùng `performance.now()`, tức tính từ lúc mở trang, kể cả thời gian treo máy.
- Nhiệm vụ ca `serve_special` giờ đếm cả đơn đổi đá, nên dễ hoàn thành hơn một chút.
- Chưa ai xem trên điện thoại thật.

## 4. Cách đo sau khi làm

- Test tự động: `node --test docs/*-test.cjs`, `audit`, `economy`, `journey-balance`, browser-test ở 3 cỡ màn, tiếng Anh, retention probe.
- Sau khi gửi Poki Playtest, theo dõi:
  - Tỷ lệ người chơi qua Ngày 3.
  - Thời gian chơi trung bình.
  - Tỷ lệ quay lại ngày hôm sau.
