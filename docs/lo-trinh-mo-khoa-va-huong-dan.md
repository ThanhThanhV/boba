# Lộ trình mở khóa và hướng dẫn cho người mới

Ngày chốt: 2026-12-31. Áp dụng cho hồ sơ mới (`tutorials.pace = 'v2'`). Save cũ (`legacy`) giữ lịch cũ, không bị khóa lại thứ đã thấy và không bị hiện lại hướng dẫn tân thủ.
Nguồn: kiểm kê toàn bộ nút của Gemini (khảo sát lần 4 trong [agent/research.md](agent/research.md)), tech lead kiểm chứng trên code rồi quyết định.

## 1. Nguyên tắc

1. **Mỗi nút người chơi nhìn thấy là một tính năng.** Nút chỉ xuất hiện khi tính năng đã mở. Không còn nút hiện ra rồi báo "🔒 mở từ Ngày…". Phần báo trước chỉ nằm ở dòng "Ngày mai: …".
2. **Mỗi ngày một thứ mới.** Ngày 1 chỉ học pha và giao ly. Từ Ngày 2, mỗi ngày mở 1–2 thứ liên quan với nhau.
3. **Lần đầu một nút xuất hiện, có đúng một câu hướng dẫn trỏ vào nó** (coach mark): viền sáng lên nút và một bong bóng 1 câu "bấm để làm gì, được gì". Bấm chính nút đó hoặc bấm "Đã hiểu" thì bong bóng tắt vĩnh viễn.
4. **Không làm phiền:** mỗi lúc chỉ có một bong bóng, có hàng đợi theo độ ưu tiên. Bong bóng không phủ màn, không che nút chính (Mở quán, Mở ca, Giao ly, Nhập kho ngày mai). Trong ca, bong bóng trên HUD chỉ hiện lúc đầu ca và tạm dừng đồng hồ kiên nhẫn của khách khi đang hiện.
5. **Hai lớp hướng dẫn:**
   - Thao tác pha chế trong ca (rót, topping, lắc, giao, bánh, khay 2, Ẩn Ý, đổ bỏ) dùng bàn tay `#tutPointer` và dòng `#pourGuide` có nhãn "✨ Mới!".
   - Nút tính năng và nút trong modal dùng hệ thống coach mark chung (`CoachGuide`).

## 2. Lịch mở khóa theo ngày

| Mốc | Mở mới | Hướng dẫn lần đầu |
|---:|---|---|
| **Ngày 1** | Mở quán, rót nước, topping, đá, lắc, Giao ly, Pha lại (đổ bỏ), Hết hàng (từ chối khách). HUD: 🎯 Nhiệm vụ (chỉ tab Ca này), 📖 Sổ công thức (chỉ tab Công thức và Khách quen), ⚙️ Cài đặt. Thanh mục tiêu chỉ hiện tiến độ ca khai trương, bấm không mở Cửa hàng | Bàn tay và `#pourGuide` cho 2 khách đầu (giữ như hiện tại) |
| **Cuối Ngày 1** | Báo cáo ngày, nút 🏪 Cửa hàng & nâng cấp | Coach `shop` trên nút Cửa hàng của báo cáo |
| **Ngày 2** | 📦 Nhập kho: ⚡ Nhập theo gợi ý, nhập tay từng vị. 🏪 Cửa hàng: chỉ tab Vị (🍓 Sữa Dâu). Màn đầu: 🎁 Điểm danh, 📅 Nhiệm vụ hôm nay (chỉ gồm nhiệm vụ làm được), 🔥 Món hot hôm nay (+30% giá ly, đổi theo ngày thật). Tab "Hôm nay" trong 🎯, ví Tem ghi "để dành cho Studio". Báo cáo ngày: dòng nhận quà điểm danh, lời hẹn ngày mai (một lần mỗi phiên). Báo cáo Ngày 2 báo trước tiền thuê | Coach `quick_restock` (sáng Ngày 2), `restock_shop`, `shop`, `checkin` ở màn đầu, `quests` đầu ca, `daily_tab` |
| **Ngày 3** | 🎮 Chế độ → 🧋 Luyện pha, nút 🧋 Luyện trong Sổ công thức, 🌦️ Thời tiết, 📝 Khách dặn riêng, bắt đầu tính tiền thuê (dòng Chi phí ghi "gồm thuê"), tab ⚙️ Thiết bị trong Cửa hàng | Coach `modes`, `practice`, `practice_book`, `recipes` đầu ca, `shop_equipment` |
| **Ngày 4** | 📊 Dự báo chi tiết & tự chọn ngân sách, 📔 Sổ quán (5 tab: Tuần, Huy hiệu, Bưu thiếp, Thống kê, Màu tường), nút 💌 Album bưu thiếp trong tab Khách quen, 🍊 Trà Đào Cam (hoặc 12 ⭐), tab 🎨 Trang trí trong Cửa hàng | Coach `forecast`, `budget_slider`, `journal`, `themes`, `invite` (lần đầu đủ tiền mời), `shop_decor` |
| Khi máy < 70% | 🔧 Sửa máy ở màn nhập kho | Coach `repair` |
| **Ngày 5** | 👑 Khách VIP, 🔥 Ngày cao điểm đầu tiên, tab 🏠 Chi nhánh trong Cửa hàng | Hộp ngày cao điểm (đã có), coach `shop_branches` |
| **Ngày 6** | ⚡ Đua Điểm, 🧪 R&D (tab trong Sổ công thức, nút 📖 viền sáng) | Coach `endless`, `rnd` |
| **Ngày 7** | 🥐 Bánh ngọt (mục nhập kho và khay bánh trong ca) | Coach `snacks` ở nhập kho, "✨ Mới!" chạm khay bánh trong ca |
| **Ngày 8** | 📢 Quảng bá (khi ví ≥ 45 🪙), 🎨 Món mix | Coach `marketing` |
| **Ngày 9** | 🏆 Thử Thách 30 màn, 🌟 Thử thách hằng ngày, 🟣 Khoai Môn (hoặc 30 ⭐) | Coach `challenges`, `daily_challenge` |
| Khi có vị thứ 6 | Khay bình 1/2 | "✨ Mới!" trong ca: bình mới nằm ở Khay 2 |
| **Ngày 10** | 🕵️ Khách Ẩn Ý, 🐾 Mèo phụ bếp | "✨ Mới!" Ẩn Ý (đoán đúng +15 🪙, gợi ý −5 🪙), coach `helper` |
| **Ngày 12** | 🫧 Soda Biển (hoặc 45 ⭐), ✨ Mẫu ly | Coach `skins` |
| **Ngày 13** | 🎩 Nhà phê bình | Ghi chú lần đầu (đã có) |
| **Ngày 14** (hoặc 55 ⭐) | 🎨 Studio trang trí và 🎟️ Đổi Xu lấy Tem (mở cùng nhau; ai đã từng đổi thì vẫn thấy) | Coach `studio`, `exchange` |
| Khách đạt 10 ❤️ | 🎁 Tặng quà, 🥐 Tặng bánh | Coach `gift` |
| Barista Lv.15 (hoặc có một Tri kỷ) | Tab Hành trình, ghim mục tiêu, nút ⇄. Giai đoạn 9 dời từ Lv.20 xuống, xem [giai-doan-9-giua-game-va-save.md](giai-doan-9-giua-game-va-save.md) | Coach `journey_tab`, `swap_goal`. Thông báo lên Lv.15 ghi rõ mở Hành trình |
| Khi trình duyệt không lưu được | Dòng ⚠️ trong báo cáo ngày (thay dòng điểm danh), nút 💾 Sao lưu mở Cài đặt, dấu ⚠️ trên ⚙️ | Không cần coach |
| Barista Lv.20 | Tab Ca chủ đề với Tiệc trà Sân Vườn. Giai đoạn 10 dời từ Lv.25 xuống, xem [giai-doan-10-lv20-25.md](giai-doan-10-lv20-25.md) | Coach `workshop_tab`. Thông báo lên cấp dùng câu của mốc (danh hiệu và Sân Vườn) |
| Barista Lv.25 (hoặc sớm hơn khi mua hết Cửa hàng và bậc thầy, hoặc đủ 24 món Studio xu) | Tab Dự án. Giai đoạn 10 hạ mốc Lv từ 30 xuống 25; khóa Lv riêng của từng bước giữ nguyên. Chương 2 Tri kỷ cũng cần Lv.25 (và đã xong chương 1) | Coach `projects_tab` |
| Barista Lv.30 | Ca chủ đề Đêm ba tầng, tia rót Cầu Vồng | Thông báo lên cấp |
| Barista Lv.32 | Danh hiệu Bậc Thầy Pha Chế, chương 3 Tri kỷ (đã xong chương 2), bước 1 Dự án Xưởng rang | Thông báo lên cấp ghi đủ ba ý (giai đoạn 11) |
| Barista Lv.35 | Ca chủ đề Bàn thử vị, bước 1 Dự án Phòng tranh | Thông báo lên cấp ghi đủ hai ý |
| Dự án bước 2 (giai đoạn 12, xem [giai-doan-12-lv35-40.md](giai-doan-12-lv35-40.md)) | Xưởng rang bước 2 cần xong Ca Đêm ba tầng hoặc Lv.35 (lối Lv thêm ở giai đoạn 13). Phòng tranh bước 2 cần xong Ca Bàn thử vị hoặc Lv.38 | Câu điều kiện trong tab Dự án |
| Barista Lv.38 | Bước 3 Dự án Xưởng rang | Thông báo lên cấp ghi mốc kế tiếp |
| Barista Lv.40 | Ca chủ đề Lễ hội bạn bè | Thông báo lên cấp |
| Barista Lv.40–44 (giai đoạn 13, xem [giai-doan-13-lv40-45.md](giai-doan-13-lv40-45.md)) | Thẻ xem trước Chặng Tốt Nghiệp trong tab Hành trình (5 bước khóa, đếm số cấp còn lại). Thanh mục tiêu ưu tiên hướng tới Lv.45 | Không cần coach |
| Barista Lv.38 / Lv.42 | Bước cuối Dự án Xưởng rang / Phòng tranh | Nếu xây được ngay thì thông báo ghi "📐 Mở bước cuối {tên}" |
| Barista Lv.45 | Huyền Thoại, Tuần lễ Barista, thẻ Tốt nghiệp đầy đủ, nút 🎓 trong báo cáo ngày (trước đây tới Lv.47 mới hiện) | Thông báo lên cấp nhắc Tốt nghiệp |
| Barista Lv.47 / Lv.48 (giai đoạn 14, xem [giai-doan-14-lv45-50.md](giai-doan-14-lv45-50.md)) | Chọn Món Đại Diện / Khách Đồng Hành | Nút 🎓 đổi thành "Chọn món đại diện" / "Chọn khách đồng hành" khi chưa chọn. Bảng chọn chỉ tô nút đã chọn thật |
| Barista Lv.50 | Lễ Tốt nghiệp. Chưa chọn món thì tự chọn món đắt nhất pha được | Thông báo Tốt nghiệp không bị ghi đè. Nút 🎓 giữ tới khi mở thẻ Tốt nghiệp lần đầu |
| Sau Lv.50 | Chơi lại Ca chủ đề đã xong (không thưởng lại). Đổi 10.000 🪙 lấy 1 🎟️ không giới hạn mỗi ngày. Mục tiêu "100% Hoàn thành" mở Đua Điểm | Nút 🔁 Chơi lại trong tab Ca chủ đề |
| Mọi cấp không phải mốc (giai đoạn 12) | | Thông báo ghi "🎉 Lv.N · Còn K cấp: {mốc kế}" thay vì lặp danh hiệu cũ |
| Lên Lv.50 lúc cuối ngày | Tốt nghiệp | Dòng trong báo cáo ngày, thông báo Tốt nghiệp hiện trên báo cáo (trước đây bị che) |
| Mọi lần lên cấp (giai đoạn 11, xem [giai-doan-11-lv30-35.md](giai-doan-11-lv30-35.md)) | Lên cấp lúc cuối ngày hiện thành dòng "🎉 Lên Lv.N" trong báo cáo ngày. Lên cấp ở chỗ khác được giữ 1,6 giây, không bị thông báo khác ghi đè | Không cần coach |
| Khi có bước Dự án xây được | Nút "📐 Dự án" trong báo cáo ngày (tối đa 2 nút nhắc trên màn nhỏ, ưu tiên Tốt nghiệp > Tri kỷ > Ca chủ đề > Dự án) | Không cần coach |
| Xong một Ca chủ đề / một chương Tri kỷ lần đầu | +200 XP / +100 XP, một lần | Ghi trong kết quả ca |
| Khách đạt 50 ❤️ | Tab Tri kỷ (chỉ lộ khách đã gặp) | Coach `tales_tab` |
| Lần đầu về màn đầu từ Ngày 2 | ⚙️ Cài đặt (Cách chơi, bật lại bàn tay, ngôn ngữ, sao lưu) | Coach `settings`. Mở Cài đặt lần đầu thì có thêm coach `backup` |

**Thay đổi ở giai đoạn 8 ([giai-doan-8-giu-chan.md](giai-doan-8-giu-chan.md)):**
- Tab Cửa hàng mở dần: Vị Ngày 2, Thiết bị Ngày 3, Trang trí Ngày 4, Chi nhánh Ngày 5. Hồ sơ đã có đồ trong tab thì tab vẫn mở. Thanh mục tiêu Ngày 2–4 trỏ vào mua vị mới.
- Khung Đổi Xu lấy Tem không còn hiện chỉ vì ví có Tem (đợt trước chỉ sửa một nửa).
- Thêm Món hot hôm nay, dòng điểm danh và lời hẹn trong báo cáo ngày, ảnh khách trên thẻ khách quen, icon trong bong bóng hướng dẫn.

**Thay đổi so với lịch trước:**
- Nút Dự báo: Ngày 2 → **Ngày 4**. Trước đây bị sót, hiện từ Ngày 2.
- Sổ quán: Ngày 2 → **Ngày 4**, để Ngày 2 chỉ còn Nhập kho và Cửa hàng.
- Tab "Hôm nay": Ngày 1 → Ngày 2.
- Đổi Xu lấy Tem: Ngày 1 → mở cùng Studio. Trước đây người mới có thể tiêu nhầm 180 🪙 lấy một thứ chưa dùng được.
- 4 tab cuối game của Sổ quán chỉ hiện khi đạt mốc.

## 3. Câu hướng dẫn (vi / en)

| Coach | Nút | Tiếng Việt | English |
|---|---|---|---|
| `quick_restock` | ⚡ Nhập theo gợi ý | Chạm 1 lần: quán tự mua vừa đủ nguyên liệu cho khách hôm nay. | Tap once to buy just enough stock for today's guests. |
| `restock_shop` | 🏪 ở màn nhập kho | Cửa hàng bán vị mới, thiết bị và trang trí dùng mãi mãi. | The Shop sells new flavors, gear and décor that you keep forever. |
| `forecast` | 📊 Dự báo | Xem dự báo khách từng món và tự chọn số tiền muốn chi. | See expected demand per item and choose how much to spend. |
| `budget_slider` | Thanh ngân sách | Kéo để giới hạn tiền nhập; món dễ thiếu nhất được mua trước. | Slide to cap spending; the most-needed items are bought first. |
| `repair` | 🔧 Sửa máy | Máy mòn làm vạch rót chuẩn hẹp lại. Sửa để dễ đạt 3 ⭐. | A worn machine narrows the perfect zone. Repair it for easier 3 ⭐. |
| `snacks` | Mục bánh ngọt | Nhập bánh để bán kèm khi khách gọi. Bánh hết hạn cuối ngày. | Stock pastries to sell with drinks. They expire at day's end. |
| `marketing` | Thẻ quảng bá | Quảng bá trả tiền ngay, kéo thêm khách chỉ trong ca hôm nay. | Promos are paid now and bring extra guests for today only. |
| `shop` | 🏪 Cửa hàng (báo cáo ngày, HUD) | Dùng xu vừa kiếm để mua vị mới và nâng cấp quán. | Spend your coins on new flavors and café upgrades. |
| `shop_equipment` | Tab Thiết bị | Thiết bị giúp rót dễ chuẩn, bán giá cao hơn, giữ kho lâu hơn. | Gear makes pours easier, raises prices and keeps stock fresh longer. |
| `shop_decor` | Tab Trang trí | Đồ trang trí tăng tiền boa mỗi ly. | Décor adds tips to every cup. |
| `shop_branches` | Tab Chi nhánh | Chi nhánh mới bán giá cao hơn, đông khách hơn, tiền thuê cũng cao hơn. | New branches sell higher and draw more guests, with higher rent. |
| `helper` | 🐾 Mèo phụ bếp | Mèo tự thêm đá và topping sau khi bạn rót xong. Trả lương mỗi ngày. | The helper cat adds ice and toppings after you pour. Paid daily. |
| `skins` | ✨ Mẫu ly | Đổi mẫu ly để quầy đẹp hơn và thêm tiền boa. | Change cup styles for a nicer counter and extra tips. |
| `studio` | 🎨 Studio | Ghép 4 trên 6 món cùng bộ để được thêm 8% XP Barista. | Match 4 of 6 items from one set for +8% Barista XP. |
| `exchange` | 🎟️ Đổi Tem | Đổi xu dư lấy Tem để mua đồ trong Studio. | Trade spare coins for Tickets to spend in the Studio. |
| `quests` | 🎯 | Nhiệm vụ ca và Hạng quán. Xong nhiệm vụ nhận xu, sao, XP. | Shift quests and café rank. Clear them for coins, stars and XP. |
| `daily_tab` | Tab Hôm nay | Điểm danh và nhiệm vụ mỗi ngày thật để nhận quà. | Check in and clear daily quests for rewards every real day. |
| `checkin` | 🎁 Điểm danh | Quà mỗi ngày, chạm 1 lần. Nghỉ chơi không mất chuỗi. | A free gift every day. Missing a day never breaks the streak. |
| `recipes` | 📖 | Tra công thức mọi món và xem khách quen thích gì. | Look up every recipe and see what your regulars like. |
| `practice_book` | 🧋 Luyện (trong Sổ công thức) | Tập riêng món này, ca đang dở được giữ nguyên. | Practice this drink; your shift waits for you. |
| `rnd` | Tab 🧪 R&D | Ghép 2 vị đang có để tìm 6 món Signature giá cao. | Combine 2 owned flavors to discover 6 high-value Signatures. |
| `gift` | 🎁 Tặng quà | Mỗi ngày tặng 1 lần để thêm 2 ❤️, dùng được cả bánh thừa. | Gift once a day for +2 ❤️; spare pastries work too. |
| `journal` | 📔 Sổ quán | Sự kiện tuần, huy hiệu, bưu thiếp, lãi lỗ và màu tường miễn phí. | Weekly event, badges, postcards, profits and free wall themes. |
| `themes` | Tab Màu tường | Đổi màu tường và họa tiết quầy miễn phí. | Change wall colors and counter patterns for free. |
| `invite` | 💌 Mời | Gửi thiệp để khách này chắc chắn ghé ca sau. | Send an invite so this guest visits next shift. |
| `modes` | 🎮 Chế độ | Chơi thêm ngoài ca: Luyện pha, Đua Điểm, Thử Thách. | Extra modes outside your shift: Practice, Rush, Challenges. |
| `practice` | 🧋 Luyện pha | Tập mọi món đã mở, không tốn kho, không tính giờ. | Practice any drink with no stock used and no timer. |
| `endless` | ⚡ Đua Điểm | 3 mạng, không tốn kho. Phục vụ liên tục để phá kỷ lục. | 3 lives, free stock. Keep serving to beat your record. |
| `challenges` | 🏆 Thử Thách | 30 màn luật riêng. Lần đầu đạt sao nhận xu, XP và Tem. | 30 stages with special rules. First clears give coins, XP and Tickets. |
| `daily_challenge` | 🌟 Thử thách ngày | Đề mới mỗi ngày. Đạt 2 ⭐ nhận Tem và XP. | A new stage every day. Score 2 ⭐ for a Ticket and XP. |
| `settings` | ⚙️ | Cách chơi, bật lại bàn tay chỉ dẫn, ngôn ngữ và sao lưu. | How to play, the guide hand, language and backups. |
| `backup` | 💾 Xuất mã | Xuất mã BP3 để giữ hoặc chuyển tiến độ sang máy khác. | Export a BP3 code to keep or move your progress. |
| `journey_tab` | Tab Hành trình | Chọn thẻ mục tiêu để lấy dấu và mở nhãn ly riêng. | Pick goal cards to earn stamps and custom cup labels. |
| `swap_goal` | ⇄ | Đổi giữa mục tiêu đang ghim và mục tiêu chính. | Switch between your pinned goal and your main goal. |
| `workshop_tab` | Tab Ca chủ đề | Ca đặc biệt theo chủ đề, thưởng đồ trưng bày. | Themed shifts that reward display pieces. |
| `projects_tab` | Tab Dự án | Xây 3 bước để trang trí bức tường sau quầy. | Build in 3 steps to decorate the wall behind your counter. |
| `tales_tab` | Tab Tri kỷ | Truyện 3 chương của khách thân nhất, thưởng quà kỷ niệm. | A 3-chapter story with your closest guest, with a keepsake. |

**Trong ca (`#pourGuide`, nhãn "✨ Mới!", mỗi loại một lần):**

| Cờ | Lúc hiện | Tiếng Việt | English |
|---|---|---|---|
| `c_snack_tray` | Đơn đầu tiên có bánh | Khách gọi thêm bánh: chạm bánh ở khay trước khi GIAO LY. | This guest wants a pastry: tap it on the tray before SERVE. |
| `c_tray_pager` | Lần đầu cần bình ở Khay 2 | Bình này ở Khay 2: chạm nút Khay (hoặc phím [ ]) để chuyển. | This flavor is on Tray 2: tap the tray button (or [ ]) to switch. |
| `c_mystery_hint` | Đơn Ẩn Ý đầu tiên | Tự đoán đúng được +15 🪙, hoặc bấm Gợi ý (−5 🪙) để xem công thức. | Guess right for +15 🪙, or tap Hint (−5 🪙) to see the recipe. |
| `c_trash` | Lần đầu ly bị tràn hoặc sai vị từ Ngày 2 | Sai rồi? Bấm Pha lại để đổ bỏ ly. Phần đã rót bị tính vào kho. | Wrong mix? Tap Restart to discard. What you poured is used up. |

## 4. Dọn nút và màn hình

- Ẩn hẳn các nút dẫn tới tính năng chưa mở: Dự báo, tab R&D, 🧋 Luyện trong Sổ công thức, 💌 Album bưu thiếp, tab Hôm nay, Đổi Tem.
- Sổ quán: 9 tab → 5 tab cho tới khi đạt mốc. Tab Tri kỷ chỉ lộ tên và ảnh của khách đã mở (sửa lỗi lộ Corgi và Capybara).
- Nút "📋 Sao chép chỉ số" (công cụ dev) chỉ hiện khi URL có `?debug=1`.
- Tab Trang trí: 4 dòng khóa Mẫu ly gộp thành 1 dòng.
- Xóa 2 nút ẩn không dùng: `#btnStartMusic`, `#btnStartHelp`.
- Hộp quy tắc kho Ngày 2 rút gọn để nút Nhập theo gợi ý và Mở ca vẫn nằm trong màn 320×568.
