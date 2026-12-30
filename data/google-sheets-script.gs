/**
 * GREENWEAR — Google Apps Script Đồng Bộ 2 Chiều Web <-> Google Sheet
 * Spreadsheet ID: 1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ
 *
 * Hỗ trợ đầy đủ luồng:
 * 1. Khách click "Đặt lịch miễn phí"        -> Thêm dòng vào DatLichThuGom (Chờ xác nhận)
 * 2. Nhân viên click "Hoàn tất" (Confirm)   -> Cập nhật đúng Mã đơn: Đã thu gom + kg thực tế + Điểm xanh + Thời gian hoàn thành
 * 3. Khách/NV hủy đơn hoặc chuyển Đi lấy    -> Cập nhật trạng thái tương ứng trong DatLichThuGom
 * 4. Khách click "Xác nhận đặt mua"         -> Thêm dòng vào DonHangTaiChe (Đã đặt mua (COD))
 * 5. Nhân viên click "Confirm hoàn thành"   -> Cập nhật đúng Mã đơn hàng: Đã hoàn thành + Thời gian hoàn thành
 */

const SPREADSHEET_ID = '1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ';
const SHEET_BOOKINGS = 'DatLichThuGom';
const SHEET_SHOP_ORDERS = 'DonHangTaiChe';

function nowVN() {
  return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');
}

function findRowById(sheet, idColIndex, targetId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || !targetId) return -1;
  const values = sheet.getRange(2, idColIndex, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === String(targetId).trim()) {
      return i + 2;
    }
  }
  return -1;
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      service: 'GREENWEAR Google Sheets Sync v2',
      spreadsheetId: SPREADSHEET_ID
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const p = JSON.parse(raw);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const ts = nowVN();

    if (p.type === 'booking') {
      const sheet = ss.getSheetByName(SHEET_BOOKINGS);
      const itemsText = Array.isArray(p.items) ? p.items.join(', ') : (p.items || '');
      sheet.appendRow([
        ts,
        p.id || '',
        p.fullname || '',
        "'" + (p.phone || ''),
        p.address || '',
        p.date || '',
        p.timeslot || '',
        itemsText,
        p.purpose || '',
        p.estimatedKg || '',
        p.note || '',
        p.status || 'Chờ xác nhận',
        '',
        '',
        ''
      ]);
    } else if (p.type === 'booking_status' || p.type === 'booking_confirm') {
      const sheet = ss.getSheetByName(SHEET_BOOKINGS);
      const row = findRowById(sheet, 2, p.id); // Cột B = Mã đơn
      if (row > 0) {
        sheet.getRange(row, 12).setValue(p.status || 'Đã thu gom'); // Cột L = Trạng thái
        if (p.actualKg !== undefined && p.actualKg !== null) {
          sheet.getRange(row, 13).setValue(p.actualKg); // Cột M = Số kg thực tế
        }
        if (p.pointsEarned !== undefined && p.pointsEarned !== null) {
          sheet.getRange(row, 14).setValue(p.pointsEarned); // Cột N = Điểm xanh (+)
        }
        if (p.type === 'booking_confirm' || p.status === 'Đã thu gom') {
          sheet.getRange(row, 15).setValue(p.completedAt || ts); // Cột O = Thời gian hoàn thành
        }
      }
    } else if (p.type === 'shop_order') {
      const sheet = ss.getSheetByName(SHEET_SHOP_ORDERS);
      sheet.appendRow([
        ts,
        p.id || '',
        p.productName || '',
        p.quantity || 1,
        p.unitPrice || 0,
        p.totalPrice || 0,
        p.fullname || '',
        "'" + (p.phone || ''),
        p.address || '',
        p.status || 'Đã đặt mua (COD)',
        ''
      ]);
    } else if (p.type === 'shop_order_confirm') {
      const sheet = ss.getSheetByName(SHEET_SHOP_ORDERS);
      const row = findRowById(sheet, 2, p.id); // Cột B = Mã đơn hàng
      if (row > 0) {
        sheet.getRange(row, 10).setValue('Đã hoàn thành'); // Cột J = Trạng thái
        sheet.getRange(row, 11).setValue(p.completedAt || ts); // Cột K = Thời gian hoàn thành
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, type: p.type, updatedAt: ts }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
