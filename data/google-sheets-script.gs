/**
 * GREENWEAR — Google Apps Script nhận dữ liệu Đặt lịch thu gom & Đặt mua đồ tái chế
 * Spreadsheet ID: 1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ
 *
 * HƯỚNG DẪN CÀI ĐẶT (1 phút):
 * 1. Mở Google Sheet: https://docs.google.com/spreadsheets/d/1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ/edit
 * 2. Chọn Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa mã mặc định và dán toàn bộ nội dung file này vào -> nhấn Lưu (Ctrl + S).
 * 4. Bấm Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment):
 *    - Chọn loại (Select type): Ứng dụng web (Web app)
 *    - Thực thi với tư cách (Execute as): Tôi (Me)
 *    - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 5. Bấm Triển khai (Deploy), cấp quyền cho Google Sheet và copy URL dạng:
 *    https://script.google.com/macros/s/...../exec
 * 6. Dán URL đó vào mục "webAppUrl" trong data/site-config.json (hoặc gửi lại để gắn cố định lên web).
 */

const SPREADSHEET_ID = '1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ';

const SHEET_BOOKINGS = 'DatLichThuGom';
const SHEET_SHOP_ORDERS = 'DonHangTaiChe';

const BOOKING_HEADERS = [
  'Thời gian gửi',
  'Mã đơn',
  'Họ và tên',
  'Số điện thoại',
  'Địa chỉ (TP.HCM)',
  'Ngày hẹn',
  'Khung giờ',
  'Loại quần áo',
  'Mục đích',
  'Ước lượng (kg)',
  'Ghi chú',
  'Trạng thái'
];

const SHOP_ORDER_HEADERS = [
  'Thời gian gửi',
  'Mã đơn hàng',
  'Sản phẩm',
  'Số lượng',
  'Đơn giá (VNĐ)',
  'Tổng tiền (VNĐ)',
  'Họ và tên',
  'Số điện thoại',
  'Địa chỉ giao hàng',
  'Trạng thái'
];

function getOrCreateSheet(ss, sheetName, headers) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#0F3D6E')
      .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      service: 'GREENWEAR Google Sheets Sync',
      spreadsheetId: SPREADSHEET_ID
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const now = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');

    if (payload.type === 'booking') {
      const sheet = getOrCreateSheet(ss, SHEET_BOOKINGS, BOOKING_HEADERS);
      const itemsText = Array.isArray(payload.items) ? payload.items.join(', ') : (payload.items || '');
      sheet.appendRow([
        now,
        payload.id || '',
        payload.fullname || '',
        "'" + (payload.phone || ''),
        payload.address || '',
        payload.date || '',
        payload.timeslot || '',
        itemsText,
        payload.purpose || '',
        payload.estimatedKg || '',
        payload.note || '',
        payload.status || 'Chờ xác nhận'
      ]);
    } else if (payload.type === 'shop_order') {
      const sheet = getOrCreateSheet(ss, SHEET_SHOP_ORDERS, SHOP_ORDER_HEADERS);
      sheet.appendRow([
        now,
        payload.id || '',
        payload.productName || '',
        payload.quantity || 1,
        payload.unitPrice || 0,
        payload.totalPrice || 0,
        payload.fullname || '',
        "'" + (payload.phone || ''),
        payload.address || '',
        payload.status || 'Đã đặt mua (COD)'
      ]);
    } else {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Unknown payload type' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, type: payload.type, savedAt: now }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
