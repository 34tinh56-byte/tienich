/**
 * Tiện ích công việc - Trần Tình V1  |  Code.gs  (Phiên bản 3.12.3)
 *
 * YÊU CẦU KHI TRIỂN KHAI
 *  1) Dự án phải có 2 tệp HTML tên đúng là "Index" (giao diện admin) và "DieuPhoi" (trang cho bưu tá).
 *  2) Sau khi dán mã lần đầu ở bản này: chọn hàm caiDatDieuPhoi trên thanh công cụ > bấm Chạy > Cấp quyền.
 *     (Bản này cần thêm quyền Google Drive để lưu ảnh bưu tá gửi, và quyền tạo trình kích hoạt tự dọn dữ liệu.)
 *  3) Sau MỖI lần sửa mã: Triển khai > Quản lý bản triển khai > Sửa (biểu tượng bút chì)
 *     > Phiên bản: "Phiên bản mới" > Triển khai.  (Chỉ bấm Lưu thì trang /exec vẫn chạy mã cũ.)
 *  4) Thực thi bằng tư cách: "Tôi"  |  Ai có quyền truy cập: "Bất kỳ ai" (để bưu tá mở được link không cần đăng nhập).
 *
 * LINK CHO BƯU TÁ = link web app (đuôi /exec) + "?p=dieuphoi". Xem, sao chép, lấy mã QR trong tab "Quản lí bưu tá".
 *
 * BẢN GITHUB PAGES (để QUÉT CAMERA TRỰC TIẾP — từ 02/2026 Google chặn camera trong trang Apps Script)
 *  - Tải các tệp trong gói GitHub (index.html, dieuphoi.html — giống hệt Index / DieuPhoi — và biểu tượng) lên GitHub Pages.
 *  - Dán địa chỉ trang (VD https://ten-tai-khoan.github.io/tienich/) vào tab "Quản lí bưu tá"
 *    > "Gợi ý cho trang bưu tá & dữ liệu" > Lưu. Link bưu tá và link tiện ích bản GitHub hiện ngay ở đó.
 *  - Ngay dưới ô đó bấm "Tải cauhinh.js" rồi đưa tệp lên GitHub: link bưu tá không cần đoạn #s=… nữa.
 *  - Trang GitHub gọi máy chủ qua hàm doPost ở cuối tệp này; dữ liệu vẫn chỉ nằm ở Sheet / Drive của bạn.
 *
 * APP BƯU TÁ (trang DieuPhoi / dieuphoi.html): Điều phối, Tạo biên bản, Đăng ký lịch làm, Xem lịch & thông báo.
 *  - Tab "Quản lí bưu tá": Lịch làm việc (xếp lịch, công bố, duyệt xin nghỉ / đổi ca), Biên bản bưu tá
 *    (bản sao bưu tá gửi về, mở để in / xuất), Quyền & thông báo (bật/tắt chung, gửi thông báo).
 *  - Tự tạo các sheet: "Lịch làm việc", "Đăng ký lịch", "Thông báo", "Biên bản bưu tá" (giữ 8 tuần / 30 ngày).
 *
 * VỀ GOOGLE SHEET (không bắt buộc với tính năng so sánh – giao diện vẫn so sánh được dù không có Sheet)
 *  - Script tạo từ Google Sheet (Tiện ích mở rộng > Apps Script): tự dùng chính Sheet đó.
 *  - Script độc lập (script.google.com): chạy 1 lần hàm caiDatBangTinh() (hoặc caiDatDieuPhoi()) để gắn Sheet.
 *  - Điều phối lưu yêu cầu ở sheet "Điều phối" và ảnh ở thư mục Drive "Tiện ích công việc - Ảnh điều phối".
 *    Yêu cầu và ảnh điều phối quá 5 giờ được tự động xóa (trình kích hoạt chạy 30 phút/lần).
 *
 * Mã viết theo chuẩn ES5 nên chạy được trên cả runtime V8 lẫn Rhino.
 */

var APP_TITLE = 'Tiện ích công việc - Trần Tình V1';
var SHEET_NAME = 'So sánh phát sót';   // Tên sheet nhận kết quả
var OUTPUT_COL = 4;                    // Cột D
var PROP_SS_ID = 'SPREADSHEET_ID';     // Nơi lưu ID Sheet khi script là script độc lập

// Chỉ dùng cho script độc lập: dán ID Google Sheet vào đây rồi chạy caiDatBangTinh().
// (ID là đoạn giữa /d/ và /edit trong địa chỉ Sheet). Để trống = tự tạo Sheet mới.
var SPREADSHEET_ID_THU_CONG = '';

// Mã PIN cho phần DUYỆT của admin trong tab "Quản lí bưu tá".
// Để trống = không cần PIN. Muốn khóa: điền mã ít nhất 8 ký tự gồm cả chữ và số (VD 'tt2468bt'),
// rồi triển khai lại. Admin nhập PIN 1 lần trên mỗi máy; bưu tá có biết link admin cũng không tự duyệt được.
// (Không dùng PIN ngắn kiểu '1234' vì dễ bị đoán thử.)
var MA_PIN_QUAN_TRI = '';

/* ------------------------------------------------------------------ */
/*  Mở giao diện                                                       */
/* ------------------------------------------------------------------ */
function doGet(e) {
  var trang = String((e && e.parameter && (e.parameter.p || e.parameter.page)) || '').toLowerCase();
  if (trang === 'dieuphoi' || trang === 'dp' || trang === 'buuta') return moTrangDieuPhoi_();

  var names = ['Index', 'index'];
  var lastErr = null;
  for (var i = 0; i < names.length; i++) {
    try {
      return HtmlService.createHtmlOutputFromFile(names[i])
        .setTitle(APP_TITLE)
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
        .addMetaTag('viewport', 'width=device-width, initial-scale=1');
    } catch (err) {
      lastErr = err;
    }
  }
  return HtmlService.createHtmlOutput(
    '<div style="font:15px/1.6 Arial,sans-serif;max-width:620px;margin:40px auto;padding:0 16px">' +
    '<h3>Không mở được giao diện</h3>' +
    '<p>' + escapeHtml_(lastErr && lastErr.message ? lastErr.message : String(lastErr)) + '</p>' +
    '<p>Hãy kiểm tra dự án có tệp HTML tên đúng là <b>Index</b> (không thêm số phiên bản), ' +
    'rồi triển khai lại bằng <b>Phiên bản mới</b>.</p></div>'
  ).setTitle(APP_TITLE);
}

// App bưu tá: điều phối, biên bản, lịch làm, thông báo (mở bằng link ...?p=dieuphoi)
function moTrangDieuPhoi_() {
  var names = ['DieuPhoi', 'dieuphoi', 'Dieuphoi'];
  var lastErr = null;
  for (var i = 0; i < names.length; i++) {
    try {
      return HtmlService.createHtmlOutputFromFile(names[i])
        .setTitle('Bưu tá – Tiện ích công việc')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
        .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
    } catch (err) {
      lastErr = err;
    }
  }
  return HtmlService.createHtmlOutput(
    '<div style="font:15px/1.6 Arial,sans-serif;max-width:620px;margin:40px auto;padding:0 16px">' +
    '<h3>Chưa có trang điều phối</h3>' +
    '<p>' + escapeHtml_(lastErr && lastErr.message ? lastErr.message : String(lastErr)) + '</p>' +
    '<p>Admin cần thêm tệp HTML tên đúng là <b>DieuPhoi</b> vào dự án rồi triển khai lại bằng <b>Phiên bản mới</b>.</p></div>'
  ).setTitle('Bưu tá – Tiện ích công việc');
}

/* ------------------------------------------------------------------ */
/*  So sánh mã phát sót  (được gọi từ giao diện qua google.script.run) */
/* ------------------------------------------------------------------ */
function soSanhPhatSot(maGui, maQuet) {
  var arrGui = tachDong_(maGui);
  var arrQuet = tachDong_(maQuet);

  // Dùng đối tượng thay cho Set để chạy được cả trên Rhino
  var daQuet = Object.create(null);
  for (var i = 0; i < arrQuet.length; i++) daQuet[arrQuet[i]] = true;

  var maSot = [];
  for (var j = 0; j < arrGui.length; j++) {
    if (!daQuet[arrGui[j]]) maSot.push(arrGui[j]);
  }

  // Phần so sánh luôn thành công; ghi Sheet là bước phụ – lỗi ở đây chỉ thành cảnh báo
  var daGhiSheet = false;
  var canhBao = '';
  try {
    canhBao = ghiKetQuaVaoSheet_(maSot);
    daGhiSheet = !canhBao;
  } catch (err) {
    canhBao = 'Chưa ghi được vào Sheet: ' + (err && err.message ? err.message : err);
  }

  return {
    tongGui: arrGui.length,
    tongQuet: arrQuet.length,
    tongSot: maSot.length,
    danhSachSot: maSot,
    daGhiSheet: daGhiSheet,
    canhBao: canhBao
  };
}

/* ------------------------------------------------------------------ */
/*  Ghi kết quả vào Sheet                                              */
/* ------------------------------------------------------------------ */
// Trả về chuỗi rỗng nếu ghi thành công, ngược lại trả về lời nhắc/cảnh báo.
function ghiKetQuaVaoSheet_(maSot) {
  var ss = layBangTinh_();
  if (!ss) {
    return 'Script chưa gắn với Google Sheet nên kết quả chưa được ghi vào Sheet. ' +
           'Chạy hàm caiDatBangTinh() một lần trong trình soạn thảo Apps Script để gắn Sheet.';
  }

  var lock = LockService.getScriptLock();
  var coKhoa = false;
  try {
    lock.waitLock(20000);   // tránh 2 người ghi cùng lúc làm lẫn dữ liệu
    coKhoa = true;
  } catch (e) {
    return 'Hệ thống đang bận ghi Sheet, vui lòng thử lại sau ít giây.';
  }

  try {
    var sheet = timSheet_(ss, SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.getRange(1, OUTPUT_COL).setValue('Mã sót');
    }

    // Xóa kết quả cũ (giữ nguyên dòng tiêu đề)
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, OUTPUT_COL, lastRow - 1, 1).clearContent();
    }

    if (maSot.length > 0) {
      // Sheet mặc định chỉ có 1000 dòng: thiếu dòng thì getRange/setValues sẽ báo lỗi
      var canDong = maSot.length + 1;
      var coDong = sheet.getMaxRows();
      if (coDong < canDong) sheet.insertRowsAfter(coDong, canDong - coDong);
      // Thiếu cột D thì thêm cột
      var maxCols = sheet.getMaxColumns();
      if (maxCols < OUTPUT_COL) sheet.insertColumnsAfter(maxCols, OUTPUT_COL - maxCols);

      var out = [];
      for (var k = 0; k < maSot.length; k++) out.push([maSot[k]]);
      var range = sheet.getRange(2, OUTPUT_COL, out.length, 1);
      range.setNumberFormat('@');   // giữ mã dạng chữ: không mất số 0 đầu, không thành 8.54E+11
      range.setValues(out);
    }
    SpreadsheetApp.flush();
    return '';
  } finally {
    if (coKhoa) lock.releaseLock();
  }
}

// Ưu tiên Sheet đang gắn với script; nếu không có thì dùng ID đã lưu bằng caiDatBangTinh()
function layBangTinh_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { ss = null; }
  if (ss) return ss;
  var id = PropertiesService.getScriptProperties().getProperty(PROP_SS_ID);
  if (id) return SpreadsheetApp.openById(id);
  return null;
}

// Tìm sheet theo tên, bỏ qua khác biệt hoa/thường, khoảng trắng thừa và kiểu gõ dấu tiếng Việt
function timSheet_(ss, ten) {
  var truc = ss.getSheetByName(ten);
  if (truc) return truc;
  var can = chuanHoaTen_(ten);
  var all = ss.getSheets();
  for (var i = 0; i < all.length; i++) {
    if (chuanHoaTen_(all[i].getName()) === can) return all[i];
  }
  return null;
}

function chuanHoaTen_(s) {
  s = String(s === null || s === undefined ? '' : s);
  try { s = s.normalize('NFC'); } catch (e) { /* Rhino không có normalize */ }
  return s.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').toLowerCase();
}

/* ------------------------------------------------------------------ */
/*  Tiện ích nhỏ                                                       */
/* ------------------------------------------------------------------ */
function tachDong_(text) {
  if (text === null || text === undefined) return [];
  var parts = String(text).split(/\r\n|\r|\n/);
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var s = parts[i].replace(/^[\s ﻿​]+|[\s ﻿​]+$/g, '');
    if (s) out.push(s);
  }
  return out;
}

function escapeHtml_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ------------------------------------------------------------------ */
/*  Chạy tay trong trình soạn thảo (không bắt buộc)                    */
/* ------------------------------------------------------------------ */

// Dành cho script độc lập: gắn (hoặc tự tạo) Google Sheet để ghi kết quả.
function caiDatBangTinh() {
  var props = PropertiesService.getScriptProperties();
  var ss;
  if (SPREADSHEET_ID_THU_CONG) {
    ss = SpreadsheetApp.openById(SPREADSHEET_ID_THU_CONG);
  } else if (props.getProperty(PROP_SS_ID)) {
    ss = SpreadsheetApp.openById(props.getProperty(PROP_SS_ID));
  } else {
    ss = SpreadsheetApp.create('Tiện ích công việc - Dữ liệu');
  }
  props.setProperty(PROP_SS_ID, ss.getId());
  if (!timSheet_(ss, SHEET_NAME)) {
    ss.insertSheet(SHEET_NAME).getRange(1, OUTPUT_COL).setValue('Mã sót');
  }
  Logger.log('Đã gắn Sheet: ' + ss.getUrl());
  return ss.getUrl();
}

// Chạy thử logic so sánh: xem kết quả ở Xem > Nhật ký thực thi.
function kiemTra() {
  var r = soSanhPhatSot('A1\nA2\r\nA3\nA4', 'A1\nA3');
  Logger.log(JSON.stringify(r));
  return r;
}


/* ================================================================== */
/*  ĐIỀU PHỐI BƯU TÁ                                                   */
/*  - Bưu tá gửi yêu cầu qua trang DieuPhoi (link ...?p=dieuphoi,      */
/*    hoặc bản GitHub Pages dieuphoi.html#s=... để quét camera trực tiếp)*/
/*  - Admin duyệt / xử lý trong tab "Quản lí bưu tá" của trang Index   */
/*  - Dữ liệu ở sheet "Điều phối", ảnh ở thư mục Drive riêng           */
/*  - Tự xóa dữ liệu + ảnh sau 5 giờ (trình kích hoạt chạy 30 phút/lần) */
/*  Lưu ý: script độc lập chưa gắn Sheet sẽ tự tạo Sheet                */
/*  "Tiện ích công việc - Dữ liệu" ở lần dùng đầu (giống caiDatBangTinh)*/
/* ================================================================== */
var DP_SHEET = 'Điều phối';
var DP_KEEP_HOURS = 5;                // yêu cầu + ảnh điều phối tự xóa sau 5 giờ
var DP_KEEP_MS = DP_KEEP_HOURS * 3600000;
var DP_DON_MOI_MS = 25 * 60000;        // 2 lượt dọn cách nhau tối thiểu 25 phút (trình kích hoạt chạy 30 phút/lần)
var DP_MAX_MA = 500;                   // tối đa mã trong 1 yêu cầu
var DP_MAX_ANH = 30;                   // tối đa ảnh trong 1 yêu cầu
var DP_MAX_B64 = 4000000;              // ~3MB / ảnh (trang bưu tá đã nén ảnh còn ~0,1–0,3MB)
var DP_ANH_LO = 4;                     // tải nhiều ảnh trong 1 lần gọi: tối đa 4 ảnh / lần
var DP_LO_B64 = 5000000;               // tổng dữ liệu 1 lần tải nhiều ảnh (~3,7MB)
var DP_FOLDER_NAME = 'Tiện ích công việc - Ảnh điều phối';
var DP_P = { FOLDER: 'DP_FOLDER_ID', VER: 'DP_VER', SEQ: 'DP_SEQ', CLEAN: 'DP_LAST_CLEAN',
             BT: 'DP_L_BUUTA', DD: 'DP_L_DIEMDEN', META: 'DP_L_META', TRIG: 'DP_TRIG_V', APCLEAN: 'AP_LAST_CLEAN' };
var DP_LOAI = { lay8541: 'Hàng lấy 8541', lay: 'Hàng lấy', phat: 'Hàng phát' };
var DP_TT = { cho: 'Chờ duyệt', duyet: 'Đã duyệt', xong: 'Đã xử lý', tuchoi: 'Từ chối' };
var DP_APP = { dieu: 'Điều app', phat: 'Phát app' };   // hình thức (không bắt buộc)
var DP_COT = ['ID', 'Thời gian gửi', 'Người gửi', 'Mã đoạn 3', 'Phân loại', 'Mã đơn', 'Số mã',
              'Điều cho ai', 'Điều đi đâu', 'Ghi chú', 'Ảnh', 'Trạng thái', 'Ghi chú xử lý',
              'Thời gian xử lý', 'Thiết bị', 'Cập nhật lúc', 'Hình thức', 'Chia đơn'];
var DP_MAX_NGUOI = 10;   // điều cho tối đa 10 người trong 1 yêu cầu (mỗi mã thuộc 1 người)
var DP_CODE_RE = /^[A-Za-z0-9][A-Za-z0-9\-_.]{5,39}$/;
var DP_DEV_RE = /^[a-f0-9]{16,64}$/;   // mã thiết bị do trang bưu tá tự sinh (24 ký tự hex)
var DP_FILE_RE = /^[\w\-]{15,100}$/;   // dạng ID tệp Google Drive

/* ---------------- API cho trang bưu tá (không cần PIN) ---------------- */

// Danh mục gợi ý + thông báo hiển thị trên trang bưu tá (không trả link admin)
// ghLink: link bản GitHub của trang bưu tá (quét camera trực tiếp) nếu admin đã cài, để trang Apps Script gợi ý mở
function dpCauHinh() {
  var L = dpLists_();
  return { buuTa: L.buuTa, diemDen: L.diemDen, thongBao: L.thongBao, keepHours: DP_KEEP_HOURS, now: new Date().getTime(), cutoff: '15:30',
           ghLink: dpGhLink_(L, 'dieuphoi.html'), quyen: apQuyen_() };
}

// Tải 1 ảnh lên thư mục Drive riêng. d = { data: base64, mime, dev }
function dpTaiAnh(d) {
  d = d || {};
  if (!apQuyen_().dp) throw new Error('Admin đang tắt chức năng điều phối.');
  return dpLuuAnh_(d, dpDev_(d.dev), null);
}

// Tải nhiều ảnh trong 1 lần gọi (tối đa 4): ít lượt gọi hơn → nhiều bưu tá tải cùng lúc vẫn nhanh,
// không vượt giới hạn số lượt chạy đồng thời của Apps Script. d = { dev, ds: [{ data, mime }] }
// Trả { ds: [{ id, size } | { loi }] } theo đúng thứ tự — ảnh lỗi thì trang tải lại riêng ảnh đó.
function dpTaiAnhNhieu(d) {
  d = d || {};
  if (!apQuyen_().dp) throw new Error('Admin đang tắt chức năng điều phối.');
  var ds = Object.prototype.toString.call(d.ds) === '[object Array]' ? d.ds : [];
  if (!ds.length) throw new Error('Chưa có ảnh.');
  if (ds.length > DP_ANH_LO) throw new Error('Tối đa ' + DP_ANH_LO + ' ảnh mỗi lần tải.');
  var tong = 0;
  for (var i = 0; i < ds.length; i++) tong += String(ds[i] && ds[i].data || '').length;
  if (tong > DP_LO_B64) throw new Error('Ảnh quá lớn, vui lòng gửi ít ảnh hơn mỗi lần.');
  var dev = dpDev_(d.dev), folder = null, out = [];
  for (var j = 0; j < ds.length; j++) {
    try {
      if (!folder) folder = dpThuMucTaiAnh_();
      var r = dpLuuAnh_(ds[j] || {}, dev, folder);
      out.push({ id: r.id, size: r.size });
    } catch (e) {
      var m = String(e && e.message || e);
      if (/quá nhanh|quá nhiều ảnh/.test(m)) throw e;      // giới hạn chung → báo cả lần gọi
      out.push({ loi: m.slice(0, 200) });
    }
  }
  return { ds: out };
}

function dpLuuAnh_(d, dev, folder) {
  dpGioiHanNhieu_([['anh_' + (dev || 'khong-ma'), 120], ['anh_all', 400]], 600);   // theo máy + chung mọi thiết bị
  var mime = String(d.mime || 'image/jpeg').toLowerCase();
  if (!/^image\/(jpeg|png|webp)$/.test(mime)) throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WEBP.');
  var b64 = String(d.data || '');
  if (b64.length > DP_MAX_B64 + 100) throw new Error('Ảnh quá lớn (tối đa khoảng 3MB).');
  var comma = b64.indexOf(',');
  if (comma >= 0 && comma < 80 && b64.slice(0, comma).indexOf('base64') >= 0) b64 = b64.slice(comma + 1);
  if (!b64) throw new Error('Ảnh trống.');
  if (b64.length > DP_MAX_B64) throw new Error('Ảnh quá lớn (tối đa khoảng 3MB).');
  var bytes = Utilities.base64Decode(b64);
  var kieu = dpKieuAnh_(bytes);
  if (!kieu) throw new Error('Tệp không phải ảnh hợp lệ.');
  dpGioiHanDungLuong_(bytes.length);
  var ten = 'DP_' + Utilities.formatDate(new Date(), dpTz_(), 'yyMMdd_HHmmss') + '_' +
            Math.floor(Math.random() * 1e8).toString(36) + '.' + kieu.ext;
  folder = folder || dpThuMucTaiAnh_();
  var file = folder.createFile(Utilities.newBlob(bytes, kieu.mime, ten));
  var fid = file.getId();
  // nhớ ảnh vừa tải (6 giờ) → lúc gửi yêu cầu không phải hỏi lại Drive từng ảnh (gửi nhanh hơn)
  var c = dpCache_();
  if (c) { try { c.put('dp_img_' + fid, '1', 21600); } catch (e) { /* bỏ qua */ } }
  return { id: fid, size: bytes.length };
}

// Gửi 1 yêu cầu điều phối
// d = { dev, ten, loai: 'lay8541'|'lay'|'phat', ma: [..] hoặc chuỗi, anh: [fileId], cho, den, gc,
//       app: '' | 'dieu' (Điều app) | 'phat' (Phát app — đơn chưa trên app),
//       phan: [{ cho, den, ma:[..] }] khi điều cho nhiều người (mỗi mã giao cho 1 người) }
// Cột "Mã đoạn 3" lấy theo hồ sơ người gửi (trang Người dùng), không nhận SĐT.
function dpGuiYeuCau(d) {
  d = d || {};
  if (!apQuyen_().dp) throw new Error('Admin đang tắt chức năng điều phối.');
  var ten = dpCat_(d.ten, 60);
  var loai = DP_LOAI.hasOwnProperty(String(d.loai)) ? String(d.loai) : '';
  if (!ten) throw new Error('Vui lòng nhập tên của bạn.');
  if (!loai) throw new Error('Vui lòng chọn phân loại hàng.');
  var dev = dpDev_(d.dev);
  // giới hạn trước khi xử lý dữ liệu (chống gửi dồn dập / dữ liệu quá lớn)
  dpGioiHanNhieu_([['gui_' + (dev || chuanHoaTen_(ten)), 30], ['gui_all', 200]], 600);
  if (d.anh && d.anh.length > DP_MAX_ANH) throw new Error('Tối đa ' + DP_MAX_ANH + ' ảnh cho 1 yêu cầu.');
  var ma = dpLocMa_(d.ma);
  var anh = dpLocAnh_(d.anh);
  if (!ma.length && !anh.length) throw new Error('Cần ít nhất 1 mã đơn hoặc 1 ảnh.');
  var app = DP_APP.hasOwnProperty(String(d.app)) ? String(d.app) : '';
  // điều cho nhiều người: mỗi người 1 điểm đến + phần mã của họ
  var phan = dpLocPhan_(d.phan, ma), cho, den;
  if (phan && phan.length > 1) {
    cho = dpCat_(dpNoi_(phan, 'c', ', '), 300);
    den = dpCat_(dpNoi_(phan, 'd', '; '), 300);
  } else {
    cho = phan ? phan[0].c : dpCat_(d.cho, 80);
    den = phan ? phan[0].d : dpCat_(d.den, 120);
    phan = null;
  }

  var now = new Date();
  var id, tk = dpTokKey_(d.tok, dev);
  var cu0 = dpTokDoc_(tk);
  if (cu0) return cu0;            // đã nhận đúng yêu cầu này (bấm gửi lại sau lỗi mạng) → không tạo bản thứ 2
  var lienHe = ndLienHe_(dev);   // mã đoạn 3 theo hồ sơ admin cập nhật
  // mở Google Sheet trước khi giữ khóa: phần chậm nhất làm song song được, khóa chỉ giữ lúc ghi hàng
  var sh0 = dpSheet_(false);
  var lock = LockService.getScriptLock();
  lock.waitLock(28000);
  try {
    var cu = dpTokDoc_(tk);
    if (cu) return cu;
    var sh = sh0 || dpSheet_();
    id = dpTaoId_(now);
    dpGhiHang_(sh, [
      id, now, dpAnToan_(ten), dpAnToan_(lienHe), DP_LOAI[loai], ma.join('\n'), ma.length,
      dpAnToan_(cho), dpAnToan_(den), dpAnToan_(dpCatNhieuDong_(d.gc, 500)),
      JSON.stringify(anh), DP_TT.cho, '', '', dev, now, app ? DP_APP[app] : '', phan ? JSON.stringify(phan) : ''
    ]);
    dpTangVer_();
    var kq = { ok: true, id: id, so: ma.length, anh: anh.length, t: now.getTime() };
    dpTokGhi_(tk, kq);
  } finally {
    dpNhaKhoa_(lock);
  }
  return kq;
}

// Các yêu cầu do thiết bị này gửi trong 5 giờ gần nhất (để bưu tá xem trạng thái)
function dpCuaToi(dev) {
  dev = dpDev_(dev);
  return { rows: dev ? dpCuaToiTu_(dpRowsSnap_().rows, dev) : [], now: new Date().getTime(), keepHours: DP_KEEP_HOURS };
}

function dpCuaToiTu_(rows, dev) {
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (r.dev !== dev) continue;
    out.push({ id: r.id, t: r.t, loai: r.loai, ma: r.ma, so: r.so, cho: r.cho, den: r.den, gc: r.gc, app: r.app, phan: r.phan,
               anh: r.anh.length, tt: r.tt, gcxl: r.gcxl, txl: r.txl });
  }
  out.sort(function (a, b) { return b.t - a.t; });
  return out.slice(0, 60);
}

// Bưu tá tự hủy yêu cầu của mình khi admin chưa duyệt
function dpHuyCuaToi(dev, id) {
  dev = dpDev_(dev);
  id = dpCat_(id, 20);
  if (!dev || !id) throw new Error('Thiếu thông tin yêu cầu.');
  dpGioiHan_('huy_' + dev, 30, 600);
  var anh = [];
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = dpSheet_(false);
    if (!sh) throw new Error('Không tìm thấy yêu cầu.');
    var rows = dpDocTatCa_(sh), hit = null;
    for (var i = 0; i < rows.length; i++) if (rows[i].id === id && rows[i].dev === dev) { hit = rows[i]; break; }
    if (!hit) throw new Error('Không tìm thấy yêu cầu (có thể đã bị xóa).');
    if (hit.tt !== 'cho') throw new Error('Admin đã xử lý yêu cầu này nên không hủy được nữa.');
    dpXoaHang_(sh, [hit.row]);
    anh = hit.anh;
    dpTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  dpBoAnh_(anh);
  return { ok: true };
}

/* ---------------- API cho admin (cần PIN nếu đã đặt) ---------------- */

// Thông tin ban đầu cho tab Quản lí bưu tá (tạo sheet / trình kích hoạt nếu thiếu)
function dpAdminInfo(pin) {
  var needPin = !!MA_PIN_QUAN_TRI;
  if (needPin) {
    try { dpKiemPin_(pin); }
    catch (e) {
      var m = String(e && e.message || e);
      return { ok: false, needPin: true, khoa: m.indexOf('DP_KHOA') >= 0, msg: m.replace(/^.*?DP_[A-Z]+:\s*/, '') };
    }
  }
  var ss = null, trig = false;
  var lock = LockService.getScriptLock();
  var coKhoa = lock.tryLock(15000);
  try {
    ss = dpBangTinh_();
    dpSheet_();
    trig = dpDamBaoTrigger_();
  } finally {
    if (coKhoa) dpNhaKhoa_(lock);
  }
  dpDonDepNeuCan_(true);             // dự phòng khi trình kích hoạt bị lỡ lượt
  var props = PropertiesService.getScriptProperties().getProperties();
  var L = dpLists_(props);
  var tuDong = dpLinkWeb_();
  var url = L.link || tuDong;
  return {
    ok: true, needPin: needPin,
    link: url ? url + (url.indexOf('?') >= 0 ? '&' : '?') + 'p=dieuphoi' : '',
    linkTuDong: tuDong, linkTuDat: !!L.link,
    exec: dpExecId_(url) ? url : '',
    gh: { buuTa: dpGhLink_(L, 'dieuphoi.html'), admin: dpGhLink_(L, '') },
    lists: L, keepHours: DP_KEEP_HOURS, trigger: trig,
    lastClean: Number(props[DP_P.CLEAN]) || 0,
    sheetUrl: ss ? ss.getUrl() : '', now: new Date().getTime()
  };
}

// Đồng bộ danh sách yêu cầu. verBiet = phiên bản client đang có ('' = lấy lại toàn bộ)
// (gọi mỗi 15–45 giây: chỉ đọc bộ nhớ đệm, không đọc Properties khi không có thay đổi)
// ver = phiên bản điều phối ~ phiên bản app bưu tá (đăng ký lịch, biên bản... thay đổi cũng báo admin)
function dpDongBo(pin, verBiet) {
  dpKiemPin_(pin);
  dpDonDepNeuCan_(false);            // quá hạn thì dọn (kiểm tra bằng bộ nhớ đệm, ~10 phút 1 lần)
  var dv = dpVer_(), av = apVer_(), ver = dv + '~' + av;
  var now = new Date().getTime();
  if (verBiet && String(verBiet) === ver) return { ver: ver, changed: false, now: now };
  // lần đồng bộ đầy đủ (mở tab / bấm Đồng bộ / mỗi ~1,5 phút) đọc thẳng Sheet → thấy cả chỗ sửa tay trong Sheet
  var S = dpRowsSnap_(!verBiet, dv);
  var dem = apDemAdmin_(av);
  // ng: mã đoạn 3 + khu vực của từng người nhận (thẻ admin ghi rõ "ai – đoạn mấy – khu vực nào"); sv: phiên bản Code.gs
  return { ver: ver, changed: true, rows: S.rows, now: now, lichCho: dem.lichCho, bbMoi: dem.bbMoi, ng: dpNguoiNhan_(av), sv: API_PHIEN_BAN };
}

// Cập nhật trạng thái nhiều yêu cầu. hanhDong: duyet | xong | tuchoi | cho | xoa
// ghiChu: undefined/null = giữ ghi chú cũ; chuỗi = ghi đè ghi chú xử lý
function dpCapNhat(pin, ids, hanhDong, ghiChu) {
  dpKiemPin_(pin);
  hanhDong = String(hanhDong || '');
  if (hanhDong !== 'xoa' && !DP_TT.hasOwnProperty(hanhDong)) throw new Error('Thao tác không hợp lệ.');
  var can = Object.create(null), n = 0;
  ids = ids && ids.length ? ids : [];
  for (var i = 0; i < ids.length && i < 1000; i++) can[String(ids[i])] = true;
  var coGhiChu = ghiChu !== undefined && ghiChu !== null;
  var gc = coGhiChu ? dpAnToan_(dpCatNhieuDong_(ghiChu, 300)) : '';
  if (hanhDong === 'tuchoi' && !String(gc).replace(/\s+/g, '')) throw new Error('Từ chối cần ghi lý do.');
  var anhBo = [], xoa = [], now = new Date();
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = dpSheet_(false);
    if (!sh) throw new Error('Chưa có dữ liệu điều phối.');
    var rows = dpDocTatCa_(sh);
    for (var j = 0; j < rows.length; j++) {
      var r = rows[j];
      if (!can[r.id]) continue;
      n++;
      if (hanhDong === 'xoa') { xoa.push(r.row); anhBo = anhBo.concat(r.anh); continue; }
      var txl = hanhDong === 'cho' ? '' : now;
      sh.getRange(r.row, 12, 1, 3).setValues([[DP_TT[hanhDong], coGhiChu ? gc : dpAnToan_(r.gcxl), txl]]);
      sh.getRange(r.row, 16).setValue(now);
    }
    if (xoa.length) dpXoaHang_(sh, xoa);
    if (n) dpTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  if (anhBo.length) dpBoAnh_(anhBo);
  return { ok: true, n: n, ver: dpVer_() + '~' + apVer_() };
}

// Lấy nội dung 1 ảnh (chỉ ảnh nằm trong thư mục điều phối)
function dpLayAnh(pin, id) {
  dpKiemPin_(pin);
  id = String(id || '');
  if (!DP_FILE_RE.test(id)) throw new Error('Mã ảnh không hợp lệ.');
  var folder = dpThuMucNeuCo_();
  if (!folder) throw new Error('Chưa có thư mục ảnh.');
  var f = DriveApp.getFileById(id);
  if (!dpTrongThuMuc_(f, folder.getId())) throw new Error('Không có quyền xem ảnh này.');
  var blob = f.getBlob();
  return { id: id, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()), name: f.getName() };
}

// Lưu danh mục gợi ý: { buuTa: [..], diemDen: [..], thongBao: '', link: '' (link /exec tự đặt, để trống = tự động),
//                      gh: '' (địa chỉ GitHub Pages, VD https://ten.github.io/tienich/ — để trống = không dùng) }
function dpLuuDanhMuc(pin, d) {
  dpKiemPin_(pin);
  d = d || {};
  var bt = dpLocDs_(d.buuTa), dd = dpLocDs_(d.diemDen);
  var meta = { thongBao: dpCatNhieuDong_(d.thongBao, 300), link: dpLocLink_(d.link), gh: dpLocGh_(d.gh) };
  var vals = {};
  vals[DP_P.BT] = JSON.stringify(bt);
  vals[DP_P.DD] = JSON.stringify(dd);
  vals[DP_P.META] = JSON.stringify(meta);
  PropertiesService.getScriptProperties().setProperties(vals);
  return { buuTa: bt, diemDen: dd, thongBao: meta.thongBao, link: meta.link, gh: meta.gh };
}

// Dọn ngay dữ liệu quá 5 giờ (nút trong tab admin)
function dpDonDepNgay(pin) {
  dpKiemPin_(pin);
  return dpDonDep_(false, { apLuon: true });
}

/* ---------------- Tự dọn dữ liệu quá 5 giờ ---------------- */

// Trình kích hoạt (30 phút/lần) gọi hàm này.
// Gọi từ trình duyệt sẽ bị bỏ qua (không có mã trình kích hoạt hợp lệ).
function dpTuDongDonDep(e) {
  var uid = e && e.triggerUid ? String(e.triggerUid) : '';
  if (!uid) return { boQua: true };
  var tr = ScriptApp.getProjectTriggers(), hopLe = false;
  for (var i = 0; i < tr.length; i++) if (String(tr[i].getUniqueId()) === uid) { hopLe = true; break; }
  if (!hopLe) return { boQua: true };
  return dpDonDep_(false, { maxAnh: 3000 });
}

// neuCan = true: chỉ dọn nếu lần dọn gần nhất đã quá 25 phút (kiểm tra lại sau khi có khóa)
// o = { choKhoa: ms chờ khóa (mặc định 25000), maxAnh: số ảnh tối đa chuyển vào thùng rác lần này,
//       apLuon: dọn luôn dữ liệu app bưu tá (lịch / đăng ký / thông báo / biên bản — bình thường 1 lần/ngày) }
function dpDonDep_(neuCan, o) {
  o = o || {};
  var now = new Date().getTime(), cutoff = now - DP_KEEP_MS;
  var soHang = 0, soAnh = 0;
  var props = PropertiesService.getScriptProperties();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(o.choKhoa || 25000)) return { boQua: true };
  try {
    if (neuCan && now - (Number(props.getProperty(DP_P.CLEAN)) || 0) < DP_DON_MOI_MS) return { boQua: true };
    var ss = layBangTinh_();
    var sh = ss ? timSheet_(ss, DP_SHEET) : null;
    if (sh) {
      var last = sh.getLastRow();
      if (last >= 2) {
        var vals = sh.getRange(2, 1, last - 1, 2).getValues();
        var del = [];
        for (var i = 0; i < vals.length; i++) {
          var t = dpMs_(vals[i][1]);
          if (vals[i][0] !== '' && t && t < cutoff) del.push(i + 2);
        }
        if (del.length) { dpXoaHang_(sh, del); soHang = del.length; dpTangVer_(); }
      }
    }
    // dữ liệu app bưu tá giữ lâu (8 tuần / 30 ngày) → dọn 1 lần / ngày là đủ
    if (o.apLuon || now - (Number(props.getProperty(DP_P.APCLEAN)) || 0) > 20 * 3600000) {
      try { soHang += apDonDep_(); props.setProperty(DP_P.APCLEAN, String(now)); }
      catch (eAp) { /* bỏ qua: dọn app bưu tá lỗi không chặn dọn điều phối */ }
    }
    props.setProperty(DP_P.CLEAN, String(now));
  } finally {
    dpNhaKhoa_(lock);
  }
  // Ảnh quá 5 giờ trong thư mục điều phối (ảnh của yêu cầu đã xóa + ảnh lẻ bưu tá tải mà không gửi).
  // Chỉ tìm tệp chưa ở thùng rác; mỗi tệp 1 lệnh chuyển vào thùng rác.
  var maxAnh = o.maxAnh || 3000;
  try {
    var folder = dpThuMucNeuCo_();
    if (folder) {
      var it, loc = true;
      try { it = folder.searchFiles("trashed = false and modifiedDate < '" + new Date(cutoff).toISOString().slice(0, 19) + "'"); }
      catch (e1) { it = folder.getFiles(); loc = false; }
      var dem = 0;
      while (it.hasNext() && dem < 5000 && soAnh < maxAnh) {
        var f = it.next();
        dem++;
        if (!loc && (f.isTrashed() || f.getDateCreated().getTime() >= cutoff)) continue;
        try { f.setTrashed(true); soAnh++; } catch (e2) { /* bỏ qua */ }
      }
    }
  } catch (e) { /* bỏ qua */ }
  return { hang: soHang, anh: soAnh, luc: now };
}

// Dự phòng khi trình kích hoạt bị lỡ.
// tuAdmin = true (admin mở tab): kiểm tra ngay. Đồng bộ định kỳ: chỉ kiểm tra khi bộ nhớ đệm hết hạn (~10 phút),
// chờ khóa ngắn và chỉ bỏ tối đa 60 ảnh để không làm chậm lượt đồng bộ; trình kích hoạt dọn phần còn lại.
function dpDonDepNeuCan_(tuAdmin) {
  try {
    var c = dpCache_();
    if (!tuAdmin && c) {
      if (c.get('dp_don_chk')) return;
      c.put('dp_don_chk', '1', 600);
    }
    var last = Number(PropertiesService.getScriptProperties().getProperty(DP_P.CLEAN)) || 0;
    // admin mở tab: dọn nếu đã quá 35 phút; đồng bộ định kỳ: chỉ khi trình kích hoạt đã lỡ lượt (> 45 phút)
    var han = tuAdmin ? 35 * 60000 : 45 * 60000;
    if (new Date().getTime() - last > han) dpDonDep_(true, { choKhoa: tuAdmin ? 10000 : 3000, maxAnh: tuAdmin ? 300 : 60 });
  } catch (e) { /* bỏ qua */ }
}

// Gọi khi đang giữ khóa. Trình kích hoạt dọn dữ liệu chạy 30 PHÚT/LẦN (bản cũ chạy mỗi ngày → tự thay).
function dpDamBaoTrigger_() {
  try {
    var props = PropertiesService.getScriptProperties();
    var moi = props.getProperty(DP_P.TRIG) === 'm30', giu = 0;
    var tr = ScriptApp.getProjectTriggers();
    for (var i = 0; i < tr.length; i++) {
      if (tr[i].getHandlerFunction() !== 'dpTuDongDonDep') continue;
      if (moi && !giu) { giu++; continue; }   // giữ 1 trình kích hoạt 30 phút/lần
      ScriptApp.deleteTrigger(tr[i]);           // bản cũ (mỗi ngày) hoặc bị trùng
    }
    if (!giu) {
      ScriptApp.newTrigger('dpTuDongDonDep').timeBased().everyMinutes(30).create();
      props.setProperty(DP_P.TRIG, 'm30');
    }
    return true;
  } catch (e) {
    return false;
  }
}

/* ---------------- Cài đặt (chạy 1 lần trong trình soạn thảo) ---------------- */

// Chọn hàm này > Chạy > Cấp quyền. Tạo sheet "Điều phối", thư mục ảnh, trình kích hoạt tự dọn (30 phút/lần, xóa dữ liệu quá 5 giờ).
// Đường dẫn Sheet / thư mục chỉ ghi vào Nhật ký thực thi (không trả về trình duyệt).
function caiDatDieuPhoi() {
  var ss, folder, trig;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    ss = dpBangTinh_();
    dpSheet_();
    folder = dpThuMucNeuCo_() || dpThuMuc_();
    trig = dpDamBaoTrigger_();
  } finally {
    dpNhaKhoa_(lock);
  }
  var url = dpLinkWeb_();
  var link = url ? url + (url.indexOf('?') >= 0 ? '&' : '?') + 'p=dieuphoi' : '(chưa triển khai web app – triển khai xong mở tab Quản lí bưu tá để lấy link)';
  Logger.log('Sheet dữ liệu: ' + ss.getUrl());
  Logger.log('Thư mục ảnh: ' + folder.getUrl());
  Logger.log('Tự dọn dữ liệu quá ' + DP_KEEP_HOURS + ' giờ (chạy 30 phút/lần): ' + (trig ? 'đã bật' : 'CHƯA bật được – thử chạy lại'));
  Logger.log('Link cho bưu tá: ' + link);
  return { coSheet: true, coThuMucAnh: true, tuDongDon: trig, giuGio: DP_KEEP_HOURS, linkBuuTa: link };
}

// Xem nhanh cấu hình điều phối trong Nhật ký thực thi (không tạo dữ liệu)
function kiemTraDieuPhoi() {
  var sh = dpSheet_(false);
  var lanDon = Number(PropertiesService.getScriptProperties().getProperty(DP_P.CLEAN)) || 0;
  var kq = {
    coSheet: !!sh,
    soYeuCau: sh ? Math.max(0, sh.getLastRow() - 1) : 0,
    coThuMucAnh: !!dpThuMucNeuCo_(),
    link: dpLinkWeb_(),
    canPin: !!MA_PIN_QUAN_TRI,
    lanDonGanNhat: lanDon ? Utilities.formatDate(new Date(lanDon), dpTz_(), 'dd/MM/yyyy HH:mm') : 'chưa dọn lần nào'
  };
  Logger.log(JSON.stringify(kq, null, 2));
  return kq;
}

/* ---------------- Hàm phụ (không gọi được từ trình duyệt) ---------------- */

function dpTz_() {
  try { return Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh'; } catch (e) { return 'Asia/Ho_Chi_Minh'; }
}

function dpLinkWeb_() {
  try { return ScriptApp.getService().getUrl() || ''; } catch (e) { return ''; }
}

// Ghi hết dữ liệu đang chờ rồi mới nhả khóa (để lượt sau đọc đúng số hàng)
function dpNhaKhoa_(lock) {
  try { SpreadsheetApp.flush(); } catch (e) { /* bỏ qua */ }
  lock.releaseLock();
}

function dpCache_() {
  try { return CacheService.getScriptCache(); } catch (e) { return null; }
}

function dpDev_(v) {
  var s = String(v === null || v === undefined ? '' : v).toLowerCase();
  return DP_DEV_RE.test(s) ? s : '';
}

// Gọi khi đang giữ khóa (hoặc trong caiDatDieuPhoi)
function dpBangTinh_() {
  var ss = layBangTinh_();
  if (ss) return ss;
  caiDatBangTinh();   // script độc lập chưa gắn Sheet: tự gắn / tạo giống tính năng so sánh
  return layBangTinh_();
}

// tao === false: chỉ tìm, không tạo mới (tạo mới chỉ gọi khi đang giữ khóa)
function dpSheet_(tao) {
  var ss = tao === false ? layBangTinh_() : dpBangTinh_();
  if (!ss) return null;
  var sh = timSheet_(ss, DP_SHEET);
  if (!sh && tao !== false) {
    sh = ss.insertSheet(DP_SHEET);
    sh.getRange(1, 1, 1, DP_COT.length).setValues([DP_COT])
      .setFontWeight('bold').setBackground('#E8F2FD').setFontColor('#123B68');
    sh.setFrozenRows(1);
    var w = [96, 140, 150, 90, 120, 170, 64, 160, 180, 220, 90, 100, 180, 140, 90, 140, 100, 260];
    for (var i = 0; i < w.length; i++) sh.setColumnWidth(i + 1, w[i]);
  }
  return sh;
}

// Ghi 1 hàng: đặt định dạng chữ trước để mã/SĐT không mất số 0 đầu và không thành công thức
function dpGhiHang_(sh, row) {
  dpCotMoi_(sh);
  var r = sh.getLastRow() + 1;
  var max = sh.getMaxRows();
  if (max < r) sh.insertRowsAfter(max, Math.max(50, r - max));
  var f = [];
  for (var i = 0; i < DP_COT.length; i++) f.push('@');
  f[1] = 'dd/MM/yyyy HH:mm:ss'; f[6] = '0'; f[13] = 'dd/MM/yyyy HH:mm:ss'; f[15] = 'dd/MM/yyyy HH:mm:ss';
  sh.getRange(r, 1, 1, DP_COT.length).setNumberFormats([f]).setValues([row]);
  return r;
}

// Sheet tạo từ bản cũ: thêm cột mới ("Hình thức", "Chia đơn"), đổi tiêu đề "SĐT / Mã NV" → "Mã đoạn 3"
// (gọi khi đang giữ khóa, nhớ 6 giờ)
function dpCotMoi_(sh) {
  var c = dpCache_(), k = 'dp_cot2_' + sh.getSheetId();
  if (c && c.get(k)) return;
  var n = DP_COT.length, max = sh.getMaxColumns();
  if (max < n) sh.insertColumnsAfter(max, n - max);
  dpSuaTieuDe_(sh, DP_COT);
  if (c) { try { c.put(k, '1', 21600); } catch (e) { /* bỏ qua */ } }
}

// Dòng tiêu đề khác bản hiện tại (sheet tạo từ bản cũ) → ghi lại đúng tiêu đề, giữ nguyên dữ liệu
function dpSuaTieuDe_(sh, cot) {
  var h = sh.getRange(1, 1, 1, cot.length), v = h.getValues()[0], khac = false;
  for (var i = 0; i < cot.length; i++) if (dpChu_(v[i]) !== cot[i]) { khac = true; break; }
  if (khac) h.setValues([cot]).setFontWeight('bold').setBackground('#E8F2FD').setFontColor('#123B68');
}

// Đọc các yêu cầu còn hạn (quá 5 giờ coi như đã xóa, kể cả khi trình dọn chưa chạy tới)
function dpDocTatCa_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  var nc = Math.min(DP_COT.length, sh.getMaxColumns());
  var vals = sh.getRange(2, 1, last - 1, nc).getValues();
  var out = [], cutoff = new Date().getTime() - DP_KEEP_MS;
  for (var i = 0; i < vals.length; i++) {
    if (vals[i][0] === '' || vals[i][0] === null) continue;
    var o = dpRowObj_(vals[i], i + 2);
    if (o.t && o.t < cutoff) continue;
    out.push(o);
  }
  return out;
}

function dpRowObj_(r, rowNum) {
  var ma = [];
  var parts = String(r[5] === null || r[5] === undefined ? '' : r[5]).split(/\r\n|\r|\n/);
  for (var i = 0; i < parts.length; i++) { var s = parts[i].replace(/^\s+|\s+$/g, ''); if (s) ma.push(s); }
  var anh = dpParseJson_(r[10], []);
  return {
    id: String(r[0]), t: dpMs_(r[1]), ten: dpChu_(r[2]), sdt: dpChu_(r[3]),
    loai: dpKhoa_(DP_LOAI, r[4], 'phat'), ma: ma, so: ma.length || Number(r[6]) || 0,
    cho: dpChu_(r[7]), den: dpChu_(r[8]), gc: dpChu_(r[9]),
    anh: Object.prototype.toString.call(anh) === '[object Array]' ? anh : [],
    tt: dpKhoa_(DP_TT, r[11], 'cho'), gcxl: dpChu_(r[12]),
    txl: dpMs_(r[13]), dev: dpChu_(r[14]), cn: dpMs_(r[15]), app: dpApp_(r[16]), phan: dpPhanDoc_(r[17]), row: rowNum
  };
}

// Người dùng + khu vực (từ ảnh chụp dữ liệu): { doan: { tên: mã đoạn 3 }, tuyen: { tên: tuyến }, kv: [{ ten, ma, ds }] }
function dpNguoiNhan_(av) {
  var out = { doan: {}, tuyen: {}, kv: [] };
  try {
    var S = apSnap_(av), n = 0;
    for (var i = 0; i < (S.nd || []).length && n < ND_MAX; i++) if (S.nd[i].maDoan) { out.doan[S.nd[i].ten] = S.nd[i].maDoan; n++; }
    out.tuyen = ndTuyen_(S.nd);
    out.kv = S.kv || [];
  } catch (e) { /* bỏ qua */ }
  return out;
}

// Phần chia mã cho nhiều người: d = [{ cho, den, ma:[..] }] → [{ c, d, m }]
//  - tối đa DP_MAX_NGUOI người, không trùng tên; mỗi mã thuộc đúng 1 người (mã chưa chia → người đầu tiên)
//  - người không có mã nào bị bỏ (trừ khi yêu cầu chỉ có ảnh)
// Trả null khi không có ai
function dpLocPhan_(x, ma) {
  if (Object.prototype.toString.call(x) !== '[object Array]') return null;
  var out = [], ten = {}, chu = {}, co = {}, i, j;
  for (i = 0; i < ma.length; i++) co[ma[i]] = true;
  for (i = 0; i < x.length && out.length < DP_MAX_NGUOI; i++) {
    var g = x[i] || {}, c = dpCat_(g.cho, 80), k = chuanHoaTen_(c);
    if (!c || ten.hasOwnProperty(k)) continue;
    ten[k] = true;
    var m = [], list = Object.prototype.toString.call(g.ma) === '[object Array]' ? g.ma : [];
    for (j = 0; j < list.length; j++) {
      var s = String(list[j] === null || list[j] === undefined ? '' : list[j]).replace(/^\s+|\s+$/g, '');
      if (co[s] && !chu.hasOwnProperty(s)) { chu[s] = out.length; m.push(s); }
    }
    out.push({ c: c, d: dpCat_(g.den, 120), m: m });
  }
  if (!out.length) return null;
  for (i = 0; i < ma.length; i++) if (!chu.hasOwnProperty(ma[i])) out[0].m.push(ma[i]);
  if (!ma.length) return out;
  var con = [];
  for (i = 0; i < out.length; i++) if (out[i].m.length) con.push(out[i]);
  return con;
}

function dpPhanDoc_(v) {
  var a = dpParseJson_(v, []), out = [];
  if (Object.prototype.toString.call(a) !== '[object Array]') return out;
  for (var i = 0; i < a.length && i < DP_MAX_NGUOI; i++) {
    var g = a[i] || {}, m = Object.prototype.toString.call(g.m) === '[object Array]' ? g.m : [], mm = [];
    for (var j = 0; j < m.length; j++) if (m[j] !== null && m[j] !== undefined && String(m[j])) mm.push(String(m[j]));
    if (dpChu_(g.c)) out.push({ c: dpChu_(g.c), d: dpChu_(g.d), m: mm });
  }
  return out.length > 1 ? out : [];
}

// Nối các giá trị khác nhau (bỏ trống) của 1 trường trong phần chia
function dpNoi_(phan, k, sep) {
  var out = [], seen = {};
  for (var i = 0; i < phan.length; i++) { var v = phan[i][k]; if (v && !seen[v]) { seen[v] = true; out.push(v); } }
  return out.join(sep);
}

// "Điều app" / "Phát app" trong Sheet → khóa (admin có thể gõ tay trong Sheet)
function dpApp_(v) {
  var s = chuanHoaTen_(v);
  if (!s) return '';
  if (s === 'dieu' || s.indexOf('điều') === 0 || s.indexOf('dieu') === 0) return 'dieu';
  if (s === 'phat' || s.indexOf('phát') === 0 || s.indexOf('phat') === 0) return 'phat';
  return '';
}

function dpChu_(v) {
  return String(v === null || v === undefined ? '' : v).replace(/^\s+|\s+$/g, '');
}

// Đổi nhãn tiếng Việt trong Sheet về khóa (admin có thể sửa tay trong Sheet)
function dpKhoa_(map, v, macDinh) {
  var s = chuanHoaTen_(v);
  for (var k in map) {
    if (!map.hasOwnProperty(k)) continue;
    if (s === k.toLowerCase() || s === chuanHoaTen_(map[k])) return k;
  }
  if (map === DP_TT) {
    if (s.indexOf('xử lý') >= 0 || s.indexOf('xong') >= 0 || s.indexOf('hoàn') >= 0) return 'xong';
    if (s.indexOf('từ chối') >= 0 || s.indexOf('hủy') >= 0) return 'tuchoi';
    if (s.indexOf('duyệt') >= 0 && s.indexOf('chờ') < 0) return 'duyet';
  }
  if (map === DP_LOAI) {
    if (s.indexOf('8541') >= 0) return 'lay8541';
    if (s.indexOf('lấy') >= 0) return 'lay';
  }
  return macDinh;
}

function dpMs_(v) {
  if (v === null || v === undefined || v === '') return 0;
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? 0 : v.getTime();
  if (typeof v === 'number') return v;
  var t = new Date(v).getTime();
  return isNaN(t) ? 0 : t;
}

function dpParseJson_(s, macDinh) {
  if (s === null || s === undefined || s === '') return macDinh;
  try { var v = JSON.parse(String(s)); return v === null || v === undefined ? macDinh : v; } catch (e) { return macDinh; }
}

function dpCat_(s, n) {
  return String(s === null || s === undefined ? '' : s).slice(0, n * 4 + 50).replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, n);
}

function dpCatNhieuDong_(s, n) {
  return String(s === null || s === undefined ? '' : s).slice(0, n * 4 + 50).replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '').slice(0, n);
}

// Chữ bắt đầu bằng = + - @ có thể bị Sheet hiểu là công thức → thêm khoảng trắng đầu
function dpAnToan_(s) {
  s = String(s || '');
  return /^[=+\-@]/.test(s) ? ' ' + s : s;
}

// Lọc mã: cắt bớt đầu vào trước (tránh xử lý dữ liệu quá lớn), bỏ trùng, chỉ giữ mã hợp lệ
function dpLocMa_(v) {
  var parts = [];
  if (Object.prototype.toString.call(v) === '[object Array]') {
    var lim = Math.min(v.length, DP_MAX_MA * 3);
    for (var i = 0; i < lim; i++) {
      var sp = String(v[i] === null || v[i] === undefined ? '' : v[i]).slice(0, 2000).split(/[\s,;]+/);
      for (var k = 0; k < sp.length && parts.length < DP_MAX_MA * 4; k++) parts.push(sp[k]);
    }
  } else {
    parts = String(v === null || v === undefined ? '' : v).slice(0, 60000).split(/[\s,;]+/);
  }
  var seen = Object.create(null), out = [];
  for (var j = 0; j < parts.length && out.length < DP_MAX_MA; j++) {
    var s = parts[j].replace(/^\s+|\s+$/g, '');
    if (!s || seen[s] || !DP_CODE_RE.test(s)) continue;
    seen[s] = true;
    out.push(s);
  }
  return out;
}

// Danh sách gợi ý: tối đa 150 mục × 50 ký tự, gói trong ~8KB (Properties cho tối đa 9KB mỗi giá trị)
function dpLocDs_(v) {
  var arr = Object.prototype.toString.call(v) === '[object Array]' ? v.slice(0, 400) : String(v || '').slice(0, 30000).split(/\r?\n/);
  var seen = Object.create(null), out = [];
  for (var i = 0; i < arr.length && out.length < 150; i++) {
    var s = dpCat_(arr[i], 50);
    var k = chuanHoaTen_(s);
    if (!s || seen[k]) continue;
    seen[k] = true;
    out.push(s);
  }
  while (out.length && dpBytes_(JSON.stringify(out)) > 8000) out.pop();
  return out;
}

function dpBytes_(s) {
  return unescape(encodeURIComponent(String(s))).length;
}

function dpLists_(props) {
  props = props || PropertiesService.getScriptProperties().getProperties();
  var bt = dpParseJson_(props[DP_P.BT], []), dd = dpParseJson_(props[DP_P.DD], []), meta = dpParseJson_(props[DP_P.META], {});
  var isArr = function (a) { return Object.prototype.toString.call(a) === '[object Array]'; };
  return {
    buuTa: isArr(bt) ? bt : [],
    diemDen: isArr(dd) ? dd : [],
    thongBao: meta && meta.thongBao ? String(meta.thongBao) : '',
    link: meta && meta.link ? String(meta.link) : '',
    gh: meta && meta.gh ? String(meta.gh) : ''
  };
}

// Link web app do admin dán (chỉ nhận link triển khai đuôi /exec của script.google.com)
function dpLocLink_(v) {
  var s = String(v === null || v === undefined ? '' : v).replace(/^\s+|\s+$/g, '').split('#')[0].split('?')[0];
  if (!s) return '';
  if (s.length > 300 || !/^https:\/\/script\.google\.com\/(a\/macros\/[^\/]+|macros)\/s\/[\w\-]+\/exec$/.test(s)) {
    throw new Error('Link không hợp lệ: cần link triển khai dạng https://script.google.com/macros/s/.../exec');
  }
  return s;
}

// Địa chỉ trang GitHub Pages do admin dán (VD https://ten-tai-khoan.github.io/tienich/)
// Dán nhầm link có tên trang (…/index.html, …/dieuphoi.html#s=…) vẫn nhận: tự bỏ phần thừa.
function dpLocGh_(v) {
  var s = String(v === null || v === undefined ? '' : v).replace(/^\s+|\s+$/g, '').split('#')[0].split('?')[0];
  if (!s) return '';
  s = s.replace(/[^\/]*\.html?$/i, '');
  if (!/\/$/.test(s)) s += '/';
  if (s.length > 200 || !/^https:\/\/[a-z0-9][a-z0-9\-]*(\.[a-z0-9\-]+)+(\/[A-Za-z0-9._~\-]+)*\/$/i.test(s)) {
    throw new Error('Địa chỉ GitHub Pages không hợp lệ: cần dạng https://ten-tai-khoan.github.io/tienich/');
  }
  return s;
}

// Tách ID triển khai (và tên miền Workspace nếu có) từ link /exec
function dpExecId_(url) {
  var m = String(url || '').match(/^https:\/\/script\.google\.com\/(?:a\/macros\/([^\/?#]+)|macros)\/s\/([\w\-]{6,200})\/exec(?:[?#]|$)/);
  return m ? { d: m[1] || '', id: m[2] } : null;
}

// Link bản GitHub: <địa chỉ GitHub><trang>#s=<ID triển khai>  (trang '' = tiện ích admin, 'dieuphoi.html' = bưu tá)
function dpGhLink_(L, trang) {
  if (!L || !L.gh) return '';
  var x = dpExecId_(L.link || dpLinkWeb_());
  if (!x) return '';
  return L.gh + (trang || '') + '#s=' + x.id + (x.d ? '&d=' + encodeURIComponent(x.d) : '');
}

// Phiên bản dữ liệu: đọc từ bộ nhớ đệm trước để tiết kiệm lượt đọc Properties
function dpVer_() {
  var c = dpCache_();
  var v = c ? c.get('dp_ver') : null;
  if (v) return v;
  v = PropertiesService.getScriptProperties().getProperty(DP_P.VER) || '0';
  if (c) c.put('dp_ver', v, 21600);
  return v;
}

function dpTangVer_() {
  try { SpreadsheetApp.flush(); } catch (e) { /* bỏ qua */ }
  var v = String(new Date().getTime()) + Math.floor(Math.random() * 1000);
  PropertiesService.getScriptProperties().setProperty(DP_P.VER, v);
  var c = dpCache_();
  if (c) c.put('dp_ver', v, 21600);
}

/* ---------------- Ảnh chụp dữ liệu trong bộ nhớ đệm ----------------
   App bưu tá mở / tự làm mới và admin đồng bộ rất thường xuyên. Thay vì mở Google Sheet mỗi lần (chậm, dễ
   nghẽn khi nhiều người dùng cùng lúc), dữ liệu đọc 1 lần được lưu tạm trong CacheService theo PHIÊN BẢN:
   có ghi mới là phiên bản đổi → lần đọc sau đọc lại Sheet. Ảnh chụp còn tự hết hạn sau vài phút để chỗ sửa
   tay trực tiếp trong Sheet cũng hiện ra. */
var DP_SNAP_MANH = 30000;   // ký tự / mảnh (mỗi khóa CacheService ≤ 100KB; chữ tiếng Việt ≤ 3 byte)
var DP_SNAP_MAX = 60;       // tối đa 60 mảnh (~1,8 triệu ký tự); lớn hơn thì không lưu tạm

function dpSnapGet_(key) {
  var c = dpCache_();
  if (!c) return null;
  try {
    var n = Number(c.get(key));
    if (!n || n > DP_SNAP_MAX) return null;
    var keys = [];
    for (var i = 0; i < n; i++) keys.push(key + '#' + i);
    var m = c.getAll(keys) || {}, s = '';
    for (var j = 0; j < n; j++) {
      var p = m[keys[j]];
      if (p === undefined || p === null) return null;     // 1 mảnh đã hết hạn → đọc lại
      s += p;
    }
    return JSON.parse(s);
  } catch (e) {
    return null;
  }
}

function dpSnapPut_(key, obj, giay) {
  var c = dpCache_();
  if (!c) return;
  try {
    var s = JSON.stringify(obj), parts = {}, n = 0;
    for (var i = 0; i < s.length; i += DP_SNAP_MANH) parts[key + '#' + (n++)] = s.slice(i, i + DP_SNAP_MANH);
    if (!n || n > DP_SNAP_MAX) return;
    c.putAll(parts, giay || 300);
    c.put(key, String(n), giay || 300);              // ghi số mảnh sau cùng: có số mảnh là đủ mảnh
  } catch (e) { /* bỏ qua: lần sau đọc Sheet */ }
}

// Yêu cầu điều phối còn hạn. docLai = true: đọc thẳng Sheet rồi cập nhật ảnh chụp. ver: phiên bản đã đọc trước (nếu có)
function dpRowsSnap_(docLai, ver) {
  ver = ver || dpVer_();
  var key = 'snap_dp_' + ver, rows = docLai ? null : dpSnapGet_(key);
  if (!rows) {
    var sh = dpSheet_(false);
    rows = sh ? dpDocTatCa_(sh) : [];
    for (var i = 0; i < rows.length; i++) delete rows[i].row;
    dpSnapPut_(key, rows, 300);
  }
  var cutoff = new Date().getTime() - DP_KEEP_MS, out = [];
  for (var j = 0; j < rows.length; j++) if (!(rows[j].t && rows[j].t < cutoff)) out.push(rows[j]);
  return { ver: ver, rows: out };
}

// Băm chuỗi ngắn (so sánh nhanh "dữ liệu có đổi không")
function dpBam_(s) {
  s = String(s);
  var h1 = 5381, h2 = 52711;
  for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = ((h1 * 33) ^ c) | 0; h2 = ((h2 * 31) ^ c) | 0; }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + s.length.toString(36);
}

// Mã yêu cầu theo ngày: 261127-001, 261127-002... (gọi khi đang giữ khóa)
function dpTaoId_(now) {
  var props = PropertiesService.getScriptProperties();
  var d = Utilities.formatDate(now, dpTz_(), 'yyMMdd');
  var s = dpParseJson_(props.getProperty(DP_P.SEQ), {});
  var n = (s && s.d === d ? Number(s.n) || 0 : 0) + 1;
  props.setProperty(DP_P.SEQ, JSON.stringify({ d: d, n: n }));
  return d + '-' + (n < 1000 ? ('00' + n).slice(-3) : String(n));
}

// Xóa nhiều hàng (rows tăng dần), gộp các hàng liền nhau để nhanh hơn
function dpXoaHang_(sh, rows) {
  if (!rows || !rows.length) return;
  rows = rows.slice().sort(function (a, b) { return a - b; });
  // Sheet không cho xóa hết mọi hàng không cố định → luôn chừa 1 hàng trống ở cuối
  if (rows[rows.length - 1] >= sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 1);
  var i = rows.length - 1;
  while (i >= 0) {
    var end = rows[i], start = end, j = i - 1;
    while (j >= 0 && rows[j] === start - 1) { start = rows[j]; j--; }
    sh.deleteRows(start, end - start + 1);
    i = j;
  }
}

// Tạo thư mục ảnh (chỉ gọi khi đang giữ khóa)
function dpThuMuc_() {
  var f = dpThuMucNeuCo_();
  if (f) return f;
  var nf = DriveApp.createFolder(DP_FOLDER_NAME);
  PropertiesService.getScriptProperties().setProperty(DP_P.FOLDER, nf.getId());
  return nf;
}

// Lần tải ảnh đầu tiên: tạo thư mục trong khóa để 2 người tải cùng lúc không tạo 2 thư mục
function dpTaoThuMucKhoa_() {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    return dpThuMucNeuCo_() || dpThuMuc_();
  } finally {
    lock.releaseLock();
  }
}

// Dùng khi tải ảnh: nhớ ID thư mục đã kiểm tra trong 10 phút → mỗi ảnh bớt 1 lần đọc Properties + 1 lần hỏi Drive
function dpThuMucTaiAnh_() {
  var c = dpCache_(), id = '';
  if (c) { try { id = c.get('dp_fold') || ''; } catch (e) { id = ''; } }
  if (id) { try { return DriveApp.getFolderById(id); } catch (e1) { /* thư mục đã bị xóa hẳn → tìm / tạo lại */ } }
  var f = dpThuMucNeuCo_() || dpTaoThuMucKhoa_();
  if (c) { try { c.put('dp_fold', f.getId(), 600); } catch (e2) { /* bỏ qua */ } }
  return f;
}

function dpThuMucNeuCo_() {
  var id = PropertiesService.getScriptProperties().getProperty(DP_P.FOLDER);
  if (!id) return null;
  try {
    var f = DriveApp.getFolderById(id);
    return f.isTrashed() ? null : f;
  } catch (e) {
    return null;
  }
}

function dpTrongThuMuc_(file, folderId) {
  var it = file.getParents();
  while (it.hasNext()) if (it.next().getId() === folderId) return true;
  return false;
}

// Chỉ nhận ID ảnh đúng dạng và thuộc thư mục điều phối (tối đa 30)
function dpLocAnh_(ids) {
  if (!ids || !ids.length) return [];
  var list = [], seen = Object.create(null);
  var lim = Math.min(ids.length, DP_MAX_ANH);
  for (var i = 0; i < lim; i++) {
    var id = String(ids[i] || '');
    if (!DP_FILE_RE.test(id) || seen[id]) continue;
    seen[id] = true; list.push(id);
  }
  if (!list.length) return [];
  // ảnh do chính hệ thống vừa nhận (dpTaiAnh ghi nhớ 6 giờ) → tin luôn, 1 lần đọc bộ nhớ đệm cho cả yêu cầu
  var biet = {}, c = dpCache_();
  if (c) { try { biet = c.getAll(list.map(function (x) { return 'dp_img_' + x; })) || {}; } catch (e) { biet = {}; } }
  var out = [], folder = null, fid = '';
  for (var j = 0; j < list.length; j++) {
    if (biet['dp_img_' + list[j]]) { out.push(list[j]); continue; }
    if (!folder) { folder = dpThuMucNeuCo_(); if (!folder) break; fid = folder.getId(); }
    try { if (dpTrongThuMuc_(DriveApp.getFileById(list[j]), fid)) out.push(list[j]); } catch (e2) { /* bỏ qua */ }
  }
  return out;
}

// Chuyển ảnh vào thùng rác; trả về số ảnh đã bỏ
function dpBoAnh_(ids) {
  var n = 0;
  if (!ids || !ids.length) return 0;
  var folder = dpThuMucNeuCo_();
  if (!folder) return 0;
  var fid = folder.getId();
  for (var i = 0; i < ids.length && i < 5000; i++) {
    var id = String(ids[i] || '');
    if (!DP_FILE_RE.test(id)) continue;
    try {
      var f = DriveApp.getFileById(id);
      if (!f.isTrashed() && dpTrongThuMuc_(f, fid)) { f.setTrashed(true); n++; }
    } catch (e) { /* ảnh đã bị xóa trước đó */ }
  }
  return n;
}

// Nhận diện ảnh bằng vài byte đầu (không tin vào loại tệp trình duyệt khai báo)
function dpKieuAnh_(b) {
  var u = function (i) { return b[i] < 0 ? b[i] + 256 : b[i]; };
  if (!b || b.length < 12) return null;
  if (u(0) === 0xFF && u(1) === 0xD8 && u(2) === 0xFF) return { mime: 'image/jpeg', ext: 'jpg' };
  if (u(0) === 0x89 && u(1) === 0x50 && u(2) === 0x4E && u(3) === 0x47) return { mime: 'image/png', ext: 'png' };
  if (u(0) === 0x52 && u(1) === 0x49 && u(2) === 0x46 && u(3) === 0x46 && u(8) === 0x57 && u(9) === 0x45 && u(10) === 0x42 && u(11) === 0x50) return { mime: 'image/webp', ext: 'webp' };
  return null;
}

// Giới hạn số lần gọi (chống gửi dồn dập)
function dpGioiHan_(key, max, giay) {
  var c = dpCache_();
  if (!c) return;
  var k = 'dp_rl_' + String(key).slice(0, 200);
  var n = Number(c.get(k)) || 0;
  if (n >= max) throw new Error('Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.');
  c.put(k, String(n + 1), giay);
}

// Nhiều giới hạn cùng thời hạn trong 1 lần đọc + 1 lần ghi bộ nhớ đệm. ds = [[khóa, tối đa], ...]
function dpGioiHanNhieu_(ds, giay) {
  var c = dpCache_();
  if (!c) return;
  var keys = [], i;
  for (i = 0; i < ds.length; i++) keys.push('dp_rl_' + String(ds[i][0]).slice(0, 200));
  var cur = {};
  try { cur = c.getAll(keys) || {}; } catch (e) { cur = {}; }
  var moi = {};
  for (i = 0; i < ds.length; i++) {
    var n = Number(cur[keys[i]]) || 0;
    if (n >= ds[i][1]) throw new Error('Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.');
    moi[keys[i]] = String(n + 1);
  }
  try { c.putAll(moi, giay); } catch (e2) { /* bỏ qua */ }
}

// Tổng dung lượng ảnh nhận vào mỗi 6 giờ (tối đa ~300MB) để không ai làm đầy Google Drive
function dpGioiHanDungLuong_(bytes) {
  var c = dpCache_();
  if (!c) return;
  var now = new Date();
  var k = 'dp_bytes_' + Utilities.formatDate(now, dpTz_(), 'yyMMdd') + '_' + Math.floor(now.getHours() / 6);
  var n = Number(c.get(k)) || 0;
  if (n + bytes > 300 * 1024 * 1024) throw new Error('Hệ thống đã nhận quá nhiều ảnh, vui lòng thử lại sau.');
  c.put(k, String(n + bytes), 21600);
}

// Chống gửi trùng: cùng mã nội dung (tok) trong 10 phút → trả lại kết quả lần trước. Gọi khi đang giữ khóa.
function dpTokKey_(tok, dev) {
  var t = String(tok === null || tok === undefined ? '' : tok).replace(/[^\w-]/g, '').slice(0, 64);
  return t ? 'tok_' + String(dev || '').slice(0, 40) + '_' + t : '';
}
function dpTokDoc_(k) {
  if (!k) return null;
  var c = dpCache_(), v = c ? c.get(k) : null;
  if (!v) return null;
  try { return JSON.parse(v); } catch (e) { return null; }
}
function dpTokGhi_(k, v) {
  if (!k) return;
  var c = dpCache_();
  if (c) { try { c.put(k, JSON.stringify(v), 600); } catch (e) { /* bỏ qua */ } }
}

// So PIN trước; chỉ đếm khi sai (người đúng PIN không bao giờ bị khóa)
function dpKiemPin_(pin) {
  if (!MA_PIN_QUAN_TRI) return true;
  if (String(pin === null || pin === undefined ? '' : pin) === String(MA_PIN_QUAN_TRI)) return true;
  var c = dpCache_();
  var sai = c ? Number(c.get('dp_pin_sai')) || 0 : 0;
  if (c) c.put('dp_pin_sai', String(sai + 1), 600);
  if (sai >= 30) throw new Error('DP_KHOA: Nhập sai PIN quá nhiều lần. Vui lòng đợi 10 phút.');
  throw new Error('DP_PIN: Mã PIN quản trị không đúng.');
}

/* ================================================================== */
/*  APP BƯU TÁ: PHÂN QUYỀN, LỊCH LÀM VIỆC, THÔNG BÁO, BIÊN BẢN          */
/*  - Admin bật/tắt chung 4 chức năng cho mọi bưu tá: Điều phối,       */
/*    Tạo biên bản, Đăng ký lịch làm, Xem lịch & thông báo lịch làm.   */
/*  - Lịch làm: admin xếp lịch tuần (Cả ngày / Sáng / Chiều / Nghỉ);   */
/*    bưu tá xin nghỉ / đổi ca, admin duyệt thì tự cập nhật vào lịch;  */
/*    bưu tá chỉ thấy lịch đã "Công bố".                                */
/*  - Biên bản bưu tá: bưu tá tạo trên điện thoại, xuất PDF, bản sao   */
/*    lưu về sheet "Biên bản bưu tá" để admin xem / in lại.             */
/*  - Giữ dữ liệu: lịch 8 tuần gần nhất; đăng ký, thông báo, biên bản   */
/*    30 ngày (tự dọn cùng lượt dọn điều phối hằng ngày).               */
/* ================================================================== */
var AP_SH_LICH = 'Lịch làm việc';
var AP_SH_DK = 'Đăng ký lịch';
var AP_SH_TB = 'Thông báo';
var AP_SH_BB = 'Biên bản bưu tá';
var AP_COT_LICH = ['Tuần (thứ 2)', 'Bưu tá', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN', 'Ghi chú', 'Cập nhật lúc'];
var AP_COT_DK = ['ID', 'Thời gian gửi', 'Bưu tá', 'Mã đoạn 3', 'Loại', 'Ngày', 'Lý do', 'Trạng thái', 'Ghi chú xử lý', 'Thời gian xử lý', 'Thiết bị'];
var AP_COT_TB = ['ID', 'Thời gian', 'Loại', 'Tiêu đề', 'Nội dung', 'Tuần'];
var AP_COT_BB = ['ID', 'Thời gian', 'Bưu tá (bên giao)', 'Mã đoạn 3', 'Bên nhận', 'Chức vụ bên nhận', 'Kho / nơi nhận', 'Địa chỉ', 'Ngày biên bản', 'Số mã', 'Danh sách mã', 'Thiết bị'];
var AP_KEEP_TUAN = 8;
var AP_KEEP_NGAY = 30;
var AP_MAX_BB_MA = 1000;
var AP_P = { QUYEN: 'AP_QUYEN', LICH: 'AP_LICH', BB: 'AP_BB', SEQ: 'AP_SEQ', VER: 'AP_VER' };
var AP_SNAP_GIAY = 900;   // ảnh chụp dữ liệu app bưu tá: tự đọc lại Sheet sau tối đa 15 phút
var AP_QUYEN = { dp: 'Điều phối', bb: 'Tạo biên bản', lich_dk: 'Đăng ký lịch làm', lich_xem: 'Xem lịch & thông báo lịch làm' };
var AP_CA = { cn: 'Cả ngày', s: 'Sáng', c: 'Chiều', n: 'Nghỉ' };
// Loại đăng ký → giá trị ô lịch khi được duyệt (nghỉ sáng = chỉ làm chiều, nghỉ chiều = chỉ làm sáng)
var AP_DK = {
  nghi: { n: 'Xin nghỉ cả ngày', o: 'n' }, nghi_s: { n: 'Xin nghỉ buổi sáng', o: 'c' }, nghi_c: { n: 'Xin nghỉ buổi chiều', o: 's' },
  ca_cn: { n: 'Đổi sang làm cả ngày', o: 'cn' }, ca_s: { n: 'Đổi sang ca sáng', o: 's' }, ca_c: { n: 'Đổi sang ca chiều', o: 'c' }
};
var AP_TT = { cho: 'Chờ duyệt', duyet: 'Đã duyệt', tuchoi: 'Từ chối' };
var AP_THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/* ---------------- Cho bưu tá (không cần PIN) ---------------- */

// Mọi thứ app bưu tá cần khi mở — gộp 1 lần gọi cho nhanh.
// Đọc từ ảnh chụp trong bộ nhớ đệm (không mở Google Sheet) nên nhiều bưu tá mở cùng lúc vẫn nhanh.
// biet: mã phiên bản lần trước app nhận được → không có gì đổi thì chỉ trả { same: true } (rất nhẹ).
function apTongHop(dev, ten, biet) {
  var props = PropertiesService.getScriptProperties().getProperties();
  var L = dpLists_(props), Q = apQuyen_(props), M = apLichMeta_(props);
  dev = dpDev_(dev);
  ten = dpCat_(ten, 60);
  var homNay = apHomNay_(), now = new Date().getTime();
  if (dev) ndDaThay_(dev);
  var av = apVer_(), S = apSnap_(av);
  var cfg = {
    buuTa: ndRoster_(L.buuTa, S.nd), diemDen: L.diemDen, thongBao: L.thongBao, cutoff: '15:30', keepHours: DP_KEEP_HOURS,
    ghLink: dpGhLink_(L, 'dieuphoi.html'), quyen: Q,
    lich: { maxOff: M.maxOff, ahead: M.ahead },
    bb: apBbMacDinh_(props), tuyen: ndTuyen_(S.nd), kv: S.kv || []
  };
  var dv = Q.dp && dev ? dpVer_() : '-';
  var v = [dv, av, homNay, Math.floor(now / 600000), dpBam_(JSON.stringify(cfg) + '|' + ten + '|' + dev + '|' + JSON.stringify(M.pub))].join('.');
  if (biet && String(biet) === v) return { same: true, v: v, now: now };
  // sv / f: phiên bản + tính năng của máy chủ → app bản mới biết Code.gs đã cập nhật chưa (chưa thì tắt phần cần máy chủ mới)
  var out = { now: now, homNay: homNay, v: v, cfg: cfg, sv: API_PHIEN_BAN, f: API_TINH_NANG };
  if (Q.dp && dev) out.dp = dpCuaToiTu_(dpRowsSnap_(false, dv).rows, dev);
  if (Q.lich_xem) {
    var t1 = apTuan_(homNay), t2 = apCongNgay_(t1, 7);
    out.lich = [apLichXem_(S.lich, M, t1, ten), apLichXem_(S.lich, M, t2, ten)];
  }
  if (Q.lich_dk) {
    out.dk = dev ? apDkCuaToi_(S.dk, dev) : [];
    out.nghi = apDemNghi_(S.lich, S.dk, homNay, M.ahead);
  }
  var tb = [];
  for (var i = 0; i < S.tb.length; i++) if (!(S.tb[i].loai === 'lich' && !Q.lich_xem)) tb.push(S.tb[i]);
  out.tb = tb;
  if (Q.bb && dev) out.bb = apBbCuaToiTu_(S.bb, dev);
  out.me = dev ? ndCuaToi_(S.nd, dev) : null;
  if (dev && !out.me && ndRaNgoaiDoc_(props)[dev]) out.out = true;   // admin đã đăng xuất máy này → app hỏi lại tên
  return out;
}

// Mở lại 1 biên bản đã gửi (lấy danh sách mã — app chỉ tải khi bưu tá bấm "Mở lại")
function apBbMa(dev, id) {
  dev = dpDev_(dev);
  id = dpCat_(id, 24);
  if (!dev || !id) throw new Error('Thiếu thông tin biên bản.');
  dpGioiHan_('bbma_' + dev, 60, 600);
  var sh = apSheetNeuCo_(AP_SH_BB);
  var rows = sh ? apDocBb_(sh) : [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].id === id && rows[i].dev === dev) return { id: id, ma: rows[i].ma, so: rows[i].so };
  }
  throw new Error('Không tìm thấy biên bản (có thể đã quá 30 ngày hoặc admin đã xóa).');
}

// Bưu tá xin nghỉ / đổi ca. d = { dev, ten, sdt, loai, ngay: ['yyyy-MM-dd', ...], lydo }
function apDangKyLich(d) {
  d = d || {};
  var Q = apQuyen_();
  if (!Q.lich_dk) throw new Error('Admin đang tắt chức năng đăng ký lịch làm.');
  var ten = dpCat_(d.ten, 60);
  if (!ten) throw new Error('Vui lòng nhập tên của bạn.');
  var loai = AP_DK.hasOwnProperty(String(d.loai)) ? String(d.loai) : '';
  if (!loai) throw new Error('Vui lòng chọn loại đăng ký.');
  var dev = dpDev_(d.dev);
  dpGioiHan_('dk_' + (dev || chuanHoaTen_(ten)), 20, 600);
  dpGioiHan_('dk_all', 200, 600);
  var M = apLichMeta_(), homNay = apHomNay_(), han = apCongNgay_(homNay, M.ahead);
  var ngay = [], seen = Object.create(null);
  var ds = Object.prototype.toString.call(d.ngay) === '[object Array]' ? d.ngay.slice(0, 31) : [d.ngay];
  for (var i = 0; i < ds.length; i++) {
    var s = apNgayHopLe_(ds[i]);
    if (!s || seen[s]) continue;
    if (s < homNay || s > han) throw new Error('Chỉ đăng ký được từ hôm nay đến ' + apDM_(han) + '.');
    seen[s] = true;
    ngay.push(s);
  }
  if (!ngay.length) throw new Error('Vui lòng chọn ngày.');
  if (ngay.length > 14) throw new Error('Mỗi lần đăng ký tối đa 14 ngày.');
  ngay.sort();
  var now = new Date(), ids = [], boQua = 0, lienHe = ndLienHe_(dev);
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheet_(AP_SH_DK, AP_COT_DK, [96, 140, 150, 110, 150, 96, 220, 96, 180, 140, 90]);
    apTieuDe_(sh, AP_COT_DK);
    var cu = apDocDk_(sh), k = chuanHoaTen_(ten);
    var lichMap = loai === 'nghi' ? apLichMap_() : null;
    // Giới hạn số người nghỉ cả ngày / ngày (đã xếp nghỉ + đang chờ duyệt); 0 = không giới hạn
    if (loai === 'nghi' && M.maxOff > 0) {
      var dem = apDemNghi_(lichMap, cu, homNay, M.ahead), day = [];
      for (var x = 0; x < ngay.length; x++) {
        var o = dem[ngay[x]];
        if (o && o.nghi + o.cho >= M.maxOff && !apDaNghi_(lichMap, ngay[x], k)) day.push(apDM_(ngay[x]));
      }
      if (day.length) throw new Error('Ngày ' + day.join(', ') + ' đã đủ ' + M.maxOff + ' người nghỉ. Bỏ chọn ngày đó hoặc báo admin.');
    }
    for (var j = 0; j < ngay.length; j++) {
      if (lichMap && apDaNghi_(lichMap, ngay[j], k)) { boQua++; continue; }   // đã được xếp nghỉ ngày đó
      var trung = false;
      for (var m = 0; m < cu.length; m++) {
        var c = cu[m];
        if (c.ngay === ngay[j] && chuanHoaTen_(c.ten) === k && c.loai === loai && c.tt !== 'tuchoi') { trung = true; break; }
      }
      if (trung) { boQua++; continue; }
      var id = apTaoId_('L', now);
      apGhiHang_(sh, AP_COT_DK.length, [id, now, dpAnToan_(ten), dpAnToan_(lienHe), AP_DK[loai].n, ngay[j],
        dpAnToan_(dpCatNhieuDong_(d.lydo, 300)), AP_TT.cho, '', '', dev], { 1: 'dd/MM/yyyy HH:mm:ss', 9: 'dd/MM/yyyy HH:mm:ss' });
      ids.push(id);
    }
    if (ids.length) apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  if (!ids.length) throw new Error(loai === 'nghi' ? 'Những ngày này bạn đã đăng ký hoặc đã được xếp nghỉ rồi.' : 'Bạn đã đăng ký những ngày này rồi.');
  return { ok: true, ids: ids, n: ids.length, boQua: boQua, t: now.getTime() };
}

// Bưu tá hủy đăng ký khi admin chưa duyệt
function apHuyDangKy(dev, id) {
  dev = dpDev_(dev);
  id = dpCat_(id, 24);
  if (!dev || !id) throw new Error('Thiếu thông tin đăng ký.');
  dpGioiHan_('huydk_' + dev, 30, 600);
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(AP_SH_DK);
    if (!sh) throw new Error('Không tìm thấy đăng ký.');
    var rows = apDocDk_(sh), hit = null;
    for (var i = 0; i < rows.length; i++) if (rows[i].id === id && rows[i].dev === dev) { hit = rows[i]; break; }
    if (!hit) throw new Error('Không tìm thấy đăng ký (có thể đã bị xóa).');
    if (hit.tt !== 'cho') throw new Error('Admin đã xử lý đăng ký này nên không hủy được nữa.');
    dpXoaHang_(sh, [hit.row]);
    apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return { ok: true };
}

// Bưu tá gửi bản sao biên bản về admin. d = { dev, ten, sdt, bName, bRole, kho, addr, ngay, ma: [..] }
function apGuiBienBan(d) {
  d = d || {};
  var Q = apQuyen_();
  if (!Q.bb) throw new Error('Admin đang tắt chức năng tạo biên bản.');
  var ten = dpCat_(d.ten, 60);
  if (!ten) throw new Error('Vui lòng nhập tên của bạn.');
  var dev = dpDev_(d.dev);
  dpGioiHan_('bb_' + (dev || chuanHoaTen_(ten)), 20, 600);
  dpGioiHan_('bb_all', 200, 600);
  var ma = apLocMaBb_(d.ma);
  if (!ma.length) throw new Error('Biên bản chưa có mã nào.');
  var ngay = apNgayHopLe_(d.ngay) || apHomNay_();
  var now = new Date(), id, kq, tk = dpTokKey_(d.tok, dev);
  var cu0 = dpTokDoc_(tk);
  if (cu0) return cu0;            // bản sao này đã gửi rồi (bấm gửi lại sau lỗi mạng)
  var lienHe = ndLienHe_(dev);   // mã đoạn 3 theo hồ sơ (không lưu SĐT)
  var sh0 = apSheetNeuCo_(AP_SH_BB);
  var lock = LockService.getScriptLock();
  lock.waitLock(28000);
  try {
    var cu = dpTokDoc_(tk);
    if (cu) return cu;
    var sh = sh0 || apSheet_(AP_SH_BB, AP_COT_BB, [96, 140, 150, 110, 180, 110, 120, 220, 96, 64, 220, 90]);
    apTieuDe_(sh, AP_COT_BB);
    id = apTaoId_('B', now);
    apGhiHang_(sh, AP_COT_BB.length, [id, now, dpAnToan_(ten), dpAnToan_(lienHe), dpAnToan_(dpCat_(d.bName, 80)),
      dpAnToan_(dpCat_(d.bRole, 40)), dpAnToan_(dpCat_(d.kho, 80)), dpAnToan_(dpCat_(d.addr, 160)), ngay, ma.length, ma.join('\n'), dev],
      { 1: 'dd/MM/yyyy HH:mm:ss', 9: '0' });
    apTangVer_();
    kq = { ok: true, id: id, so: ma.length, t: now.getTime() };
    dpTokGhi_(tk, kq);
  } finally {
    dpNhaKhoa_(lock);
  }
  return kq;
}

/* ---------------- Cho admin (cần PIN nếu đã đặt) ---------------- */

// Lịch 1 tuần + đăng ký + thông báo + cài đặt (mở tab Lịch làm việc)
function apLichAdmin(pin, tuan) {
  dpKiemPin_(pin);
  var lock = LockService.getScriptLock();
  var coKhoa = lock.tryLock(15000);
  try {
    dpBangTinh_();
    apSheet_(AP_SH_LICH, AP_COT_LICH, [96, 160, 76, 76, 76, 76, 76, 76, 76, 200, 140]);
    apSheet_(AP_SH_DK, AP_COT_DK, [96, 140, 150, 110, 150, 96, 220, 96, 180, 140, 90]);
    apSheet_(AP_SH_TB, AP_COT_TB, [96, 140, 70, 220, 360, 96]);
  } finally {
    if (coKhoa) dpNhaKhoa_(lock);
  }
  var props = PropertiesService.getScriptProperties().getProperties();
  var M = apLichMeta_(props), L = dpLists_(props), ss = layBangTinh_();
  var t = apTuan_(apNgayHopLe_(tuan) || apHomNay_());
  var rows = apLichMap_(ss)[t] || [];
  var dk = apDocDk_(apSheetNeuCo_(AP_SH_DK, ss));
  var han = apCongNgay_(apHomNay_(), -14), dkOut = [];
  for (var i = 0; i < dk.length; i++) {
    var r = dk[i];
    if (r.tt === 'cho' || r.ngay >= han || (r.txl && r.txl > new Date().getTime() - 14 * 86400000)) { delete r.row; dkOut.push(r); }
  }
  dkOut.sort(function (a, b) { return (a.tt === 'cho' ? 0 : 1) - (b.tt === 'cho' ? 0 : 1) || (a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : b.t - a.t); });
  var roster = [], seen = Object.create(null);
  var them = function (n) { var k = chuanHoaTen_(n); if (n && !seen[k]) { seen[k] = true; roster.push(n); } };
  var nd = ndDoc_(apSheetNeuCo_(ND_SH, ss));
  if (!nd.length) for (var a = 0; a < L.buuTa.length; a++) them(L.buuTa[a]);   // đã có người dùng → không lấy tên gõ tay cũ
  for (var e = 0; e < nd.length; e++) if (!/^(điều|phát|dieu|phat)\s*app/i.test(nd[e].ten)) them(nd[e].ten);
  for (var b = 0; b < rows.length; b++) them(rows[b].ten);
  for (var c = 0; c < dkOut.length; c++) if (dkOut[c].tt === 'cho') them(dkOut[c].ten);
  return {
    ok: true, tuan: t, ngay: apNgayTuan_(t), homNay: apHomNay_(), rows: rows, roster: roster,
    pub: M.pub[t] || 0, sua: M.sua[t] || 0, meta: { maxOff: M.maxOff, ahead: M.ahead },
    dk: dkOut.slice(0, 300), tb: apTbDanhSach_(ss, null).slice(0, 30), quyen: apQuyen_(props), bbMacDinh: apBbMacDinh_(props)
  };
}

// Lưu lịch 1 tuần (thay toàn bộ tuần đó). rows = [{ ten, d: ['cn'|'s'|'c'|'n'|'', x7], gc }]
function apLichLuu(pin, tuan, rows) {
  dpKiemPin_(pin);
  var t = apTuan_(apNgayHopLe_(tuan) || '');
  if (!apNgayHopLe_(tuan)) throw new Error('Tuần không hợp lệ.');
  var list = Object.prototype.toString.call(rows) === '[object Array]' ? rows.slice(0, 300) : [];
  var data = [], seen = Object.create(null), now = new Date();
  for (var i = 0; i < list.length; i++) {
    var r = list[i] || {};
    var ten = dpCat_(r.ten, 60), k = chuanHoaTen_(ten);
    if (!ten || seen[k]) continue;
    seen[k] = true;
    var d = Object.prototype.toString.call(r.d) === '[object Array]' ? r.d : [];
    var o = [t, dpAnToan_(ten)];
    for (var j = 0; j < 7; j++) o.push(AP_CA.hasOwnProperty(String(d[j])) ? AP_CA[String(d[j])] : '');
    o.push(dpAnToan_(dpCat_(r.gc, 120)));
    o.push(now);
    data.push(o);
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheet_(AP_SH_LICH, AP_COT_LICH, [96, 160, 76, 76, 76, 76, 76, 76, 76, 200, 140]);
    apXoaTuan_(sh, t);
    if (data.length) apGhiNhieu_(sh, AP_COT_LICH.length, data, { 10: 'dd/MM/yyyy HH:mm:ss' });
    var props = PropertiesService.getScriptProperties();
    var M = apLichMeta_(props.getProperties());
    M.sua[t] = now.getTime();
    apLuuLichMeta_(props, M);
    apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return { ok: true, n: data.length, sua: now.getTime() };
}

// Duyệt / từ chối / xóa đăng ký. Duyệt thì tự ghi vào lịch tuần tương ứng.
function apLichDuyet(pin, ids, hanhDong, ghiChu) {
  dpKiemPin_(pin);
  hanhDong = String(hanhDong || '');
  if (hanhDong !== 'duyet' && hanhDong !== 'tuchoi' && hanhDong !== 'cho' && hanhDong !== 'xoa') throw new Error('Thao tác không hợp lệ.');
  var can = Object.create(null), n = 0;
  ids = ids && ids.length ? ids : [];
  for (var i = 0; i < ids.length && i < 500; i++) can[String(ids[i])] = true;
  var gc = ghiChu === undefined || ghiChu === null ? null : dpAnToan_(dpCatNhieuDong_(ghiChu, 300));
  var now = new Date(), apDung = [];
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(AP_SH_DK);
    if (!sh) throw new Error('Chưa có đăng ký nào.');
    var rows = apDocDk_(sh), xoa = [];
    for (var j = 0; j < rows.length; j++) {
      var r = rows[j];
      if (!can[r.id]) continue;
      n++;
      if (hanhDong === 'xoa') { xoa.push(r.row); continue; }
      sh.getRange(r.row, 8, 1, 3).setValues([[AP_TT[hanhDong], gc === null ? dpAnToan_(r.gcxl) : gc, hanhDong === 'cho' ? '' : now]]);
      if (hanhDong === 'duyet') apDung.push(r);
    }
    if (xoa.length) dpXoaHang_(sh, xoa);
    if (apDung.length) apApDungLich_(apDung, now);
    if (n) apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return { ok: true, n: n, apDung: apDung.length };
}

// Công bố lịch tuần (bưu tá mới thấy) + tạo thông báo. an = true: thôi công bố
function apLichCongBo(pin, tuan, ghiChu, an) {
  dpKiemPin_(pin);
  if (!apNgayHopLe_(tuan)) throw new Error('Tuần không hợp lệ.');
  var t = apTuan_(apNgayHopLe_(tuan)), now = new Date();
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var props = PropertiesService.getScriptProperties();
    var M = apLichMeta_(props.getProperties());
    if (an) delete M.pub[t];
    else {
      M.pub[t] = now.getTime();
      var ngay = apNgayTuan_(t);
      var noi = dpCatNhieuDong_(ghiChu, 500) || 'Admin đã công bố lịch làm tuần này. Mở mục Lịch làm để xem ca của bạn.';
      var sh = apSheet_(AP_SH_TB, AP_COT_TB, [96, 140, 70, 220, 360, 96]);
      apGhiHang_(sh, AP_COT_TB.length, [apTaoId_('T', now), now, 'lich', 'Lịch làm tuần ' + apDM_(ngay[0]) + ' – ' + apDM_(ngay[6]),
        dpAnToan_(noi), t], { 1: 'dd/MM/yyyy HH:mm:ss' });
    }
    apLuuLichMeta_(props, M);
    apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return { ok: true, pub: an ? 0 : now.getTime() };
}

// Cài đặt lịch: { maxOff: số người nghỉ tối đa / ngày (0 = không giới hạn), ahead: cho đăng ký trước tối đa bao nhiêu ngày }
function apLichCaiDat(pin, d) {
  dpKiemPin_(pin);
  d = d || {};
  var props = PropertiesService.getScriptProperties();
  var M = apLichMeta_(props.getProperties());
  M.maxOff = Math.max(0, Math.min(50, Math.floor(Number(d.maxOff) || 0)));
  M.ahead = Math.max(1, Math.min(60, Math.floor(Number(d.ahead) || 14)));
  apLuuLichMeta_(props, M);
  apTangVer_();
  return { ok: true, maxOff: M.maxOff, ahead: M.ahead };
}

// Gửi thông báo cho bưu tá. d = { tieuDe, noiDung, loai: 'chung' | 'lich' }
function apTbGui(pin, d) {
  dpKiemPin_(pin);
  d = d || {};
  var tieuDe = dpCat_(d.tieuDe, 120), noi = dpCatNhieuDong_(d.noiDung, 1000);
  if (!tieuDe && !noi) throw new Error('Nhập tiêu đề hoặc nội dung thông báo.');
  var loai = d.loai === 'lich' ? 'lich' : 'chung', now = new Date(), id;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheet_(AP_SH_TB, AP_COT_TB, [96, 140, 70, 220, 360, 96]);
    id = apTaoId_('T', now);
    apGhiHang_(sh, AP_COT_TB.length, [id, now, loai, dpAnToan_(tieuDe || 'Thông báo'), dpAnToan_(noi), ''], { 1: 'dd/MM/yyyy HH:mm:ss' });
    apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return { ok: true, id: id, t: now.getTime() };
}

function apTbXoa(pin, id) {
  dpKiemPin_(pin);
  id = dpCat_(id, 24);
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(AP_SH_TB);
    if (!sh) return { ok: true, n: 0 };
    var last = sh.getLastRow(), del = [];
    if (last >= 2) {
      var v = sh.getRange(2, 1, last - 1, 1).getValues();
      for (var i = 0; i < v.length; i++) if (String(v[i][0]) === id) del.push(i + 2);
    }
    if (del.length) { dpXoaHang_(sh, del); apTangVer_(); }
    return { ok: true, n: del.length };
  } finally {
    dpNhaKhoa_(lock);
  }
}

// Bật / tắt chức năng cho mọi bưu tá. q = { dp, bb, lich_dk, lich_xem } (true/false)
function apLuuQuyen(pin, q) {
  dpKiemPin_(pin);
  q = q || {};
  var out = {};
  for (var k in AP_QUYEN) if (AP_QUYEN.hasOwnProperty(k)) out[k] = q[k] !== false && q[k] !== 0 && q[k] !== '0';
  PropertiesService.getScriptProperties().setProperty(AP_P.QUYEN, JSON.stringify(out));
  apTangVer_();
  return out;
}

// Thông tin mặc định trên biên bản của bưu tá: { bcCode, bcName, place, mau: [{ bName, bRole, kho, addr }] }
function apLuuBbMacDinh(pin, d) {
  dpKiemPin_(pin);
  d = d || {};
  var mau = [], arr = Object.prototype.toString.call(d.mau) === '[object Array]' ? d.mau.slice(0, 12) : [];
  for (var i = 0; i < arr.length; i++) {
    var m = arr[i] || {};
    var x = { bName: dpCat_(m.bName, 80), bRole: dpCat_(m.bRole, 40), kho: dpCat_(m.kho, 80), addr: dpCat_(m.addr, 160) };
    if (x.bName || x.kho || x.addr) mau.push(x);
  }
  var out = { bcCode: dpCat_(d.bcCode, 20), bcName: dpCat_(d.bcName, 60), place: dpCat_(d.place, 40) || 'Hà Nội', mau: mau };
  while (mau.length && dpBytes_(JSON.stringify(out)) > 8500) mau.pop();
  PropertiesService.getScriptProperties().setProperty(AP_P.BB, JSON.stringify(out));
  apTangVer_();
  return out;
}

// Danh sách biên bản bưu tá gửi về (30 ngày)
function apBbDs(pin) {
  dpKiemPin_(pin);
  var sh = apSheetNeuCo_(AP_SH_BB);
  var rows = sh ? apDocBb_(sh) : [];
  for (var i = 0; i < rows.length; i++) delete rows[i].row;
  rows.sort(function (a, b) { return b.t - a.t; });
  return { rows: rows.slice(0, 300), now: new Date().getTime() };
}

function apBbXoa(pin, ids) {
  dpKiemPin_(pin);
  var can = Object.create(null);
  ids = ids && ids.length ? ids : [];
  for (var i = 0; i < ids.length && i < 500; i++) can[String(ids[i])] = true;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(AP_SH_BB);
    if (!sh) return { ok: true, n: 0 };
    var rows = apDocBb_(sh), del = [];
    for (var j = 0; j < rows.length; j++) if (can[rows[j].id]) del.push(rows[j].row);
    if (del.length) { dpXoaHang_(sh, del); apTangVer_(); }
    return { ok: true, n: del.length };
  } finally {
    dpNhaKhoa_(lock);
  }
}

/* ---------------- Dọn dữ liệu cũ (gọi trong lượt dọn điều phối) ---------------- */
function apDonDep_() {
  var n = 0, ss = layBangTinh_();
  if (!ss) return 0;
  var cut = new Date().getTime() - AP_KEEP_NGAY * 86400000;
  var cutTuan = apCongNgay_(apTuan_(apHomNay_()), -7 * AP_KEEP_TUAN);
  var lam = function (ten, cotT, laTuan) {
    var sh = timSheet_(ss, ten);
    if (!sh) return;
    var last = sh.getLastRow();
    if (last < 2) return;
    var v = sh.getRange(2, 1, last - 1, Math.max(cotT, 1)).getValues(), del = [];
    for (var i = 0; i < v.length; i++) {
      if (v[i][0] === '' || v[i][0] === null) continue;
      if (laTuan) { var s = apNgayHopLe_(v[i][0]); if (s && s < cutTuan) del.push(i + 2); }
      else { var t = dpMs_(v[i][cotT - 1]); if (t && t < cut) del.push(i + 2); }
    }
    if (del.length) { dpXoaHang_(sh, del); n += del.length; }
  };
  lam(AP_SH_LICH, 1, true);
  lam(AP_SH_DK, 2, false);
  lam(AP_SH_TB, 2, false);
  lam(AP_SH_BB, 2, false);
  if (n) apTangVer_();
  try {
    var props = PropertiesService.getScriptProperties();
    var M = apLichMeta_(props.getProperties()), doi = false;
    for (var k in M.pub) if (M.pub.hasOwnProperty(k) && k < cutTuan) { delete M.pub[k]; doi = true; }
    for (var k2 in M.sua) if (M.sua.hasOwnProperty(k2) && k2 < cutTuan) { delete M.sua[k2]; doi = true; }
    if (doi) apLuuLichMeta_(props, M);
  } catch (e) { /* bỏ qua */ }
  return n;
}

/* ---------------- Hàm phụ ---------------- */

function apQuyen_(props) {
  props = props || PropertiesService.getScriptProperties().getProperties();
  var q = dpParseJson_(props[AP_P.QUYEN], {}), out = {};
  for (var k in AP_QUYEN) if (AP_QUYEN.hasOwnProperty(k)) out[k] = !(q && q[k] === false);
  return out;
}

function apLichMeta_(props) {
  props = props || PropertiesService.getScriptProperties().getProperties();
  var m = dpParseJson_(props[AP_P.LICH], {});
  var ok = function (o) { return o && typeof o === 'object' && Object.prototype.toString.call(o) !== '[object Array]'; };
  return {
    maxOff: m && m.maxOff !== undefined ? Math.max(0, Number(m.maxOff) || 0) : 2,
    ahead: m && m.ahead ? Math.max(1, Number(m.ahead) || 14) : 14,
    pub: ok(m && m.pub) ? m.pub : {},
    sua: ok(m && m.sua) ? m.sua : {}
  };
}

function apLuuLichMeta_(props, M) {
  props.setProperty(AP_P.LICH, JSON.stringify({ maxOff: M.maxOff, ahead: M.ahead, pub: M.pub, sua: M.sua }));
}

function apBbMacDinh_(props) {
  props = props || PropertiesService.getScriptProperties().getProperties();
  var b = dpParseJson_(props[AP_P.BB], null);
  if (!b || typeof b !== 'object') return { bcCode: '', bcName: '', place: 'Hà Nội', mau: [] };
  return { bcCode: dpChu_(b.bcCode), bcName: dpChu_(b.bcName), place: dpChu_(b.place) || 'Hà Nội', mau: Object.prototype.toString.call(b.mau) === '[object Array]' ? b.mau : [] };
}

// Ngày theo giờ của script: 'yyyy-MM-dd'
function apHomNay_() {
  return Utilities.formatDate(new Date(), dpTz_(), 'yyyy-MM-dd');
}

// Nhận 'yyyy-MM-dd' (hoặc ô ngày của Sheet) → 'yyyy-MM-dd' hợp lệ, sai thì ''
function apNgayHopLe_(v) {
  if (v === null || v === undefined || v === '') return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, dpTz_(), 'yyyy-MM-dd');
  var m = String(v).replace(/^\s+|\s+$/g, '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  var d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return '';
  return m[1] + '-' + m[2] + '-' + m[3];
}

// Cộng ngày trên chuỗi 'yyyy-MM-dd' (tính theo UTC nên không lệch múi giờ)
function apCongNgay_(s, n) {
  var m = String(s).split('-');
  var d = new Date(Date.UTC(Number(m[0]), Number(m[1]) - 1, Number(m[2]) + n));
  return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
}

// Thứ 2 của tuần chứa ngày s
function apTuan_(s) {
  s = apNgayHopLe_(s) || apHomNay_();
  var m = s.split('-');
  var dow = new Date(Date.UTC(Number(m[0]), Number(m[1]) - 1, Number(m[2]))).getUTCDay();
  return apCongNgay_(s, -((dow + 6) % 7));
}

function apNgayTuan_(t) {
  var out = [];
  for (var i = 0; i < 7; i++) out.push(apCongNgay_(t, i));
  return out;
}

function apDM_(s) {
  var m = String(s).split('-');
  return m.length === 3 ? m[2] + '/' + m[1] : String(s);
}

// Mã theo ngày: L261127-01 (lịch), T... (thông báo), B... (biên bản) — gọi khi đang giữ khóa
function apTaoId_(tienTo, now) {
  var props = PropertiesService.getScriptProperties();
  var d = Utilities.formatDate(now, dpTz_(), 'yyMMdd');
  var s = dpParseJson_(props.getProperty(AP_P.SEQ), {});
  var key = tienTo + d;
  var n = (s && s.d === d && s[tienTo] ? Number(s[tienTo]) || 0 : 0) + 1;
  var o = s && s.d === d ? s : { d: d };
  o[tienTo] = n;
  props.setProperty(AP_P.SEQ, JSON.stringify(o));
  return key + '-' + (n < 100 ? ('0' + n).slice(-2) : String(n));
}

function apSheetNeuCo_(ten, ss) {
  ss = ss || layBangTinh_();
  return ss ? timSheet_(ss, ten) : null;
}

// Sheet tạo từ bản cũ: đổi tiêu đề "SĐT / Mã NV" → "Mã đoạn 3" (gọi khi đang giữ khóa, nhớ 6 giờ)
function apTieuDe_(sh, cot) {
  var c = dpCache_(), k = 'ap_td_' + sh.getSheetId();
  if (c && c.get(k)) return;
  dpSuaTieuDe_(sh, cot);
  if (c) { try { c.put(k, '1', 21600); } catch (e) { /* bỏ qua */ } }
}

// Tạo sheet nếu chưa có (gọi khi đang giữ khóa)
function apSheet_(ten, cot, rong) {
  var ss = dpBangTinh_();
  var sh = timSheet_(ss, ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setBackground('#E8F2FD').setFontColor('#123B68');
    sh.setFrozenRows(1);
    for (var i = 0; i < rong.length; i++) sh.setColumnWidth(i + 1, rong[i]);
  }
  return sh;
}

// Ghi 1 hàng dạng chữ ('@') để mã / SĐT / ngày không bị Sheet tự đổi; dinhDang = { cột (0-based): định dạng }
function apGhiHang_(sh, soCot, row, dinhDang) {
  return apGhiNhieu_(sh, soCot, [row], dinhDang);
}

function apGhiNhieu_(sh, soCot, rows, dinhDang) {
  var r = sh.getLastRow() + 1;
  var max = sh.getMaxRows();
  if (max < r + rows.length - 1) sh.insertRowsAfter(max, Math.max(50, r + rows.length - 1 - max));
  var f = [], fmts = [];
  for (var i = 0; i < soCot; i++) f.push(dinhDang && dinhDang[i] ? dinhDang[i] : '@');
  for (var j = 0; j < rows.length; j++) fmts.push(f);
  sh.getRange(r, 1, rows.length, soCot).setNumberFormats(fmts).setValues(rows);
  return r;
}

function apXoaTuan_(sh, t) {
  var last = sh.getLastRow();
  if (last < 2) return;
  var v = sh.getRange(2, 1, last - 1, 1).getValues(), del = [];
  for (var i = 0; i < v.length; i++) if (apNgayHopLe_(v[i][0]) === t) del.push(i + 2);
  if (del.length) dpXoaHang_(sh, del);
}

function apCaKhoa_(v) {
  var s = chuanHoaTen_(v);
  if (!s) return '';
  for (var k in AP_CA) if (AP_CA.hasOwnProperty(k) && (s === k || s === chuanHoaTen_(AP_CA[k]))) return k;
  if (s.indexOf('nghỉ') >= 0 || s === 'off') return 'n';
  if (s.indexOf('sáng') >= 0) return 's';
  if (s.indexOf('chiều') >= 0) return 'c';
  if (s.indexOf('cả') >= 0 || s === 'x' || s === 'làm') return 'cn';
  return '';
}

// Đọc cả sheet lịch 1 lần → { 'thứ 2 của tuần': [{ ten, d: [7 ô], gc }] }
function apLichMap_(ss) {
  var sh = apSheetNeuCo_(AP_SH_LICH, ss), out = {};
  if (!sh) return out;
  var last = sh.getLastRow();
  if (last < 2) return out;
  var v = sh.getRange(2, 1, last - 1, AP_COT_LICH.length).getValues();
  for (var i = 0; i < v.length; i++) {
    var t = apNgayHopLe_(v[i][0]), ten = dpChu_(v[i][1]);
    if (!t || !ten) continue;
    var d = [];
    for (var j = 0; j < 7; j++) d.push(apCaKhoa_(v[i][2 + j]));
    (out[t] = out[t] || []).push({ ten: ten, d: d, gc: dpChu_(v[i][9]) });
  }
  return out;
}

// Lịch 1 tuần cho bưu tá: chỉ khi đã công bố
function apLichXem_(lich, M, t, ten) {
  var ngay = apNgayTuan_(t);
  if (!M.pub[t]) return { tuan: t, ngay: ngay, pub: 0 };
  var rows = lich[t] || [], k = chuanHoaTen_(ten), cua = null;
  for (var i = 0; i < rows.length; i++) if (k && chuanHoaTen_(rows[i].ten) === k) { cua = rows[i].d; break; }
  return { tuan: t, ngay: ngay, pub: M.pub[t], rows: rows, cua: cua };
}

function apDocDk_(sh) {
  if (!sh) return [];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, AP_COT_DK.length).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    if (r[0] === '' || r[0] === null) continue;
    out.push({
      id: String(r[0]), t: dpMs_(r[1]), ten: dpChu_(r[2]), sdt: dpChu_(r[3]), loai: apDkKhoa_(r[4]), ngay: apNgayHopLe_(r[5]),
      lydo: dpChu_(r[6]), tt: apTtKhoa_(r[7]), gcxl: dpChu_(r[8]), txl: dpMs_(r[9]), dev: dpChu_(r[10]), row: i + 2
    });
  }
  return out;
}

function apDkKhoa_(v) {
  var s = chuanHoaTen_(v);
  for (var k in AP_DK) if (AP_DK.hasOwnProperty(k) && (s === k || s === chuanHoaTen_(AP_DK[k].n))) return k;
  if (s.indexOf('nghỉ') >= 0) return s.indexOf('sáng') >= 0 ? 'nghi_s' : (s.indexOf('chiều') >= 0 ? 'nghi_c' : 'nghi');
  if (s.indexOf('sáng') >= 0) return 'ca_s';
  if (s.indexOf('chiều') >= 0) return 'ca_c';
  return 'ca_cn';
}

function apTtKhoa_(v) {
  var s = chuanHoaTen_(v);
  if (s.indexOf('từ chối') >= 0 || s === 'tuchoi') return 'tuchoi';
  if ((s.indexOf('duyệt') >= 0 && s.indexOf('chờ') < 0) || s === 'duyet') return 'duyet';
  return 'cho';
}

// Người (tên đã chuẩn hóa k) đã được xếp nghỉ cả ngày vào ngày s trong lịch chưa
function apDaNghi_(lich, s, k) {
  var t = apTuan_(s), idx = apNgayTuan_(t).indexOf(s), rows = (lich && lich[t]) || [];
  for (var i = 0; i < rows.length; i++) if (chuanHoaTen_(rows[i].ten) === k) return rows[i].d[idx] === 'n';
  return false;
}

function apDkCuaToi_(rows, dev) {
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].dev !== dev) continue;
    var r = rows[i];
    out.push({ id: r.id, t: r.t, ten: r.ten, loai: r.loai, ngay: r.ngay, lydo: r.lydo, tt: r.tt, gcxl: r.gcxl, txl: r.txl });
  }
  out.sort(function (a, b) { return b.t - a.t; });
  return out.slice(0, 60);
}

// Số người nghỉ cả ngày theo từng ngày (đã xếp trong lịch + đang chờ duyệt) — bưu tá chỉ thấy con số
function apDemNghi_(lich, dk, homNay, ahead) {
  var han = apCongNgay_(homNay, ahead), out = {};
  var t = apTuan_(homNay), tCuoi = apTuan_(han);
  while (t <= tCuoi) {
    var rows = lich[t] || [], ngay = apNgayTuan_(t);
    for (var i = 0; i < 7; i++) {
      if (ngay[i] < homNay || ngay[i] > han) continue;
      var n = 0;
      for (var j = 0; j < rows.length; j++) if (rows[j].d[i] === 'n') n++;
      out[ngay[i]] = { nghi: n, cho: 0 };
    }
    t = apCongNgay_(t, 7);
  }
  for (var k = 0; k < dk.length; k++) {
    var r = dk[k];
    if (r.tt === 'cho' && r.loai === 'nghi' && out[r.ngay]) out[r.ngay].cho++;
  }
  return out;
}

// Thông báo 30 ngày gần nhất. Q = quyền (null = admin xem tất cả); thông báo lịch chỉ hiện khi được xem lịch
function apTbDanhSach_(ss, Q) {
  var sh = apSheetNeuCo_(AP_SH_TB, ss);
  if (!sh) return [];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, AP_COT_TB.length).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    if (r[0] === '' || r[0] === null) continue;
    var loai = dpChu_(r[2]) === 'lich' ? 'lich' : 'chung';
    if (Q && loai === 'lich' && !Q.lich_xem) continue;
    out.push({ id: String(r[0]), t: dpMs_(r[1]), loai: loai, tieuDe: dpChu_(r[3]), noiDung: dpChu_(r[4]), tuan: apNgayHopLe_(r[5]) });
  }
  out.sort(function (a, b) { return b.t - a.t; });
  return out.slice(0, 50);
}

// Ghi các đăng ký đã duyệt vào lịch (gọi khi đang giữ khóa). Người chưa có trong tuần đó → thêm hàng mới.
function apApDungLich_(list, now) {
  var sh = apSheet_(AP_SH_LICH, AP_COT_LICH, [96, 160, 76, 76, 76, 76, 76, 76, 76, 200, 140]);
  var props = PropertiesService.getScriptProperties();
  var M = apLichMeta_(props.getProperties());
  for (var i = 0; i < list.length; i++) {
    var r = list[i];
    if (!r.ngay) continue;
    var t = apTuan_(r.ngay), idx = apNgayTuan_(t).indexOf(r.ngay), k = chuanHoaTen_(r.ten);
    var last = sh.getLastRow(), hang = 0;
    if (last >= 2) {
      var v = sh.getRange(2, 1, last - 1, 2).getValues();
      for (var j = 0; j < v.length; j++) if (apNgayHopLe_(v[j][0]) === t && chuanHoaTen_(v[j][1]) === k) { hang = j + 2; break; }
    }
    var gt = AP_CA[AP_DK[r.loai].o];
    if (hang) {
      sh.getRange(hang, 3 + idx).setNumberFormat('@').setValue(gt);
      sh.getRange(hang, 11).setNumberFormat('dd/MM/yyyy HH:mm:ss').setValue(now);
    } else {
      var o = [t, dpAnToan_(r.ten), '', '', '', '', '', '', '', '', now];
      o[2 + idx] = gt;
      apGhiHang_(sh, AP_COT_LICH.length, o, { 10: 'dd/MM/yyyy HH:mm:ss' });
    }
    M.sua[t] = now.getTime();
  }
  apLuuLichMeta_(props, M);
}

function apDocBb_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, AP_COT_BB.length).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    if (r[0] === '' || r[0] === null) continue;
    var ma = [], parts = String(r[10] === null || r[10] === undefined ? '' : r[10]).split(/\r\n|\r|\n/);
    for (var j = 0; j < parts.length; j++) { var s = parts[j].replace(/^\s+|\s+$/g, ''); if (s) ma.push(s); }
    out.push({ id: String(r[0]), t: dpMs_(r[1]), ten: dpChu_(r[2]), sdt: dpChu_(r[3]), bName: dpChu_(r[4]), bRole: dpChu_(r[5]),
               kho: dpChu_(r[6]), addr: dpChu_(r[7]), ngay: apNgayHopLe_(r[8]), so: ma.length, ma: ma, dev: dpChu_(r[11]), row: i + 2 });
  }
  return out;
}

// Số việc chờ admin (cho huy hiệu khi đồng bộ): đăng ký lịch chờ duyệt, biên bản gửi về hôm nay
function apDemAdmin_(av) {
  var out = { lichCho: 0, bbMoi: 0 };
  try {
    var S = apSnap_(av);
    for (var i = 0; i < S.dk.length; i++) if (S.dk[i].tt === 'cho') out.lichCho++;
    var tu = new Date();
    tu.setHours(0, 0, 0, 0);
    for (var j = 0; j < S.bb.length; j++) if (S.bb[j].t >= tu.getTime()) out.bbMoi++;
  } catch (e) { /* bỏ qua */ }
  return out;
}

/* ---------------- Phiên bản + ảnh chụp dữ liệu app bưu tá ---------------- */
// Phiên bản riêng cho lịch / đăng ký / thông báo / biên bản / người dùng: đổi khi có ghi mới
function apVer_() {
  var c = dpCache_();
  var v = c ? c.get('ap_ver') : null;
  if (v) return v;
  v = PropertiesService.getScriptProperties().getProperty(AP_P.VER) || '0';
  if (c) c.put('ap_ver', v, 21600);
  return v;
}

function apTangVer_() {
  try { SpreadsheetApp.flush(); } catch (e) { /* bỏ qua */ }
  var v = String(new Date().getTime()) + Math.floor(Math.random() * 1000);
  PropertiesService.getScriptProperties().setProperty(AP_P.VER, v);
  var c = dpCache_();
  if (c) c.put('ap_ver', v, 21600);
}

// { lich: 8 tuần, dk: đăng ký, tb: thông báo, bb: biên bản (không gồm danh sách mã), nd: người dùng }
function apSnap_(av) {
  av = av || apVer_();
  var key = 'snap_ap_' + av, S = dpSnapGet_(key);
  if (S) return S;
  S = { lich: {}, dk: [], tb: [], bb: [], nd: [], kv: [] };
  var ss = layBangTinh_();
  if (ss) {
    S.lich = apLichMap_(ss);
    S.dk = apDocDk_(apSheetNeuCo_(AP_SH_DK, ss));
    S.tb = apTbDanhSach_(ss, null);
    S.bb = apDocBbNhe_(apSheetNeuCo_(AP_SH_BB, ss));
    S.nd = ndDoc_(apSheetNeuCo_(ND_SH, ss));
    S.kv = kvCongKhai_(kvDoc_(apSheetNeuCo_(KV_SH, ss)), S.nd);
    var bo = function (a) { for (var i = 0; i < a.length; i++) delete a[i].row; };
    bo(S.dk); bo(S.bb); bo(S.nd);
  }
  dpSnapPut_(key, S, AP_SNAP_GIAY);
  return S;
}

// Biên bản (bản nhẹ): không đọc cột "Danh sách mã" (có thể rất dài)
function apDocBbNhe_(sh) {
  if (!sh) return [];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, 10).getValues(), d = sh.getRange(2, 12, last - 1, 1).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    if (r[0] === '' || r[0] === null) continue;
    out.push({ id: String(r[0]), t: dpMs_(r[1]), ten: dpChu_(r[2]), sdt: dpChu_(r[3]), bName: dpChu_(r[4]), bRole: dpChu_(r[5]),
               kho: dpChu_(r[6]), addr: dpChu_(r[7]), ngay: apNgayHopLe_(r[8]), so: Number(r[9]) || 0, dev: dpChu_(d[i][0]) });
  }
  return out;
}

function apBbCuaToiTu_(rows, dev) {
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (r.dev !== dev) continue;
    out.push({ id: r.id, t: r.t, ten: r.ten, sdt: r.sdt, bName: r.bName, bRole: r.bRole, kho: r.kho, addr: r.addr, ngay: r.ngay, so: r.so });
  }
  out.sort(function (a, b) { return b.t - a.t; });
  return out.slice(0, 30);
}

// Mã trên biên bản: giữ thứ tự, bỏ trùng, chỉ giữ mã hợp lệ (tối đa 1000)
function apLocMaBb_(v) {
  var arr = Object.prototype.toString.call(v) === '[object Array]' ? v.slice(0, AP_MAX_BB_MA * 2) : String(v || '').slice(0, 60000).split(/[\s,;]+/);
  var seen = Object.create(null), out = [];
  for (var i = 0; i < arr.length && out.length < AP_MAX_BB_MA; i++) {
    var s = String(arr[i] === null || arr[i] === undefined ? '' : arr[i]).slice(0, 60).replace(/^\s+|\s+$/g, '');
    if (!s || seen[s] || !DP_CODE_RE.test(s)) continue;
    seen[s] = true;
    out.push(s);
  }
  return out;
}
/* ================================================================== */
/*  THÔNG TIN NGƯỜI DÙNG (bưu tá / nhân viên bưu cục)                  */
/*  - Bưu tá đăng nhập 1 lần bằng tên (không mật khẩu): máy gắn với    */
/*    hồ sơ có tên đó trong sheet "Người dùng". Đã đăng nhập thì       */
/*    không đổi được tên hay bất kỳ thông tin nào trên app.            */
/*  - Vị trí, mã đoạn 3, mã NV, tuyến chỉ admin sửa (Quản lí bưu tá →   */
/*    Người dùng). Admin đăng xuất máy / xóa người → app hỏi lại tên.   */
/*  - Mã đoạn 3, mã NV lưu dạng chữ (giữ số 0 đầu). Không lưu SĐT.     */
/*  - Tên người dùng tự có trong danh sách chọn nhanh của app bưu tá   */
/*    (Điều cho ai, Bạn là ai) và danh sách xếp lịch của admin; tuyến  */
/*    của từng người gửi xuống app để tự điền "Điều đi đâu".           */
/*  - Bưu tá tự đăng xuất được (Thông tin của tôi → Đăng xuất): máy    */
/*    bỏ tên, lần sau chọn lại tên.                                   */
/* ================================================================== */
var ND_SH = 'Người dùng';
var ND_COT = ['ID', 'Họ và tên', 'Vị trí', 'Mã đoạn 3', 'Mã NV', 'Tuyến đường / khu vực', 'Ghi chú (admin)', 'Thiết bị', 'Tạo lúc', 'Cập nhật lúc', 'Cập nhật bởi'];
var ND_RONG = [96, 170, 120, 100, 90, 220, 200, 130, 140, 140, 96];
var ND_VI_TRI = ['Bưu tá', 'Nhân viên kho', 'Điều phối', 'Trưởng bưu cục', 'Tài xế'];
var ND_MAX = 300;        // tối đa người dùng
var ND_MAX_DEV = 5;      // mỗi người nhớ tối đa 5 máy
var ND_DINH_DANG = { 8: 'dd/MM/yyyy HH:mm:ss', 9: 'dd/MM/yyyy HH:mm:ss' };
var ND_P_OUT = 'ND_OUT';            // máy admin đã đăng xuất: { mã máy: lúc đăng xuất }
var ND_OUT_GIU = 60 * 86400000;     // nhớ 60 ngày
var ND_COT_SDT_CU = 'SĐT (cũ, không dùng)';

/* ---------------- Cho bưu tá (không cần PIN) ---------------- */

// Bưu tá đăng nhập bằng tên (không mật khẩu). Chỉ nhận tên — thông tin khác do admin cập nhật.
//  - Máy đã đăng nhập: chỉ chấp nhận đúng tên đó (đổi tên phải nhờ admin đăng xuất máy)
//  - Máy chưa đăng nhập: tên đã có → gắn máy vào hồ sơ đó; tên mới → tạo hồ sơ (admin bổ sung thông tin sau)
// d = { dev, ten }
function ndLuuHoSo(d) {
  d = d || {};
  var dev = dpDev_(d.dev);
  if (!dev) throw new Error('Thiếu mã thiết bị.');
  var ten = ndLoc_(d).ten;
  if (!ten) throw new Error('Vui lòng nhập họ và tên.');
  dpGioiHanNhieu_([['nd_' + dev, 30], ['nd_all', 400]], 600);
  var now = new Date(), me = null, doi = false;
  var sh0 = apSheetNeuCo_(ND_SH);
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = sh0 || apSheet_(ND_SH, ND_COT, ND_RONG);
    ndNangCap_(sh);
    var rows = ndDoc_(sh), cu = null, hit = null, k = chuanHoaTen_(ten), i;
    for (i = 0; i < rows.length; i++) {
      if (rows[i].devs.indexOf(dev) >= 0 && (!cu || chuanHoaTen_(rows[i].ten) === k)) cu = rows[i];
      if (!hit && chuanHoaTen_(rows[i].ten) === k) hit = rows[i];
    }
    if (cu) {
      // máy đã đăng nhập: không đổi tên được trên app
      if (chuanHoaTen_(cu.ten) !== k) throw new Error('Máy này đã đăng nhập tên “' + cu.ten + '”. Muốn đổi, nhờ admin đăng xuất máy này ở trang Người dùng.');
      me = cu;
    } else if (hit) {
      ndGanMay_(sh, hit, [dev].concat(hit.devs));   // đăng nhập vào hồ sơ có tên đó
      me = hit; doi = true;
    } else {
      if (rows.length >= ND_MAX) throw new Error('Danh sách người dùng đã đủ ' + ND_MAX + ' người. Báo admin xóa bớt người đã nghỉ.');
      var id = apTaoId_('U', now);
      apGhiHang_(sh, ND_COT.length, [id, dpAnToan_(ten), '', '', '', '', '', dev, now, now, 'Bưu tá'], ND_DINH_DANG);
      me = { id: id, ten: ten, viTri: '', maDoan: '', maNv: '', tuyen: '', sua: now.getTime() };
      doi = true;
    }
    if (ndBoRaNgoai_([dev])) doi = true;
    if (doi) apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return { ok: true, me: ndCongKhai_(me) };
}

// Bưu tá tự đăng xuất trên máy của mình: máy bỏ liên kết với tên đang đăng nhập (hồ sơ giữ nguyên). d = { dev }
function ndDangXuatToi(d) {
  d = d || {};
  var dev = dpDev_(d.dev);
  if (!dev) throw new Error('Thiếu mã thiết bị.');
  dpGioiHanNhieu_([['nd_' + dev, 30], ['nd_all', 400]], 600);
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(ND_SH);
    if (!sh) return { ok: true, n: 0 };
    var rows = ndDoc_(sh), n = 0;
    for (var i = 0; i < rows.length; i++) {
      var k = rows[i].devs.indexOf(dev);
      if (k < 0) continue;
      var con = rows[i].devs.slice(); con.splice(k, 1);
      ndGanMay_(sh, rows[i], con);
      n++;
    }
    if (n) apTangVer_();
    return { ok: true, n: n };
  } finally {
    dpNhaKhoa_(lock);
  }
}

/* ---------------- Cho admin (cần PIN nếu đã đặt) ---------------- */

// Danh sách người dùng + lần hoạt động gần nhất (từ lượt mở app) + ca hôm nay trong lịch tuần
function ndDanhSach(pin) {
  dpKiemPin_(pin);
  var ss = layBangTinh_();
  var sh = ss ? apSheetNeuCo_(ND_SH, ss) : null;
  if (sh && ndCanNangCap_(sh)) {
    var lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try { ndNangCap_(sh); } finally { dpNhaKhoa_(lock); }
  }
  var rows = ndDoc_(sh);
  var seen = ndLanThay_(rows);
  var homNay = apHomNay_(), t = apTuan_(homNay), idx = apNgayTuan_(t).indexOf(homNay);
  var lich = {};
  try { lich = apSnap_().lich || {}; } catch (e) { lich = {}; }
  var caMap = Object.create(null), tuan = lich[t] || [];
  for (var i = 0; i < tuan.length; i++) caMap[chuanHoaTen_(tuan[i].ten)] = tuan[i].d[idx] || '';
  var out = [];
  for (var j = 0; j < rows.length; j++) {
    var r = rows[j];
    out.push({ id: r.id, ten: r.ten, viTri: r.viTri, maDoan: r.maDoan, maNv: r.maNv, tuyen: r.tuyen, gc: r.gc, nDev: r.devs.length,
               tao: r.tao, sua: r.sua, boi: r.boi, seen: seen[r.id] || 0, ca: caMap[chuanHoaTen_(r.ten)] || '' });
  }
  var kv = [], kr = ss ? kvDoc_(apSheetNeuCo_(KV_SH, ss)) : [];
  for (var a = 0; a < kr.length; a++) kv.push({ id: kr[a].id, ten: kr[a].ten, ma: kr[a].ma, ds: kr[a].ds, gc: kr[a].gc, sua: kr[a].sua });
  return { rows: out, viTri: ND_VI_TRI, now: new Date().getTime(), max: ND_MAX, kv: kv, kvMax: KV_MAX, kvMaxNguoi: KV_MAX_NGUOI };
}

// Admin thêm (d.id trống) hoặc sửa 1 người dùng. d = { id, ten, viTri, maDoan, maNv, tuyen, gc, kv:[id khu vực] (không gửi = giữ nguyên) }
function ndLuu(pin, d) {
  dpKiemPin_(pin);
  d = d || {};
  var x = ndLoc_(d);
  if (!x.ten) throw new Error('Vui lòng nhập họ và tên.');
  var id = dpCat_(d.id, 24), now = new Date(), kq = null;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheet_(ND_SH, ND_COT, ND_RONG);
    ndNangCap_(sh);
    var rows = ndDoc_(sh), hit = null, k = chuanHoaTen_(x.ten), i;
    if (id) {
      for (i = 0; i < rows.length; i++) if (rows[i].id === id) { hit = rows[i]; break; }
      if (!hit) throw new Error('Không tìm thấy người dùng này (có thể vừa bị xóa).');
    }
    for (i = 0; i < rows.length; i++) {
      if (rows[i] !== hit && chuanHoaTen_(rows[i].ten) === k) throw new Error('Đã có người dùng tên “' + rows[i].ten + '”.');
    }
    if (hit) {
      ndGhiHang_(sh, hit.row, [hit.id, x.ten, x.viTri, x.maDoan, x.maNv, x.tuyen, x.gc, hit.devs.join(','), hit.tao ? new Date(hit.tao) : now, now, 'Admin']);
      if (chuanHoaTen_(hit.ten) !== k) kvDoiTen_(hit.ten, x.ten);   // đổi tên → khu vực đổi theo
      kq = { ok: true, id: hit.id, moi: false };
    } else {
      if (rows.length >= ND_MAX) throw new Error('Danh sách đã đủ ' + ND_MAX + ' người.');
      var nid = apTaoId_('U', now);
      apGhiHang_(sh, ND_COT.length, [nid, dpAnToan_(x.ten), dpAnToan_(x.viTri), dpAnToan_(x.maDoan), dpAnToan_(x.maNv), dpAnToan_(x.tuyen), dpAnToan_(x.gc), '', now, now, 'Admin'], ND_DINH_DANG);
      kq = { ok: true, id: nid, moi: true };
    }
    if (Object.prototype.toString.call(d.kv) === '[object Array]') kvGanNguoi_(x.ten, d.kv.slice(0, KV_MAX));
    apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return kq;
}

// Admin đăng xuất mọi máy của 1 người (bưu tá chọn nhầm tên, đổi máy…) → app trên các máy đó hỏi lại "Bạn là ai?"
function ndDangXuat(pin, id) {
  dpKiemPin_(pin);
  id = dpCat_(id, 24);
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(ND_SH);
    if (!sh) throw new Error('Chưa có danh sách người dùng.');
    ndNangCap_(sh);
    var rows = ndDoc_(sh), hit = null;
    for (var i = 0; i < rows.length; i++) if (rows[i].id === id) { hit = rows[i]; break; }
    if (!hit) throw new Error('Không tìm thấy người dùng này (có thể vừa bị xóa).');
    var n = hit.devs.length;
    if (n) {
      ndChoRaNgoai_(hit.devs);
      ndGanMay_(sh, hit, []);
      apTangVer_();
    }
    return { ok: true, n: n };
  } finally {
    dpNhaKhoa_(lock);
  }
}

// Xóa người dùng: máy của họ cũng bị đăng xuất (không tự đăng ký lại)
function ndXoa(pin, ids) {
  dpKiemPin_(pin);
  var can = Object.create(null);
  ids = ids && ids.length ? ids : [];
  for (var i = 0; i < ids.length && i < 500; i++) can[String(ids[i])] = true;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(ND_SH);
    if (!sh) return { ok: true, n: 0 };
    var rows = ndDoc_(sh), del = [], devs = [], ten = [];
    for (var j = 0; j < rows.length; j++) if (can[rows[j].id]) { del.push(rows[j].row); devs = devs.concat(rows[j].devs); ten.push(rows[j].ten); }
    if (del.length) {
      dpXoaHang_(sh, del);
      for (var t = 0; t < ten.length; t++) kvDoiTen_(ten[t], '');   // bỏ khỏi các khu vực
      if (devs.length) ndChoRaNgoai_(devs);
      apTangVer_();
    }
    return { ok: true, n: del.length };
  } finally {
    dpNhaKhoa_(lock);
  }
}

/* ---------------- Hàm phụ ---------------- */

function ndLoc_(d) {
  d = d || {};
  return {
    ten: dpCat_(String(d.ten === null || d.ten === undefined ? '' : d.ten).replace(/\s+/g, ' '), 60),
    viTri: dpCat_(d.viTri, 40),
    maDoan: ndMaDoan_(d.maDoan),
    maNv: dpCat_(d.maNv, 30),
    tuyen: dpCat_(String(d.tuyen === null || d.tuyen === undefined ? '' : d.tuyen).replace(/\s+/g, ' '), 120),
    gc: dpCatNhieuDong_(d.gc, 300)
  };
}

// Mã đoạn 3: chữ, số, gạch nối, chấm, gạch dưới, khoảng trắng (lưu dạng chữ → giữ số 0 đầu)
function ndMaDoan_(v) {
  var s = String(v === null || v === undefined ? '' : v).replace(/[^0-9A-Za-z\-_. ]/g, '').replace(/\s+/g, ' ');
  return s.replace(/^\s+|\s+$/g, '').slice(0, 20);
}

// Ghi đè 1 hàng (cột A → K), mọi ô dạng chữ trừ 2 cột thời gian
function ndGhiHang_(sh, row, v) {
  var f = [];
  for (var i = 0; i < ND_COT.length; i++) f.push(ND_DINH_DANG[i] || '@');
  var o = [v[0], dpAnToan_(v[1]), dpAnToan_(v[2]), dpAnToan_(v[3]), dpAnToan_(v[4]), dpAnToan_(v[5]), dpAnToan_(v[6]), v[7], v[8], v[9], v[10]];
  sh.getRange(row, 1, 1, ND_COT.length).setNumberFormats([f]).setValues([o]);
}

// Đọc cả dòng tiêu đề: sheet bản cũ (cột 4 còn là "SĐT", chưa chuyển) thì không coi số điện thoại là mã đoạn 3
function ndDoc_(sh) {
  if (!sh) return [];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var nc = Math.min(ND_COT.length, sh.getMaxColumns());
  var v = sh.getRange(1, 1, last, nc).getValues(), out = [];
  var cu = dpChu_(v[0][3]) === 'SĐT';
  for (var i = 1; i < v.length; i++) {
    var r = v[i];
    if (r[0] === '' || r[0] === null) continue;
    var ten = dpChu_(r[1]);
    if (!ten) continue;
    var devs = [], p = dpChu_(r[7]).split(/[\s,;]+/);
    for (var j = 0; j < p.length; j++) { var x = dpDev_(p[j]); if (x && devs.indexOf(x) < 0) devs.push(x); }
    out.push({ id: String(r[0]), ten: ten, viTri: dpChu_(r[2]), maDoan: cu ? '' : dpChu_(r[3]), maNv: dpChu_(r[4]), tuyen: dpChu_(r[5]), gc: dpChu_(r[6]),
               devs: devs, tao: dpMs_(r[8]), sua: dpMs_(r[9]), boi: dpChu_(r[10]), row: i + 1 });
  }
  return out;
}

function ndCanNangCap_(sh) {
  return !!sh && sh.getMaxColumns() >= 4 && dpChu_(sh.getRange(1, 4).getValue()) === 'SĐT';
}

// Bản 30.11: cột 4 "SĐT" đổi thành "Mã đoạn 3"; số điện thoại cũ chuyển sang cột "SĐT (cũ, không dùng)" ở cuối
// (không xóa dữ liệu của admin; app không đọc cột đó nữa — admin tự xóa nếu muốn). Gọi khi đang giữ khóa.
function ndNangCap_(sh) {
  if (!ndCanNangCap_(sh)) return;
  var last = sh.getLastRow(), col = ND_COT.length + 1;
  if (sh.getMaxColumns() < col) sh.insertColumnsAfter(sh.getMaxColumns(), col - sh.getMaxColumns());
  sh.getRange(1, col).setValue(ND_COT_SDT_CU).setFontWeight('bold').setFontColor('#8A94A6');
  if (last >= 2) {
    var v = sh.getRange(2, 4, last - 1, 1).getValues();
    sh.getRange(2, col, last - 1, 1).setNumberFormat('@').setValues(v);
    sh.getRange(2, 4, last - 1, 1).clearContent();
  }
  sh.getRange(1, 4).setValue(ND_COT[3]);
}

// Hồ sơ gửi xuống app bưu tá (chỉ để xem)
function ndCongKhai_(r) {
  return { id: r.id, ten: r.ten, viTri: r.viTri || '', maDoan: r.maDoan || '', maNv: r.maNv || '', tuyen: r.tuyen || '', sua: r.sua || 0 };
}

// Gắn danh sách máy (máy mới nhất đầu tiên, tối đa ND_MAX_DEV) — chỉ ghi cột Thiết bị
function ndGanMay_(sh, r, devs) {
  var out = [];
  for (var i = 0; i < devs.length && out.length < ND_MAX_DEV; i++) if (devs[i] && out.indexOf(devs[i]) < 0) out.push(devs[i]);
  r.devs = out;
  sh.getRange(r.row, 8).setNumberFormat('@').setValue(out.join(','));
}

/* ----- máy đã bị admin đăng xuất (Script Properties, nhớ 60 ngày) ----- */
function ndRaNgoaiDoc_(props) {
  var o = dpParseJson_((props || PropertiesService.getScriptProperties().getProperties())[ND_P_OUT], {});
  return o && typeof o === 'object' ? o : {};
}
function ndRaNgoaiGhi_(o) {
  var now = new Date().getTime(), keys = [], k;
  for (k in o) if (o.hasOwnProperty(k) && now - Number(o[k]) < ND_OUT_GIU) keys.push(k);
  keys.sort(function (a, b) { return Number(o[b]) - Number(o[a]); });
  var gon = {};
  for (var i = 0; i < keys.length && i < 400; i++) gon[keys[i]] = Number(o[keys[i]]);
  var p = PropertiesService.getScriptProperties();
  if (keys.length) p.setProperty(ND_P_OUT, JSON.stringify(gon)); else p.deleteProperty(ND_P_OUT);
}
function ndChoRaNgoai_(devs) {
  var o = ndRaNgoaiDoc_(), now = new Date().getTime();
  for (var i = 0; i < devs.length; i++) if (devs[i]) o[devs[i]] = now;
  ndRaNgoaiGhi_(o);
}
// máy đăng nhập lại → bỏ khỏi danh sách đã đăng xuất; trả true nếu có thay đổi
function ndBoRaNgoai_(devs) {
  var o = ndRaNgoaiDoc_(), doi = false;
  for (var i = 0; i < devs.length; i++) if (o.hasOwnProperty(devs[i])) { delete o[devs[i]]; doi = true; }
  if (doi) ndRaNgoaiGhi_(o);
  return doi;
}

// Mã đoạn 3 của người gửi (theo máy đã đăng nhập) — ghi kèm yêu cầu điều phối, đăng ký lịch, biên bản. Không lưu SĐT.
function ndLienHe_(dev) {
  dev = dpDev_(dev);
  if (!dev) return '';
  try {
    // ảnh chụp dữ liệu đã có sẵn thì dùng; chưa có thì chỉ đọc sheet Người dùng (không dựng cả ảnh chụp lúc đang gửi)
    var S = dpSnapGet_('snap_ap_' + apVer_());
    var nd = S ? S.nd || [] : ndDoc_(apSheetNeuCo_(ND_SH));
    for (var i = 0; i < nd.length; i++) if (nd[i].devs.indexOf(dev) >= 0) return nd[i].maDoan || '';
  } catch (e) { /* bỏ qua */ }
  return '';
}

// Tuyến phụ trách của từng người (để app tự điền "Điều đi đâu" khi chọn người nhận)
function ndTuyen_(nd) {
  var out = {}, n = 0;
  for (var i = 0; i < (nd || []).length && n < ND_MAX; i++) if (nd[i].tuyen) { out[nd[i].ten] = nd[i].tuyen; n++; }
  return out;
}

// Danh sách chọn tên trên app (Điều cho ai, Bạn là ai): đã có người dùng → CHỈ người trong sheet "Người dùng"
// (người đã xóa / tên gõ tay cũ không hiện nữa); chưa có ai → danh sách admin gõ ở Link & cài đặt (như bản cũ)
function ndRoster_(ds, nd) {
  var out = [], seen = Object.create(null), i;
  var them = function (n) { var k = chuanHoaTen_(n); if (n && !seen[k] && !/^(điều|phát|dieu|phat)\s*app/i.test(n)) { seen[k] = true; out.push(n); } };
  if (nd && nd.length) for (i = 0; i < nd.length; i++) them(nd[i].ten);
  else for (i = 0; i < (ds || []).length; i++) them(ds[i]);
  return out.slice(0, 200);
}

// Hồ sơ của chính máy này (để app đồng bộ khi admin sửa)
function ndCuaToi_(rows, dev) {
  for (var i = 0; i < (rows || []).length; i++) if (rows[i].devs.indexOf(dev) >= 0) return ndCongKhai_(rows[i]);
  return null;
}

// Ghi nhận máy vừa mở app (bộ nhớ đệm 6 giờ — không ghi Sheet nên không làm chậm)
function ndDaThay_(dev) {
  var c = dpCache_();
  if (c) { try { c.put('nd_seen_' + dev, String(new Date().getTime()), 21600); } catch (e) { /* bỏ qua */ } }
}

// { id người dùng: lần mở app gần nhất (trong 6 giờ) }
function ndLanThay_(rows) {
  var c = dpCache_(), out = {};
  if (!c) return out;
  var keys = [];
  for (var i = 0; i < rows.length; i++) for (var j = 0; j < rows[i].devs.length; j++) keys.push('nd_seen_' + rows[i].devs[j]);
  if (!keys.length) return out;
  var m = {};
  try { m = c.getAll(keys) || {}; } catch (e) { m = {}; }
  for (var a = 0; a < rows.length; a++) {
    var t = 0;
    for (var b = 0; b < rows[a].devs.length; b++) t = Math.max(t, Number(m['nd_seen_' + rows[a].devs[b]]) || 0);
    if (t) out[rows[a].id] = t;
  }
  return out;
}

/* ================================================================== */
/*  KHU VỰC PHỤ TRÁCH (admin phân)                                    */
/*  - Mỗi khu vực có tên, mã đoạn 3 (không bắt buộc) và danh sách      */
/*    bưu tá phụ trách; 1 khu vực nhiều bưu tá, 1 bưu tá có thể ở      */
/*    nhiều khu vực.                                                   */
/*  - Lưu ở sheet "Khu vực" (cột "Bưu tá phụ trách": mỗi tên 1 dòng).  */
/*  - App bưu tá nhận tên khu vực + tên người (không có thông tin      */
/*    khác) để lọc người theo khu vực và tự điền "Điều đi đâu".        */
/* ================================================================== */
var KV_SH = 'Khu vực';
var KV_COT = ['ID', 'Tên khu vực', 'Mã đoạn 3', 'Bưu tá phụ trách', 'Ghi chú (admin)', 'Tạo lúc', 'Cập nhật lúc', 'Cập nhật bởi'];
var KV_RONG = [96, 200, 100, 260, 200, 140, 140, 96];
var KV_DINH_DANG = { 5: 'dd/MM/yyyy HH:mm:ss', 6: 'dd/MM/yyyy HH:mm:ss' };
var KV_MAX = 100;        // tối đa khu vực
var KV_MAX_NGUOI = 40;   // tối đa bưu tá / khu vực

/* ---------------- Cho admin (cần PIN nếu đã đặt) ---------------- */

// Thêm (d.id trống) hoặc sửa 1 khu vực. d = { id, ten, ma, ds:[tên bưu tá], gc }
function kvLuu(pin, d) {
  dpKiemPin_(pin);
  d = d || {};
  var x = kvLoc_(d);
  if (!x.ten) throw new Error('Vui lòng nhập tên khu vực.');
  var id = dpCat_(d.id, 24), now = new Date(), kq = null;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheet_(KV_SH, KV_COT, KV_RONG);
    var rows = kvDoc_(sh), hit = null, k = chuanHoaTen_(x.ten), i;
    if (id) {
      for (i = 0; i < rows.length; i++) if (rows[i].id === id) { hit = rows[i]; break; }
      if (!hit) throw new Error('Không tìm thấy khu vực này (có thể vừa bị xóa).');
    }
    for (i = 0; i < rows.length; i++) {
      if (rows[i] !== hit && chuanHoaTen_(rows[i].ten) === k) throw new Error('Đã có khu vực tên “' + rows[i].ten + '”.');
    }
    if (hit) {
      kvGhiHang_(sh, hit.row, [hit.id, x.ten, x.ma, x.ds.join('\n'), x.gc, hit.tao ? new Date(hit.tao) : now, now, 'Admin']);
      kq = { ok: true, id: hit.id, moi: false };
    } else {
      if (rows.length >= KV_MAX) throw new Error('Đã đủ ' + KV_MAX + ' khu vực.');
      var nid = apTaoId_('K', now);
      apGhiHang_(sh, KV_COT.length, [nid, dpAnToan_(x.ten), dpAnToan_(x.ma), dpAnToan_(x.ds.join('\n')), dpAnToan_(x.gc), now, now, 'Admin'], KV_DINH_DANG);
      kq = { ok: true, id: nid, moi: true };
    }
    apTangVer_();
  } finally {
    dpNhaKhoa_(lock);
  }
  return kq;
}

function kvXoa(pin, ids) {
  dpKiemPin_(pin);
  var can = Object.create(null);
  ids = ids && ids.length ? ids : [];
  for (var i = 0; i < ids.length && i < 200; i++) can[String(ids[i])] = true;
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = apSheetNeuCo_(KV_SH);
    if (!sh) return { ok: true, n: 0 };
    var rows = kvDoc_(sh), del = [];
    for (var j = 0; j < rows.length; j++) if (can[rows[j].id]) del.push(rows[j].row);
    if (del.length) { dpXoaHang_(sh, del); apTangVer_(); }
    return { ok: true, n: del.length };
  } finally {
    dpNhaKhoa_(lock);
  }
}

/* ---------------- Hàm phụ ---------------- */

function kvLoc_(d) {
  d = d || {};
  var ds = [], seen = Object.create(null);
  var list = Object.prototype.toString.call(d.ds) === '[object Array]' ? d.ds : String(d.ds || '').split(/\r?\n/);
  for (var i = 0; i < list.length && ds.length < KV_MAX_NGUOI; i++) {
    var n = dpCat_(String(list[i] === null || list[i] === undefined ? '' : list[i]).replace(/\s+/g, ' '), 60), k = chuanHoaTen_(n);
    if (n && !seen[k]) { seen[k] = true; ds.push(n); }
  }
  return {
    ten: dpCat_(String(d.ten === null || d.ten === undefined ? '' : d.ten).replace(/\s+/g, ' '), 80),
    ma: ndMaDoan_(d.ma),
    ds: ds,
    gc: dpCatNhieuDong_(d.gc, 300)
  };
}

function kvGhiHang_(sh, row, v) {
  var f = [];
  for (var i = 0; i < KV_COT.length; i++) f.push(KV_DINH_DANG[i] || '@');
  var o = [v[0], dpAnToan_(v[1]), dpAnToan_(v[2]), dpAnToan_(v[3]), dpAnToan_(v[4]), v[5], v[6], v[7]];
  sh.getRange(row, 1, 1, KV_COT.length).setNumberFormats([f]).setValues([o]);
}

function kvDoc_(sh) {
  if (!sh) return [];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var nc = Math.min(KV_COT.length, sh.getMaxColumns());
  var v = sh.getRange(2, 1, last - 1, nc).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    if (r[0] === '' || r[0] === null) continue;
    var ten = dpChu_(r[1]);
    if (!ten) continue;
    var ds = [], p = dpChu_(r[3]).split(/\r?\n|,/), seen = Object.create(null);
    for (var j = 0; j < p.length; j++) {
      var n = p[j].replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''), k = chuanHoaTen_(n);
      if (n && !seen[k]) { seen[k] = true; ds.push(n); }
    }
    out.push({ id: String(r[0]), ten: ten, ma: dpChu_(r[2]), ds: ds, gc: dpChu_(r[4]), tao: dpMs_(r[5]), sua: dpMs_(r[6]), boi: dpChu_(r[7]), row: i + 2 });
  }
  return out;
}

// Gửi xuống app bưu tá: tên khu vực, mã đoạn 3, tên người phụ trách (không ghi chú admin).
// Có danh sách người dùng → bỏ tên không còn trong "Người dùng" (người đã xóa).
function kvCongKhai_(kv, nd) {
  var out = [], co = null, i, j;
  if (nd && nd.length) { co = Object.create(null); for (i = 0; i < nd.length; i++) co[chuanHoaTen_(nd[i].ten)] = nd[i].ten; }
  for (i = 0; i < (kv || []).length && out.length < KV_MAX; i++) {
    var ds = [];
    for (j = 0; j < kv[i].ds.length && ds.length < KV_MAX_NGUOI; j++) {
      var k = chuanHoaTen_(kv[i].ds[j]);
      if (!co) ds.push(kv[i].ds[j]); else if (co[k]) ds.push(co[k]);
    }
    out.push({ ten: kv[i].ten, ma: kv[i].ma || '', ds: ds });
  }
  return out;
}

// Đổi tên người dùng → đổi theo trong các khu vực; xóa người dùng (moi = '') → bỏ khỏi khu vực.
// Gọi khi đang giữ khóa. Trả true nếu có thay đổi.
function kvDoiTen_(cu, moi) {
  var sh = apSheetNeuCo_(KV_SH);
  if (!sh || !cu) return false;
  var rows = kvDoc_(sh), k = chuanHoaTen_(cu), doi = false;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], ds = [], co = false;
    for (var j = 0; j < r.ds.length; j++) {
      if (chuanHoaTen_(r.ds[j]) === k) { co = true; if (moi) ds.push(moi); } else ds.push(r.ds[j]);
    }
    if (co) { sh.getRange(r.row, 4).setNumberFormat('@').setValue(dpAnToan_(ds.join('\n'))); doi = true; }
  }
  return doi;
}

// Đặt khu vực phụ trách cho 1 người (từ hộp sửa người dùng): ids = các khu vực người đó phụ trách.
// Gọi khi đang giữ khóa. Trả true nếu có thay đổi.
function kvGanNguoi_(ten, ids) {
  var sh = apSheetNeuCo_(KV_SH);
  if (!sh || !ten) return false;
  var muon = Object.create(null);
  for (var a = 0; a < ids.length; a++) muon[String(ids[a])] = true;
  var rows = kvDoc_(sh), k = chuanHoaTen_(ten), doi = false;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], ds = [], co = false;
    for (var j = 0; j < r.ds.length; j++) { if (chuanHoaTen_(r.ds[j]) === k) co = true; else ds.push(r.ds[j]); }
    var can = !!muon[r.id];
    if (can === co) continue;
    if (can) { if (ds.length >= KV_MAX_NGUOI) throw new Error('Khu vực “' + r.ten + '” đã đủ ' + KV_MAX_NGUOI + ' người.'); ds.push(ten); }
    sh.getRange(r.row, 4).setNumberFormat('@').setValue(dpAnToan_(ds.join('\n')));
    doi = true;
  }
  return doi;
}

/* ================================================================== */
/*  CỔNG API CHO BẢN GITHUB PAGES (quét camera trực tiếp)              */
/*  Từ 02/2026 Google chặn camera trong khung trang Apps Script.       */
/*  Bản GitHub Pages của Index / DieuPhoi mở trực tiếp nên dùng được   */
/*  camera; trang đó gửi lệnh tới đây bằng POST thay cho               */
/*  google.script.run. Dữ liệu vẫn chỉ nằm ở Sheet / Drive của bạn.    */
/*  - Chỉ gọi được các hàm trong apiHam_() (đúng các hàm trang dùng).  */
/*  - Hàm cài đặt / kiểm tra (caiDat..., kiemTra...) không gọi được    */
/*    từ ngoài; hàm của admin vẫn kiểm tra mã PIN như cũ.               */
/*  - Cần triển khai: Thực thi bằng "Tôi", truy cập "Bất kỳ ai".        */
/* ================================================================== */
var API_PHIEN_BAN = '3.12.3';
// Tính năng máy chủ có (app / trang admin bản mới kiểm tra trước khi dùng)
//  phan: điều cho nhiều người, chia từng mã · kv: khu vực phụ trách · dx: bưu tá tự đăng xuất
var API_TINH_NANG = ['phan', 'kv', 'dx'];

function doPost(e) {
  var out;
  try {
    var raw = e && e.postData ? String(e.postData.contents || '') : '';
    if (!raw) throw new Error('Yêu cầu trống.');
    if (raw.length > 6000000) throw new Error('Yêu cầu quá lớn.');
    var req = JSON.parse(raw);
    var fn = req && typeof req.fn === 'string' ? req.fn : '';
    var map = apiHam_();
    if (!fn || !Object.prototype.hasOwnProperty.call(map, fn)) {
      throw new Error('Không hỗ trợ thao tác "' + String(fn).slice(0, 40) + '".');
    }
    var args = Object.prototype.toString.call(req.args) === '[object Array]' ? req.args.slice(0, 6) : [];
    var v = map[fn].apply(null, args);
    out = { ok: true, v: v === undefined ? null : v };
  } catch (err) {
    out = { ok: false, e: String(err && err.message ? err.message : err).slice(0, 600) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Các hàm trang ngoài được gọi (đúng các hàm mà Index / DieuPhoi dùng qua google.script.run)
function apiHam_() {
  return {
    apiPing: apiPing,
    soSanhPhatSot: soSanhPhatSot,
    dpCauHinh: dpCauHinh, dpTaiAnh: dpTaiAnh, dpGuiYeuCau: dpGuiYeuCau, dpCuaToi: dpCuaToi, dpHuyCuaToi: dpHuyCuaToi,
    dpAdminInfo: dpAdminInfo, dpDongBo: dpDongBo, dpCapNhat: dpCapNhat, dpLayAnh: dpLayAnh,
    dpLuuDanhMuc: dpLuuDanhMuc, dpDonDepNgay: dpDonDepNgay,
    apTongHop: apTongHop, apDangKyLich: apDangKyLich, apHuyDangKy: apHuyDangKy, apGuiBienBan: apGuiBienBan,
    apLichAdmin: apLichAdmin, apLichLuu: apLichLuu, apLichDuyet: apLichDuyet, apLichCongBo: apLichCongBo, apLichCaiDat: apLichCaiDat,
    apTbGui: apTbGui, apTbXoa: apTbXoa, apLuuQuyen: apLuuQuyen, apLuuBbMacDinh: apLuuBbMacDinh, apBbDs: apBbDs, apBbXoa: apBbXoa,
    dpTaiAnhNhieu: dpTaiAnhNhieu, apBbMa: apBbMa,
    ndLuuHoSo: ndLuuHoSo, ndDanhSach: ndDanhSach, ndLuu: ndLuu, ndXoa: ndXoa, ndDangXuat: ndDangXuat,
    ndDangXuatToi: ndDangXuatToi, kvLuu: kvLuu, kvXoa: kvXoa
  };
}

// Kiểm tra kết nối (trang GitHub gọi khi bấm "Kết nối")
function apiPing() {
  return { ok: true, app: APP_TITLE, ver: API_PHIEN_BAN, now: new Date().getTime() };
}
