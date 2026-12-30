---
name: "Vứt Đồ Cũ 24/7 TPHCM"
description: "Hệ thống thiết kế sạch, tin cậy và thân thiện với tông xanh dương - be cho dịch vụ thu gom, vứt đồ nội thất cũ 24/7 tại TP.HCM."
---

## Overview

Hệ thống thiết kế phục vụ website dịch vụ **"Vứt đồ nội thất cũ nhanh chóng 24/7, uy tín TPHCM"**, hướng tới hộ gia đình, người thuê trọ, văn phòng và cửa hàng tại TP.HCM. Giao diện ưu tiên sự rõ ràng, nhiều khoảng trắng, dễ quét thông tin trong vài giây đầu tiên để khách hàng gọi điện, nhắn Zalo hoặc gửi yêu cầu báo giá ngay lập tức.

Phong cách chủ đạo là **Corporate / Modern** kết hợp **Minimalism** ấm áp: nền be dịu mắt, thẻ trắng sạch sẽ, chữ xanh đậm tin cậy và điểm nhấn xanh dương rõ nét cho các nút hành động chính. Tuyệt đối không dùng nền đen hay gradient loè loẹt.

## Colors

Bảng màu giữ nguyên các mã màu thương hiệu xanh dương – be để tạo cảm giác đáng tin cậy, sạch sẽ và gần gũi:

- **Primary (`#1F5FA8`) & Primary Dark (`#0F3D6E`)**: Màu hành động chính (nút, liên kết) và màu nhận diện cho header, footer, tiêu đề lớn.
- **Background (`#F5EFE3`) & Surface (`#FFFFFF`)**: Nền be ấm tạo sự thoải mái, kết hợp thẻ và form nền trắng tinh tươm.
- **Accent (`#D9C3A0`)**: Dùng cho nền tag điểm nhấn với chữ `#0F3D6E` đạt độ tương phản cao.
- **Ngữ nghĩa & Viền**: Đầy đủ màu trạng thái lỗi (`#B42318`), thành công (`#1E6B45`), chữ phụ (`#52606D`) và viền input (`#7A7264`) đạt chuẩn WCAG 2.2 AA (>= 4.5:1).

```yaml
colors:
  primary: "#1F5FA8"
  on-primary: "#FFFFFF"
  primary-hover: "#004787"
  primary-dark: "#0F3D6E"
  on-primary-dark: "#FFFFFF"
  background: "#F5EFE3"
  on-background: "#1F2933"
  surface: "#FFFFFF"
  on-surface: "#1F2933"
  surface-tint: "#EBF1FF"
  on-surface-tint: "#0F3D6E"
  accent: "#D9C3A0"
  on-accent: "#0F3D6E"
  text-main: "#1F2933"
  text-muted: "#52606D"
  border-input: "#7A7264"
  border-subtle: "#E8E2D6"
  error: "#B42318"
  on-error: "#FFFFFF"
  error-bg: "#FFEDEA"
  on-error-bg: "#B42318"
  success: "#1E6B45"
  on-success: "#FFFFFF"
  success-bg: "#E6F4EC"
  on-success-bg: "#1E6B45"
  disabled-bg: "#E8E2D6"
  on-disabled: "#52606D"
```

## Typography

Toàn bộ giao diện sử dụng duy nhất họ font **Montserrat** (Google Fonts) hỗ trợ đầy đủ dấu tiếng Việt sắc nét, dễ đọc trên cả màn hình máy tính và điện thoại. Cỡ chữ cơ bản 16px với `line-height` 1.6 cho nội dung, phân cấp rõ ràng giữa bản Web (1440px) và Mobile (390px).

```yaml
typography:
  headline-lg:
    fontFamily: "Montserrat"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Montserrat"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 35px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Montserrat"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md-mobile:
    fontFamily: "Montserrat"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 29px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Montserrat"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 27px
    letterSpacing: 0px
  headline-sm-mobile:
    fontFamily: "Montserrat"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  label-md:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  caption:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
```

## Layout & Spacing

- **Bản Web (1440px)**: Lưới 12 cột, vùng nội dung tối đa `1200px` căn giữa, khoảng cách giữa các khối `48px` – `64px`. Header dính (`sticky`) khi cuộn.
- **Bản Mobile (390px)**: Lưới 4 cột, lề hai bên `16px`. Toàn bộ khối xếp 1 cột, dải tag cuộn ngang, bảng giá chuyển thành danh sách thẻ, thanh hành động cố định dưới đáy (`Gọi ngay`, `Zalo`, `Báo giá`) với vùng chạm tối thiểu `44x44px`.

```yaml
spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-6: 24px
  space-8: 32px
  space-12: 48px
  space-16: 64px
```

## Elevation & Depth

Sử dụng chiến lược **Ambient Shadows nhẹ** kết hợp viền mảnh trung tính (`border-subtle` `#E8E2D6`). Thẻ trắng (`surface`) nổi nhẹ trên nền be (`background`) bằng bóng mờ rất nhẹ (`0 4px 16px rgba(15, 61, 110, 0.06)`), không dùng bóng đậm hay hiệu ứng kính mờ/gradient loè loẹt.

## Shapes

Ngôn ngữ hình khối thân thiện, nhất quán theo từng nhóm thành phần:
- Nút bấm và tag dịch vụ bo tròn hoàn toàn (`999px`).
- Thẻ dịch vụ, thẻ đánh giá, khối form bo góc `15px`.
- Ô nhập liệu (input, select, textarea) bo góc `8px`.

```yaml
rounded:
  sm: 4px
  input: 8px
  card: 15px
  pill: 999px
```

## Motion & Micro-interaction

Chuyển động mượt mà trong khoảng `200ms` – `300ms`, chỉ tạo hiệu ứng trên `transform`, `opacity`, `background-color` và `border-color`. Tôn trọng `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Giọng điệu**: Thân thiện, rõ ràng, đáng tin cậy, đi thẳng vào vấn đề. Toàn bộ giao diện bằng tiếng Việt tự nhiên.
- **Nhãn nút hành động**: Dùng động từ cụ thể (`Gọi ngay`, `Nhận báo giá`, `Chat Zalo`, `Đặt dịch vụ`, `Gửi yêu cầu báo giá`).
- **Dữ liệu mẫu (Placeholder)**: Số điện thoại, giá tham khảo, đánh giá khách hàng và địa chỉ luôn đặt trong dấu ngoặc vuông `[...]` theo đúng yêu cầu, không tự bịa số liệu thật.
- **Trợ năng**: Mọi input đều có `<label>` hiển thị rõ ràng, viền `focus-visible` nổi bật (`2px solid #0F3D6E` với `outline-offset: 2px`), độ tương phản chữ thường đạt tối thiểu `4.5:1`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Accordion** → `@components/accordion.html` — `accordion-single`, `accordion-group`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
