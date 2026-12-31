# Giai đoạn 7 · Sẵn sàng phát hành Poki và giữ chân người chơi

Mục tiêu: phát hành trên Poki, tăng thời gian chơi mỗi phiên và tỷ lệ quay lại. Kế hoạch, lý do và phần đồng ý/không đồng ý với Gemini nằm trong [plan.md](agent/plan.md). Khảo sát nguyên văn nằm trong [research.md](agent/research.md).

Người chơi Poki thường chơi mỗi phiên 10–25 phút. Vì vậy đợt này tập trung vào 3 phút đầu, phút 10–45 và lý do quay lại hôm sau. Đợt này không thêm nội dung cuối game.

## 1. Đợt 1 · Sẵn sàng Playtest

| Hạng mục | Đã làm |
|---|---|
| Kẹt ở Thử Thách (P0) | Màn kết quả có nút "🏠 Thoát Thử Thách". Ca Sự nghiệp đang dở được giữ nguyên. Kết thúc màn Thử Thách hoặc Đua thì đóng mọi modal khác trước khi hiện kết quả |
| Chặn mở trước ngày | Shop, R&D, Luyện pha, Sổ quán không mở được trước ngày mở khóa bằng bất kỳ lối tắt nào (`requireFeature`) |
| Thông báo nổi | Hiện trên cả modal và màn đầu. Lưới điểm danh tô đúng ô. Lời chúc tốt nghiệp được lưu |
| Thiếu topping | Chỉ cảnh báo nhẹ, vẫn giao được. Thiếu nước (dưới 95%) giữ hành vi cũ |
| Phím | Esc bấm hộ nút Đóng. Space và mũi tên không cuộn khung trang. Trong ca, Space luôn lắc kể cả khi đang chọn một nút |
| Poki SDK | `gameLoadingFinished`, `gameplayStart/Stop` theo modal và ẩn tab, sau quảng cáo chỉ chạy tiếp nếu trước đó đang chơi, `AudioContext.suspend` khi quảng cáo, `adBlocked` ẩn nút thưởng, `commercialBreak` khi chơi lại |
| Bản build | `node scripts/build-poki.cjs` tạo `dist/poki/`: chèn SDK Poki, bỏ phần CrazyGames và cloud, báo lỗi nếu còn chữ "CrazyGames". Bản dev không nạp SDK ngoài |
| Tiếng Anh | `js/i18n.js` (`t`, `fmt`, `setLang`, `applyDom`). Mặc định `en`, trình duyệt tiếng Việt thì `vi`. Đổi được trong Cài đặt (`settings.lang`). URL `?lang=vi` để test |
| Thu gọn | Màn đầu có 1 nút chính. HUD Sự nghiệp có 1 dòng mục tiêu. Báo cáo ngày có 3 dòng, chi tiết nằm trong mục mở rộng |
| Chấm điểm | Chip `💧 Nước · 🧊 Đá · ✨ Topping` sau khi giao, `💎 Hoàn Mỹ!` khi đạt 100/100 (`journal.metrics.flawless`). Không đổi xu, XP hay sao |

## 2. Đợt 2 · Nhịp ngày và lý do quay lại

| Hạng mục | Đã làm |
|---|---|
| `pk-pace` | Lịch "mỗi ngày một thứ mới" (mục 3), kèm dòng "🔜 Ngày mai: …" ở màn đầu và báo cáo ngày |
| `rt-welcome` | Từ Ngày 2, màn đầu có thẻ "🎁 Quà điểm danh" nhận bằng 1 chạm, dòng "Ngày mai: …" và "📅 Nhiệm vụ hôm nay a/3". Dùng chung đường nhận với tab Hôm nay |
| `rt-friend` | Khách vượt mốc 3/10/25/50 tim trong ca thì báo cáo ngày hiện thẻ "💬 … giờ là Khách quen/Bạn bè…" kèm một câu thoại. Thêm 6 câu ở mốc Khách quen. Tối đa 2 thẻ, không thêm trường save |
| `rt-daily` | Thử thách hằng ngày mở cùng Thử Thách 30 Màn, gồm 4 khách. Đề sinh từ ngày thực nên cùng ngày là cùng đề. Lần đầu đạt từ 2⭐ trong ngày nhận `+1 🎟️ +40 XP`. Chơi lại chỉ ghi kỷ lục. Không tính vào sao 30 màn. Lối vào: thẻ trên màn đầu và tab Hôm nay |
| `pk-i18n-late` | Tiếng Anh cho Hành trình, truyện Tri kỷ, Ca chủ đề, Dự án, Tốt nghiệp |
| `rt-goals` | Từ Lv.45, mục tiêu Tốt nghiệp đứng trước 90⭐ Thử Thách và Studio. Sau Lv.50, nếu còn đang theo truyện thì không báo 100% |
| `rt-bp3` | Khôi phục mã: lần chạm đầu xem trước "Ngày · xu · Lv" của hai hồ sơ, lần chạm thứ hai mới thay. Sửa mã thì phải xem trước lại |

## 3. Lịch "mỗi ngày một thứ mới"

> **Cập nhật 2026-12-31 (hd-\*):** Dự báo và Sổ quán dời sang Ngày 4, Đổi Tem mở cùng Studio, nút dẫn tới tính năng chưa mở bị ẩn hẳn, và mỗi nút mới có một câu hướng dẫn (coach mark). Lịch đầy đủ cho mọi nút kèm câu hướng dẫn vi/en nằm ở [lo-trinh-mo-khoa-va-huong-dan.md](lo-trinh-mo-khoa-va-huong-dan.md). Bảng dưới đã cập nhật theo lịch đó.

Áp dụng cho hồ sơ bắt đầu từ Ngày 1 (`tutorials.pace = 'v2'`). Save đã qua Ngày 1 trước khi cập nhật giữ lịch GĐ6 (`'legacy'`), nên không ai bị khóa lại thứ đã thấy hoặc đã dùng. Thứ đã sở hữu luôn dùng được.

| Ngày | Mở thêm |
|---:|---|
| 1 | 3 vị gốc, rót 1–2 tầng, lắc, kem tặng |
| 2 | Nhập kho (nước và topping, ⚡ Nhập theo gợi ý), 🏪 Cửa hàng (🍓 Sữa Dâu), 🎁 Điểm danh và tab Hôm nay |
| 3 | 📝 Khách dặn riêng, 🧋 Luyện pha, 🌦️ Thời tiết |
| 4 | 📊 Dự báo chi tiết & tự chọn ngân sách, 📔 Sổ quán, 🍊 Trà Đào Cam (hoặc sớm hơn ở 12⭐) |
| 5 | 👑 Khách VIP, 🔥 Ngày cao điểm đầu tiên |
| 6 | ⚡ Đua Điểm, 🧪 R&D |
| 7 | 🥐 Bánh ngọt |
| 8 | 📢 Quảng bá, 🎨 Món Mix |
| 9 | 🏆 Thử Thách 30 Màn + Thử thách hằng ngày, 🟣 Khoai Môn (hoặc 30⭐) |
| 10 | 🕵️ Khách Ẩn Ý, 🐾 Mèo phụ bếp |
| 12 | 🫧 Soda Biển, ✨ Mẫu ly (hoặc 45⭐) |
| 13 | 🎩 Nhà phê bình |
| 14 | 🎨 Studio trang trí và 🎟️ Đổi Xu lấy Tem (hoặc 55⭐) |

- Bảng lịch gom ở một chỗ: `PACE` và `SALE` trong `js/game.js`. `window.BaristaPace` cho `goals.js` biết món nào chưa bán, để thanh mục tiêu không chỉ tới món đang khóa.
- Khách vẫn gọi bánh nếu trong kho đã có bánh. Chỉ nút nhập bánh mới chờ tới Ngày 7.
- Corgi (15⭐) và Capybara (35⭐) vẫn mở theo sao.

**Ảnh hưởng kinh tế (hồ sơ mới):** `economy.cjs` đo ở Ngày 7. Doanh thu Sự nghiệp từ 540 xuống 484 xu/phút, vì Ngày 7 chưa có món Mix và mới có VIP từ Ngày 5. Đua không đổi (422). `journey-balance.cjs` lên Lv.50 mất 852 phút, có 5A mất 794 phút (trước là 849/791). Thay đổi này có chủ đích: nhịp đầu game chậm lại để mỗi ngày có một thứ mới. Không đổi giá hay hệ số.

## 4. Quy tắc và giới hạn

- Giữ schema v9, khóa `boba_paws_barista_save_v3`, mã BP3. Trường mới đều có mặc định: `settings.lang`, `tutorials.pace`, `tutorials.u_rnd`, `dailyMeta.dailyChallenge`, `journal.metrics.flawless`.
- Thử thách hằng ngày dùng ngày máy giống điểm danh, nên đổi ngày máy có thể nhận thêm. Đây là đánh đổi đã chấp nhận từ plan trước.
- Bản tiếng Anh do AI viết. Nên có người đọc thành thạo rà lại, nhất là các câu khách nói ẩn ý.
- Chưa thử với Poki SDK thật. Cần đối chiếu tài liệu Poki về tần suất `commercialBreak` khi có tài khoản dev.

## 5. Kiểm thử

```powershell
Get-ChildItem js/*.js,docs/*.cjs,scripts/*.cjs | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { throw $_.Name } }
node --test docs/*-test.cjs
node docs/audit.cjs; node docs/economy.cjs; node docs/journey-balance.cjs
foreach ($size in '390,844','320,568','1366,768') { $env:VIEWPORT=$size; node docs/browser-test.cjs }
$env:PROBE_RETENTION='1'; node docs/browser-test.cjs; $env:PROBE_RETENTION='0'
$env:LANG='en'; foreach ($size in '390,844','320,568','1366,768') { $env:VIEWPORT=$size; node docs/browser-test.cjs }; $env:LANG=''
node scripts/build-poki.cjs
```

**Kết quả (2026-12-31, cuối Đợt 2):**

| Kiểm tra | Kết quả |
|---|---|
| `node --check` mọi JS/CJS | Đạt |
| `node --test docs/*-test.cjs` | 107/107 đạt (bản Chrome bỏ qua có chủ ý, chạy riêng) |
| `audit` / `economy` / `journey-balance` | Đạt. Sự nghiệp 484 xu/phút (hồ sơ v2, Ngày 7), Đua 422. Lên Lv.50 mất 852 phút, có 5A mất 794 phút |
| Chrome tiếng Việt 390×844 / 320×568 / 1366×768 | 856 / 856 / 855 kiểm tra đạt |
| Chrome lượt biên | 183 đạt |
| Chrome quét tiếng Anh 390×844 / 320×568 / 1366×768 | 207 / 196 / 205 màn hình, không sót chữ Việt (trừ tên món giữ chủ đích), không tràn chữ |
| `node scripts/build-poki.cjs` | Đạt, không còn chữ CrazyGames |

Gemini review độc lập phần code Đợt 2 (nguyên văn ở cuối [research.md](agent/research.md)). Các lỗi đã sửa: dòng "Ngày mai" trong báo cáo ngày bị trống (tính sau khi `profile.day` đã tăng), câu nhắc báo cáo theo lịch cũ, nút Khôi phục mã còn giữ trạng thái xác nhận sau khi đổi ngôn ngữ, đóng Cài đặt hoặc xuất mã, màn đầu không làm mới sau khi đóng modal, ảnh chụp tim đầu ca không xóa khi nhập mã, đề hằng ngày bị khóa cặp luật–công thức do dùng bit thấp của LCG.
