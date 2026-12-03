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

1. **Apps Script:** dán `Code.gs`, `Index`, `DieuPhoi` bản 3.12.1 → Triển khai → Quản lý bản triển khai → bút chì → Phiên bản mới → Triển khai.
   Giữ nguyên: Thực thi bằng **Tôi**, Ai có quyền truy cập **Bất kỳ ai**.
2. **GitHub:** repository **Public** (ví dụ `tienich`) → Add file → Upload files → kéo **tất cả tệp trong gói** vào → Commit changes.
3. **Bật Pages:** Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, thư mục `/ (root)` → Save.
   Đợi 1–2 phút, địa chỉ trang là `https://<tên-tài-khoản>.github.io/tienich/`.
4. **Nối 2 bên:** mở tiện ích bằng link Apps Script → **Quản lí bưu tá** → trang **Link & cài đặt** → mục **GitHub** → dán địa chỉ GitHub vào ô **Địa chỉ trang GitHub Pages** → **Lưu**.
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
| **Điều phối** | Hàng chờ yêu cầu của bưu tá: duyệt / từ chối / xong, lọc, xem ảnh, xuất Excel. Yêu cầu chia cho nhiều người hiện từng nhóm (người nhận → điểm đến → mã), sao chép riêng mã từng người |
| **Lịch làm việc** | Xếp lịch, duyệt đăng ký của bưu tá |
| **Biên bản** | Bản sao biên bản bưu tá gửi về |
| **Người dùng** | Họ tên, vị trí, mã đoạn 3, mã NV, tuyến đường của từng người; ai đang dùng app; thêm / sửa / xóa; **Đăng xuất máy** khi bưu tá chọn nhầm tên; xuất Excel |
| **Thông báo** | Soạn thông báo gửi tới app bưu tá |
| **Link & cài đặt** | Link + QR cho bưu tá, gợi ý trên app (danh sách tên, điểm đến), bật/tắt chức năng, mẫu biên bản, GitHub, dữ liệu |

Bưu tá đăng nhập bằng cách chọn tên (không mật khẩu); tên đó tự có trong sheet **Người dùng** (tự tạo). Đăng nhập rồi thì **không tự đổi tên được** và **không sửa được thông tin nào** — vị trí, mã đoạn 3, mã NV, tuyến chỉ admin cập nhật ở trang Người dùng. Chọn nhầm tên: admin mở người đó → **Đăng xuất máy** → app hỏi lại "Bạn là ai?". Mã đoạn 3 gửi kèm yêu cầu điều phối, đăng ký lịch, biên bản lấy theo hồ sơ này.

Mục **Điều cho ai** trên app: bấm tên là ô **Điều đi đâu** tự điền tuyến người đó phụ trách (sửa được). Chọn được nhiều người — mỗi người một thẻ có điểm đến riêng; mã mới quét / dán giao cho người đang chọn (viền vàng), bấm nhãn tên ở từng mã để đổi người (tối đa 10 người / yêu cầu).

**Nâng cấp từ bản có SĐT:** lần đầu admin mở trang Người dùng, cột *SĐT* tự đổi thành *Mã đoạn 3* (để trống); số điện thoại cũ chuyển sang cột *SĐT (cũ, không dùng)* ở cuối sheet — xóa cột đó nếu không cần. Admin nhập mã đoạn 3 và tuyến cho từng người.

## Lưu ý

- Repository Public nên ai cũng xem được **mã giao diện** và link web app trong `cauhinh.js` — trong đó không có mật khẩu hay dữ liệu. Dữ liệu, ảnh và mã PIN nằm ở Apps Script / Google; các thao tác của admin vẫn cần mã PIN.
- App bưu tá tải nhanh hơn: máy chủ giữ bản tóm tắt dữ liệu, lần mở sau chỉ hỏi "có gì mới không"; ảnh được nén và tải theo lô (4 ảnh / lượt). Nhiều người gửi cùng lúc thì app tự thử lại.
- Yêu cầu điều phối và ảnh kèm theo **tự xóa sau 5 giờ** (Code.gs kiểm tra 30 phút/lần). Sau khi cập nhật, mở tab *Quản lí bưu tá* 1 lần để hệ thống tự đổi lịch dọn từ mỗi ngày sang 30 phút/lần.
- Nên đặt **mã PIN quản trị** (`MA_PIN_QUAN_TRI` trong Code.gs, ít nhất 8 ký tự gồm chữ và số).
- Bưu tá mở link trong **Zalo / Messenger** mà camera không chạy: bấm ⋯ → *Mở bằng trình duyệt* (Chrome / Safari). App tự hiện hướng dẫn này.
- Thêm vào màn hình chính: Android (Chrome) menu ⋮ → *Thêm vào màn hình chính*; iPhone (Safari) nút Chia sẻ → *Thêm vào MH chính*.
- Báo **"Chưa tải được dữ liệu / Không nối được máy chủ"**: kiểm tra đã triển khai *Phiên bản mới*, quyền truy cập *Bất kỳ ai*, và `cauhinh.js` đúng link (nút *Kiểm tra trên GitHub*).
