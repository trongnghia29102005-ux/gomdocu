# GREENWEAR — Hướng Dẫn Hoạt Động & Đối Chiếu Google Sheet

Tài liệu này mô tả chi tiết cách hệ thống **GREENWEAR** đẩy dữ liệu từ website lên Google Sheet (`1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ`) và đối chiếu trạng thái khi bấm **Confirm hoàn thành**.

🔗 **Google Sheet quản lý**: https://docs.google.com/spreadsheets/d/1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ/edit?usp=sharing

---

## 1. Sơ đồ cách hoạt động

```text
[Khách hàng trên Web GREENWEAR]
  ├── Click "Đặt lịch miễn phí" (#dat-lich)
  │     └── Gửi POST (type: "booking") ──► Tab [DatLichThuGom] (Trạng thái: Chờ xác nhận)
  │
  └── Click "Xác nhận đặt mua" (#cua-hang)
        └── Gửi POST (type: "shop_order") ──► Tab [DonHangTaiChe] (Trạng thái: Đã đặt mua (COD))

[Nhân viên trên Cổng Nhân viên (#nhan-vien)]
  ├── Click "Đi lấy" / "Hoàn tất" (Confirm hoàn thành thu gom)
  │     └── Gửi POST (type: "booking_confirm") ──► Tìm đúng Mã đơn ở [DatLichThuGom]
  │         └── Cập nhật: Trạng thái = "Đã thu gom", Số kg thực tế, Điểm xanh (+), Thời gian hoàn thành
  │
  └── Click "Confirm hoàn thành" (Đơn mua đồ tái chế)
        └── Gửi POST (type: "shop_order_confirm") ──► Tìm đúng Mã đơn hàng ở [DonHangTaiChe]
            └── Cập nhật: Trạng thái = "Đã hoàn thành", Thời gian hoàn thành
```

---

## 2. Cấu trúc các Tab trong Google Sheet

### Tab 1: `DatLichThuGom` (Khách đặt lịch thu gom quần áo cũ)
| Cột | Tiêu đề | Nguồn dữ liệu |
| :---: | :--- | :--- |
| A | Thời gian gửi | Tự động ghi theo giờ Việt Nam (`Asia/Ho_Chi_Minh`) |
| B | Mã đơn | Sinh tự động từ web (`GW-2026-xxx`) — khóa đối chiếu |
| C | Họ và tên | Khách nhập |
| D | Số điện thoại | Khách nhập (giữ nguyên số `0` đầu) |
| E | Địa chỉ (TP.HCM) | Khách nhập |
| F | Ngày hẹn | Khách chọn |
| G | Khung giờ | Sáng / Chiều / Tối |
| H | Loại quần áo | Danh sách chip khách chọn |
| I | Mục đích | Quyên góp / Tái chế |
| J | Ước lượng (kg) | Khách nhập |
| K | Ghi chú | Khách nhập |
| L | Trạng thái | Dropdown: `Chờ xác nhận` → `Đang đến lấy` → `Đã thu gom` / `Đã hủy` |
| M | Số kg thực tế | Tự cập nhật khi nhân viên bấm **Hoàn tất** |
| N | Điểm xanh (+) | Tự tính `kg × 10` khi nhân viên bấm **Hoàn tất** |
| O | Thời gian hoàn thành | Tự ghi khi nhân viên bấm **Hoàn tất** |

### Tab 2: `DonHangTaiChe` (Khách đặt mua đồ tái chế)
| Cột | Tiêu đề | Nguồn dữ liệu |
| :---: | :--- | :--- |
| A | Thời gian gửi | Tự động ghi giờ Việt Nam |
| B | Mã đơn hàng | Sinh tự động từ web (`GW-SHOP-xxxxxx`) — khóa đối chiếu |
| C | Sản phẩm | Tên sản phẩm tái chế |
| D | Số lượng | Khách chọn |
| E | Đơn giá (VNĐ) | Giá bán đơn vị |
| F | Tổng tiền (VNĐ) | Tự tính `Đơn giá × Số lượng` |
| G | Họ và tên | Khách nhập |
| H | Số điện thoại | Khách nhập |
| I | Địa chỉ giao hàng | Khách nhập |
| J | Trạng thái | Dropdown: `Đã đặt mua (COD)` → `Đang giao hàng` → `Đã hoàn thành` / `Đã hủy` |
| K | Thời gian hoàn thành | Tự ghi khi nhân viên bấm **Confirm hoàn thành** |

---

## 3. Cách kích hoạt kết nối 1 lần duy nhất (Apps Script Web App)

1. Mở https://script.google.com/home/projects/create
2. Xóa code mặc định, dán toàn bộ nội dung file [`data/google-sheets-script.gs`](./data/google-sheets-script.gs) và nhấn **`Ctrl + S`**.
3. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)** → chọn bánh răng ⚙️ → **Ứng dụng web (Web app)**:
   - **Thực thi với tư cách**: `Tôi (Me)`
   - **Người có quyền truy cập**: `Bất kỳ ai (Anyone)`
4. Bấm **Triển khai**, cấp quyền tài khoản Google và copy URL `https://script.google.com/macros/s/.../exec`.
5. Dán URL đó vào:
   - Trường `"webAppUrl"` trong [`data/site-config.json`](./data/site-config.json) (để áp dụng cho mọi người dùng trên Vercel), **hoặc**
   - Ô **Đồng bộ Google Sheet** trong **Cổng Nhân viên (`#nhan-vien`)** để thử ngay trên trình duyệt của bạn.
