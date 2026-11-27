# Tiện ích công việc — bản GitHub Pages (quét camera trực tiếp)

Từ khoảng tháng 2/2026, Google chặn camera trực tiếp trong trang web app Apps Script, nên ở link Apps Script chỉ chụp ảnh mã được.
Bản này **giống hệt** `Index` / `DieuPhoi` trong Apps Script, nhưng được mở trực tiếp từ GitHub Pages nên **quét camera liên tục** được.
Dữ liệu vẫn chỉ lưu ở Google Sheet / Drive của bạn — trang GitHub gửi lệnh tới web app Apps Script (hàm `doPost` trong Code.gs).

## Các tệp

| Tệp | Dùng cho |
|---|---|
| `index.html` | Tiện ích admin: so sánh phát sót, tạo QR, biên bản bàn giao, quản lý bưu tá |
| `dieuphoi.html` | Trang bưu tá gửi yêu cầu điều phối |

## Cài lần đầu

1. **Apps Script:** dán `Code.gs`, `Index`, `DieuPhoi` bản 27.11c → Triển khai → Quản lý bản triển khai → bút chì → Phiên bản mới → Triển khai.
   Giữ nguyên: Thực thi bằng **Tôi**, Ai có quyền truy cập **Bất kỳ ai**.
2. **GitHub:** tạo repository **Public**, ví dụ tên `tienich` → Add file → Upload files → kéo `index.html`, `dieuphoi.html` (và tệp này) vào → Commit changes.
3. **Bật Pages:** Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, thư mục `/ (root)` → Save.
   Đợi 1–2 phút, địa chỉ trang là `https://<tên-tài-khoản>.github.io/tienich/`.
4. **Nối 2 bên:** mở tiện ích bằng link Apps Script → **Quản lí bưu tá** → mở phần *Gợi ý cho trang bưu tá & dữ liệu* → dán địa chỉ GitHub vào ô **Địa chỉ trang GitHub Pages** → **Lưu cài đặt**.
5. Thẻ link ở đầu tab giờ hiện **link bưu tá bản GitHub** (gửi link / mã QR này cho bưu tá).
   Dòng **Tiện ích trên điện thoại** có mã QR: quét bằng điện thoại để mở tiện ích bản GitHub, rồi thêm vào màn hình chính.

## Mỗi lần cập nhật phiên bản

- Apps Script: thay tệp → Triển khai → Phiên bản mới (link không đổi).
- GitHub: Add file → Upload files → kéo `index.html` / `dieuphoi.html` mới vào (đè tệp cũ) → Commit. Trang tự cập nhật sau 1–2 phút.

## Lưu ý

- Repository Public nên ai cũng xem được **mã giao diện** — trong đó không có mật khẩu hay dữ liệu. Dữ liệu, ảnh và mã PIN nằm ở Apps Script / Google.
- Nên đặt **mã PIN quản trị** (`MA_PIN_QUAN_TRI` trong Code.gs, ít nhất 8 ký tự gồm chữ và số).
- Mỗi trang (Apps Script và GitHub) nhớ riêng trên máy: PIN đã nhập, biên bản đang làm dở, nháp của bưu tá.
- Link GitHub có đoạn `#s=…` là mã web app của bạn. Mở 1 lần là máy nhớ; lần sau mở `…/tienich/` không cần đoạn đó.
- Báo **"Không nối được máy chủ Apps Script"**: kiểm tra đã triển khai *Phiên bản mới*, quyền truy cập *Bất kỳ ai*, và link `/exec` đúng.
