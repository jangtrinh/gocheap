# Bộ chọn phương thức thanh toán & Ưu đãi (Payment Method Picker)

Mẫu thanh toán thống nhất cho cả đặt chuyến (`Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`) và đăng ký `Gói Hội viên`, bảo đảm minh bạch giá trước khi xác nhận.

## Thành phần & Token chuẩn
- **Đầu trang & quay lại:** `component:System/StatusBar iOS`, `component:Back`, `component:Nav/App Header`.
- **Danh sách phương thức:** `component:Method` (`Default`, `Choose`, `Icon`) kết hợp `component:Method logo` (`Cash`, `Momo`, `VN Pay`, `Zalo`, `Apple`, `Credit`, `Credit-Add`, `Vietcom`, `VVP`).
- **Ưu đãi & điểm thưởng:** `component:Voucher`, `component:Member Voucher`, `component:Input`, `component:Button Small`, `component:Popup`.
- **Tóm tắt hoàn tất:** `component:Complete info` (`Property 1=Payment`), `component:Status` (`Done`, `Cancel`).
- **Nút thanh toán chính:** `component:Brand 3.0 / Button` (`Tone=Primary`, `token:color.primary` `#F9A11B`, chữ `token:color.primary-foreground` `#000000`).

## Quy tắc giao diện & minh bạch
- Thẻ phương thức dùng nền `token:color.card`, viền `token:color.border`, trạng thái chọn nhấn bằng `token:color.ring` (`#47118D`) và bo góc `token:radius.card` (`12px`).
- Giá niêm yết rõ ràng, hiển thị trạng thái lỗi thanh toán bằng `token:color.destructive` trên `token:color.destructive-surface` và quyền `Hủy chuyến (Miễn phí)`.
- Luôn đi kèm `component:Compliance/Legal Entity Strip` tại chân màn hình xác nhận hóa đơn.
