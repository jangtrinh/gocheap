# Thẻ chọn dịch vụ Brand 3.0 (Service Selector Card)

Mẫu thẻ dịch vụ phân tách trực quan 3 dịch vụ chính thức của GOCheap trên Trang chủ và màn hình chọn xe/gói.

## Ánh xạ màu sắc & thành phần
- **`Lái xe hộ` (Dịch vụ lõi):** `component:Dịch vụ` (`Property 1=Lái xe hộ`), `component:Loại dịch vụ`, `component:Service` nhấn bằng `token:color.primary` (`#F9A11B`, chữ `#000000`) và nền nhấn nhẹ `token:color.surface-gold-tint` (`#FEECD1`).
- **`Xe hợp đồng` (Tin cậy & hợp đồng):** `component:Dịch vụ` (`Property 1=Xe HĐ`) nhấn bằng `token:color.secondary` (`#47118D`, chữ `token:color.secondary-foreground` `#FFFFFF`) và nền nhấn `token:color.surface-indigo-tint` (`#EDE7F4`).
- **`Xe sân bay` (Đưa đón sân bay):** `component:Dịch vụ` (`Property 1=Xe SB`) kết hợp `component:Airport` và điểm nhấn `token:color.service-airport` (`#9968D8`).
- **Nhãn ưu đãi / điểm:** `token:color.service-promo` (`#FFFD6D`) luôn đi kèm chữ đen `token:color.primary-foreground` (`#000000`).

## Quy tắc nội dung & lưới
- Chỉ hiển thị 3 dịch vụ chính thức kèm nhãn thời gian chuẩn `Đặt trước 30–60 phút`.
- Không sử dụng màu chữ trắng trên nền vàng/vàng chanh và không dùng các tên gọi bị cấm.
- Khoảng cách nội bộ dùng `token:spacing.2` (`8px`) và `token:spacing.4` (`16px`), bo góc `token:radius.card` (`12px`), viền chọn dùng `token:color.ring`.
- Kiểu chữ dùng `token:font.sans` (`Be Vietnam Pro`) với chữ tiêu đề `token:color.foreground` và mô tả `token:color.muted-foreground`.
