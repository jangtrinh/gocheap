# Luồng đặt chuyến đa bước (Booking Flow)

Mẫu đặt chuyến chuẩn hóa hành trình khách hàng cho 3 dịch vụ chính thức (`Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`) với khung hẹn chuẩn `Đặt trước 30–60 phút`.

## Cấu trúc màn hình & thành phần
- **Thanh điều hướng:** `component:System/StatusBar iOS` + `component:Nav/App Header` + `component:Back`.
- **Nhập lộ trình:** `component:Pick up location`, `component:Airport` (riêng `Xe sân bay`), `component:History/Location`, `component:Text Fields`.
- **Chọn gói & xác nhận:** `component:Loại dịch vụ`, `component:Dịch vụ`, `component:Service`, `component:Action`, `component:Popup`.
- **Tìm & ghép tài xế:** `component:Finding-Driver`, `component:Driver`, `component:Compliance/Verified Driver Badge`, `component:Status`.
- **CTA chính:** `component:Brand 3.0 / Button` (`Tone=Primary`, `token:color.primary` `#F9A11B`, `token:color.primary-foreground` `#000000`) đặt cuối khung trên khoảng đệm `token:spacing.4`.

## Quy tắc trạng thái & BCT/BCA
- Mọi màn hình tìm kiếm/chờ tài xế đều khai báo đủ trạng thái `default`, `loading`, `error`, `success`.
- Hiển thị rõ quyền hủy `Hủy chuyến (Miễn phí)` và mã số điện thoại đã che (`09xx xxx 141`) trên thẻ tài xế/khách hàng.
- Bo góc thẻ dùng `token:radius.card` (`12px`), nút dùng `token:radius.button` (`8px`), chữ dùng `token:font.sans` (`Be Vietnam Pro`).
