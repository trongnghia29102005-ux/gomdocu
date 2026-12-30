# GREENWEAR — Design System & UI Architecture

Hệ thống thiết kế chính thức của **GREENWEAR** được kế thừa nguyên bản từ bộ `Design/Source design/stitch_thi_t_k_ui_ux_d_ch_v_d_n_n_i_th_t_tphcm/`, tối ưu hóa thành cấu trúc **5 Tag / Frame** hoàn chỉnh cho cả Web (1440px) và Mobile (390px).

## 1. Bản sắc thương hiệu GREENWEAR
- **Tên dự án**: GREENWEAR
- **Sứ mệnh**: Thu gom quần áo, đồ gia dụng và nội thất cũ miễn phí 100% tận nơi tại TP.HCM — Quyên góp cộng đồng & tái chế bền vững — Tích **Điểm xanh** (`1 kg = 10 điểm`) đổi quà thiết thực.
- **Phong cách**: Corporate / Modern kết hợp Minimalism ấm áp, nền be dịu mắt (`#F5EFE3`), thẻ trắng sạch (`#FFFFFF`), chữ xanh đậm tin cậy (`#0F3D6E`), nút hành động chính xanh dương (`#1F5FA8`) và tag điểm nhấn be cát (`#D9C3A0`).

## 2. Bảng màu & Typography
Xem chi tiết token CSS tại [`Design/tokens.css`](./tokens.css).
- **Font duy nhất**: `Montserrat` (400, 600, 700), hỗ trợ dấu tiếng Việt sắc nét.
- **Icon**: `Material Symbols Outlined`.
- **Trợ năng (WCAG 2.2 AA)**: Độ tương phản chữ ≥ 4.5:1, vùng chạm tối thiểu `44×44px`, focus ring rõ nét `2px solid #0F3D6E`.

## 3. Ánh xạ Source Design -> Tag / Frame GREENWEAR

| Tag / Frame | Nguồn thiết kế (`Source design`) | Tính năng chính |
| :--- | :--- | :--- |
| **Tag 1: Giới thiệu** (`#gioi-thieu`) | `t_n_th_ng_hi_u_trang_gi_i_thi_u_web_1440px` & `mobile_390px` | Hero miễn phí 100%, 4 bước hoạt động, đồ nhận/không nhận, hành trình đồ cũ + bộ đếm tấn đồ cộng đồng, khu vực phục vụ TP.HCM, FAQ accordion |
| **Tag 2: Đặt lịch** (`#dat-lich`) | `t_l_ch_mi_n_ph_web_1440px` & `t_l_ch_mi_n_ph_2_b_c_mobile_390px` | Form đặt lịch 2 cột (Web) / 2 bước có thanh tiến trình (Mobile), chọn nhiều loại đồ, ước lượng kg, tính Điểm xanh tự động, chọn mục đích Quyên góp/Tái chế, upload ảnh preview, kiểm tra hợp lệ & tạo đơn thực |
| **Tag 3: Đơn của tôi** (`#don-cua-toi`) | `n_c_a_t_i_i_m_xanh_web_1440px` & `mobile_390px` | Bộ lọc trạng thái (`Chờ xác nhận`, `Đang đến lấy`, `Đã thu gom`, `Đã hủy`), tìm kiếm mã đơn, modal xác nhận Hủy đơn, xem trạng thái trống, nút Đặt lại lịch mới |
| **Tag 4: Điểm xanh** (`#diem-xanh`) | `n_c_a_t_i_i_m_xanh_web_1440px` & `mobile_390px` | Số dư Điểm xanh đồng bộ realtime, danh mục quà đổi điểm có trạng thái đủ/thiếu điểm rõ ràng, modal xác nhận đổi quà & lịch sử cộng/trừ điểm |
| **Tag 5: Cổng Nhân viên** (`#nhan-vien`) | `nh_n_vi_n_m_n_h_nh_thu_gom_1440px` | Cổng đăng nhập nội bộ tách biệt khách hàng, bảng điều phối đơn thu gom hôm nay, cập nhật trạng thái `Đang đến lấy`, nhập số kg cân thực tế và nhấn `Hoàn tất` để tự động cộng Điểm xanh cho khách |
