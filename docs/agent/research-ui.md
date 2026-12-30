# Gemini rà soát UI qua ảnh chụp (2026-12-30)

Lệnh: `agy -p "$(cat agy-ui.txt)" < /dev/null` — ảnh ở `docs/agent/ui-shots/` (10 cảnh × 390x844, 320x568, 1366x768, chụp qua Chrome DevTools Protocol giả lập thiết bị).

Nguyên văn câu trả lời:

Đã mở và kiểm tra trực tiếp toàn bộ **30 ảnh PNG** trong [docs/agent/ui-shots/](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/) (10 cảnh × 3 kích thước `320x568`, `390x844`, `1366x768`).

---

### Tóm tắt kiểm tra nhanh các mục đạt yêu cầu
- **Nhãn phím tắt theo thiết bị (`1–5`, `Q W E R T`, `Enter`)**: Đúng trên cả 5 cảnh gameplay — hiện ở `1366x768`, ẩn hoàn toàn ở `320x568` và `390x844` *(không có nút `Space` lắc trong các khung chụp này do ly đang rỗng)*.
- **Bước "Phím tắt trên máy tính" trong modal Hướng dẫn (`help`)**: Đúng — chỉ hiện ở [help_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/help_1366x768.png), ẩn hoàn toàn ở `320x568` và `390x844`.
- **Dải kỷ vật trên quầy (`late`, `reduced`, `partnervisit`, `festival`)**: Nằm gọn trên 1 hàng ngang, không đè chồng lên nhau; có khăn trải quầy chương 3, dây cờ lễ hội và 4 khung tranh dự án.
- **Modal Cài đặt (`settings`)**: Có đủ nút `"Hiệu ứng: Tự động (đầy đủ)"`, bố cục cân đối ở cả 3 kích thước.
- **Ảnh nhóm 6 khách (`workshop-fest`) & bạn thứ hai đứng cạnh khách (`festival`)**: Hiển thị đầy đủ 6 nhân vật trong ảnh nhóm và cặp Mèo Mochi + Gấu Bơ ở cảnh Lễ hội.

---

### Danh sách lỗi UI phát hiện

#### Mức độ CAO

1. **Ô nhập chữ ký bị ép dẹt không thể nhập liệu, nút "Ký tên" phình chiếm gần hết hàng**
   - **File:** [workshop-lab_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-lab_320x568.png), [workshop-lab_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-lab_390x844.png), [workshop-lab_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-lab_1366x768.png) *(và lấp ló ở mép trên vùng cuộn của `workshop-fest_390x844.png`, `workshop-fest_1366x768.png`)*
   - **Vị trí:** Trong thẻ `"Trang công thức biến thể"`, ngay dưới dòng `"Người sáng tạo: Chủ quán Boba Paws"`.
   - **Mô tả:** Ô nhập chữ ký bị co hẹp thành một khe dọc nhỏ (~16–20px) bên trái, cao lệch hơn nút kế bên, không thể nhìn thấy nội dung gõ; trong khi nút `"✍️ Ký tên"` giãn rộng ~90% chiều ngang.
   - **Gợi ý sửa:** Trong flex row chứa input + nút ký, đặt `flex: 1 1 auto; min-width: 0;` cho `<input>` và đặt `width: auto; flex: 0 0 auto; white-space: nowrap;` cho nút `"Ký tên"` (gỡ bỏ `width: 100%` kế thừa từ class nút chung), đồng thời `align-items: stretch` hoặc đặt cùng chiều cao.

2. **Nút đỏ `"⚡ Đua"` đè lên badge sao `⭐`, che mất hoàn toàn số sao**
   - **File:** [late_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_320x568.png), [late_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_390x844.png), [late_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_1366x768.png), [partnervisit_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_320x568.png), [partnervisit_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_390x844.png), [partnervisit_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_1366x768.png), [reduced_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_320x568.png), [reduced_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_390x844.png), [reduced_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_1366x768.png) *(và cả `day1_320x568.png`, `day1_1366x768.png`)*
   - **Vị trí:** Thanh HUD trên cùng, giữa ô xu `99999` và nút `"⚡ Đua"`.
   - **Mô tả:** Khi số xu đạt 5 chữ số (`99999`), ô xu nở rộng đẩy badge sao sang phải và bị nút `"⚡ Đua"` đè lên — chỉ còn lộ biểu tượng `⭐`, che kín hoàn toàn số `5000` *(so sánh với `festival_*` không có nút Đua thì hiện đủ `⭐ 5000`, và `day1_390x844` có 30 xu thì hiện đủ `⭐ 0`)*.
   - **Gợi ý sửa:** Rút gọn định dạng số lớn trên HUD (VD `99.9k`, `5.0k`) hoặc giảm padding/gap của cụm HUD, đặt `flex-shrink: 0` hợp lý / thu gọn nhãn `"Đua"` thành icon hoặc pill mảnh hơn để đủ chỗ cho cả 5 chữ số xu + 4 chữ số sao.

3. **Bảng hiệu `"BARISTA LV.50"` và đồ trang trí hai mép quầy pha bị cắt cụt ngoài khung trên màn `390x844`**
   - **File:** [late_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_390x844.png), [partnervisit_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_390x844.png), [festival_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_390x844.png), [reduced_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_390x844.png), [day1_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_390x844.png)
   - **Vị trí:** Mép trái và mép phải khu vực tường quầy pha chế.
   - **Mô tả:** Trên tỷ lệ dọc `390x844`, nền/các phần tử tường quầy pha bị phóng to theo chiều cao làm tràn ra ngoài hai cạnh: bảng hiệu bị cắt mất phần trái chỉ còn `"RISTA LV.50"` / `"ha Latte 2 ..."` (ở [festival_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_390x844.png) bị cắt sâu hơn nữa chỉ còn `"STA LV.50"` / `"Latte 2 ..."`), bảng menu đen bên dưới mất hơn nửa, và chậu cây xanh ngoài cùng trên kệ phải bị cắt ra ngoài khung hình (cả ở `day1_390x844.png`).
   - **Gợi ý sửa:** Neo vị trí bảng hiệu `"BARISTA LV.50"`, bảng menu và kệ lọ theo chiều rộng khung `430px` (dùng tọa độ `left`/`right` trong container có `max-width: 100%` hoặc `preserveAspectRatio` phù hợp thay vì kéo giãn/crop theo chiều cao).

4. **Thiếu/bị cắt mất huy hiệu `"🏆 ĐẠI DIỆN"` và `"🐾 ĐỒNG HÀNH"` ở cảnh `partnervisit`**
   - **File:** [partnervisit_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_320x568.png), [partnervisit_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_1366x768.png)
   - **Vị trí:** Dòng tiêu đề trong khung bóng thoại gọi món (`Matcha Latte 2 Tầng 💗 💌 ... [37 🪙]`).
   - **Mô tả:** Do tên món `"Matcha Latte 2 Tầng"` dài và tiêu đề bị giới hạn 1 dòng với `ellipsis`, phần huy hiệu `"🏆 ĐẠI DIỆN"` / `"🐾 ĐỒNG HÀNH"` bị cắt gọn thành dấu `...` và không nhìn thấy được.
   - **Gợi ý sửa:** Cho phép các huy hiệu `"🏆 ĐẠI DIỆN"` / `"🐾 ĐỒNG HÀNH"` xuống dòng riêng (flex-wrap hoặc hàng badge ngay dưới tên món) thay vì đặt chung một dòng `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` với tên đồ uống.

5. **Cảnh `partnervisit_390x844` và `day1_320x568`/`day1_1366x768` hiển thị sai trạng thái so với đặc tả cảnh**
   - **File:** [partnervisit_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_390x844.png), [day1_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_320x568.png), [day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png)
   - **Vị trí:** Toàn màn hình gameplay.
   - **Mô tả:**
     - [partnervisit_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_390x844.png) hiển thị khách Thỏ bình thường gọi `Cà Phê Đá` (`1/4`, 22 xu), hoàn toàn thiếu Khách Đồng Hành (gấu), Món Đại Diện, huy hiệu và lời thoại đồng hành.
     - [day1_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_320x568.png) và [day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png) lại hiển thị hồ sơ cuối game Lv.50 (`99999` xu, dải kỷ vật, bảng `BARISTA LV.50`, 4 khung tranh, dây cờ) giống hệt cảnh `late`, khác hẳn [day1_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_390x844.png) (30 xu, 0 sao, Hạng F).
   - **Gợi ý sửa:** Kiểm tra lại việc reset `localStorage`/trạng thái game giữa các lượt chụp hoặc khởi tạo phiên mới trên màn hình `320x568`/`1366x768` và điều kiện kích hoạt lượt Khách Đồng Hành trên `390x844`.

6. **Modal Sổ quán bị đẩy trôi khỏi mép trên màn hình khi cuộn tab Chủ đề trên `320x568` (lộ dải trống lớn ở đáy)**
   - **File:** [workshop-lab_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-lab_320x568.png), [workshop-fest_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-fest_320x568.png) *(và bị lệch nhẹ tạo dải nâu trống ~5% ở đáy trên [workshop-lab_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-lab_390x844.png), [workshop-fest_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/workshop-fest_390x844.png))*
   - **Vị trí:** Cạnh trên và cạnh dưới toàn màn hình modal Sổ quán.
   - **Mô tả:** Khi cuộn tới mục trong tab Chủ đề, cả khung game/modal bị kéo lên trên khiến tiêu đề `"📔 Sổ quán"` và hàng tab đầu (`Tuần`, `Huy hiệu`, `Bưu thiếp`) bị cắt khuất hoàn toàn khỏi mép trên viewport, đồng thời để lại khoảng trống màu nâu đậm ~18% chiều cao ở đáy màn hình.
   - **Gợi ý sửa:** Khóa cuộn của `html, body` (`overflow: hidden; height: 100%;`) và dùng `scrollTop` trên đúng container cuộn bên trong modal thay vì `scrollIntoView()` (dễ kéo cả viewport/wrapper ngoài).

7. **Nút bánh ăn kèm `🥐 ∞` đè trực tiếp lên bảng hiệu `"BARISTA LV.50"` trên `festival_320x568`**
   - **File:** [festival_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_320x568.png)
   - **Vị trí:** Bên trái quầy pha chế, ngay dưới bảng hiệu `"BARISTA LV.50"`.
   - **Mô tả:** Cụm 3 nút bánh ăn kèm (`🥐 ∞`, `🍡 ∞`, `🧁 ∞`) đẩy lên cao khiến nút đầu tiên (`🥐 ∞`) đè che nửa dưới bảng hiệu `"BARISTA LV.50"` (che mất chữ `"Matcha Latte 2 ..."`) và đè kín bảng menu đen bên dưới. *(Trên [festival_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_1366x768.png) nút `🥐 ∞` cũng đè lên nửa dưới bảng menu đen dù chưa chạm bảng vàng).*
   - **Gợi ý sửa:** Thu nhỏ kích thước/khoảng cách dọc cụm 3 nút bánh ăn kèm hoặc đẩy bảng hiệu `"BARISTA LV.50"` lên cao hơn (hoặc ẩn bảng menu trang trí khi có khay bánh ăn kèm) để tách hẳn hai khối trên màn thấp `320x568`.

8. **Nút đóng chính `"Đã hiểu, pha chế thôi!"` của modal Hướng dẫn bị khuất hoàn toàn dưới đáy trên `320x568` và `1366x768`**
   - **File:** [help_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/help_320x568.png), [help_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/help_1366x768.png)
   - **Vị trí:** Đáy modal `"❓ Hướng Dẫn Pha Chế"`.
   - **Mô tả:** Khác với `390x844` thấy đủ cả 2 nút dưới cùng, trên `1366x768` (do thêm thẻ `"Phím tắt trên máy tính"`) cả 2 nút `"Bật bàn tay chỉ dẫn từng bước"` và `"Đã hiểu, pha chế thôi!"` đều bị khuất hẳn ngoài khung; trên `320x568` chỉ lộ ~5px viền vàng của nút đầu, mất hẳn nút đóng. Modal không có nút `×` ở tiêu đề cũng không hiện thanh cuộn, dễ gây lầm tưởng bị kẹt modal.
   - **Gợi ý sửa:** Tách khu vực nội dung các bước thành phần cuộn riêng (`flex: 1; overflow-y: auto`) và ghim cố định phần footer chứa nút `"Đã hiểu, pha chế thôi!"` ở đáy modal (giống nút `"Quay lại"` của modal Sổ quán).

---

#### Mức độ TRUNG BÌNH

9. **Chữ `"0"` trong `"BARISTA LV.50"` tràn đè qua viền phải bảng hiệu vàng, dòng phụ bị cắt `...`**
   - **File:** [late_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_320x568.png), [late_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_390x844.png), [late_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_1366x768.png), [partnervisit_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_320x568.png), [partnervisit_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_390x844.png), [partnervisit_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_1366x768.png), [festival_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_320x568.png), [festival_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_390x844.png), [festival_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_1366x768.png), [reduced_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_320x568.png), [reduced_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_390x844.png), [reduced_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_1366x768.png) *(và `day1_320x568.png`, `day1_1366x768.png`)*
   - **Vị trí:** Bảng hiệu vàng `"🏆 BARISTA LV.50"` bên trái ly pha chế.
   - **Mô tả:** Chữ số `"0"` của `"LV.50"` luôn chạm và tràn ra ngoài đường viền nâu bên phải bảng; biểu tượng cúp bên trái cũng chạm sát viền trái; tên món đại diện `"Matcha Latte 2 ..."` bị cắt ngắn.
   - **Gợi ý sửa:** Nới chiều rộng bảng thêm ~10–14px hoặc giảm nhẹ `font-size` tiêu đề `"BARISTA LV.50"` và thêm `padding-inline: 6px`.

10. **Biểu tượng bàn tay hướng dẫn `"NHẤN GIỮ!"` đè che chữ tiêu đề `"BÌNH Ủ TRÀ"`**
    - **File:** [day1_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_390x844.png)
    - **Vị trí:** Góc trái trên của khu vực `"BÌNH Ủ TRÀ"`, ngay trên bình Cà phê.
    - **Mô tả:** Icon bàn tay trắng chỉ xuống bên dưới nhãn `"NHẤN GIỮ!"` đè trực tiếp lên phần giữa chữ `"BÌNH Ủ TRÀ"` (che mất chữ `"H"` và một phần chữ `"Ủ"`).
    - **Gợi ý sửa:** Dịch chuyển cụm `"NHẤN GIỮ!"` + bàn tay lên cao hơn một chút (nằm hẳn trên mặt bàn gỗ phía trên ranh giới khay bình) hoặc đặt trỏ trực tiếp vào giữa bình Cà phê bên dưới dòng tiêu đề.

11. **Nhãn phím `"Enter"` đè lên biểu tượng chuông trong nút `"GIAO LY"` trên máy tính (`1366x768`)**
    - **File:** [day1_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_1366x768.png), [late_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_1366x768.png), [partnervisit_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_1366x768.png), [festival_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_1366x768.png), [reduced_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_1366x768.png)
    - **Vị trí:** Góc trên bên trái nút `"GIAO LY"`.
    - **Mô tả:** Thẻ phím `"Enter"` nền trắng đè lên nửa trái biểu tượng chuông bên trong nút `"GIAO LY"`.
    - **Gợi ý sửa:** Đặt thẻ `"Enter"` nhỏ hơn, neo sát góc trên-trái (hoặc góc trên-phải) bằng tọa độ âm nhẹ (`top: -6px; right: 4px;`) tương tự cách đặt badge số `4.0` / `∞`.

12. **Nút `"GIAO LY"` khi vô hiệu có tương phản kém do đường viền mặt bàn cắt ngang qua chữ**
    - **File:** Toàn bộ 15 ảnh gameplay (`day1_*`, `late_*`, `partnervisit_*`, `festival_*`, `reduced_*`)
    - **Vị trí:** Nút `"GIAO LY"` bên phải ly pha chế.
    - **Mô tả:** Nút `"GIAO LY"` bán trong suốt (`opacity` thấp) nằm vắt ngang đường ranh giới tối màu giữa tường gạch và mặt bàn gỗ; đường kẻ ngang tối cắt ngay phía sau chữ trắng `"GIAO LY"` làm chữ mờ, tương phản thấp.
    - **Gợi ý sửa:** Giữ nền nút đục (`opacity: 1` với màu xanh xám nhạt cố định) thay vì giảm `opacity` của cả phần tử nút, hoặc tăng độ tương phản chữ khi disabled.

13. **Vạch mức `55%` và icon Matcha đè ngay trên đường viền ranh giới mặt bàn gỗ trên `festival_390x844`**
    - **File:** [festival_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_390x844.png)
    - **Vị trí:** Bên phải ly pha chế, ngang vạch đứt `55%`.
    - **Mô tả:** Do bố cục chiều dọc trên `390x844`, đường viền nâu đậm của cạnh bàn chạy trùng đúng ngang vạch `55%` và cắt ngang icon ly Matcha + chân chữ `55%`, làm vạch định mức khó nhìn hơn so với `320x568` và `1366x768`.
    - **Gợi ý sửa:** Thêm pill nền kem mờ phía sau cụm `[icon] 55%` / `[icon] 100%` để nhãn mức rót luôn nổi rõ bất kể nền phía sau là gạch hay mép bàn.

14. **Bong bóng hướng dẫn sát/chạm mép cụm 4 khung tranh dự án trên màn `320x568`**
    - **File:** [late_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_320x568.png), [partnervisit_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_320x568.png), [festival_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_320x568.png), [reduced_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_320x568.png) *(và `day1_320x568.png`)*
    - **Vị trí:** Phía trên bên trái khu vực tường quầy pha.
    - **Mô tả:** Bong bóng `"👇 Nhấn giữ nút ... tới vạch xanh!"` mở rộng sát chạm trực tiếp vào cạnh trái khung tranh dự án trên-trái (lệch bố cục so với `390x844` và `1366x768` nơi 4 khung tranh nằm tách biệt phía dưới/giữa).
    - **Gợi ý sửa:** Dịch cụm 4 khung tranh sang phải thêm ~8–12px hoặc giới hạn `max-width` bong bóng hướng dẫn để luôn chừa khoảng thở tối thiểu 8px trên `320x568`.

15. **Chữ quá nhỏ khó đọc khi thu nhỏ toàn khung trên `1366x768`**
    - **File:** [projects_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/projects_1366x768.png), [late_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_1366x768.png), [partnervisit_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_1366x768.png), [festival_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_1366x768.png), [reduced_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_1366x768.png), [help_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/help_1366x768.png)
    - **Vị trí:**
      - `projects_1366x768`: nhãn `"👁️ Đang xem trước"`, `"Trên tường quán"`, dòng `"Điều kiện: ..."` (~7–8px hiển thị thực tế).
      - Các cảnh gameplay `1366x768`: tên topping (`Đá viên`, `Trân châu`, `Cam/Chanh`), tên bình trà (`Cà phê`, `Sữa`, `Matcha`), dòng phụ bảng `BARISTA LV.50` (~7–9px hiển thị thực tế).
      - `help_1366x768`: đoạn mô tả các bước (~9px hiển thị thực tế).
    - **Mô tả:** Vì khung thiết kế 430px bị scale xuống để lọt chiều cao 768px (chiều rộng khung chỉ còn ~380px trên màn 1366px), các nhãn vốn thiết kế ở cỡ 9–11px bị thu xuống dưới ~8–9px, rất mỏi mắt khi đọc trên desktop.
    - **Gợi ý sửa:** Nâng cỡ chữ tối thiểu trong khung thiết kế 430px lên tối thiểu `11–12px` cho nhãn phụ/topping/caption và `13px` cho nội dung modal.

---

#### Mức độ THẤP

16. **Trạng thái đang chọn của nút `"👁️ Hoàng Hôn Hồng"` trong tab Dự án chưa nổi bật rõ**
    - **File:** [projects_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/projects_320x568.png), [projects_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/projects_390x844.png), [projects_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/projects_1366x768.png)
    - **Vị trí:** Thẻ `"Sân Thượng Ánh Hoàng Hôn"`, nút `"👁️ Hoàng Hôn Hồng"`.
    - **Mô tả:** Ảnh thu nhỏ đã đổi viền hồng + hiện chữ `"👁️ Đang xem trước"`, nhưng nút `"👁️ Hoàng Hôn Hồng"` vẫn giữ nền trắng giống hệt nút `"👁️ Chạng Vạng Tím"` (viền hồng chỉ biểu thị màu chủ đề, giống nút `"Pastel Kẹo"` chưa bấm ở thẻ dưới). Ngoài ra, nút `"✓ Nắng Chiều"` (chữ trắng trên nền cam sáng) có tương phản hơi thấp.
    - **Gợi ý sửa:** Tô nền đậm/đổi màu nền hoặc thêm viền sáng/in đậm cho nút xem trước đang kích hoạt; làm tối nhẹ nền cam của nút `"✓ Nắng Chiều"` (hoặc dùng chữ nâu đậm) để tăng tương phản.

17. **Biểu tượng bàn phím `⌨️` trong bước `"Phím tắt trên máy tính"` quá nhỏ và tương phản thấp**
    - **File:** [help_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/help_1366x768.png)
    - **Vị trí:** Vòng tròn vàng bên trái thẻ `"Phím tắt trên máy tính"` (giữa bước 3 và bước 4).
    - **Mô tả:** Icon `⌨️` màu xám nhạt nằm trên nền tròn vàng rất mờ và nhỏ so với các chữ số đậm `1`–`5`.
    - **Gợi ý sửa:** Dùng SVG bàn phím màu nâu đậm (cùng màu chữ số `1`–`5`) với kích thước lớn hơn.

18. **Tương phản thấp trên một số icon trang trí và thiếu nhãn phím `Z X C` cho bánh ăn kèm**
    - **File:** Các ảnh gameplay (`day1_*`, `late_*`, `partnervisit_*`, `festival_*`, `reduced_*`) và [festival_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/festival_1366x768.png)
    - **Vị trí:** Icon `✨` trước `"KHAY TOPPING"`, icon ly sữa trắng bên cạnh vạch `55%` (`partnervisit_*`), và 3 nút bánh ăn kèm (`🥐`, `🍡`, `🧁`) trên `festival_1366x768`.
    - **Mô tả:** Icon `✨` vàng nhạt trên nền kem và icon ly sữa trắng trên tường gạch sáng gần như chìm vào nền; ngoài ra `help_1366x768` có hướng dẫn `"Z X C thêm bánh"` nhưng trên `festival_1366x768` 3 nút bánh ăn kèm chưa hiển thị nhãn phím `Z`, `X`, `C`.
    - **Gợi ý sửa:** Đổi màu/thêm viền đậm hơn cho các icon trên nền sáng; cân nhắc hiển thị nhãn phím `Z`, `X`, `C` trên 3 nút bánh ở bản desktop cho đồng bộ với phần Hướng dẫn.

19. **Tai thỏ / quả cam trên đầu khách chạm nhẹ vào thanh kiên nhẫn**
    - **File:** [day1_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/day1_390x844.png), [late_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_390x844.png), [partnervisit_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/partnervisit_390x844.png), [late_320x568.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/late_320x568.png), [reduced_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/reduced_390x844.png)
    - **Vị trí:** Phía trên đầu nhân vật khách hàng (góc trái khu vực quầy tiếp khách).
    - **Mô tả:** Tai của khách Thỏ cắt qua thanh xanh độ kiên nhẫn, quả cam trên đầu Capybara chạm sát mép dưới thanh kiên nhẫn.
    - **Gợi ý sửa:** Nâng thanh kiên nhẫn lên thêm ~6–8px hoặc hạ nhẹ vị trí nhân vật trong khung quầy.

20. **Thiếu chỉ báo cuộn ở danh sách modal `projects` và tương phản nhẹ ở `settings`**
    - **File:** [projects_390x844.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/projects_390x844.png), [projects_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/projects_1366x768.png), [settings_1366x768.png](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/boba-paws-barista/docs/agent/ui-shots/settings_1366x768.png)
    - **Vị trí:** Đáy vùng cuộn thẻ 2 (`"Góc Check-in Kỷ Niệm"`) trong `projects_*`; ô textarea placeholder và nút xanh `"Khôi phục mã"` trong `settings_*`.
    - **Mô tả:** Dòng `"Chi phí: 40.000 🪙"` ở `projects` bị cắt ngang sát đáy vùng cuộn mà không có scrollbar/fade báo hiệu còn nội dung bên dưới; chữ placeholder trong `settings_1366x768` hơi nhỏ/mờ và chữ trắng trên nút xanh sáng `"Khôi phục mã"` có độ tương phản ở mức ngưỡng.
    - **Gợi ý sửa:** Thêm thanh cuộn mảnh hoặc lớp mờ gradient ở đáy vùng danh sách cuộn; làm đậm hơn một chút màu placeholder và nền xanh nút `"Khôi phục mã"`.
