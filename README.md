# Tiện ích công việc — bản GitHub Pages (quét camera trực tiếp)

Từ khoảng tháng 2/2026, Google chặn camera trực tiếp trong trang web app Apps Script, nên ở link Apps Script chỉ chụp ảnh mã được.
Bản này **giống hệt** `Index` / `DieuPhoi` trong Apps Script, nhưng được mở trực tiếp từ GitHub Pages nên **quét camera liên tục** được.
Dữ liệu vẫn chỉ lưu ở Google Sheet / Drive của bạn — trang GitHub gửi lệnh tới web app Apps Script (hàm `doPost` trong Code.gs).

## Các tệp

| Tệp | Dùng cho |
|---|---|
| `index.html` | Tiện ích admin: so sánh phát sót, tạo QR, biên bản bàn giao, quản lí bưu tá (điều phối, lịch làm, biên bản bưu tá, người dùng, thông báo, link & cài đặt) |
| `dieuphoi.html` | **App bưu tá**: điều phối, biên bản (xuất PDF + gửi bản sao cho admin), lịch làm, thông báo, thông tin cá nhân |
| `cauhinh.js` | Link máy chủ của bưu cục — **tải trong tiện ích admin** (xem bước 5). Có tệp này thì link bưu tá không cần đoạn `#s=…` |
| `buuta.webmanifest`, `icon-*.png`, `admin-*.png` | Biểu tượng khi bưu tá “Thêm vào màn hình chính” |

## Cài lần đầu

1. **Apps Script:** dán `Code.gs`, `Index`, `DieuPhoi` bản 3.15.0 → Triển khai → Quản lý bản triển khai → bút chì → Phiên bản mới → Triển khai.
   Giữ nguyên: Thực thi bằng **Tôi**, Ai có quyền truy cập **Bất kỳ ai**.
2. **GitHub:** repository **Public** (ví dụ `tienich`) → Add file → Upload files → kéo **tất cả tệp trong gói** vào → Commit changes.
3. **Bật Pages:** Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, thư mục `/ (root)` → Save.
   Đợi 1–2 phút, địa chỉ trang là `https://<tên-tài-khoản>.github.io/tienich/`.
4. **Nối 2 bên:** mở tiện ích bằng link Apps Script → **Quản lí bưu tá** → trang **Cài đặt** → mục **GitHub** → dán địa chỉ GitHub vào ô **Địa chỉ trang GitHub Pages** → **Lưu**.
5. **Tệp cauhinh.js:** cũng ở mục **GitHub**, bấm **Tải cauhinh.js** → đưa tệp lên repository (Add file → Upload files) → Commit → 1–2 phút sau bấm **Kiểm tra trên GitHub** (báo xanh là xong).
6. Gửi cho bưu tá link `https://<tên-tài-khoản>.github.io/tienich/dieuphoi.html` (nút **Link & QR cho bưu tá** trên thanh công cụ). Mở link → chọn tên mình (không cần mật khẩu) → dùng.

## Mỗi lần cập nhật phiên bản

- Apps Script: thay tệp → Triển khai → Quản lý bản triển khai → Phiên bản mới (**link /exec không đổi** nên `cauhinh.js` giữ nguyên).
- GitHub: Upload files → kéo các tệp mới vào (đè tệp cũ) → Commit. Trang tự cập nhật sau 1–2 phút.
- Cập nhật **cả hai bên cùng lúc** (Code.gs và các tệp GitHub cùng một phiên bản).
- Chỉ khi tạo *bản triển khai mới* (link /exec khác) mới cần tải lại `cauhinh.js` và thay trên GitHub.

## Trang Quản lí bưu tá (admin)

| Trang | Dùng để |
|---|---|
| **Điều phối** | Hàng chờ yêu cầu của bưu tá. Chỉ 2 thao tác: **Đã xử lý** và **Từ chối** (bắt buộc ghi lý do, bưu tá thấy lý do). Mỗi người nhận 1 hàng (tên + mã đoạn 3 → điều đi đâu → số mã → các mã). Lọc, xem ảnh, xuất Excel; Tổng hợp có bảng **Theo khu vực** |
| **Bản đồ** | Vẽ ranh giới khu vực: **vẽ tay** (giữ chuột / ngón tay rê theo ranh giới, thả ra là khép vùng), chạm từng góc, hoặc **Lấy ranh giới có sẵn** (phường / xã từ OpenStreetMap). Đường vẽ tự hút vào góc / cạnh vùng bên cạnh; **Cắt phần chồng** làm 2 vùng khít tuyệt đối (vẽ lấn sang rồi cắt). Danh sách báo từng cặp vùng chồng, bấm **Giữ cho …** để vùng kia tự cắt bớt. Nền **Rõ nét / Nền nhạt / OpenStreetMap / Vệ tinh có tên đường**. Lớp **Yêu cầu hôm nay** (yêu cầu có vị trí giao, bấm *Đã xử lý* ngay trên bản đồ). **Sổ địa chỉ** (địa chỉ đã ghim đúng chỗ). Tô màu theo khối lượng hôm nay, điểm hay giao nhận, vị trí bưu cục, **xuất / nhập GeoJSON** |
| **Lịch làm** | **Xếp lịch tuần**: chọn ca rồi bấm / **kéo chuột** tô nhiều ô, bấm tên thứ tô cả cột, bấm tên người tô cả tuần, **Hoàn tác** (Ctrl+Z), **Tự xếp** (xoay vòng ngày nghỉ, theo quy định), cảnh báo ngày thiếu người ca sáng / chiều. **Thống kê công** theo tháng (bảng chấm công, xuất Excel). **Ca làm & quy định**: giờ / công / màu từng ca, thêm ca riêng (VD Ca tối), số người tối thiểu, ngày hạn chế nghỉ. Duyệt đơn xin nghỉ của bưu tá |
| **Biên bản** | Bản sao biên bản bưu tá gửi về |
| **Người dùng** | Chỉ admin thêm người. Họ tên, vị trí, mã đoạn 3, mã NV, khu vực, tuyến; **vai trò & quyền từng người**, **PIN riêng** cho tài khoản quản lý; ai đang dùng app; **Đăng xuất máy**; xuất Excel |
| **Khu vực** | Tên, mã đoạn 3, các bưu tá phụ trách (1 khu vực nhiều người, 1 người nhiều khu vực); đã vẽ vùng chưa; nhắc bưu tá chưa thuộc khu vực nào |
| **Thông báo** | Soạn thông báo gửi tới app bưu tá |
| **Cài đặt** | Link + QR cho bưu tá, gợi ý trên app, bật/tắt chức năng cho mọi người (kể cả Bản đồ), mẫu biên bản, GitHub, dữ liệu, **Giao diện & âm báo** (màu chủ đề: Navy & Vàng mặc định, Đỏ J&T, … hoặc màu riêng; phiên bản đang chạy ghi ở đây) |

### Phân quyền

- **Vai trò:** Bưu tá (dùng app) · Trưởng nhóm (+ xử lý điều phối) · Điều phối viên (+ xếp lịch, duyệt đăng ký, xem biên bản) · Quản lý (toàn bộ trang quản lý). Mở **Quyền chi tiết** để bật/tắt riêng từng quyền cho 1 người (VD: tắt *Điều cho nhiều người* hoặc *Bản đồ*).
- **PIN riêng:** người có quyền quản lý đăng nhập trang admin bằng PIN riêng (4–8 số) admin đặt trong hộp sửa người dùng — chỉ thấy đúng các mục được giao; đầu trang ghi ai đang đăng nhập, nút **Khóa** để đổi người. PIN lưu dạng mã hóa trong Script Properties (admin cũng không xem lại được).
- **Admin chính** (PIN trong Code.gs, biến `MA_PIN_QUAN_TRI`) có toàn quyền và là người duy nhất đổi được vai trò / quyền / PIN. Chưa đặt PIN trong Code.gs thì ai mở trang admin cũng là admin chính.
- Máy chủ kiểm tra quyền ở mọi thao tác (không chỉ ẩn nút).

### App bưu tá

- **Đăng nhập:** chọn tên trong danh sách (tìm theo tên / mã đoạn 3), không mật khẩu. **Chỉ admin thêm người** — tên không có trong trang Người dùng thì không đăng nhập được (app nói rõ "nhờ admin thêm"). Chọn nhầm: **Thông tin của tôi → Đăng xuất** (hoặc admin **Đăng xuất máy**).
- **Gửi nhanh:** bấm Gửi là xong ngay — app gửi nền; mất mạng / tắt app thì lần mở sau tự gửi nốt (không tạo 2 bản). Máy chủ từ chối thì yêu cầu ở mục Đã gửi với nút **Sửa lại**.
- **Điều cho ai:** nút **Chọn người nhận** mở bảng tìm (tên, mã đoạn 3, tuyến, khu vực), lọc / nhóm theo khu vực, chọn nhiều người; hàng **Gần đây** 1 chạm. Chọn từ 2 người → **bảng chia**: chọn cùng lúc thì mã đã nhập nằm ở **Chưa chia** (có **Chia đều**); trong màn quét có hàng tên — chạm tên rồi quét, mã vào thẳng người đó.
- **Bản đồ** (hiện khi admin đã vẽ vùng): chạm vùng / tìm địa chỉ / **Vị trí của tôi** → thuộc vùng nào, ai phụ trách → **Điều cho** (tự chọn người nhận, ghi địa chỉ + **vị trí giao**) · **Chỉ đường**. Tìm địa chỉ hiểu cách viết tắt (ng., ngh., sn, q.…) và báo mức chính xác; Google tìm sai chỗ → **kéo ghim đỏ** tới đúng nhà → **Ghim vào Sổ địa chỉ** (cả bưu cục tìm lại ra đúng chỗ, không tốn lượt Google). Nút **Đơn của tôi**: đơn được điều cho mình / mình gửi có vị trí giao, chép mã, **Lộ trình** Google Maps qua các đơn (gần trước).
- **Gắn vị trí giao** (phiếu Điều phối): chọn trên bản đồ, gửi kèm yêu cầu → người nhận thấy đơn trên bản đồ; admin thấy ở lớp *Yêu cầu hôm nay*.
- **Lịch làm:** thẻ **Hôm nay** (ca + giờ, ca ngày mai), ca của bạn theo từng ngày (chữ to, có giờ), **Cả bưu cục** theo ngày (ai làm ca nào, ai nghỉ), **Công của bạn** tháng này / tháng trước. **Xin nghỉ** cả ngày / sáng / chiều (đã bỏ đăng ký đổi ca — cần đổi ca thì báo trực tiếp admin).

**Khu vực:** sheet **Khu vực** tự tạo khi admin thêm khu vực đầu tiên (Quản lí bưu tá → Khu vực, hoặc chọn khu vực ngay trong hộp sửa người dùng). Đổi tên / xóa người dùng thì khu vực tự cập nhật theo.

**Máy chủ chưa cập nhật:** nếu Code.gs trên Apps Script cũ hơn trang, trang Quản lí bưu tá hiện cảnh báo vàng; app bưu tá tạm chỉ điều cho 1 người và chưa có nút Đăng xuất cho tới khi cập nhật Code.gs + **Triển khai → Phiên bản mới**.

**Nâng cấp từ bản có SĐT:** lần đầu admin mở trang Người dùng, cột *SĐT* tự đổi thành *Mã đoạn 3* (để trống); số điện thoại cũ chuyển sang cột *SĐT (cũ, không dùng)* ở cuối sheet — xóa cột đó nếu không cần. Admin nhập mã đoạn 3 và tuyến cho từng người.

## Lưu ý

- Repository Public nên ai cũng xem được **mã giao diện** và link web app trong `cauhinh.js` — trong đó không có mật khẩu hay dữ liệu. Dữ liệu, ảnh và mã PIN nằm ở Apps Script / Google; các thao tác của admin vẫn cần mã PIN.
- App bưu tá tải nhanh hơn: máy chủ giữ bản tóm tắt dữ liệu, lần mở sau chỉ hỏi "có gì mới không"; ảnh được nén và tải theo lô (4 ảnh / lượt). Nhiều người gửi cùng lúc thì app tự thử lại.
- Yêu cầu điều phối và ảnh kèm theo **tự xóa sau 5 giờ** (Code.gs kiểm tra 30 phút/lần). Sau khi cập nhật, mở tab *Quản lí bưu tá* 1 lần để hệ thống tự đổi lịch dọn từ mỗi ngày sang 30 phút/lần.
- Nên đặt **mã PIN quản trị** (`MA_PIN_QUAN_TRI` trong Code.gs, ít nhất 8 ký tự gồm chữ và số).
- Bưu tá mở link trong **Zalo / Messenger** mà camera không chạy: bấm ⋯ → *Mở bằng trình duyệt* (Chrome / Safari). App tự hiện hướng dẫn này.
- Thêm vào màn hình chính: Android (Chrome) menu ⋮ → *Thêm vào màn hình chính*; iPhone (Safari) nút Chia sẻ → *Thêm vào MH chính*.
- Báo **"Chưa tải được dữ liệu / Không nối được máy chủ"**: kiểm tra đã triển khai *Phiên bản mới*, quyền truy cập *Bất kỳ ai*, và `cauhinh.js` đúng link (nút *Kiểm tra trên GitHub*).
- **Bản đồ:** nền *Rõ nét* / *Nền nhạt* là bản đồ vector của OpenFreeMap (miễn phí, không giới hạn, không cần khóa API) vẽ bằng thư viện MapLibre — máy cũ không hỗ trợ WebGL hoặc không tải được thì app tự chuyển về nền OpenStreetMap. Nền vệ tinh và lớp tên đường của Esri. Trình duyệt tải trực tiếp nên cần mạng. Tìm địa chỉ dùng dịch vụ Maps có sẵn của Apps Script (Google giới hạn khoảng 1.000 lượt/ngày với tài khoản Gmail thường; kết quả được nhớ 6 giờ, khu vực / điểm / người tìm ngay trên máy không tốn lượt). Hết lượt thì vẫn chạm trực tiếp lên bản đồ được. Vùng lưu ở sheet **Khu vực** (cột *Màu*, *Vùng trên bản đồ*), điểm ở sheet **Điểm bản đồ** — nên **Xuất GeoJSON** để sao lưu sau khi vẽ xong.
- **Vị trí của tôi** trên app: trình duyệt sẽ hỏi quyền vị trí; trong khung Apps Script có thể bị chặn — dùng link GitHub.
- Lần đầu dán Code.gs bản này, Apps Script có thể hỏi cấp thêm quyền (do dùng dịch vụ Maps để tìm địa chỉ) — bấm cho phép.
- **Lấy ranh giới có sẵn** dùng dịch vụ Nominatim miễn phí của OpenStreetMap: chỉ hỏi khi admin bấm, tối đa 1 lần / giây, nhớ kết quả trong phiên — đừng dùng để tìm hàng loạt. Ranh giới trên OpenStreetMap có thể chưa cập nhật theo địa giới mới; kiểm tra rồi chỉnh lại các góc nếu cần.
- **Sổ địa chỉ** lưu ở sheet **Sổ địa chỉ** (tối đa 3.000 địa chỉ); **vị trí giao** của yêu cầu ở cột *Vị trí giao* của sheet Điều phối (tự xóa cùng yêu cầu sau 5 giờ). Lịch làm giữ 30 tuần để tính thống kê công.
