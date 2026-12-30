# GREENWEAR — Nền tảng Thu gom Đồ cũ Miễn phí & Tích Điểm Xanh (TP.HCM)

Bộ khung trang web **GREENWEAR** được xây dựng hoàn chỉnh dựa trên UI gốc trong `Design/Source design/`, tổ chức rõ ràng thành 4 thư mục chính (`frontend/`, `data/`, `Design/`, `mockup/`) và 5 **Tag / Frame** tương tác đồng bộ dữ liệu thực tế.

## Cấu trúc thư mục

```text
├── frontend/                  # Ứng dụng web chính GREENWEAR
│   ├── index.html             # Trang chính gồm 5 Tag / Frame (Web 1440px & Mobile 390px)
│   ├── js/
│   │   ├── tailwind-config.js # Cấu hình màu sắc, typography, spacing từ Source design
│   │   └── app.js             # Điều khiển toàn bộ tính năng từng Tag / Frame
│   └── assets/images/         # Hình ảnh minh họa copy từ Source design
├── data/                      # Tầng dữ liệu JSON & Shared Store
│   ├── site-config.json       # Cấu hình thương hiệu GREENWEAR, hotline, khu vực phục vụ
│   ├── items.json             # Loại đồ nhận/không nhận, quy trình 4 bước, FAQ
│   ├── orders.json            # Dữ liệu đơn thu gom mẫu đủ 4 trạng thái
│   ├── rewards.json           # Danh mục quà Điểm xanh & lịch sử điểm
│   ├── staff.json             # Tài khoản nhân viên thu gom (demo: NV001 / greenwear123)
│   └── store.js               # State store đồng bộ giữa các Tag & lưu localStorage
├── Design/                    # Hệ thống thiết kế & Source design gốc
│   ├── tokens.css             # CSS custom properties chuẩn GREENWEAR
│   ├── greenwear_design_system.md
│   └── Source design/         # Bộ thiết kế gốc giữ nguyên không chỉnh sửa
└── mockup/                    # Bảng Mockup & Frame Showcase
    └── index.html             # Xem từng Frame ở chế độ Web/Mobile & so sánh ảnh gốc
```

## 5 Tag / Frame chính

1. **Tag 1 — Giới thiệu (`#gioi-thieu`)**: Hero miễn phí 100%, quy trình 4 bước, đồ nhận/không nhận, hành trình đồ cũ + bộ đếm tấn đồ cộng đồng, khu vực TP.HCM, FAQ accordion.
2. **Tag 2 — Đặt lịch (`#dat-lich`)**: Form 2 cột (Web) / tiến trình 2 bước (Mobile), chọn nhiều loại đồ, tính Điểm xanh tự động (`1 kg = 10 điểm`), kiểm tra hợp lệ, tạo đơn mới đồng bộ tức thì.
3. **Tag 3 — Đơn của tôi (`#don-cua-toi`)**: Lọc theo 4 trạng thái, tìm kiếm mã đơn/địa chỉ, modal xác nhận Hủy đơn, xem trạng thái trống, đặt lại lịch mới.
4. **Tag 4 — Điểm xanh (`#diem-xanh`)**: Số dư điểm đồng bộ realtime, danh mục quà đổi điểm có trạng thái đủ/thiếu điểm rõ ràng, modal xác nhận đổi quà & lịch sử cộng/trừ điểm.
5. **Tag 5 — Cổng Nhân viên (`#nhan-vien`)**: Cổng đăng nhập nội bộ tách biệt (`NV001` / `greenwear123`), cập nhật `Đi lấy`, nhập số kg cân thực tế và nhấn `Hoàn tất` để tự động cộng Điểm xanh cho khách hàng.

## Cách chạy nhanh

Chạy máy chủ tĩnh tại thư mục gốc dự án:

```powershell
python -m http.server 8080
```

- Trang web chính: `http://localhost:8080/frontend/index.html`
- Mockup & Frame Showcase: `http://localhost:8080/mockup/index.html`

## Deploy lên Vercel

Dự án đã được cấu hình sẵn [`vercel.json`](./vercel.json), [`index.html`](./index.html) và [`.vercelignore`](./.vercelignore):

1. Truy cập [Vercel Dashboard](https://vercel.com/new) và chọn **Import Git Repository** → `trongnghia29102005-ux/gomdocu`.
2. Giữ nguyên thiết lập mặc định:
   - **Framework Preset**: `Other`
   - **Root Directory**: `./`
   - **Build Command**: để trống
   - **Output Directory**: để trống (mặc định `.`)
3. Nhấn **Deploy**.

Các đường dẫn sau khi deploy:
- `/` → Tự động chuyển tới trang chính GREENWEAR (`/frontend/index.html`)
- `/mockup` → Bảng Mockup & Frame Showcase (`/mockup/index.html`)
- `/staff` → Cổng Nhân viên thu gom (`/frontend/index.html#nhan-vien`)
